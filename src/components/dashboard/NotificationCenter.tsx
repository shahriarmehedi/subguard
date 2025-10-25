import { useState } from 'react';
import { Bell, Clock, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useInAppNotifications } from "@/hooks/useInAppNotifications";
import { formatDistanceToNow } from "date-fns";
import { formatCurrency } from "@/lib/utils";

export const NotificationCenter = () => {
  const { notifications, loading, unreadCount, markAsRead } = useInAppNotifications();
  const [open, setOpen] = useState(false);

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen && unreadCount > 0) {
      // Mark as read when opened
      markAsRead();
    }
  };

  const getNotificationIcon = (type: string) => {
    return type === '24_hours' ? (
      <AlertCircle className="h-4 w-4 text-red-500" />
    ) : (
      <Clock className="h-4 w-4 text-blue-500" />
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

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="relative h-9 w-9 p-0"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[90vw] max-w-md p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle className="text-left">Renewal Alerts</SheetTitle>
          <p className="text-sm text-muted-foreground text-left">
            Recent subscription renewal notifications
          </p>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-120px)]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">Loading notifications...</div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <Bell className="h-8 w-8 text-muted-foreground mb-2" />
              <div className="text-sm text-muted-foreground">No notifications yet</div>
              <div className="text-xs text-muted-foreground mt-1">
                You'll see renewal alerts here when they're sent
              </div>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div key={notification.id} className="p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {getNotificationIcon(notification.notification_type)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                          {getNotificationTitle(notification.notification_type)}
                        </p>
                        {notification.notification_type === '24_hours' && (
                          <Badge variant="destructive" className="text-xs">
                            Urgent
                          </Badge>
                        )}
                      </div>
                      
                      {notification.subscription && (
                        <div className="space-y-1">
                          <p className="text-sm text-foreground">
                            {notification.subscription.name}
                          </p>
                          <div className="text-xs text-muted-foreground space-y-0.5">
                            <div>
                              <span className="font-medium">{formatCurrency(notification.subscription.cost)}</span>
                              {' • '}
                              <span>{notification.subscription.vendor}</span>
                            </div>
                            <div>
                              Renews: {formatRenewalDate(notification.subscription.renewal_date)}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.sent_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        {notifications.length > 0 && (
          <div className="border-t p-3">
            <Button variant="ghost" size="sm" className="w-full text-xs">
              Manage Notification Settings
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};