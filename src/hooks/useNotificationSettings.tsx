import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface NotificationSettings {
  email_7_days_enabled: boolean;
  email_24_hours_enabled: boolean;
  in_app_7_days_enabled: boolean;
  in_app_24_hours_enabled: boolean;
  email_address_override?: string;
}

export const useNotificationSettings = () => {
  const [settings, setSettings] = useState<NotificationSettings>({
    email_7_days_enabled: true,
    email_24_hours_enabled: true,
    in_app_7_days_enabled: true,
    in_app_24_hours_enabled: true,
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  const fetchSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('get-notification-settings');
      
      if (error) {
        console.error('Error fetching notification settings:', error);
        toast({
          title: "Error",
          description: "Failed to load notification settings",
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

  const updateSettings = async (newSettings: Partial<NotificationSettings>) => {
    if (!user) return false;

    try {
      setSaving(true);
      
      const updatedSettings = { ...settings, ...newSettings };
      
      const { data, error } = await supabase.functions.invoke('update-notification-settings', {
        body: { settings: updatedSettings }
      });

      if (error) {
        console.error('Error updating notification settings:', error);
        toast({
          title: "Error",
          description: "Failed to update notification settings",
          variant: "destructive",
        });
        return false;
      }

      if (data?.settings) {
        setSettings(data.settings);
        toast({
          title: "Settings Updated",
          description: "Your notification preferences have been saved",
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