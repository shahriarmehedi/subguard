import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface UsageData {
  account: {
    age_days: number;
    profile_completeness: number;
    onboarding_completed: boolean;
  };
  subscriptions: {
    total: number;
    active: number;
    total_monthly_cost: number;
    categories: number;
    category_distribution: Array<{
      category: string;
      count: number;
      cost: number;
    }>;
    recent_additions: number;
    most_expensive: {
      name: string;
      cost: number;
      vendor: string;
    } | null;
    upcoming_renewals: number;
  };
  activity: {
    total_notifications: number;
    recent_notifications: number;
    total_reports: number;
    active_integrations: number;
    notification_settings_configured: boolean;
  };
  insights: {
    avg_cost_per_subscription: number;
    potential_annual_cost: number;
    health_score: number;
  };
}

export const useUsageData = () => {
  const [data, setData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsageData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data: usageData, error: usageError } = await supabase.functions.invoke('get-usage-analytics');
      
      if (usageError) {
        throw usageError;
      }
      
      setData(usageData);
    } catch (err: any) {
      console.error('Failed to fetch usage data:', err);
      setError(err.message || 'Failed to fetch usage data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsageData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchUsageData,
  };
};