import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useUsageData } from '@/hooks/useUsageData';
import {
  Activity,
  Calendar,
  DollarSign,
  TrendingUp,
  Users,
  Bell,
  FileText,
  Zap,
  RefreshCw,
  Download,
} from 'lucide-react';

interface ViewUsageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ViewUsageDialog: React.FC<ViewUsageDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { data, loading, error, refetch } = useUsageData();

  const handleRefresh = () => {
    refetch();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthScoreBadge = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[80vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Usage Analytics</DialogTitle>
            <DialogDescription>
              Loading your usage data...
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-muted/20 rounded-lg animate-pulse" />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Usage Analytics</DialogTitle>
            <DialogDescription>
              Failed to load usage data
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-6xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                Usage Analytics
              </DialogTitle>
              <DialogDescription className="text-sm">
                Comprehensive overview of your Subguard account usage and activity
              </DialogDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="w-full sm:w-auto touch-target">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </DialogHeader>

        {data && (
          <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{data.subscriptions.total}</p>
                      <p className="text-sm text-muted-foreground">Total Subscriptions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{formatCurrency(data.subscriptions.total_monthly_cost)}</p>
                      <p className="text-sm text-muted-foreground">Monthly Spending</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Bell className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{data.activity.total_notifications}</p>
                      <p className="text-sm text-muted-foreground">Notifications Sent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className={`text-2xl font-bold ${getHealthScoreColor(data.insights.health_score)}`}>
                        {data.insights.health_score}
                      </p>
                      <p className="text-sm text-muted-foreground">Health Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Account Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Account Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Account Age</span>
                    <Badge variant="outline">{data.account.age_days} days</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Profile Completeness</span>
                      <span className="text-sm font-medium">{data.account.profile_completeness}%</span>
                    </div>
                    <Progress value={data.account.profile_completeness} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Onboarding Status</span>
                    <Badge variant={data.account.onboarding_completed ? "default" : "secondary"}>
                      {data.account.onboarding_completed ? "Complete" : "Pending"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Account Health</span>
                      <Badge variant="outline" className={getHealthScoreColor(data.insights.health_score)}>
                        {getHealthScoreBadge(data.insights.health_score)}
                      </Badge>
                    </div>
                    <Progress value={data.insights.health_score} />
                  </div>
                </CardContent>
              </Card>

              {/* Subscription Analytics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Subscription Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Subscriptions</span>
                    <Badge>{data.subscriptions.active}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Categories Tracked</span>
                    <Badge variant="outline">{data.subscriptions.categories}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Cost</span>
                    <span className="font-medium">{formatCurrency(data.insights.avg_cost_per_subscription)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Annual Projection</span>
                    <span className="font-medium text-orange-600">
                      {formatCurrency(data.insights.potential_annual_cost)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Recent Additions (30 days)</span>
                    <Badge variant="secondary">{data.subscriptions.recent_additions}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Upcoming Renewals</span>
                    <Badge variant="destructive">{data.subscriptions.upcoming_renewals}</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Feature Usage
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Total Notifications</span>
                    </div>
                    <Badge variant="outline">{data.activity.total_notifications}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Recent Alerts (30d)</span>
                    </div>
                    <Badge>{data.activity.recent_notifications}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Reports Generated</span>
                    </div>
                    <Badge variant="outline">{data.activity.total_reports}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Active Integrations</span>
                    </div>
                    <Badge>{data.activity.active_integrations}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Notification Settings</span>
                    </div>
                    <Badge variant={data.activity.notification_settings_configured ? "default" : "secondary"}>
                      {data.activity.notification_settings_configured ? "Configured" : "Default"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Most Expensive Subscription & Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Key Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.subscriptions.most_expensive && (
                    <>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Most Expensive Subscription</p>
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <p className="font-medium">{data.subscriptions.most_expensive.name}</p>
                          <p className="text-sm text-muted-foreground">{data.subscriptions.most_expensive.vendor}</p>
                          <p className="text-lg font-bold text-orange-600">
                            {formatCurrency(data.subscriptions.most_expensive.cost)}
                          </p>
                        </div>
                      </div>
                      <Separator />
                    </>
                  )}
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Monthly Spend Tracking</span>
                      <Badge variant="default">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Renewal Monitoring</span>
                      <Badge variant="default">Enabled</Badge>
                    </div>
                    {data.subscriptions.upcoming_renewals > 0 && (
                      <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <p className="text-sm font-medium text-orange-800">
                          {data.subscriptions.upcoming_renewals} renewals coming up in the next 30 days
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Category Distribution */}
            {data.subscriptions.category_distribution.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Subscription Categories
                  </CardTitle>
                  <CardDescription>
                    Breakdown of your subscriptions by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.subscriptions.category_distribution.map((category, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div>
                          <p className="font-medium">{category.category || 'Uncategorized'}</p>
                          <p className="text-sm text-muted-foreground">
                            {category.count} subscription{category.count !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(category.cost)}</p>
                          <p className="text-sm text-muted-foreground">per month</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};