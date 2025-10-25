import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailMessage {
  id: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    body?: { data?: string };
    parts?: Array<{ body?: { data?: string } }>;
  };
}

interface DetectedSubscription {
  name: string;
  vendor: string;
  cost: number;
  renewal_date: string;
  category: string;
  currency: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the authorization header
    const authorization = req.headers.get('Authorization');
    if (!authorization) {
      return new Response(JSON.stringify({ error: 'Authorization header required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify the JWT token
    const token = authorization.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get Gmail integration
    const { data: integration, error: integrationError } = await supabase
      .from('user_integrations')
      .select('*')
      .eq('user_id', user.id)
      .eq('integration_type', 'gmail')
      .eq('is_active', true)
      .single();

    if (integrationError || !integration) {
      return new Response(JSON.stringify({ error: 'Gmail integration not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Refresh token if needed
    let accessToken = integration.access_token;
    if (new Date() >= new Date(integration.token_expires_at)) {
      const refreshResponse = await refreshGmailToken(integration.refresh_token);
      if (refreshResponse.access_token) {
        accessToken = refreshResponse.access_token;
        
        // Update stored tokens
        await supabase
          .from('user_integrations')
          .update({
            access_token: accessToken,
            token_expires_at: new Date(Date.now() + (refreshResponse.expires_in * 1000)).toISOString(),
          })
          .eq('id', integration.id);
      }
    }

    // Search Gmail for subscription-related emails
    const searchQuery = 'subject:(renewal OR subscription OR invoice OR billing OR payment OR "recurring charge") newer_than:90d';
    
    const messagesResponse = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(searchQuery)}&maxResults=50`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    if (!messagesResponse.ok) {
      console.error('Gmail API error:', await messagesResponse.text());
      return new Response(JSON.stringify({ error: 'Failed to fetch emails from Gmail' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { messages } = await messagesResponse.json();
    
    if (!messages || messages.length === 0) {
      return new Response(JSON.stringify({ 
        success: true, 
        detected: 0, 
        message: 'No subscription-related emails found' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Found ${messages.length} potential subscription emails`);

    // Fetch existing subscriptions for duplicate detection
    const { data: existingSubscriptions } = await supabase
      .from('subscriptions')
      .select('name, vendor, cost')
      .eq('user_id', user.id);

    const detectedSubscriptions: DetectedSubscription[] = [];
    const duplicates: string[] = [];

    // Process each message
    for (const message of messages.slice(0, 20)) { // Limit to 20 messages for performance
      try {
        const emailResponse = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}`,
          {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          }
        );

        if (emailResponse.ok) {
          const email: EmailMessage = await emailResponse.json();
          const subscription = parseEmailForSubscription(email);
          
          if (subscription) {
            // Check for duplicates
            const isDuplicate = existingSubscriptions?.some(existing => 
              existing.vendor.toLowerCase().includes(subscription.vendor.toLowerCase()) ||
              subscription.vendor.toLowerCase().includes(existing.vendor.toLowerCase()) ||
              (Math.abs(existing.cost - subscription.cost) < 1 && existing.vendor === subscription.vendor)
            );

            if (isDuplicate) {
              duplicates.push(`${subscription.vendor} - $${subscription.cost}`);
            } else {
              detectedSubscriptions.push(subscription);
            }
          }
        }
      } catch (error) {
        console.error('Error processing email:', error);
      }
    }

    // Insert detected subscriptions
    let insertedCount = 0;
    if (detectedSubscriptions.length > 0) {
      const subscriptionsToInsert = detectedSubscriptions.map(sub => ({
        ...sub,
        user_id: user.id,
        source: 'gmail_detected',
        metadata: { detected_at: new Date().toISOString() }
      }));

      const { error: insertError } = await supabase
        .from('subscriptions')
        .insert(subscriptionsToInsert);

      if (!insertError) {
        insertedCount = subscriptionsToInsert.length;
      } else {
        console.error('Insert error:', insertError);
      }
    }

    // Update last sync timestamp
    await supabase
      .from('user_integrations')
      .update({ last_sync_at: new Date().toISOString() })
      .eq('id', integration.id);

    return new Response(JSON.stringify({
      success: true,
      detected: detectedSubscriptions.length,
      inserted: insertedCount,
      duplicates: duplicates.length,
      duplicatesList: duplicates,
      message: `Found ${detectedSubscriptions.length} subscriptions, added ${insertedCount} new ones${duplicates.length > 0 ? `, skipped ${duplicates.length} duplicates` : ''}`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in gmail-scan function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

function parseEmailForSubscription(email: EmailMessage): DetectedSubscription | null {
  try {
    const headers = email.payload.headers;
    const subject = headers.find(h => h.name.toLowerCase() === 'subject')?.value || '';
    const from = headers.find(h => h.name.toLowerCase() === 'from')?.value || '';
    
    // Get email body
    let body = '';
    if (email.payload.body?.data) {
      body = atob(email.payload.body.data.replace(/-/g, '+').replace(/_/g, '/'));
    } else if (email.payload.parts) {
      const textPart = email.payload.parts.find(part => part.body?.data);
      if (textPart?.body?.data) {
        body = atob(textPart.body.data.replace(/-/g, '+').replace(/_/g, '/'));
      }
    }

    const content = `${subject} ${body}`.toLowerCase();

    // Extract vendor name from email domain or subject
    let vendor = '';
    const emailMatch = from.match(/@([^>\s]+)/);
    if (emailMatch) {
      vendor = emailMatch[1].split('.')[0];
    }

    // Common subscription services mapping
    const vendorMappings: { [key: string]: string } = {
      'netflix': 'Netflix',
      'spotify': 'Spotify',
      'adobe': 'Adobe',
      'microsoft': 'Microsoft',
      'google': 'Google',
      'apple': 'Apple',
      'amazon': 'Amazon',
      'dropbox': 'Dropbox',
      'slack': 'Slack',
      'zoom': 'Zoom',
      'salesforce': 'Salesforce',
      'github': 'GitHub',
    };

    // Try to identify vendor from known services
    for (const [key, value] of Object.entries(vendorMappings)) {
      if (content.includes(key) || from.toLowerCase().includes(key)) {
        vendor = value;
        break;
      }
    }

    if (!vendor && emailMatch) {
      vendor = emailMatch[1].split('.').slice(-2, -1)[0] || emailMatch[1].split('.')[0];
      vendor = vendor.charAt(0).toUpperCase() + vendor.slice(1);
    }

    // Extract cost
    const costMatches = content.match(/\$(\d+(?:\.\d{2})?)/g) || 
                       content.match(/(\d+(?:\.\d{2})?)\s*(?:usd|dollars?)/gi);
    let cost = 0;
    if (costMatches && costMatches.length > 0) {
      const costStr = costMatches[0].replace(/[^\d.]/g, '');
      cost = parseFloat(costStr);
    }

    // Extract dates for renewal
    const dateMatches = content.match(/\b(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}|\w+\s+\d{1,2},?\s+\d{4})/g);
    let renewalDate = '';
    if (dateMatches && dateMatches.length > 0) {
      // Try to parse the first date found
      const date = new Date(dateMatches[0]);
      if (!isNaN(date.getTime()) && date > new Date()) {
        renewalDate = date.toISOString().split('T')[0];
      }
    }

    // If no future date found, estimate next month
    if (!renewalDate) {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      renewalDate = nextMonth.toISOString().split('T')[0];
    }

    // Determine category
    let category = 'Other';
    if (content.includes('streaming') || ['netflix', 'spotify', 'youtube', 'hulu'].some(s => content.includes(s))) {
      category = 'Entertainment';
    } else if (['adobe', 'microsoft', 'google workspace', 'slack'].some(s => content.includes(s))) {
      category = 'Productivity';
    } else if (content.includes('cloud') || content.includes('storage')) {
      category = 'Cloud Storage';
    }

    if (vendor && cost > 0) {
      return {
        name: `${vendor} Subscription`,
        vendor,
        cost,
        renewal_date: renewalDate,
        category,
        currency: 'USD'
      };
    }

    return null;
  } catch (error) {
    console.error('Error parsing email:', error);
    return null;
  }
}

async function refreshGmailToken(refreshToken: string) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: Deno.env.get('GOOGLE_CLIENT_ID')!,
      client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!,
      grant_type: 'refresh_token',
    }),
  });

  return await response.json();
}

serve(handler);