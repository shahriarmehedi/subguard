import { useState, useEffect, useCallback } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export interface AIInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
  action: string;
  subscriptionId?: string;
}

export interface DuplicateService {
  services: string[];
  overlap: string;
  savings: string;
  subscriptionIds?: string[];
}

export interface AIInsightsData {
  insights: AIInsight[];
  duplicates: DuplicateService[];
  totalPotentialSavings?: string;
  summary?: string;
}

export const useAIInsights = () => {
  const [data, setData] = useState<AIInsightsData>({
    insights: [],
    duplicates: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const { toast } = useToast();

  // Rate limiting: max 1 request per 5 minutes
  const canFetch = useCallback(() => {
    if (!lastFetch) return true;
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return lastFetch < fiveMinutesAgo;
  }, [lastFetch]);

  const fetchInsights = useCallback(async (force: boolean = false) => {
    if (!force && !canFetch()) {
      toast({
        title: "Rate Limited",
        description: "Please wait before requesting new insights",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('[AI-INSIGHTS] Fetching AI insights...');
      
      const { data: response, error: supabaseError } = await supabase.functions.invoke('ai-insights');

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      if (response.error) {
        throw new Error(response.error);
      }

      console.log('[AI-INSIGHTS] Successfully fetched insights:', response);
      
      setData({
        insights: response.insights || [],
        duplicates: response.duplicates || [],
        totalPotentialSavings: response.totalPotentialSavings,
        summary: response.summary
      });

      setLastFetch(new Date());
      
      if (response.insights?.length > 0) {
        toast({
          title: "AI Insights Updated",
          description: `Found ${response.insights.length} insights and ${response.duplicates?.length || 0} potential duplicates`,
        });
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch AI insights';
      console.error('[AI-INSIGHTS] Error:', err);
      setError(errorMessage);
      
      toast({
        title: "Failed to Load Insights",
        description: errorMessage,
        variant: "destructive",
      });

      // Fallback to empty data
      setData({
        insights: [],
        duplicates: []
      });
    } finally {
      setLoading(false);
    }
  }, [canFetch, toast]);

  // Auto-fetch on mount
  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const refreshInsights = useCallback(() => {
    fetchInsights(true);
  }, [fetchInsights]);

  return {
    data,
    loading,
    error,
    canFetch: canFetch(),
    fetchInsights: refreshInsights,
    lastFetch
  };
};