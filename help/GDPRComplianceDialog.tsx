import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  Download, 
  Trash2, 
  Eye, 
  Clock, 
  CheckCircle2,
  FileText,
  Scale,
  Users,
  Database
} from "lucide-react";
import { DataExportDialog } from './DataExportDialog';
import { DeleteAccountDialog } from '../dashboard/DeleteAccountDialog';
import { PrivacySettingsDialog } from '../dashboard/PrivacySettingsDialog';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useAnalytics } from "@/hooks/useAnalytics";

interface GDPRComplianceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GDPRComplianceDialog({ open, onOpenChange }: GDPRComplianceDialogProps) {
  const [showDataExport, setShowDataExport] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { trackFeatureUsage } = useAnalytics();

  React.useEffect(() => {
    if (open) {
      trackFeatureUsage("gdpr_compliance", "dialog_opened");
    }
  }, [open, trackFeatureUsage]);

  const handleDeleteAccount = async (confirmationText: string) => {
    if (!user || confirmationText !== 'DELETE') return;
    
    setDeletingAccount(true);
    
    try {
      const { error } = await supabase.functions.invoke('delete-user-account', {
        body: { confirmationText }
      });

      if (error) throw error;

      toast({
        title: "Account deleted successfully",
        description: "Your account and all associated data have been permanently deleted.",
      });

      trackFeatureUsage("gdpr_compliance", "account_deleted");
      
      // The user will be automatically logged out by the auth system
      onOpenChange(false);
    } catch (error) {
      console.error("Delete account error:", error);
      toast({
        title: "Failed to delete account",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setDeletingAccount(false);
    }
  };

  const gdprRights = [
    {
      title: "Right to Access",
      description: "You have the right to know what personal data we process about you",
      icon: <Eye className="h-5 w-5" />,
      actions: [
        {
          label: "Export My Data",
          action: () => setShowDataExport(true),
          variant: "default" as const,
        }
      ]
    },
    {
      title: "Right to Rectification", 
      description: "You can update and correct your personal information",
      icon: <FileText className="h-5 w-5" />,
      actions: [
        {
          label: "Update Profile",
          action: () => window.location.href = "/settings",
          variant: "outline" as const,
        }
      ]
    },
    {
      title: "Right to Erasure",
      description: "You can request deletion of your personal data",
      icon: <Trash2 className="h-5 w-5" />,
      actions: [
        {
          label: "Delete Account",
          action: () => setShowDeleteAccount(true),
          variant: "destructive" as const,
        }
      ]
    },
    {
      title: "Right to Object",
      description: "Control how your data is processed and shared",
      icon: <Shield className="h-5 w-5" />,
      actions: [
        {
          label: "Privacy Settings",
          action: () => setShowPrivacySettings(true),
          variant: "outline" as const,
        }
      ]
    }
  ];

  const dataRetentionPolicies = [
    {
      category: "Account Data",
      retention: "As long as account is active",
      description: "Profile information, settings, and preferences"
    },
    {
      category: "Subscription Data",
      retention: "2 years after deletion",
      description: "Subscription records and billing history"
    },
    {
      category: "Analytics Data",
      retention: "26 months",
      description: "Anonymized usage statistics and performance data"
    },
    {
      category: "Support Data",
      retention: "3 years",
      description: "Support tickets, communications, and resolution history"
    },
    {
      category: "Audit Logs",
      retention: "7 years",
      description: "Security logs and compliance records (anonymized)"
    }
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              GDPR Compliance & Data Rights
            </DialogTitle>
            <DialogDescription>
              Manage your personal data and understand your rights under the General Data Protection Regulation (GDPR).
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="rights" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="rights">Your Rights</TabsTrigger>
              <TabsTrigger value="retention">Data Retention</TabsTrigger>
              <TabsTrigger value="processing">Data Processing</TabsTrigger>
            </TabsList>

            <TabsContent value="rights" className="space-y-4">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Under GDPR, you have several rights regarding your personal data. Here's how you can exercise them.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4">
                {gdprRights.map((right, index) => (
                  <Card key={index}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        {right.icon}
                        <div className="space-y-1">
                          <CardTitle className="text-base">{right.title}</CardTitle>
                          <CardDescription>{right.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        {right.actions.map((action, actionIndex) => (
                          <Button
                            key={actionIndex}
                            variant={action.variant}
                            size="sm"
                            onClick={action.action}
                          >
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="retention" className="space-y-4">
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  We retain your data only for as long as necessary to provide our services and comply with legal obligations.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                {dataRetentionPolicies.map((policy, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="font-medium">{policy.category}</div>
                          <div className="text-sm text-muted-foreground">{policy.description}</div>
                        </div>
                        <Badge variant="outline" className="ml-4">
                          {policy.retention}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Automated Data Cleanup
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    We automatically delete or anonymize data that exceeds our retention periods. You can also configure automatic cleanup in your privacy settings.
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowPrivacySettings(true)}
                  >
                    Configure Auto-Cleanup
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="processing" className="space-y-4">
              <Alert>
                <Database className="h-4 w-4" />
                <AlertDescription>
                  We process your data based on legitimate interests, contractual necessity, and your consent where required.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Legal Basis for Processing</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Contract Performance</Badge>
                        <span className="text-sm">Subscription tracking, billing, core app functionality</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Legitimate Interest</Badge>
                        <span className="text-sm">Service improvements, security, fraud prevention</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Consent</Badge>
                        <span className="text-sm">Marketing communications, analytics cookies</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Legal Obligation</Badge>
                        <span className="text-sm">Tax records, audit trails, compliance</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Data Sharing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      We only share your data with trusted service providers who help us deliver our services, and only when necessary.
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Cloud Infrastructure (AWS)</span>
                        <Badge variant="outline">Data Processing Agreement</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Payment Processing (Stripe)</span>
                        <Badge variant="outline">Data Processing Agreement</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Email Service (Resend)</span>
                        <Badge variant="outline">Data Processing Agreement</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">International Transfers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Your data may be processed in countries outside the EU. We ensure adequate protection through Standard Contractual Clauses and adequacy decisions.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <DataExportDialog
        open={showDataExport}
        onOpenChange={setShowDataExport}
      />

      <DeleteAccountDialog
        open={showDeleteAccount}
        onOpenChange={setShowDeleteAccount}
        onConfirm={handleDeleteAccount}
        loading={deletingAccount}
      />

      <PrivacySettingsDialog
        open={showPrivacySettings}
        onOpenChange={setShowPrivacySettings}
      />
    </>
  );
}