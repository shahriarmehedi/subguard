import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    const url = new URL(req.url);
    const method = req.method;
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const subscriptionId = pathSegments[pathSegments.length - 1];

    console.log('Processing request:', method, url.pathname, 'User:', user.id);

    switch (method) {
      case 'GET': {
        // Parse query parameters for filtering
        const category = url.searchParams.get('category');
        const minCost = url.searchParams.get('min_cost');
        const maxCost = url.searchParams.get('max_cost');
        const status = url.searchParams.get('status');

        let query = supabaseClient
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id);

        // Apply filters
        if (category) {
          query = query.eq('category', category);
        }
        if (minCost) {
          query = query.gte('cost', parseFloat(minCost));
        }
        if (maxCost) {
          query = query.lte('cost', parseFloat(maxCost));
        }
        if (status) {
          query = query.eq('status', status);
        }

        // Order by renewal_date for better UX
        query = query.order('renewal_date', { ascending: true });

        const { data, error } = await query;

        if (error) {
          console.error('Database error:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ subscriptions: data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'POST': {
        const body = await req.json();
        const { name, vendor, cost, renewal_date, category, owner, status, description, payment_method, currency } = body;

        // Validate required fields
        if (!name || !vendor || !cost || !renewal_date || !category) {
          return new Response(
            JSON.stringify({ error: 'Missing required fields: name, vendor, cost, renewal_date, category' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data, error } = await supabaseClient
          .from('subscriptions')
          .insert({
            user_id: user.id,
            name,
            vendor,
            cost: parseFloat(cost),
            renewal_date,
            category,
            owner: owner || null,
            status: status || 'active',
            description: description || null,
            payment_method: payment_method || null,
            currency: currency || 'USD',
          })
          .select()
          .single();

        if (error) {
          console.error('Database error:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ subscription: data }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'PUT': {
        if (!subscriptionId) {
          return new Response(
            JSON.stringify({ error: 'Subscription ID required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const body = await req.json();
        const updateData: any = {};

        // Only update provided fields
        if (body.name !== undefined) updateData.name = body.name;
        if (body.vendor !== undefined) updateData.vendor = body.vendor;
        if (body.cost !== undefined) updateData.cost = parseFloat(body.cost);
        if (body.renewal_date !== undefined) updateData.renewal_date = body.renewal_date;
        if (body.category !== undefined) updateData.category = body.category;
        if (body.owner !== undefined) updateData.owner = body.owner;
        if (body.status !== undefined) updateData.status = body.status;
        if (body.description !== undefined) updateData.description = body.description;
        if (body.payment_method !== undefined) updateData.payment_method = body.payment_method;
        if (body.currency !== undefined) updateData.currency = body.currency;

        const { data, error } = await supabaseClient
          .from('subscriptions')
          .update(updateData)
          .eq('id', subscriptionId)
          .eq('user_id', user.id) // Ensure user owns the subscription
          .select()
          .single();

        if (error) {
          console.error('Database error:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!data) {
          return new Response(
            JSON.stringify({ error: 'Subscription not found or access denied' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ subscription: data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'DELETE': {
        if (!subscriptionId) {
          return new Response(
            JSON.stringify({ error: 'Subscription ID required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Soft delete by updating status to 'cancelled'
        const { data, error } = await supabaseClient
          .from('subscriptions')
          .update({ status: 'cancelled' })
          .eq('id', subscriptionId)
          .eq('user_id', user.id) // Ensure user owns the subscription
          .select()
          .single();

        if (error) {
          console.error('Database error:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!data) {
          return new Response(
            JSON.stringify({ error: 'Subscription not found or access denied' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ message: 'Subscription cancelled successfully', subscription: data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});