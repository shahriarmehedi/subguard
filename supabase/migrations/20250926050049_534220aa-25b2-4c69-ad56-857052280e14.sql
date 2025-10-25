-- Add Stripe customer ID to profiles table for linking users to Stripe customers
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;

-- Add Stripe subscription ID to subscriptions table for app billing subscriptions  
ALTER TABLE public.subscriptions
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_charge_id TEXT;

-- Create index on stripe_customer_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_stripe_customer_id ON public.profiles(stripe_customer_id);

-- Create index on stripe_subscription_id for faster lookups  
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions(stripe_subscription_id);

-- Create index on stripe_charge_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_charge_id ON public.subscriptions(stripe_charge_id);