import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Fetch all user data
    const [
      profileData,
      subscriptionsData,
      notificationSettingsData,
      cancellationAttemptsData,
      renewalNotificationsData,
      teamMembershipsData,
      teamsOwnedData,
      reportsData,
      userIntegrationsData
    ] = await Promise.all([
      // Profile data
      supabaseClient
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single(),
      
      // Subscriptions data
      supabaseClient
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id),
      
      // Notification settings
      supabaseClient
        .from('user_notification_settings')
        .select('*')
        .eq('user_id', user.id)
        .single(),
      
      // Cancellation attempts
      supabaseClient
        .from('cancellation_attempts')
        .select('*')
        .eq('user_id', user.id),
      
      // Renewal notifications
      supabaseClient
        .from('renewal_notifications')
        .select('*')
        .eq('user_id', user.id),
      
      // Team memberships
      supabaseClient
        .from('team_members')
        .select('*, teams(*)')
        .eq('user_id', user.id),
      
      // Teams owned
      supabaseClient
        .from('teams')
        .select('*')
        .eq('owner_id', user.id),
      
      // Reports
      supabaseClient
        .from('reports')
        .select('*')
        .eq('user_id', user.id),
      
      // User integrations (tokens excluded for security)
      supabaseClient
        .from('user_integrations')
        .select('id, user_id, integration_type, is_active, last_sync_at, created_at, updated_at, scope')
        .eq('user_id', user.id)
    ])

    // Prepare user data
    const subscriptions = subscriptionsData.data || []
    const cancellationAttempts = cancellationAttemptsData.data || []
    const integrations = userIntegrationsData.data || []

    // Calculate summary statistics
    const summary = {
      total_subscriptions: subscriptions.length,
      active_subscriptions: subscriptions.filter(s => s.status === 'active').length,
      total_monthly_cost: subscriptions
        .filter(s => s.status === 'active')
        .reduce((sum, s) => sum + parseFloat(s.cost || '0'), 0),
      total_cancellation_attempts: cancellationAttempts.length,
      successful_cancellations: cancellationAttempts.filter(c => c.status === 'completed').length,
      teams_owned: (teamsOwnedData.data || []).length,
      team_memberships: (teamMembershipsData.data || []).length,
      total_reports: (reportsData.data || []).length,
      active_integrations: integrations.filter(i => i.is_active).length
    }

    // Prepare export data
    const exportData = {
      export_info: {
        exported_at: new Date().toISOString(),
        user_id: user.id,
        email: user.email,
        export_version: '1.0'
      },
      summary: summary,
      profile: profileData.data || null,
      subscriptions: subscriptions,
      notification_settings: notificationSettingsData.data || null,
      cancellation_attempts: cancellationAttempts,
      renewal_notifications: renewalNotificationsData.data || [],
      team_memberships: teamMembershipsData.data || [],
      teams_owned: teamsOwnedData.data || [],
      reports: reportsData.data || [],
      integrations: integrations,
      account_info: {
        created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at,
        email_confirmed_at: user.email_confirmed_at,
        phone_confirmed_at: user.phone_confirmed_at
      }
    }

    return new Response(
      JSON.stringify(exportData),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
        } 
      }
    )

  } catch (error) {
    console.error('Export error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})