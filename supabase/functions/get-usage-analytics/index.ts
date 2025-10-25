import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GET-USAGE-ANALYTICS] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('No authorization header provided');

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error('User not authenticated or email not available');
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Fetch user profile
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Fetch subscriptions data
    const { data: subscriptions } = await supabaseClient
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id);

    // Fetch notifications data
    const { data: notifications } = await supabaseClient
      .from('renewal_notifications')
      .select('*')
      .eq('user_id', user.id);

    // Fetch reports data
    const { data: reports } = await supabaseClient
      .from('reports')
      .select('*')
      .eq('user_id', user.id);

    // Fetch integrations data
    const { data: integrations } = await supabaseClient
      .from('user_integrations')
      .select('*')
      .eq('user_id', user.id);

    // Fetch notification settings
    const { data: notificationSettings } = await supabaseClient
      .from('user_notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Calculate metrics
    const totalSubscriptions = subscriptions?.length || 0;
    const totalMonthlyCost = subscriptions?.reduce((sum, sub) => sum + (parseFloat(sub.cost?.toString() || '0')), 0) || 0;
    const activeSubscriptions = subscriptions?.filter(sub => sub.status === 'active').length || 0;
    const totalNotifications = notifications?.length || 0;
    const totalReports = reports?.length || 0;
    const totalIntegrations = integrations?.filter(int => int.is_active).length || 0;

    // Get subscription categories
    const categories = [...new Set(subscriptions?.map(sub => sub.category))];
    const categoryDistribution = categories.map(cat => ({
      category: cat,
      count: subscriptions?.filter(sub => sub.category === cat).length || 0,
      cost: subscriptions?.filter(sub => sub.category === cat).reduce((sum, sub) => sum + (parseFloat(sub.cost?.toString() || '0')), 0) || 0
    }));

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentSubscriptions = subscriptions?.filter(sub => 
      new Date(sub.created_at) > thirtyDaysAgo
    ).length || 0;
    const recentNotifications = notifications?.filter(notif => 
      new Date(notif.sent_at) > thirtyDaysAgo
    ).length || 0;

    // Account age
    const accountAge = profile?.created_at ? 
      Math.floor((new Date().getTime() - new Date(profile.created_at).getTime()) / (1000 * 3600 * 24)) : 0;

    // Most expensive subscription
    const mostExpensiveSub = subscriptions?.reduce((max, sub) => 
      (parseFloat(sub.cost?.toString() || '0') > parseFloat(max?.cost?.toString() || '0')) ? sub : max
    );

    // Upcoming renewals (next 30 days)
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    const upcomingRenewals = subscriptions?.filter(sub => {
      if (!sub.renewal_date) return false;
      const renewalDate = new Date(sub.renewal_date);
      return renewalDate >= new Date() && renewalDate <= nextMonth;
    }).length || 0;

    const usageData = {
      account: {
        age_days: accountAge,
        profile_completeness: profile ? Math.round(
          (Object.values(profile).filter(v => v !== null && v !== '').length / Object.keys(profile).length) * 100
        ) : 0,
        onboarding_completed: profile?.onboarding_completed || false
      },
      subscriptions: {
        total: totalSubscriptions,
        active: activeSubscriptions,
        total_monthly_cost: Math.round(totalMonthlyCost * 100) / 100,
        categories: categories.length,
        category_distribution: categoryDistribution,
        recent_additions: recentSubscriptions,
        most_expensive: mostExpensiveSub ? {
          name: mostExpensiveSub.name,
          cost: mostExpensiveSub.cost,
          vendor: mostExpensiveSub.vendor
        } : null,
        upcoming_renewals: upcomingRenewals
      },
      activity: {
        total_notifications: totalNotifications,
        recent_notifications: recentNotifications,
        total_reports: totalReports,
        active_integrations: totalIntegrations,
        notification_settings_configured: !!notificationSettings
      },
      insights: {
        avg_cost_per_subscription: totalSubscriptions > 0 ? Math.round((totalMonthlyCost / totalSubscriptions) * 100) / 100 : 0,
        potential_annual_cost: Math.round(totalMonthlyCost * 12 * 100) / 100,
        health_score: Math.min(100, Math.round(
          (activeSubscriptions * 20) + 
          (totalIntegrations * 15) + 
          (notificationSettings ? 30 : 0) + 
          (profile?.onboarding_completed ? 35 : 0)
        ))
      }
    };

    logStep("Usage analytics calculated successfully", { 
      totalSubscriptions, 
      totalMonthlyCost, 
      healthScore: usageData.insights.health_score 
    });

    return new Response(JSON.stringify(usageData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in get-usage-analytics", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});