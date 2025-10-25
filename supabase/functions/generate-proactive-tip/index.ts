import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch user context
    const { data: subscriptions } = await supabaseClient
      .from('subscriptions')
      .select('name, cost, renewal_date, category, status')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .limit(20);

    const { data: integrations } = await supabaseClient
      .from('user_integrations')
      .select('integration_type, is_active')
      .eq('user_id', user.id)
      .eq('is_active', true);

    // Generate contextual tip based on user data
    let tip = '';
    let action = '';

    const subCount = subscriptions?.length || 0;
    const hasIntegrations = (integrations?.length || 0) > 0;

    if (subCount === 0) {
      tip = "✨ Get started by adding your first subscription to track renewal dates and costs!";
      action = "add_subscription";
    } else if (subCount >= 3 && !hasIntegrations) {
      tip = "🔗 Connect Gmail or Stripe to automatically detect and track all your subscriptions!";
      action = "connect_integration";
    } else if (subCount >= 5) {
      tip = "💡 You have multiple subscriptions. Want me to analyze your spending and find potential savings?";
      action = "analyze_spending";
    } else {
      tip = "🔔 Don't forget to set up renewal alerts so you never miss a subscription renewal!";
      action = "setup_alerts";
    }

    return new Response(
      JSON.stringify({ tip, action }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Generate proactive tip error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
