import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper logging function
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-RENEWALS] ${step}${detailsStr}`);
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
      { auth: { persistSession: false } }
    );

    const today = new Date();
    const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const twentyFourHoursFromNow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    logStep("Checking for 7-day renewals", { date: sevenDaysFromNow.toISOString().split('T')[0] });

    // Get subscriptions expiring in 7 days
    const { data: sevenDayRenewals, error: sevenDayError } = await supabaseClient
      .from('subscriptions')
      .select(`
        *,
        profiles!inner(user_id, email, full_name)
      `)
      .eq('status', 'active')
      .eq('renewal_date', sevenDaysFromNow.toISOString().split('T')[0]);

    if (sevenDayError) {
      logStep("Error fetching 7-day renewals", { error: sevenDayError });
      throw sevenDayError;
    }

    logStep("Found 7-day renewals", { count: sevenDayRenewals?.length || 0 });

    // Get subscriptions expiring in 24 hours
    const { data: twentyFourHourRenewals, error: twentyFourHourError } = await supabaseClient
      .from('subscriptions')
      .select(`
        *,
        profiles!inner(user_id, email, full_name)
      `)
      .eq('status', 'active')
      .eq('renewal_date', twentyFourHoursFromNow.toISOString().split('T')[0]);

    if (twentyFourHourError) {
      logStep("Error fetching 24-hour renewals", { error: twentyFourHourError });
      throw twentyFourHourError;
    }

    logStep("Found 24-hour renewals", { count: twentyFourHourRenewals?.length || 0 });

    let processedNotifications = 0;

    // Process 7-day renewals
    for (const subscription of sevenDayRenewals || []) {
      await processRenewal(supabaseClient, subscription, '7_days');
      processedNotifications++;
    }

    // Process 24-hour renewals
    for (const subscription of twentyFourHourRenewals || []) {
      await processRenewal(supabaseClient, subscription, '24_hours');
      processedNotifications++;
    }

    logStep("Processing completed", { totalProcessed: processedNotifications });

    return new Response(
      JSON.stringify({ 
        success: true, 
        processedNotifications,
        sevenDayCount: sevenDayRenewals?.length || 0,
        twentyFourHourCount: twentyFourHourRenewals?.length || 0
      }),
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

async function processRenewal(supabaseClient: any, subscription: any, notificationType: string) {
  try {
    const userId = subscription.profiles.user_id;
    
    logStep(`Processing ${notificationType} renewal`, { 
      subscriptionId: subscription.id, 
      userId: userId,
      subscriptionName: subscription.name
    });

    // Get user notification settings
    const { data: settings, error: settingsError } = await supabaseClient
      .from('user_notification_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (settingsError) {
      logStep("Error fetching notification settings", { error: settingsError, userId });
      return;
    }

    // If no settings exist, create default settings
    if (!settings) {
      const { error: insertError } = await supabaseClient
        .from('user_notification_settings')
        .insert({
          user_id: userId,
          email_7_days_enabled: true,
          email_24_hours_enabled: true,
          in_app_7_days_enabled: true,
          in_app_24_hours_enabled: true
        });

      if (insertError) {
        logStep("Error creating default settings", { error: insertError, userId });
        return;
      }
    }

    const userSettings = settings || {
      email_7_days_enabled: true,
      email_24_hours_enabled: true,
      in_app_7_days_enabled: true,
      in_app_24_hours_enabled: true,
      email_address_override: null
    };

    // Check if notifications were already sent
    const { data: existingNotifications, error: notificationError } = await supabaseClient
      .from('renewal_notifications')
      .select('*')
      .eq('subscription_id', subscription.id)
      .eq('notification_type', notificationType);

    if (notificationError) {
      logStep("Error checking existing notifications", { error: notificationError });
      return;
    }

    const emailSent = existingNotifications?.some((n: any) => n.notification_channel === 'email');
    const inAppSent = existingNotifications?.some((n: any) => n.notification_channel === 'in_app');

    // Send email notification
    const emailEnabled = notificationType === '7_days' ? userSettings.email_7_days_enabled : userSettings.email_24_hours_enabled;
    if (emailEnabled && !emailSent) {
      await sendEmailNotification(supabaseClient, subscription, notificationType, userSettings);
    }

    // Send in-app notification
    const inAppEnabled = notificationType === '7_days' ? userSettings.in_app_7_days_enabled : userSettings.in_app_24_hours_enabled;
    if (inAppEnabled && !inAppSent) {
      await createInAppNotification(supabaseClient, subscription, notificationType);
    }

  } catch (error) {
    logStep(`Error processing ${notificationType} renewal`, { 
      error: error instanceof Error ? error.message : String(error),
      subscriptionId: subscription.id 
    });
  }
}

async function sendEmailNotification(supabaseClient: any, subscription: any, notificationType: string, userSettings: any) {
  try {
    const { error } = await supabaseClient.functions.invoke('send-renewal-email', {
      body: {
        subscription,
        notificationType,
        userSettings
      }
    });

    if (error) {
      logStep("Error sending email notification", { error, subscriptionId: subscription.id });
      
      // Log failed notification
      await supabaseClient
        .from('renewal_notifications')
        .insert({
          user_id: subscription.user_id,
          subscription_id: subscription.id,
          notification_type: notificationType,
          notification_channel: 'email',
          status: 'failed',
          error_message: error.message,
          email_address: userSettings.email_address_override || subscription.profiles.email
        });
    } else {
      logStep("Email notification sent successfully", { subscriptionId: subscription.id, type: notificationType });
    }
  } catch (error) {
    logStep("Exception sending email", { error: error instanceof Error ? error.message : String(error) });
  }
}

async function createInAppNotification(supabaseClient: any, subscription: any, notificationType: string) {
  try {
    // Log successful in-app notification
    const { error } = await supabaseClient
      .from('renewal_notifications')
      .insert({
        user_id: subscription.user_id,
        subscription_id: subscription.id,
        notification_type: notificationType,
        notification_channel: 'in_app',
        status: 'sent'
      });

    if (error) {
      logStep("Error logging in-app notification", { error, subscriptionId: subscription.id });
    } else {
      logStep("In-app notification logged successfully", { subscriptionId: subscription.id, type: notificationType });
    }
  } catch (error) {
    logStep("Exception creating in-app notification", { error: error instanceof Error ? error.message : String(error) });
  }
}