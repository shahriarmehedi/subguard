import { useState } from 'react';
import { Bell, Clock, AlertCircle, Settings } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { NotificationSettingsDialog } from "@/components/dashboard/NotificationSettingsDialog";
import { useInAppNotifications } from "@/hooks/useInAppNotifications";
import { formatDistanceToNow } from "date-fns";
import { formatCurrency } from "@/lib/utils";

const RenewalAlerts = () => {
  const { notifications, loading, unreadCount, markAsRead } = useInAppNotifications();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const getNotificationIcon = (type: string) => {
    return type === '24_hours' ? (
      <AlertCircle className="h-5 w-5 text-red-500" />
    ) : (
      <Clock className="h-5 w-5 text-blue-500" />
    );
  };

  const getNotificationTitle = (type: string) => {
    return type === '24_hours' ? 'Renewal Tomorrow!' : 'Renewal Reminder';
  };

  const formatRenewalDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Auto-mark as read when page is viewed
  useState(() => {
    if (unreadCount > 0) {
      markAsRead();
    }
  });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 mb-2">Renewal Alerts</h1>
            <p className="text-zinc-600">Manage your subscription renewal notifications</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setSettingsOpen(true)}
            className="gap-2 h-10 px-4 touch-manipulation"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>

          {/* Notifications Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Recent Notifications
                  </CardTitle>
                  {unreadCount > 0 && (
                    <Badge variant="destructive" className="h-5 px-2 text-xs">
                      {unreadCount} new
                    </Badge>
                  )}
                </div>
              </div>
              <CardDescription>
                Notifications from the last 30 days for upcoming subscription renewals
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-muted-foreground">Loading notifications...</div>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium text-zinc-900 mb-2">No notifications yet</h3>
                  <p className="text-muted-foreground max-w-sm">
                    You'll see renewal alerts here when they're sent. Make sure your notification settings are configured properly.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setSettingsOpen(true)}
                    className="mt-4 gap-2"
                  >
                    <Settings className="h-4 w-4" />
                    Configure Settings
                  </Button>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="divide-y">
                    {notifications.map((notification) => (
                      <div key={notification.id} className="p-6 hover:bg-muted/30 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className="mt-1">
                            {getNotificationIcon(notification.notification_type)}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-medium text-zinc-900">
                                {getNotificationTitle(notification.notification_type)}
                              </h3>
                              {notification.notification_type === '24_hours' && (
                                <Badge variant="destructive" className="text-xs">
                                  Urgent
                                </Badge>
                              )}
                            </div>
                            
                            {notification.subscription && (
                              <div className="space-y-2">
                                <div className="bg-muted/50 rounded-lg p-4">
                                  <h4 className="font-medium text-zinc-900 mb-1">
                                    {notification.subscription.name}
                                  </h4>
                                  <div className="text-sm text-muted-foreground space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span>Cost:</span>
                                       <span className="font-medium text-zinc-900">
                                         {formatCurrency(notification.subscription.cost)}
                                       </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span>Vendor:</span>
                                      <span className="font-medium text-zinc-900">
                                        {notification.subscription.vendor}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span>Renewal Date:</span>
                                      <span className="font-medium text-zinc-900">
                                        {formatRenewalDate(notification.subscription.renewal_date)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                
                                <p className="text-xs text-muted-foreground">
                                  Sent {formatDistanceToNow(new Date(notification.sent_at), { addSuffix: true })}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

      <NotificationSettingsDialog 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen} 
      />
    </DashboardLayout>
  );
};

export default RenewalAlerts;