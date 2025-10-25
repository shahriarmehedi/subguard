import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const resendApiKey = Deno.env.get('RESEND_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const resend = new Resend(resendApiKey);

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl!, supabaseKey!);

    console.log('[MONTHLY-AI-REPORT] Starting monthly report generation');

    // Get all users with active subscriptions
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('user_id, email, full_name')
      .not('email', 'is', null);

    if (usersError) {
      throw new Error(`Error fetching users: ${usersError.message}`);
    }

    console.log(`[MONTHLY-AI-REPORT] Processing ${users?.length || 0} users`);

    for (const user of users || []) {
      try {
        await generateUserReport(supabase, user);
      } catch (userError) {
        console.error(`[MONTHLY-AI-REPORT] Error processing user ${user.user_id}:`, userError);
        // Continue with next user
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: `Processed ${users?.length || 0} users` 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('[MONTHLY-AI-REPORT] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function generateUserReport(supabase: any, user: any) {
  console.log(`[MONTHLY-AI-REPORT] Generating report for user: ${user.user_id}`);

  // Get user's subscriptions
  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.user_id)
    .eq('status', 'active');

  if (!subscriptions || subscriptions.length === 0) {
    console.log(`[MONTHLY-AI-REPORT] No subscriptions for user ${user.user_id}`);
    return;
  }

  // Calculate monthly totals and trends
  const totalMonthlyCost = subscriptions.reduce((sum: number, sub: any) => sum + parseFloat(sub.cost), 0);
  const subscriptionsByCategory = subscriptions.reduce((acc: any, sub: any) => {
    acc[sub.category] = (acc[sub.category] || 0) + parseFloat(sub.cost);
    return acc;
  }, {});

  // Anonymize data for AI
  const anonymizedSubs = subscriptions.map((sub: any) => ({
    name: sub.name,
    vendor: sub.vendor,
    cost: sub.cost,
    currency: sub.currency || 'USD',
    category: sub.category
  }));

  // Generate AI report
  const prompt = `Generate a comprehensive monthly subscription report for a user with the following subscriptions:

${JSON.stringify(anonymizedSubs, null, 2)}

Current monthly total: $${totalMonthlyCost.toFixed(2)}

Categories breakdown: ${JSON.stringify(subscriptionsByCategory, null, 2)}

Provide an HTML email report including:
1. Executive summary with key insights
2. Spending breakdown by category
3. Top optimization opportunities with specific savings
4. Market trends and recommendations
5. Action items for the upcoming month

Make it professional, actionable, and personalized. Include specific dollar amounts for savings opportunities.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a financial advisor creating monthly subscription reports. Generate professional HTML email content with specific, actionable insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    const aiResponse = await response.json();
    const reportHtml = aiResponse.choices[0].message.content;

    // Send email report
    const emailResult = await resend.emails.send({
      from: 'Subguard AI <reports@subguard.com>',
      to: [user.email],
      subject: `Your Monthly Subscription Report - $${totalMonthlyCost.toFixed(2)} Total`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>📊 Monthly Subscription Report</h1>
            <p>AI-powered insights for ${user.full_name || 'your account'}</p>
          </div>
          <div style="padding: 20px;">
            ${reportHtml}
          </div>
          <div style="background: #f8f9fa; padding: 15px; text-align: center; color: #666;">
            <p>Generated by Subguard AI • ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      `,
    });

    console.log(`[MONTHLY-AI-REPORT] Email sent to ${user.email}:`, emailResult);

  } catch (aiError) {
    console.error(`[MONTHLY-AI-REPORT] AI generation error for user ${user.user_id}:`, aiError);
  }
}