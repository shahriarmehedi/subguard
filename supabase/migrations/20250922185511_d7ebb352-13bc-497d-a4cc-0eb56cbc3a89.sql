-- Add missing owner column to subscriptions table
ALTER TABLE public.subscriptions 
ADD COLUMN IF NOT EXISTS owner TEXT;

-- Add performance indexes for queries
CREATE INDEX IF NOT EXISTS idx_subscriptions_renewal_date ON public.subscriptions(renewal_date);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);