import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper logging function
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[UPDATE-NOTIFICATION-SETTINGS] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // Get the authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.id) throw new Error("User not authenticated");

    logStep("User authenticated", { userId: user.id });

    const { settings } = await req.json();
    if (!settings) throw new Error("Missing settings parameter");

    // Validate settings structure
    const validBooleanFields = [
      'email_24_hours_enabled', 'email_7_days_enabled', 
      'in_app_24_hours_enabled', 'in_app_7_days_enabled'
    ];
    
    for (const field of validBooleanFields) {
      if (settings[field] !== undefined && typeof settings[field] !== 'boolean') {
        throw new Error(`Invalid ${field}: must be boolean`);
      }
    }
    
    // Validate email override if provided
    if (settings.email_address_override !== undefined) {
      if (settings.email_address_override !== '' && settings.email_address_override !== null) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (typeof settings.email_address_override !== 'string' || 
            !emailRegex.test(settings.email_address_override) ||
            settings.email_address_override.length > 255) {
          throw new Error("Invalid email_address_override: must be valid email or empty string");
        }
      }
    }

    logStep("Updating notification settings", { userId: user.id, settingsKeys: Object.keys(settings) });

    // Check if settings exist
    const { data: existingSettings, error: fetchError } = await supabaseClient
      .from('user_notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (fetchError) {
      logStep("Error fetching existing settings", { error: fetchError });
      throw fetchError;
    }

    let result;
    if (existingSettings) {
      // Update existing settings
      const { data, error } = await supabaseClient
        .from('user_notification_settings')
        .update(settings)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        logStep("Error updating settings", { error });
        throw error;
      }
      result = data;
      logStep("Settings updated successfully");
    } else {
      // Insert new settings
      const { data, error } = await supabaseClient
        .from('user_notification_settings')
        .insert({
          user_id: user.id,
          ...settings
        })
        .select()
        .single();

      if (error) {
        logStep("Error inserting settings", { error });
        throw error;
      }
      result = data;
      logStep("Settings created successfully");
    }

    return new Response(
      JSON.stringify({ success: true, settings: result }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});