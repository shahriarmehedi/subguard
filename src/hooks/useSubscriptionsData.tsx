import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface Subscription {
  id: string;
  name: string;
  vendor: string;
  cost: number;
  renewal_date: string;
  category: string;
  owner: string | null;
  status: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export const useSubscriptionsData = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const [realtimeChannel, setRealtimeChannel] = useState<RealtimeChannel | null>(null);

  const seedSampleData = async () => {
    if (!user) return;

    try {
      // Call the seed-subscriptions edge function
      const { error: seedError } = await supabase.functions.invoke('seed-subscriptions');
      
      if (seedError) {
        console.error('Error seeding data:', seedError);
      } else {
        // Refresh data after seeding
        fetchSubscriptions();
      }
    } catch (error) {
      console.error('Error calling seed function:', error);
    }
  };

  const fetchSubscriptions = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('renewal_date', { ascending: true });

      if (error) {
        setError(error.message);
        console.error('Error fetching subscriptions:', error);
      } else {
        setSubscriptions(data || []);
        
        // If no subscriptions exist, seed some sample data
        if (!data || data.length === 0) {
          await seedSampleData();
        }
        
        setError(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSubscriptions();
      
      // Set up real-time subscription
      const channel = supabase
        .channel('subscriptions-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'subscriptions',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Real-time subscription change:', payload);
            
            if (payload.eventType === 'INSERT') {
              setSubscriptions(prev => [...prev, payload.new as Subscription]);
              toast({
                title: "New subscription added",
                description: `${payload.new.name} has been added to your subscriptions.`,
              });
            } else if (payload.eventType === 'UPDATE') {
              setSubscriptions(prev => 
                prev.map(sub => 
                  sub.id === payload.new.id ? payload.new as Subscription : sub
                )
              );
            } else if (payload.eventType === 'DELETE') {
              setSubscriptions(prev => 
                prev.filter(sub => sub.id !== payload.old.id)
              );
              toast({
                title: "Subscription removed",
                description: "A subscription has been removed from your list.",
              });
            }
          }
        )
        .subscribe();

      setRealtimeChannel(channel);

      // Cleanup function
      return () => {
        if (channel) {
          supabase.removeChannel(channel);
        }
      };
    }
  }, [user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
      }
    };
  }, [realtimeChannel]);

  // Calculate KPIs from subscriptions
  const getKPIs = () => {
    const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
    const totalMonthlyCost = activeSubscriptions.reduce((sum, sub) => sum + Number(sub.cost), 0);
    
    // Calculate upcoming renewals (next 30 days)
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const upcomingRenewals = activeSubscriptions.filter(sub => {
      const renewalDate = new Date(sub.renewal_date);
      return renewalDate >= today && renewalDate <= thirtyDaysFromNow;
    });

    // Mock savings calculation (in real app, this would come from AI analysis)
    const estimatedSavings = Math.floor(totalMonthlyCost * 0.15);

    return {
      activeCount: activeSubscriptions.length,
      monthlySpend: Number(totalMonthlyCost.toFixed(2)),
      upcomingRenewals: upcomingRenewals.length,
      estimatedSavings: Number(estimatedSavings.toFixed(2))
    };
  };

  // Get chart data for spend/savings over time
  const getChartData = () => {
    const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
    const currentSpend = subscriptions.reduce((sum, sub) => sum + Number(sub.cost), 0);
    
    // Generate sample historical data based on current subscriptions
    const spendData = months.map((_, index) => {
      const variation = Math.random() * 0.2 - 0.1; // ±10% variation
      return Math.round(currentSpend * (1 + variation));
    });

    const savingsData = months.map((_, index) => Math.round(index * 10 + Math.random() * 20));

    // Renewals by month data
    const renewalMonths = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const renewalData = renewalMonths.map(() => Math.floor(Math.random() * 8) + 1);

    return {
      spendData: {
        labels: months,
        datasets: [
          {
            label: 'Spend',
            type: 'bar' as const,
            data: spendData,
            backgroundColor: 'rgba(79,70,229,0.25)',
            borderColor: '#4f46e5',
            borderRadius: 6,
          },
          {
            label: 'Saved',
            type: 'line' as const,
            data: savingsData,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.15)',
            tension: 0.35,
            fill: true,
          }
        ]
      },
      renewalData: {
        labels: renewalMonths,
        datasets: [{
          label: 'Renewals',
          data: renewalData,
          backgroundColor: 'rgba(79,70,229,0.8)',
          borderColor: '#4f46e5',
          borderRadius: 4,
        }]
      }
    };
  };

  return {
    subscriptions,
    loading,
    error,
    refresh: fetchSubscriptions,
    getKPIs,
    getChartData,
    seedSampleData
  };
};