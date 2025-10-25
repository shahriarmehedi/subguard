import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  console.log(`[Privacy Settings] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep('Request received', { method: req.method, url: req.url });

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      logStep('Missing authorization header');
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      logStep('Authentication failed', authError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    logStep('User authenticated', { userId: user.id });

    if (req.method === 'GET') {
      // Fetch privacy settings
      const { data: settings, error } = await supabaseClient
        .from('user_privacy_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        logStep('Error fetching privacy settings', error);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch privacy settings' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // If no settings exist, return defaults
      const defaultSettings = {
        analytics_enabled: true,
        performance_monitoring_enabled: true,
        crash_reporting_enabled: true,
        essential_cookies_enabled: true,
        functional_cookies_enabled: true,
        analytics_cookies_enabled: true,
        marketing_cookies_enabled: false,
        marketing_emails_enabled: false,
        product_updates_enabled: true,
        security_alerts_enabled: true,
        surveys_enabled: false,
        third_party_integrations_enabled: true,
        analytics_partners_enabled: false,
        service_providers_enabled: true,
        profile_visibility: 'private',
        activity_sharing_enabled: false,
        usage_statistics_enabled: true,
        auto_delete_inactive_data: false,
        data_retention_months: 24,
      };

      logStep('Privacy settings fetched successfully');
      return new Response(
        JSON.stringify({ settings: settings || defaultSettings }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      // Update privacy settings
      const body = await req.json();
      const { settings } = body;

      if (!settings) {
        logStep('Missing settings in request body');
        return new Response(
          JSON.stringify({ error: 'Missing settings in request body' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      logStep('Updating privacy settings', { settings });

      // Check if settings exist
      const { data: existingSettings } = await supabaseClient
        .from('user_privacy_settings')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      let result;
      if (existingSettings) {
        // Update existing settings
        const { data, error } = await supabaseClient
          .from('user_privacy_settings')
          .update({
            ...settings,
            last_privacy_update: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select()
          .single();

        result = { data, error };
      } else {
        // Insert new settings
        const { data, error } = await supabaseClient
          .from('user_privacy_settings')
          .insert({
            user_id: user.id,
            ...settings,
            last_privacy_update: new Date().toISOString()
          })
          .select()
          .single();

        result = { data, error };
      }

      if (result.error) {
        logStep('Error updating privacy settings', result.error);
        return new Response(
          JSON.stringify({ error: 'Failed to update privacy settings' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      logStep('Privacy settings updated successfully');
      return new Response(
        JSON.stringify({ 
          message: 'Privacy settings updated successfully',
          settings: result.data 
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (err) {
    logStep('Unexpected error occurred', err);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});