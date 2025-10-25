import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[DELETE-USER-ACCOUNT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('No authorization header provided');

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.id) throw new Error('User not authenticated');
    
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Parse request body for confirmation
    const { confirmationText } = await req.json();
    if (confirmationText !== 'DELETE') {
      throw new Error('Invalid confirmation text');
    }

    logStep("Confirmation validated");

    // Start transaction-like deletion process
    // Delete in reverse order of dependencies to avoid foreign key conflicts

    // 1. Delete user data from all tables
    const tables = [
      'renewal_notifications',
      'cancellation_attempts', 
      'affiliate_clicks',
      'user_integrations',
      'reports',
      'subscriptions',
      'team_members', // Remove user from teams first
      'teams', // Delete teams owned by user
      'team_invitations', // Delete invitations sent by user
      'user_privacy_settings',
      'user_notification_settings',
      'profiles'
    ];

    for (const table of tables) {
      const { error } = await supabaseAdmin
        .from(table)
        .delete()
        .eq('user_id', user.id);
      
      if (error && !error.message.includes('does not exist')) {
        logStep(`Error deleting from ${table}`, { error: error.message });
      } else {
        logStep(`Deleted user data from ${table}`);
      }
    }

    // 2. Handle team ownership transfer or deletion
    const { data: ownedTeams } = await supabaseAdmin
      .from('teams')
      .select('id')
      .eq('owner_id', user.id);

    if (ownedTeams && ownedTeams.length > 0) {
      // Delete teams owned by user (and cascade will handle team_members)
      const { error: teamsError } = await supabaseAdmin
        .from('teams')
        .delete()
        .eq('owner_id', user.id);
      
      if (teamsError) {
        logStep("Error deleting owned teams", { error: teamsError.message });
      } else {
        logStep("Deleted owned teams", { count: ownedTeams.length });
      }
    }

    // 3. Delete user roles
    const { error: rolesError } = await supabaseAdmin
      .from('user_roles')
      .delete()
      .eq('user_id', user.id);
    
    if (rolesError) {
      logStep("Error deleting user roles", { error: rolesError.message });
    } else {
      logStep("Deleted user roles");
    }

    // 4. Finally delete the user from auth.users
    const { error: deleteUserError } = await supabaseAdmin.auth.admin.deleteUser(user.id);
    
    if (deleteUserError) {
      throw new Error(`Failed to delete user account: ${deleteUserError.message}`);
    }

    logStep("User account deleted successfully", { userId: user.id });

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Account deleted successfully' 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      success: false, 
      error: errorMessage 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});