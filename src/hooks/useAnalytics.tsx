import { useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { analytics, logger } from "@/lib/monitoring";
import { useAuth } from "@/contexts/AuthContext";

interface AnalyticsEventProperties {
  [key: string]: any;
}

interface SubscriptionAnalytics {
  subscriptionId?: string;
  vendor?: string;
  cost?: number;
  currency?: string;
  category?: string;
}

export function useAnalytics() {
  const location = useLocation();
  const { user } = useAuth();

  // Track page views
  useEffect(() => {
    analytics.pageview(location.pathname);
  }, [location.pathname]);

  // Identify user when authenticated
  useEffect(() => {
    if (user) {
      analytics.identify(user.id, {
        email: user.email,
        created_at: user.created_at,
        last_sign_in: user.last_sign_in_at,
      });
    }
  }, [user]);

  const trackEvent = useCallback((event: string, properties?: AnalyticsEventProperties) => {
    analytics.track(event, {
      ...properties,
      page: location.pathname,
      timestamp: new Date().toISOString(),
      user_id: user?.id,
    });
  }, [location.pathname, user]);

  // Subscription-specific tracking
  const trackSubscriptionEvent = useCallback((
    event: 'subscription_added' | 'subscription_edited' | 'subscription_deleted' | 'subscription_cancelled',
    subscription: SubscriptionAnalytics
  ) => {
    trackEvent(event, {
      subscription_id: subscription.subscriptionId,
      vendor: subscription.vendor,
      cost: subscription.cost,
      currency: subscription.currency,
      category: subscription.category,
    });
  }, [trackEvent]);

  // Dashboard interaction tracking
  const trackDashboardEvent = useCallback((action: string, properties?: AnalyticsEventProperties) => {
    trackEvent(`dashboard_${action}`, properties);
  }, [trackEvent]);

  // Search tracking
  const trackSearch = useCallback((query: string, results?: number) => {
    trackEvent('search_performed', {
      query: query.length > 50 ? `${query.substring(0, 50)}...` : query,
      query_length: query.length,
      results_count: results,
    });
  }, [trackEvent]);

  // Error tracking
  const trackError = useCallback((error: Error | string, context?: string) => {
    const errorMessage = typeof error === 'string' ? error : error.message;
    trackEvent('error_occurred', {
      error_message: errorMessage,
      context,
      stack: typeof error !== 'string' ? error.stack : undefined,
    });
    
    logger.error('Analytics tracked error', {
      error: errorMessage,
      context,
    });
  }, [trackEvent]);

  // Feature usage tracking
  const trackFeatureUsage = useCallback((feature: string, action: string, properties?: AnalyticsEventProperties) => {
    trackEvent('feature_used', {
      feature,
      action,
      ...properties,
    });
  }, [trackEvent]);

  // Time tracking for user engagement
  const trackTimeSpent = useCallback((section: string, timeInSeconds: number) => {
    trackEvent('time_spent', {
      section,
      duration_seconds: timeInSeconds,
      duration_minutes: Math.round(timeInSeconds / 60 * 10) / 10,
    });
  }, [trackEvent]);

  return {
    trackEvent,
    trackSubscriptionEvent,
    trackDashboardEvent,
    trackSearch,
    trackError,
    trackFeatureUsage,
    trackTimeSpent,
  };
}

// Hook for page timing
export function usePageTiming(pageName: string) {
  const { trackTimeSpent } = useAnalytics();

  useEffect(() => {
    const startTime = Date.now();

    return () => {
      const timeSpent = (Date.now() - startTime) / 1000;
      trackTimeSpent(pageName, timeSpent);
    };
  }, [pageName, trackTimeSpent]);
}