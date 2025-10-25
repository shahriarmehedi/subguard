import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertTriangle, TrendingUp, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-skeleton";
import { useAIInsights } from "@/hooks/useAIInsights";

const AIInsights = () => {
  const { data, loading, error, fetchInsights, canFetch, lastFetch } = useAIInsights();

  const getIconForType = (type: string) => {
    switch (type) {
      case 'success':
        return CheckCircle2;
      case 'warning':
        return AlertTriangle;
      default:
        return TrendingUp;
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* AI Insights */}
      <Card className="lg:col-span-2 bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-zinc-900 tracking-tight">
              AI Insights
            </CardTitle>
            <div className="flex items-center gap-2">
              {lastFetch && (
                <span className="text-xs text-zinc-500">
                  Updated {lastFetch.toLocaleTimeString()}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchInsights}
                disabled={loading || !canFetch}
                className="h-8 w-8 p-0 touch-manipulation"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 md:p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">Failed to load AI insights: {error}</p>
            </div>
          )}
          
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="default" className="mr-3" />
              <span className="text-sm text-zinc-600">Analyzing your subscriptions...</span>
            </div>
          ) : data.insights.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-sm text-zinc-600 mb-2">No insights available yet</p>
              <p className="text-xs text-zinc-500">
                {data.summary || "Add some subscriptions to get AI-powered optimization suggestions"}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.insights.map((insight, index) => {
                const IconComponent = getIconForType(insight.type);
                return (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-zinc-50/50 hover:bg-zinc-50 transition-colors">
                    <div className={`p-1.5 rounded-md flex items-center justify-center ${
                      insight.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                      insight.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-zinc-900">{insight.title}</div>
                      <div className="text-xs text-zinc-600 mt-0.5">{insight.description}</div>
                      <button className="text-xs text-indigo-600 hover:text-indigo-700 mt-1 font-medium">
                        {insight.action}
                      </button>
                    </div>
                  </div>
                );
              })}
              
              {data.totalPotentialSavings && (
                <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">
                      Total Potential Savings: {data.totalPotentialSavings}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Potential Duplicates */}
      <Card className="bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <CardTitle className="text-xl font-semibold text-zinc-900 tracking-tight">
            Potential Duplicates
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 md:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <LoadingSpinner size="sm" />
            </div>
          ) : data.duplicates.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-sm text-zinc-600 mb-1">No duplicates detected</p>
              <p className="text-xs text-zinc-500">Your subscriptions look optimized!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.duplicates.map((duplicate, index) => (
                <div key={index} className="p-3 rounded-lg bg-zinc-50/50 hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-900 mb-1">
                    {duplicate.services.join(" + ")}
                  </div>
                  <div className="text-xs text-zinc-600 mb-2">{duplicate.overlap}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600 font-medium">Save {duplicate.savings}</span>
                    <button className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                      Compare
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default AIInsights;