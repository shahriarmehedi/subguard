import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const sampleSubscriptions = [
  { name: 'Figma Pro', vendor: 'Figma Inc.', cost: 12.00, renewal_date: '2025-10-02', category: 'Design', owner: 'John Smith', status: 'active', description: 'Professional design tool with advanced features', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Notion Pro', vendor: 'Notion Labs Inc.', cost: 10.00, renewal_date: '2025-09-15', category: 'Productivity', owner: 'Sarah Johnson', status: 'active', description: 'All-in-one workspace for notes and project management', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Adobe Creative Cloud', vendor: 'Adobe Inc.', cost: 52.99, renewal_date: '2025-11-20', category: 'Design', owner: 'Mike Chen', status: 'active', description: 'Complete creative suite with Photoshop, Illustrator, and more', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Spotify Premium', vendor: 'Spotify AB', cost: 9.99, renewal_date: '2025-08-28', category: 'Entertainment', owner: 'Lisa Anderson', status: 'active', description: 'Ad-free music streaming with offline downloads', payment_method: 'PayPal', currency: 'USD' },
  { name: 'Netflix Premium', vendor: 'Netflix Inc.', cost: 15.49, renewal_date: '2025-09-10', category: 'Entertainment', owner: 'David Wilson', status: 'active', description: '4K streaming for up to 4 screens simultaneously', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'GitHub Pro', vendor: 'GitHub Inc.', cost: 4.00, renewal_date: '2025-12-01', category: 'Development', owner: 'Alex Rodriguez', status: 'active', description: 'Advanced collaboration features for developers', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Slack Pro', vendor: 'Slack Technologies', cost: 7.25, renewal_date: '2025-10-15', category: 'Communication', owner: 'Emma Davis', status: 'active', description: 'Enhanced team communication and collaboration', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Zoom Pro', vendor: 'Zoom Video Communications', cost: 14.99, renewal_date: '2025-09-25', category: 'Communication', owner: 'Tom Brown', status: 'active', description: 'Professional video conferencing with advanced features', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Canva Pro', vendor: 'Canva Pty Ltd', cost: 14.99, renewal_date: '2025-11-05', category: 'Design', owner: 'Sophie Taylor', status: 'active', description: 'Professional design platform with premium templates', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Grammarly Premium', vendor: 'Grammarly Inc.', cost: 11.66, renewal_date: '2025-08-30', category: 'Productivity', owner: 'James Wilson', status: 'active', description: 'AI-powered writing assistant with advanced suggestions', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Loom Business', vendor: 'Loom Inc.', cost: 8.00, renewal_date: '2025-10-08', category: 'Productivity', owner: 'Maya Patel', status: 'active', description: 'Screen recording and video messaging platform', payment_method: 'Credit Card', currency: 'USD' },
  { name: 'Linear Pro', vendor: 'Linear Orbit Inc.', cost: 8.00, renewal_date: '2025-11-12', category: 'Productivity', owner: 'Chris Johnson', status: 'active', description: 'Modern issue tracking and project management', payment_method: 'Credit Card', currency: 'USD' }
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get user from JWT
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      console.error('Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Seeding subscriptions for user:', user.id);

    // Check if user already has subscriptions to avoid duplicates
    const { data: existingSubscriptions, error: checkError } = await supabaseClient
      .from('subscriptions')
      .select('id')
      .eq('user_id', user.id)
      .limit(1);

    if (checkError) {
      console.error('Database check error:', checkError);
      return new Response(
        JSON.stringify({ error: checkError.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (existingSubscriptions && existingSubscriptions.length > 0) {
      return new Response(
        JSON.stringify({ message: 'User already has subscriptions, skipping seed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Insert sample subscriptions for the authenticated user
    const subscriptionsWithUserId = sampleSubscriptions.map(sub => ({
      ...sub,
      user_id: user.id
    }));

    const { data, error } = await supabaseClient
      .from('subscriptions')
      .insert(subscriptionsWithUserId)
      .select();

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ 
        message: 'Sample subscriptions seeded successfully', 
        count: data?.length || 0,
        subscriptions: data 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});