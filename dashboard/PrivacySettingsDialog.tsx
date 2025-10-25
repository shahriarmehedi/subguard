import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePrivacySettings, type PrivacySettings } from '@/hooks/usePrivacySettings';
import { Shield, Database, Cookie, Mail, Share2, Eye, Clock } from 'lucide-react';

interface PrivacySettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PrivacySettingsDialog: React.FC<PrivacySettingsDialogProps> = ({ 
  open, 
  onOpenChange 
}) => {
  const { settings: globalSettings, updateSettings, loading, saving } = usePrivacySettings();
  const [localSettings, setLocalSettings] = useState<PrivacySettings>(globalSettings);

  useEffect(() => {
    setLocalSettings(globalSettings);
  }, [globalSettings]);

  const handleSave = async () => {
    const success = await updateSettings(localSettings);
    if (success) {
      onOpenChange(false);
    }
  };

  const handleToggle = (key: keyof PrivacySettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleQuickMode = (mode: 'minimal' | 'balanced' | 'full') => {
    const modes = {
      minimal: {
        analytics_enabled: false,
        performance_monitoring_enabled: false,
        crash_reporting_enabled: true,
        analytics_cookies_enabled: false,
        marketing_cookies_enabled: false,
        marketing_emails_enabled: false,
        surveys_enabled: false,
        analytics_partners_enabled: false,
        activity_sharing_enabled: false,
        usage_statistics_enabled: false,
      },
      balanced: {
        analytics_enabled: true,
        performance_monitoring_enabled: true,
        crash_reporting_enabled: true,
        analytics_cookies_enabled: true,
        marketing_cookies_enabled: false,
        marketing_emails_enabled: false,
        surveys_enabled: false,
        analytics_partners_enabled: false,
        activity_sharing_enabled: false,
        usage_statistics_enabled: true,
      },
      full: {
        analytics_enabled: true,
        performance_monitoring_enabled: true,
        crash_reporting_enabled: true,
        analytics_cookies_enabled: true,
        marketing_cookies_enabled: true,
        marketing_emails_enabled: true,
        surveys_enabled: true,
        analytics_partners_enabled: true,
        activity_sharing_enabled: true,
        usage_statistics_enabled: true,
      }
    };

    setLocalSettings(prev => ({ ...prev, ...modes[mode] }));
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Privacy Settings</DialogTitle>
            <DialogDescription>Loading your privacy preferences...</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy Settings
          </DialogTitle>
          <DialogDescription>
            Control how your data is collected, used, and shared. Your privacy is important to us.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Quick Privacy Modes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Privacy Modes</CardTitle>
              <CardDescription className="text-xs">
                Choose a privacy level or customize individual settings below
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleQuickMode('minimal')}
                >
                  Minimal
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleQuickMode('balanced')}
                >
                  Balanced
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleQuickMode('full')}
                >
                  Full Features
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Data Collection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Database className="h-4 w-4" />
                Data Collection
              </CardTitle>
              <CardDescription className="text-xs">
                Control what data we collect to improve our services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics">Analytics & Usage Data</Label>
                  <p className="text-xs text-muted-foreground">
                    Help us understand how you use our app
                  </p>
                </div>
                <Switch
                  id="analytics"
                  checked={localSettings.analytics_enabled}
                  onCheckedChange={(checked) => handleToggle('analytics_enabled', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="performance">Performance Monitoring</Label>
                  <p className="text-xs text-muted-foreground">
                    Monitor app performance and loading times
                  </p>
                </div>
                <Switch
                  id="performance"
                  checked={localSettings.performance_monitoring_enabled}
                  onCheckedChange={(checked) => handleToggle('performance_monitoring_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="crash">Crash Reporting</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically report crashes to help us fix issues
                  </p>
                </div>
                <Switch
                  id="crash"
                  checked={localSettings.crash_reporting_enabled}
                  onCheckedChange={(checked) => handleToggle('crash_reporting_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Cookie Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Cookie className="h-4 w-4" />
                Cookie Preferences
              </CardTitle>
              <CardDescription className="text-xs">
                Manage how cookies are used on our website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Essential Cookies</Label>
                  <p className="text-xs text-muted-foreground">
                    Required for the website to function properly
                  </p>
                </div>
                <Switch checked={true} disabled />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="functional-cookies">Functional Cookies</Label>
                  <p className="text-xs text-muted-foreground">
                    Remember your preferences and settings
                  </p>
                </div>
                <Switch
                  id="functional-cookies"
                  checked={localSettings.functional_cookies_enabled}
                  onCheckedChange={(checked) => handleToggle('functional_cookies_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics-cookies">Analytics Cookies</Label>
                  <p className="text-xs text-muted-foreground">
                    Help us understand how visitors interact with our website
                  </p>
                </div>
                <Switch
                  id="analytics-cookies"
                  checked={localSettings.analytics_cookies_enabled}
                  onCheckedChange={(checked) => handleToggle('analytics_cookies_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-cookies">Marketing Cookies</Label>
                  <p className="text-xs text-muted-foreground">
                    Used to track visitors for advertising purposes
                  </p>
                </div>
                <Switch
                  id="marketing-cookies"
                  checked={localSettings.marketing_cookies_enabled}
                  onCheckedChange={(checked) => handleToggle('marketing_cookies_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Communication Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4" />
                Communication Preferences
              </CardTitle>
              <CardDescription className="text-xs">
                Choose what emails and notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-emails">Marketing Emails</Label>
                  <p className="text-xs text-muted-foreground">
                    Promotional offers and product news
                  </p>
                </div>
                <Switch
                  id="marketing-emails"
                  checked={localSettings.marketing_emails_enabled}
                  onCheckedChange={(checked) => handleToggle('marketing_emails_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="product-updates">Product Updates</Label>
                  <p className="text-xs text-muted-foreground">
                    New features and important announcements
                  </p>
                </div>
                <Switch
                  id="product-updates"
                  checked={localSettings.product_updates_enabled}
                  onCheckedChange={(checked) => handleToggle('product_updates_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Security Alerts</Label>
                  <p className="text-xs text-muted-foreground">
                    Important security notifications (required)
                  </p>
                </div>
                <Switch checked={true} disabled />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="surveys">Surveys & Feedback</Label>
                  <p className="text-xs text-muted-foreground">
                    Requests for feedback to improve our service
                  </p>
                </div>
                <Switch
                  id="surveys"
                  checked={localSettings.surveys_enabled}
                  onCheckedChange={(checked) => handleToggle('surveys_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Sharing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Share2 className="h-4 w-4" />
                Data Sharing
              </CardTitle>
              <CardDescription className="text-xs">
                Control how your data is shared with third parties
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="third-party">Third-party Integrations</Label>
                  <p className="text-xs text-muted-foreground">
                    Share data with connected services you authorize
                  </p>
                </div>
                <Switch
                  id="third-party"
                  checked={localSettings.third_party_integrations_enabled}
                  onCheckedChange={(checked) => handleToggle('third_party_integrations_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics-partners">Analytics Partners</Label>
                  <p className="text-xs text-muted-foreground">
                    Share aggregated data with analytics providers
                  </p>
                </div>
                <Switch
                  id="analytics-partners"
                  checked={localSettings.analytics_partners_enabled}
                  onCheckedChange={(checked) => handleToggle('analytics_partners_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="service-providers">Service Providers</Label>
                  <p className="text-xs text-muted-foreground">
                    Share data with essential service providers (hosting, payment)
                  </p>
                </div>
                <Switch
                  id="service-providers"
                  checked={localSettings.service_providers_enabled}
                  onCheckedChange={(checked) => handleToggle('service_providers_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Account Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4" />
                Account Visibility
              </CardTitle>
              <CardDescription className="text-xs">
                Control who can see your profile and activity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-visibility">Profile Visibility</Label>
                <Select
                  value={localSettings.profile_visibility}
                  onValueChange={(value) => handleToggle('profile_visibility', value as 'public' | 'private' | 'team_only')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="team_only">Team Only</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Who can view your profile information
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="activity-sharing">Activity Sharing</Label>
                  <p className="text-xs text-muted-foreground">
                    Share your activity with team members
                  </p>
                </div>
                <Switch
                  id="activity-sharing"
                  checked={localSettings.activity_sharing_enabled}
                  onCheckedChange={(checked) => handleToggle('activity_sharing_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="usage-stats">Usage Statistics</Label>
                  <p className="text-xs text-muted-foreground">
                    Include your data in anonymized usage statistics
                  </p>
                </div>
                <Switch
                  id="usage-stats"
                  checked={localSettings.usage_statistics_enabled}
                  onCheckedChange={(checked) => handleToggle('usage_statistics_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Retention */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4" />
                Data Retention
              </CardTitle>
              <CardDescription className="text-xs">
                Control how long your data is stored
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-delete">Auto-delete Inactive Data</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically delete old, unused data
                  </p>
                </div>
                <Switch
                  id="auto-delete"
                  checked={localSettings.auto_delete_inactive_data}
                  onCheckedChange={(checked) => handleToggle('auto_delete_inactive_data', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="retention-period">Data Retention Period</Label>
                <Select
                  value={localSettings.data_retention_months.toString()}
                  onValueChange={(value) => handleToggle('data_retention_months', parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6">6 months</SelectItem>
                    <SelectItem value="12">1 year</SelectItem>
                    <SelectItem value="24">2 years</SelectItem>
                    <SelectItem value="36">3 years</SelectItem>
                    <SelectItem value="60">5 years</SelectItem>
                    <SelectItem value="120">10 years</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  How long to keep your data before automatic deletion
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Privacy Settings'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};