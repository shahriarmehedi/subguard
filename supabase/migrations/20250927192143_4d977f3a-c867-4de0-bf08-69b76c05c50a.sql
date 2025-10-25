-- Create user privacy settings table
CREATE TABLE public.user_privacy_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Data Collection Settings
  analytics_enabled BOOLEAN NOT NULL DEFAULT true,
  performance_monitoring_enabled BOOLEAN NOT NULL DEFAULT true,
  crash_reporting_enabled BOOLEAN NOT NULL DEFAULT true,
  
  -- Cookie Preferences
  essential_cookies_enabled BOOLEAN NOT NULL DEFAULT true,
  functional_cookies_enabled BOOLEAN NOT NULL DEFAULT true,
  analytics_cookies_enabled BOOLEAN NOT NULL DEFAULT true,
  marketing_cookies_enabled BOOLEAN NOT NULL DEFAULT false,
  
  -- Communication Preferences
  marketing_emails_enabled BOOLEAN NOT NULL DEFAULT false,
  product_updates_enabled BOOLEAN NOT NULL DEFAULT true,
  security_alerts_enabled BOOLEAN NOT NULL DEFAULT true,
  surveys_enabled BOOLEAN NOT NULL DEFAULT false,
  
  -- Data Sharing Preferences
  third_party_integrations_enabled BOOLEAN NOT NULL DEFAULT true,
  analytics_partners_enabled BOOLEAN NOT NULL DEFAULT false,
  service_providers_enabled BOOLEAN NOT NULL DEFAULT true,
  
  -- Account Visibility Settings
  profile_visibility TEXT NOT NULL DEFAULT 'private' CHECK (profile_visibility IN ('public', 'private', 'team_only')),
  activity_sharing_enabled BOOLEAN NOT NULL DEFAULT false,
  usage_statistics_enabled BOOLEAN NOT NULL DEFAULT true,
  
  -- Data Retention Preferences
  auto_delete_inactive_data BOOLEAN NOT NULL DEFAULT false,
  data_retention_months INTEGER NOT NULL DEFAULT 24 CHECK (data_retention_months >= 1 AND data_retention_months <= 120),
  
  -- Compliance Tracking
  privacy_policy_accepted_at TIMESTAMP WITH TIME ZONE,
  terms_accepted_at TIMESTAMP WITH TIME ZONE,
  last_privacy_update TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_privacy_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for user privacy settings
CREATE POLICY "Users can view their own privacy settings" 
ON public.user_privacy_settings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own privacy settings" 
ON public.user_privacy_settings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own privacy settings" 
ON public.user_privacy_settings 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_privacy_settings_updated_at
BEFORE UPDATE ON public.user_privacy_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();