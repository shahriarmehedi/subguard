import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { NotificationSettingsDialog } from '@/components/dashboard/NotificationSettingsDialog';
import { PrivacySettingsDialog } from '@/components/dashboard/PrivacySettingsDialog';
import { DeleteAccountDialog } from '@/components/dashboard/DeleteAccountDialog';
import { ViewUsageDialog } from '@/components/dashboard/ViewUsageDialog';
import { supabase } from "@/integrations/supabase/client";
import { authUtils } from "@/shared/auth";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { User, Bell, Shield, Palette, Database, CreditCard, Mail, Phone, Globe, Download, Loader2 } from "lucide-react";

export const SettingsPage = () => {
  const { toast } = useToast();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { settings, loading, saving, updateSettings } = useNotificationSettings();
  const [isExporting, setIsExporting] = useState(false);
  const [isNotificationDialogOpen, setIsNotificationDialogOpen] = useState(false);
  const [isPrivacyDialogOpen, setIsPrivacyDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewUsageDialogOpen, setIsViewUsageDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleNotificationToggle = async (type: string, enabled: boolean) => {
    if (!settings) return;
    
    const updatedSettings = {
      ...settings,
      [type]: enabled
    };
    
    await updateSettings(updatedSettings);
  };

  const handleSaveProfile = () => {
    toast({
      title: "Profile Updated",
      description: "Your profile information has been saved successfully.",
    });
  };

  const handleChangePassword = () => {
    toast({
      title: "Password Updated",
      description: "Your password has been changed successfully.",
    });
  };

  const handleExportData = async () => {
    setIsExporting(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('export-user-data');
      
      if (error) {
        throw error;
      }

      // Create downloadable files
      const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { 
        type: 'application/json' 
      });
      
      // Create CSV for subscriptions data
      let csvContent = "data:text/csv;charset=utf-8,";
      if (data.subscriptions && data.subscriptions.length > 0) {
        const headers = Object.keys(data.subscriptions[0]).join(',');
        csvContent += headers + '\n';
        
        data.subscriptions.forEach((sub: any) => {
          const values = Object.values(sub).map(val => 
            typeof val === 'string' && val.includes(',') ? `"${val}"` : val
          ).join(',');
          csvContent += values + '\n';
        });
      }

      // Download JSON file
      const jsonUrl = URL.createObjectURL(jsonBlob);
      const jsonLink = document.createElement('a');
      jsonLink.href = jsonUrl;
      jsonLink.download = `subguard-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(jsonLink);
      jsonLink.click();
      document.body.removeChild(jsonLink);
      URL.revokeObjectURL(jsonUrl);

      // Download CSV file if subscriptions exist
      if (data.subscriptions && data.subscriptions.length > 0) {
        const csvBlob = new Blob([csvContent], { type: 'text/csv' });
        const csvUrl = URL.createObjectURL(csvBlob);
        const csvLink = document.createElement('a');
        csvLink.href = csvUrl;
        csvLink.download = `subguard-subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(csvLink);
        csvLink.click();
        document.body.removeChild(csvLink);
        URL.revokeObjectURL(csvUrl);
      }

      toast({
        title: "Data Export Complete",
        description: `Successfully exported your data. ${data.summary?.total_subscriptions || 0} subscriptions included.`,
      });
      
    } catch (error: any) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: error.message || "Failed to export your data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async (confirmationText: string) => {
    setIsDeleting(true);
    
    try {
      const { error } = await authUtils.deleteAccount(confirmationText);
      
      if (error) {
        throw error;
      }

      toast({
        title: "Account Deleted",
        description: "Your account has been permanently deleted.",
      });

      // Sign out and redirect to login
      await signOut();
      navigate('/auth');
      
    } catch (error: any) {
      console.error('Delete account error:', error);
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete your account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-zinc-900">Settings</h1>
            <p className="text-zinc-600 mt-2">Manage your account preferences and application settings</p>
          </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Account Settings */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Account Information</CardTitle>
                    </div>
                    <CardDescription>
                      Manage your personal information and contact details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input id="fullName" placeholder="Enter your full name" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" placeholder="your@email.com" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" type="tel" placeholder="+1 (555) 123-4567" />
                    </div>
                    <Button onClick={handleSaveProfile} className="w-full">
                      Save Profile
                    </Button>
                  </CardContent>
                </Card>

                {/* Notification Settings */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Notification Preferences</CardTitle>
                    </div>
                    <CardDescription>
                      Control how you receive subscription renewal alerts
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {loading ? (
                      <div className="space-y-4">
                        <div className="h-4 bg-zinc-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-zinc-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-zinc-200 rounded animate-pulse"></div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-zinc-500" />
                              <Label htmlFor="email7day">7-day email reminders</Label>
                            </div>
                            <Switch
                              id="email7day"
                              checked={settings?.email_7_days_enabled || false}
                              onCheckedChange={(checked) => handleNotificationToggle('email_7_days_enabled', checked)}
                              disabled={saving}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-zinc-500" />
                              <Label htmlFor="email1day">24-hour email reminders</Label>
                            </div>
                            <Switch
                              id="email1day"
                              checked={settings?.email_24_hours_enabled || false}
                              onCheckedChange={(checked) => handleNotificationToggle('email_24_hours_enabled', checked)}
                              disabled={saving}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Bell className="w-4 h-4 text-zinc-500" />
                              <Label htmlFor="inapp7day">7-day in-app alerts</Label>
                            </div>
                            <Switch
                              id="inapp7day"
                              checked={settings?.in_app_7_days_enabled || false}
                              onCheckedChange={(checked) => handleNotificationToggle('in_app_7_days_enabled', checked)}
                              disabled={saving}
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Bell className="w-4 h-4 text-zinc-500" />
                              <Label htmlFor="inapp1day">24-hour in-app alerts</Label>
                            </div>
                            <Switch
                              id="inapp1day"
                              checked={settings?.in_app_24_hours_enabled || false}
                              onCheckedChange={(checked) => handleNotificationToggle('in_app_24_hours_enabled', checked)}
                              disabled={saving}
                            />
                          </div>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                          <Label htmlFor="emailOverride">Custom Email (Optional)</Label>
                          <Input
                            id="emailOverride"
                            type="email"
                            placeholder="alternative@email.com"
                            value={settings?.email_address_override || ''}
                            onChange={(e) => {
                              if (settings) {
                                updateSettings({
                                  ...settings,
                                  email_address_override: e.target.value
                                });
                              }
                            }}
                          />
                          <p className="text-xs text-zinc-500">
                            If specified, renewal alerts will be sent to this email instead
                          </p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Security Settings */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Security</CardTitle>
                    </div>
                    <CardDescription>
                      Manage your password and security preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input id="currentPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" />
                    </div>
                    <Button onClick={handleChangePassword} className="w-full">
                      Change Password
                    </Button>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Two-Factor Authentication</Label>
                        <p className="text-sm text-zinc-500">Add an extra layer of security</p>
                      </div>
                      <Badge variant="outline">Not Enabled</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Preferences */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Palette className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Preferences</CardTitle>
                    </div>
                    <CardDescription>
                      Customize your application experience
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Dark Mode</Label>
                        <p className="text-sm text-zinc-500">Switch to dark theme</p>
                      </div>
                      <Switch />
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Input id="timezone" value="UTC-08:00 (Pacific)" readOnly />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Language</Label>
                      <Input id="language" value="English (US)" readOnly />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-zinc-500">Receive marketing emails</p>
                      </div>
                      <Switch />
                    </div>
                  </CardContent>
                </Card>

                {/* Data & Privacy */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Data & Privacy</CardTitle>
                    </div>
                    <CardDescription>
                      Manage your data and privacy settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={handleExportData}
                      disabled={isExporting}
                    >
                      {isExporting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      {isExporting ? 'Exporting...' : 'Export Your Data'}
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setIsPrivacyDialogOpen(true)}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Privacy Settings
                    </Button>
                    <Separator />
                    <Button 
                      variant="destructive" 
                      className="w-full"
                      onClick={() => setIsDeleteDialogOpen(true)}
                    >
                      Delete Account
                    </Button>
                    <p className="text-xs text-zinc-500">
                      This action cannot be undone. All your data will be permanently deleted.
                    </p>
                  </CardContent>
                </Card>

                {/* Billing Settings */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-zinc-600" />
                      <CardTitle>Billing & Subscription</CardTitle>
                    </div>
                    <CardDescription>
                      Manage your subscription and billing information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Current Plan</Label>
                        <p className="text-sm text-zinc-500">Professional Plan</p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                    <Separator />
                    <Button variant="outline" className="w-full" onClick={() => window.open('/billing', '_blank')}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Manage Billing
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setIsViewUsageDialogOpen(true)}
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      View Usage
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            {/* Advanced Dialogs */}
            <NotificationSettingsDialog 
              open={isNotificationDialogOpen}
              onOpenChange={setIsNotificationDialogOpen}
            />
            
            <PrivacySettingsDialog 
              open={isPrivacyDialogOpen} 
              onOpenChange={setIsPrivacyDialogOpen} 
            />
            <DeleteAccountDialog
              open={isDeleteDialogOpen}
              onOpenChange={setIsDeleteDialogOpen}
              onConfirm={handleDeleteAccount}
              loading={isDeleting}
            />
            <ViewUsageDialog
              open={isViewUsageDialogOpen}
              onOpenChange={setIsViewUsageDialogOpen}
            />
          </div>
        </DashboardLayout>
      );
    };

export default SettingsPage;