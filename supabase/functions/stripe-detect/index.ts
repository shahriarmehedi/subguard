import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Helper logging function for debugging
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-DETECT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Get user's Stripe customer ID
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (!profile?.stripe_customer_id) {
      throw new Error("No Stripe customer ID found for user");
    }

    logStep("Found user's Stripe customer", { customerId: profile.stripe_customer_id });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Fetch recent charges for the customer
    const charges = await stripe.charges.list({
      customer: profile.stripe_customer_id,
      limit: 50,
    });

    logStep("Fetched charges", { count: charges.data.length });

    const detectedSubscriptions = [];
    
    // Process charges to detect recurring subscriptions
    for (const charge of charges.data) {
      if (charge.status === 'succeeded' && charge.invoice) {
        try {
          // Get invoice details to check if it's a subscription
          const invoice = await stripe.invoices.retrieve(charge.invoice as string);
          
          if (invoice.subscription) {
            const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
            
            // Check if we already have this subscription in our database
            const { data: existingSubscription } = await supabaseClient
              .from('subscriptions')
              .select('id')
              .eq('user_id', user.id)
              .eq('stripe_subscription_id', subscription.id)
              .single();

            if (!existingSubscription) {
              // Extract subscription details
              const productId = subscription.items.data[0]?.price.product;
              let product;
              
              if (typeof productId === 'string') {
                product = await stripe.products.retrieve(productId);
              }

              const subscriptionData = {
                user_id: user.id,
                name: product?.name || 'Unknown Subscription',
                vendor: 'Stripe',
                cost: (subscription.items.data[0]?.price.unit_amount || 0) / 100,
                currency: subscription.items.data[0]?.price.currency || 'usd',
                renewal_date: new Date(subscription.current_period_end * 1000).toISOString().split('T')[0],
                category: 'Software',
                status: subscription.status === 'active' ? 'active' : 'inactive',
                source: 'stripe',
                stripe_subscription_id: subscription.id,
                metadata: {
                  stripe_product_id: productId,
                  stripe_price_id: subscription.items.data[0]?.price.id,
                  detected_from_stripe: true
                }
              };

              // Insert detected subscription
              const { error: insertError } = await supabaseClient
                .from('subscriptions')
                .insert(subscriptionData);

              if (insertError) {
                logStep("Error inserting subscription", { error: insertError });
              } else {
                detectedSubscriptions.push(subscriptionData);
                logStep("Detected and inserted subscription", { name: subscriptionData.name });
              }
            }
          }
        } catch (error) {
          logStep("Error processing charge", { chargeId: charge.id, error: error instanceof Error ? error.message : String(error) });
        }
      }
    }

    logStep("Detection completed", { detectedCount: detectedSubscriptions.length });

    return new Response(JSON.stringify({ 
      success: true, 
      detected: detectedSubscriptions.length,
      subscriptions: detectedSubscriptions
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in stripe-detect", { message: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});