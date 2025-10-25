import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Mail, Smartphone, Clock, AlertCircle } from "lucide-react";
import { useNotificationSettings, NotificationSettings } from "@/hooks/useNotificationSettings";

interface NotificationSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NotificationSettingsDialog = ({ open, onOpenChange }: NotificationSettingsDialogProps) => {
  const { settings, saving, updateSettings } = useNotificationSettings();
  const [localSettings, setLocalSettings] = useState<NotificationSettings>(settings);

  // Update local settings when hook settings change
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSave = async () => {
    const success = await updateSettings(localSettings);
    if (success) {
      onOpenChange(false);
    }
  };

  const handleToggle = (key: keyof NotificationSettings, value: boolean | string) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[425px] sm:max-w-md max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            Renewal Alert Settings
          </DialogTitle>
          <DialogDescription>
            Configure when and how you want to be notified about upcoming subscription renewals.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Email Notifications Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium">Email Notifications</h4>
            </div>
            
            <div className="space-y-3 ml-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm">7 days before renewal</Label>
                  <p className="text-xs text-muted-foreground">Get notified a week in advance</p>
                </div>
                <Switch
                  checked={localSettings.email_7_days_enabled}
                  onCheckedChange={(checked) => handleToggle('email_7_days_enabled', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm">24 hours before renewal</Label>
                  <p className="text-xs text-muted-foreground">Final reminder before charging</p>
                </div>
                <Switch
                  checked={localSettings.email_24_hours_enabled}
                  onCheckedChange={(checked) => handleToggle('email_24_hours_enabled', checked)}
                />
              </div>
            </div>

            <div className="ml-6">
              <Label htmlFor="email-override" className="text-sm">Custom email address (optional)</Label>
              <Input
                id="email-override"
                placeholder="Use different email for alerts"
                value={localSettings.email_address_override || ''}
                onChange={(e) => handleToggle('email_address_override', e.target.value)}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave blank to use your account email
              </p>
            </div>
          </div>

          <Separator />

          {/* In-App Notifications Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium">In-App Notifications</h4>
            </div>
            
            <div className="space-y-3 ml-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm">7 days before renewal</Label>
                  <p className="text-xs text-muted-foreground">Show dashboard alerts</p>
                </div>
                <Switch
                  checked={localSettings.in_app_7_days_enabled}
                  onCheckedChange={(checked) => handleToggle('in_app_7_days_enabled', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm">24 hours before renewal</Label>
                  <p className="text-xs text-muted-foreground">Urgent dashboard notifications</p>
                </div>
                <Switch
                  checked={localSettings.in_app_24_hours_enabled}
                  onCheckedChange={(checked) => handleToggle('in_app_24_hours_enabled', checked)}
                />
              </div>
            </div>
          </div>

          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div className="text-sm">
                <p className="font-medium">How it works</p>
                <p className="text-muted-foreground text-xs mt-1">
                  Notifications are sent automatically based on renewal dates. 
                  You can disable any type of alert you don't want to receive.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving} className="w-full sm:w-auto touch-target">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto touch-target">
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};