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
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Download, 
  FileText, 
  Database, 
  Shield, 
  Calendar,
  CheckCircle2,
  Loader2,
  Info
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useAnalytics } from "@/hooks/useAnalytics";

interface DataExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ExportSummary {
  total_subscriptions: number;
  active_subscriptions: number;
  total_monthly_cost: number;
  total_cancellation_attempts: number;
  successful_cancellations: number;
  teams_owned: number;
  team_memberships: number;
  total_reports: number;
  active_integrations: number;
}

const dataCategories = [
  {
    id: 'profile',
    title: 'Profile Information',
    description: 'Personal details, preferences, and account settings',
    icon: <Shield className="h-4 w-4" />,
    included: true,
  },
  {
    id: 'subscriptions',
    title: 'Subscription Records',
    description: 'All your tracked subscriptions with costs and renewal dates',
    icon: <Database className="h-4 w-4" />,
    included: true,
  },
  {
    id: 'notifications',
    title: 'Notification Settings',
    description: 'Email and in-app notification preferences',
    icon: <FileText className="h-4 w-4" />,
    included: true,
  },
  {
    id: 'privacy',
    title: 'Privacy Settings',
    description: 'Data collection and sharing preferences',
    icon: <Shield className="h-4 w-4" />,
    included: true,
  },
  {
    id: 'teams',
    title: 'Team Data',
    description: 'Team memberships and owned teams',
    icon: <Database className="h-4 w-4" />,
    included: true,
  },
  {
    id: 'reports',
    title: 'Reports & Analytics',
    description: 'Generated reports and usage analytics',
    icon: <FileText className="h-4 w-4" />,
    included: true,
  },
];

export function DataExportDialog({ open, onOpenChange }: DataExportDialogProps) {
  const [loading, setLoading] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportSummary, setExportSummary] = useState<ExportSummary | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { trackFeatureUsage } = useAnalytics();

  const handleExportData = async () => {
    if (!user) return;
    
    setLoading(true);
    setExportProgress(0);
    
    try {
      trackFeatureUsage("gdpr_compliance", "data_export_started");
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const { data, error } = await supabase.functions.invoke('export-user-data', {
        method: 'GET'
      });

      clearInterval(progressInterval);
      setExportProgress(100);

      if (error) throw error;

      // Create downloadable JSON file
      const exportJson = JSON.stringify(data, null, 2);
      const blob = new Blob([exportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setExportSummary(data.summary);

      toast({
        title: "Data export completed",
        description: "Your personal data is ready for download.",
      });

      trackFeatureUsage("gdpr_compliance", "data_export_completed", {
        total_records: Object.values(data.summary || {}).reduce((a: number, b: number) => a + b, 0)
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: "Unable to export your data. Please try again later.",
        variant: "destructive",
      });
      trackFeatureUsage("gdpr_compliance", "data_export_failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `subguard-data-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    trackFeatureUsage("gdpr_compliance", "data_downloaded");
    
    toast({
      title: "Download started",
      description: "Your data export file is being downloaded.",
    });
  };

  const handleClose = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setExportSummary(null);
    setExportProgress(0);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Your Data
          </DialogTitle>
          <DialogDescription>
            Download a complete copy of your personal data stored in SubGuard. This includes all information associated with your account in JSON format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Your data export will comply with GDPR requirements and include all personal information we have stored about you.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <h4 className="font-medium">Data Categories Included:</h4>
            <div className="grid gap-2">
              {dataCategories.map((category) => (
                <div key={category.id} className="flex items-center gap-3 p-3 rounded-lg border">
                  {category.icon}
                  <div className="flex-1">
                    <div className="font-medium text-sm">{category.title}</div>
                    <div className="text-xs text-muted-foreground">{category.description}</div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </div>
              ))}
            </div>
          </div>

          {exportSummary && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Export Summary</CardTitle>
                <CardDescription>Overview of your exported data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-medium">Subscriptions</div>
                    <div className="text-2xl font-bold">{exportSummary.total_subscriptions}</div>
                    <div className="text-xs text-muted-foreground">
                      {exportSummary.active_subscriptions} active
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">Monthly Cost</div>
                    <div className="text-2xl font-bold">${exportSummary.total_monthly_cost.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">
                      Active subscriptions
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">Teams</div>
                    <div className="text-2xl font-bold">{exportSummary.teams_owned + exportSummary.team_memberships}</div>
                    <div className="text-xs text-muted-foreground">
                      {exportSummary.teams_owned} owned, {exportSummary.team_memberships} member
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">Reports</div>
                    <div className="text-2xl font-bold">{exportSummary.total_reports}</div>
                    <div className="text-xs text-muted-foreground">
                      Generated reports
                    </div>
                  </div>
                </div>
                
                <div className="pt-2 border-t">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>Exported on {new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {loading && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing your data export...
              </div>
              <Progress value={exportProgress} className="h-2" />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              {downloadUrl ? 'Close' : 'Cancel'}
            </Button>
            
            {downloadUrl ? (
              <Button onClick={handleDownload} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                Download Export
              </Button>
            ) : (
              <Button 
                onClick={handleExportData} 
                disabled={loading}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Start Export
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}