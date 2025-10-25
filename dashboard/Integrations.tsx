import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { CheckCircle2, Mail, Eye, Timer, TimerReset, AlarmClock, Loader2, Settings2 } from "lucide-react";
import { NotificationSettingsDialog } from "./NotificationSettingsDialog";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";

const Integrations = () => {
  const { toast } = useToast();
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [scanningEmails, setScanningEmails] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  
  // Notification settings hook
  const { settings, loading: settingsLoading, updateSettings } = useNotificationSettings();

  // Check Gmail connection status on component mount
  useEffect(() => {
    checkGmailConnection();
  }, []);

  const checkGmailConnection = async () => {
    try {
      const { data, error } = await supabase
        .from('user_integrations')
        .select('is_active, last_sync_at')
        .eq('integration_type', 'gmail')
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        setGmailConnected(true);
        setLastSyncAt(data.last_sync_at);
      }
    } catch (error) {
      console.error('Error checking Gmail connection:', error);
    }
  };

  const handleGmailConnect = async () => {
    if (gmailConnected) {
      // Disconnect Gmail
      try {
        setGmailLoading(true);
        const { error } = await supabase
          .from('user_integrations')
          .update({ is_active: false })
          .eq('integration_type', 'gmail');

        if (error) throw error;

        setGmailConnected(false);
        setLastSyncAt(null);
        toast({
          title: "Gmail Disconnected",
          description: "Gmail integration has been disconnected successfully.",
        });
      } catch (error) {
        console.error('Error disconnecting Gmail:', error);
        toast({
          title: "Error",
          description: "Failed to disconnect Gmail integration.",
          variant: "destructive",
        });
      } finally {
        setGmailLoading(false);
      }
      return;
    }

    // Connect Gmail
    try {
      setGmailLoading(true);
      
      const { data, error } = await supabase.functions.invoke('gmail-auth', {
        body: { action: 'initiate' }
      });

      if (error) throw error;

      if (data?.authUrl) {
        // Open OAuth popup
        const popup = window.open(
          data.authUrl,
          'gmail-auth',
          'width=500,height=600,scrollbars=yes,resizable=yes'
        );

        // Listen for popup messages
        const messageListener = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;
          
          if (event.data.type === 'GMAIL_AUTH_SUCCESS') {
            popup?.close();
            setGmailConnected(true);
            checkGmailConnection();
            toast({
              title: "Gmail Connected",
              description: "Gmail integration connected successfully! You can now scan for subscriptions.",
            });
            window.removeEventListener('message', messageListener);
          } else if (event.data.type === 'GMAIL_AUTH_ERROR') {
            popup?.close();
            toast({
              title: "Connection Failed",
              description: event.data.error || "Failed to connect Gmail integration.",
              variant: "destructive",
            });
            window.removeEventListener('message', messageListener);
          }
        };

        window.addEventListener('message', messageListener);

        // Check if popup was closed manually
        const checkClosed = setInterval(() => {
          if (popup?.closed) {
            clearInterval(checkClosed);
            window.removeEventListener('message', messageListener);
            setGmailLoading(false);
          }
        }, 1000);
      }
    } catch (error) {
      console.error('Error initiating Gmail OAuth:', error);
      toast({
        title: "Connection Error",
        description: "Failed to initiate Gmail connection.",
        variant: "destructive",
      });
    } finally {
      setGmailLoading(false);
    }
  };

  const handleScanEmails = async () => {
    if (!gmailConnected) {
      toast({
        title: "Gmail Not Connected",
        description: "Please connect your Gmail account first.",
        variant: "destructive",
      });
      return;
    }

    try {
      setScanningEmails(true);
      
      const { data, error } = await supabase.functions.invoke('gmail-scan');

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Email Scan Complete",
          description: data.message,
        });
        
        setLastSyncAt(new Date().toISOString());
        
        // Refresh the page data if subscriptions were added
        if (data.inserted > 0) {
          window.location.reload();
        }
      }
    } catch (error) {
      console.error('Error scanning emails:', error);
      toast({
        title: "Scan Failed",
        description: "Failed to scan emails for subscriptions.",
        variant: "destructive",
      });
    } finally {
      setScanningEmails(false);
    }
  };

  const integrations = [
    {
      name: "Gmail", 
      description: "Parse invoices & renewals",
      logo: "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=100&h=100&fit=crop",
      connected: gmailConnected,
      color: gmailConnected ? "emerald" : "rose",
      action: gmailConnected ? 'scan' : 'connect',
      loading: gmailLoading || scanningEmails,
      lastSync: lastSyncAt
    },
    {
      name: "Stripe",
      description: "Payment processing and subscription billing", 
      logo: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=100&h=100&fit=crop",
      connected: false,
      color: "indigo",
      action: "Connect",
      onClick: () => window.open('/billing', '_blank')
    },
    {
      name: "Tigris DB",
      description: "Secure data layer",
      logo: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=100&h=100&fit=crop", 
      connected: true,
      status: "OK",
      color: "emerald"
    },
    {
      name: "Resend",
      description: "Email reminders",
      logo: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=100&h=100&fit=crop",
      connected: true,
      status: "Connected",
      color: "emerald"
    },
    {
      name: "OpenAI",
      description: "Insights & suggestions", 
      logo: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=100&h=100&fit=crop",
      connected: true,
      status: "OK",
      color: "violet"
    }
  ];

  const onboardingSteps = [
    {
      title: "Sign up with Google",
      description: "Completed",
      completed: true,
      icon: CheckCircle2
    },
    {
      title: "Connect Gmail (optional)",
      description: "Preview works without access",
      completed: false,
      icon: Mail
    },
    {
      title: "Explore demo dashboard", 
      description: "Sample data until you connect",
      completed: false,
      icon: Eye,
      primary: true
    }
  ];

  return (
    <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Connect Accounts */}
      <Card className="bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <CardTitle className="text-xl font-semibold text-zinc-900 tracking-tight">
            Connect Accounts
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 md:p-6">
          <div className="space-y-2.5 md:space-y-3">
            {integrations.map((integration, index) => (
              <div key={index} className="flex items-center justify-between p-3.5 md:p-4 rounded-lg bg-white ring-1 ring-inset ring-zinc-200/60 hover:bg-zinc-50 transition">
                <div className="flex items-center gap-3.5 md:gap-4">
                  <div className={`h-9 w-9 rounded-md flex items-center justify-center ring-1 ring-inset ${
                    integration.color === 'rose' ? 'bg-rose-600/10 text-rose-600 ring-rose-100' :
                    integration.color === 'indigo' ? 'bg-indigo-600/10 text-indigo-600 ring-indigo-200/60' :
                    integration.color === 'emerald' ? 'bg-emerald-600/10 text-emerald-600 ring-emerald-200/60' :
                    integration.color === 'sky' ? 'bg-sky-600/10 text-sky-600 ring-sky-200/60' :
                    'bg-violet-600/10 text-violet-600 ring-violet-200/60'
                  }`}>
                    <img 
                      src={integration.logo} 
                      alt={`${integration.name} logo`} 
                      className="w-5 h-5 rounded"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-900">{integration.name}</div>
                    <div className="text-xs text-zinc-500">{integration.description}</div>
                  </div>
                </div>
                {integration.status ? (
                  <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                    {integration.status}
                  </span>
                ) : integration.connected ? (
                  integration.name === 'Gmail' ? (
                    <Button 
                      size="sm" 
                      onClick={handleScanEmails}
                      disabled={integration.loading}
                      className="text-xs px-3 py-1.5 h-auto bg-indigo-600 hover:bg-indigo-600/90"
                    >
                      {integration.loading && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                      {scanningEmails ? 'Scanning...' : 'Scan Now'}
                    </Button>
                  ) : (
                    <Button size="sm" className="text-xs px-3 py-1.5 h-auto bg-indigo-600 hover:bg-indigo-600/90">
                      Connected
                    </Button>
                  )
                ) : (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={integration.name === 'Gmail' ? handleGmailConnect : integration.onClick}
                    disabled={integration.loading}
                    className="text-xs px-3 py-1.5 h-auto bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50"
                  >
                    {integration.loading && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                    {integration.loading ? 'Connecting...' : 'Connect'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Onboarding */}
      <Card className="bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <CardTitle className="text-xl font-semibold text-zinc-900 tracking-tight">
            Onboarding
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 md:p-6">
          <div className="space-y-2.5 md:space-y-3">
            {onboardingSteps.map((step, index) => (
              <div key={index} className="flex items-center justify-between p-3.5 md:p-4 rounded-lg bg-white ring-1 ring-inset ring-zinc-200/60 hover:bg-zinc-50 transition">
                <div className="flex items-center gap-3.5 md:gap-4">
                  <div className={`h-9 w-9 rounded-md flex items-center justify-center ring-1 ring-inset ${
                    step.completed ? 'bg-emerald-600/10 text-emerald-600 ring-emerald-200/60' : 
                    step.primary ? 'bg-indigo-600/10 text-indigo-600 ring-indigo-200/60' :
                    'bg-rose-600/10 text-rose-600 ring-rose-100'
                  }`}>
                    <step.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-900">{step.title}</div>
                    <div className="text-xs text-zinc-500">{step.description}</div>
                  </div>
                </div>
                {step.completed ? (
                  <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Done
                  </span>
                ) : (
                  <Button 
                    variant={step.primary ? "default" : "outline"} 
                    size="sm" 
                    className={`text-xs px-3 py-1.5 h-auto ${step.primary ? 'bg-indigo-600 hover:bg-indigo-600/90' : 'bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50'}`}
                  >
                    {step.primary ? "Open" : "Connect"}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Renewal Alerts */}
      <Card className="bg-gradient-to-br from-white to-zinc-50 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-zinc-900 tracking-tight">
              Renewal Alerts
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSettingsDialogOpen(true)}
              className="h-7 w-7 p-0 text-zinc-600 hover:bg-zinc-100"
            >
              <Settings2 className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-5 md:p-6">
          <div className="space-y-3.5 md:space-y-4">
            <label className="flex items-center justify-between p-3.5 md:p-4 rounded-lg bg-white ring-1 ring-inset ring-zinc-200/60 hover:bg-zinc-50 transition cursor-pointer">
              <div className="flex items-center gap-3.5">
                <div className="h-7 w-7 p-1.5 text-zinc-600 bg-zinc-50 rounded-md ring-1 ring-inset ring-zinc-200/60">
                  <Timer className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-medium">7 days before</div>
                  <div className="text-xs text-zinc-500">Email + in-app</div>
                </div>
              </div>
              <Switch
                checked={settings.email_7_days_enabled || settings.in_app_7_days_enabled}
                disabled={settingsLoading}
                onCheckedChange={(checked) => {
                  updateSettings({
                    email_7_days_enabled: checked,
                    in_app_7_days_enabled: checked
                  });
                }}
              />
            </label>
            
            <label className="flex items-center justify-between p-3.5 md:p-4 rounded-lg bg-white ring-1 ring-inset ring-zinc-200/60 hover:bg-zinc-50 transition cursor-pointer">
              <div className="flex items-center gap-3.5">
                <div className="h-7 w-7 p-1.5 text-zinc-600 bg-zinc-50 rounded-md ring-1 ring-inset ring-zinc-200/60">
                  <TimerReset className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-medium">24 hours before</div>
                  <div className="text-xs text-zinc-500">Email + in-app</div>
                </div>
              </div>
              <Switch
                checked={settings.email_24_hours_enabled || settings.in_app_24_hours_enabled}
                disabled={settingsLoading}
                onCheckedChange={(checked) => {
                  updateSettings({
                    email_24_hours_enabled: checked,
                    in_app_24_hours_enabled: checked
                  });
                }}
              />
            </label>
            
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSettingsDialogOpen(true)}
                className="w-full text-xs text-zinc-700 hover:bg-zinc-50"
              >
                <Settings2 className="w-3 h-3 mr-2" />
                Customize Alerts
              </Button>
            </div>
          </div>
        </CardContent>

        {/* Notification Settings Dialog */}
        <NotificationSettingsDialog
          open={settingsDialogOpen}
          onOpenChange={setSettingsDialogOpen}
        />
      </Card>
    </section>
  );
};

export default Integrations;