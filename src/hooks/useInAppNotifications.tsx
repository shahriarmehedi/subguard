import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from "@/lib/utils";

export interface InAppNotification {
  id: string;
  user_id: string;
  subscription_id: string;
  notification_type: '7_days' | '24_hours';
  notification_channel: 'in_app';
  sent_at: string;
  subscription?: {
    name: string;
    vendor: string;
    cost: number;
    renewal_date: string;
  };
}

export const useInAppNotifications = () => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  const fetchNotifications = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get in-app notifications from the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('renewal_notifications')
        .select(`
          *,
          subscriptions!inner(
            name,
            vendor, 
            cost,
            renewal_date
          )
        `)
        .eq('user_id', user.id)
        .eq('notification_channel', 'in_app')
        .gte('sent_at', thirtyDaysAgo.toISOString())
        .order('sent_at', { ascending: false });

      if (error) {
        console.error('Error fetching notifications:', error);
        return;
      }

      const formattedNotifications: InAppNotification[] = (data || []).map(notification => ({
        id: notification.id,
        user_id: notification.user_id,
        subscription_id: notification.subscription_id,
        notification_type: notification.notification_type as '7_days' | '24_hours',
        notification_channel: 'in_app' as const,
        sent_at: notification.sent_at,
        subscription: notification.subscriptions
      }));

      setNotifications(formattedNotifications);
      
      // Calculate unread count (notifications from last 7 days are considered "new")
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const unreadCount = formattedNotifications.filter(
        notif => new Date(notif.sent_at) >= sevenDaysAgo
      ).length;
      
      setUnreadCount(unreadCount);

    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Show toast for urgent notifications (24 hours)
  const showUrgentNotifications = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const urgentNotifications = notifications.filter(notif => {
      if (notif.notification_type !== '24_hours') return false;
      
      const renewalDate = new Date(notif.subscription?.renewal_date || '');
      return renewalDate.toDateString() === tomorrow.toDateString();
    });

    urgentNotifications.forEach(notif => {
      if (notif.subscription) {
        toast({
          title: "⚠️ Subscription Renews Tomorrow!",
          description: `${notif.subscription.name} renews tomorrow for ${formatCurrency(notif.subscription.cost)}`,
          duration: 8000, // Longer duration for urgent notifications
        });
      }
    });
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    // Show urgent notifications when component loads
    if (notifications.length > 0) {
      showUrgentNotifications();
    }
  }, [notifications]);

  // Listen for new notifications in real-time
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('renewal_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'renewal_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('New notification received:', payload);
          // Refresh notifications when new one is inserted
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const markAsRead = () => {
    setUnreadCount(0);
  };

  return {
    notifications,
    loading,
    unreadCount,
    refresh: fetchNotifications,
    markAsRead
  };
};