-- Create user notification settings table
CREATE TABLE public.user_notification_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email_7_days_enabled BOOLEAN NOT NULL DEFAULT true,
  email_24_hours_enabled BOOLEAN NOT NULL DEFAULT true,
  in_app_7_days_enabled BOOLEAN NOT NULL DEFAULT true,
  in_app_24_hours_enabled BOOLEAN NOT NULL DEFAULT true,
  email_address_override TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create renewal notifications log table
CREATE TABLE public.renewal_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('7_days', '24_hours')),
  notification_channel TEXT NOT NULL CHECK (notification_channel IN ('email', 'in_app')),
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'pending')),
  email_address TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.user_notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewal_notifications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_notification_settings
CREATE POLICY "Users can view their own notification settings"
ON public.user_notification_settings
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own notification settings"
ON public.user_notification_settings
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notification settings"
ON public.user_notification_settings
FOR UPDATE
USING (auth.uid() = user_id);

-- Create RLS policies for renewal_notifications
CREATE POLICY "Users can view their own renewal notifications"
ON public.renewal_notifications
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own renewal notifications"
ON public.renewal_notifications
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_user_notification_settings_user_id ON public.user_notification_settings(user_id);
CREATE INDEX idx_renewal_notifications_user_id ON public.renewal_notifications(user_id);
CREATE INDEX idx_renewal_notifications_subscription_id ON public.renewal_notifications(subscription_id);
CREATE INDEX idx_renewal_notifications_type_channel ON public.renewal_notifications(notification_type, notification_channel);

-- Create trigger for updated_at on user_notification_settings
CREATE TRIGGER update_user_notification_settings_updated_at
BEFORE UPDATE ON public.user_notification_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();