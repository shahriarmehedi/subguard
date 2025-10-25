import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper logging function
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-RENEWAL-EMAIL] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { subscription, notificationType, userSettings } = await req.json();
    
    if (!subscription || !notificationType) {
      throw new Error("Missing required parameters: subscription or notificationType");
    }

    logStep("Processing email notification", { 
      subscriptionName: subscription.name,
      type: notificationType,
      userId: subscription.user_id
    });

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Determine email recipient
    const emailAddress = userSettings?.email_address_override || subscription.profiles?.email || subscription.email;
    
    if (!emailAddress) {
      throw new Error("No email address available for notification");
    }

    // Generate email content
    const emailContent = generateEmailContent(subscription, notificationType);
    
    logStep("Sending email via Resend", { to: emailAddress, subject: emailContent.subject });

    // Send email
    const { error: resendError } = await resend.emails.send({
      from: 'Subguard <notifications@resend.dev>',
      to: [emailAddress],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    if (resendError) {
      logStep("Resend error", { error: resendError });
      throw new Error(`Failed to send email: ${resendError.message}`);
    }

    // Log successful notification
    const { error: logError } = await supabaseClient
      .from('renewal_notifications')
      .insert({
        user_id: subscription.user_id,
        subscription_id: subscription.id,
        notification_type: notificationType,
        notification_channel: 'email',
        status: 'sent',
        email_address: emailAddress
      });

    if (logError) {
      logStep("Error logging notification", { error: logError });
      // Don't throw here as email was sent successfully
    }

    logStep("Email sent successfully", { 
      subscriptionId: subscription.id, 
      type: notificationType,
      emailAddress: emailAddress
    });

    return new Response(
      JSON.stringify({ success: true }),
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

function generateEmailContent(subscription: any, notificationType: string) {
  const renewalDate = new Date(subscription.renewal_date);
  const formattedDate = renewalDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const timeframe = notificationType === '7_days' ? '7 days' : '24 hours';
  const urgencyClass = notificationType === '24_hours' ? 'urgent' : 'reminder';
  
  const subject = notificationType === '7_days' 
    ? `Reminder: ${subscription.name} renews in 7 days`
    : `⏰ Final Notice: ${subscription.name} renews tomorrow`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Subscription Renewal Reminder</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .subscription-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px; margin: 20px 0; }
    .amount { font-size: 24px; font-weight: bold; color: #4f46e5; }
    .reminder { background: ${notificationType === '24_hours' ? '#fef2f2' : '#f0f9ff'}; border-left: 4px solid ${notificationType === '24_hours' ? '#ef4444' : '#3b82f6'}; padding: 15px; margin: 20px 0; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 500; margin: 15px 5px; }
    .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 14px; color: #64748b; }
    .unsubscribe { color: #94a3b8; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0; font-size: 28px;">Subguard</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">Subscription Renewal Reminder</p>
    </div>
    
    <div class="content">
      <div class="reminder ${urgencyClass}">
        <strong>${notificationType === '24_hours' ? '⚠️ Final Notice:' : '📅 Friendly Reminder:'}</strong>
        Your subscription renews in ${timeframe}.
      </div>
      
      <div class="subscription-card">
        <h3 style="margin: 0 0 15px 0; color: #1e293b;">${subscription.name}</h3>
        <div style="display: flex; justify-content: space-between; align-items: center; margin: 10px 0;">
          <span><strong>Vendor:</strong> ${subscription.vendor}</span>
          <span class="amount">$${subscription.cost}/${subscription.payment_method === 'annual' ? 'year' : 'month'}</span>
        </div>
        <div style="margin: 10px 0;">
          <strong>Renewal Date:</strong> ${formattedDate}
        </div>
        ${subscription.category ? `<div style="margin: 10px 0;"><strong>Category:</strong> ${subscription.category}</div>` : ''}
      </div>
      
      <p>Hi there,</p>
      <p>This is a ${notificationType === '24_hours' ? 'final' : 'friendly'} reminder that your <strong>${subscription.name}</strong> subscription will automatically renew on <strong>${formattedDate}</strong>.</p>
      
      ${notificationType === '24_hours' ? 
        '<p><strong style="color: #dc2626;">This is your final notice</strong> - if you want to cancel or modify your subscription, please do so immediately to avoid being charged.</p>' : 
        '<p>You still have time to review, modify, or cancel your subscription if needed.</p>'
      }
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="#" class="button">Manage Subscription</a>
        <a href="#" class="button" style="background: #64748b;">View All Subscriptions</a>
      </div>
      
      <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 14px; color: #64748b;">
        <strong>Need help?</strong> Contact our support team or visit our help center.<br>
        This notification was sent because you have renewal alerts enabled in your Subguard account.
      </p>
    </div>
    
    <div class="footer">
      <p>© 2024 Subguard. All rights reserved.</p>
      <p>
        <a href="#" class="unsubscribe">Unsubscribe from renewal alerts</a> | 
        <a href="#" class="unsubscribe">Update notification preferences</a>
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, html };
}