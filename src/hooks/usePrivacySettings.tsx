import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface PrivacySettings {
  // Data Collection Settings
  analytics_enabled: boolean;
  performance_monitoring_enabled: boolean;
  crash_reporting_enabled: boolean;
  
  // Cookie Preferences
  essential_cookies_enabled: boolean;
  functional_cookies_enabled: boolean;
  analytics_cookies_enabled: boolean;
  marketing_cookies_enabled: boolean;
  
  // Communication Preferences
  marketing_emails_enabled: boolean;
  product_updates_enabled: boolean;
  security_alerts_enabled: boolean;
  surveys_enabled: boolean;
  
  // Data Sharing Preferences
  third_party_integrations_enabled: boolean;
  analytics_partners_enabled: boolean;
  service_providers_enabled: boolean;
  
  // Account Visibility Settings
  profile_visibility: 'public' | 'private' | 'team_only';
  activity_sharing_enabled: boolean;
  usage_statistics_enabled: boolean;
  
  // Data Retention Preferences
  auto_delete_inactive_data: boolean;
  data_retention_months: number;
}

export const usePrivacySettings = () => {
  const [settings, setSettings] = useState<PrivacySettings>({
    // Data Collection Settings
    analytics_enabled: true,
    performance_monitoring_enabled: true,
    crash_reporting_enabled: true,
    
    // Cookie Preferences
    essential_cookies_enabled: true,
    functional_cookies_enabled: true,
    analytics_cookies_enabled: true,
    marketing_cookies_enabled: false,
    
    // Communication Preferences
    marketing_emails_enabled: false,
    product_updates_enabled: true,
    security_alerts_enabled: true,
    surveys_enabled: false,
    
    // Data Sharing Preferences
    third_party_integrations_enabled: true,
    analytics_partners_enabled: false,
    service_providers_enabled: true,
    
    // Account Visibility Settings
    profile_visibility: 'private',
    activity_sharing_enabled: false,
    usage_statistics_enabled: true,
    
    // Data Retention Preferences
    auto_delete_inactive_data: false,
    data_retention_months: 24,
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  const fetchSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('privacy-settings', {
        method: 'GET'
      });
      
      if (error) {
        console.error('Error fetching privacy settings:', error);
        toast({
          title: "Error",
          description: "Failed to load privacy settings",
          variant: "destructive",
        });
        return;
      }

      if (data?.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      toast({
        title: "Error", 
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<PrivacySettings>) => {
    if (!user) return false;

    try {
      setSaving(true);
      
      const updatedSettings = { ...settings, ...newSettings };
      
      const { data, error } = await supabase.functions.invoke('privacy-settings', {
        method: 'POST',
        body: { settings: updatedSettings }
      });

      if (error) {
        console.error('Error updating privacy settings:', error);
        toast({
          title: "Error",
          description: "Failed to update privacy settings",
          variant: "destructive",
        });
        return false;
      }

      if (data?.settings) {
        setSettings(data.settings);
        toast({
          title: "Privacy Settings Updated",
          description: "Your privacy preferences have been saved",
        });
        return true;
      }

      return false;
    } catch (err) {
      console.error('Unexpected error:', err);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  return {
    settings,
    loading,
    saving,
    updateSettings,
    refresh: fetchSettings
  };
};