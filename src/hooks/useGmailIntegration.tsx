import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface GmailIntegration {
  isConnected: boolean;
  isLoading: boolean;
  isScanning: boolean;
  lastSyncAt: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  scan: () => Promise<void>;
}

export const useGmailIntegration = (): GmailIntegration => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const { data, error } = await supabase
        .from('user_integrations')
        .select('is_active, last_sync_at')
        .eq('integration_type', 'gmail')
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        setIsConnected(true);
        setLastSyncAt(data.last_sync_at);
      }
    } catch (error) {
      console.error('Error checking Gmail connection:', error);
    }
  };

  const connect = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke('gmail-auth', {
        body: { action: 'initiate' }
      });

      if (error) throw error;

      if (data?.authUrl) {
        window.open(data.authUrl, 'gmail-auth', 'width=500,height=600');
        
        // Listen for successful connection
        const handleMessage = (event: MessageEvent) => {
          if (event.data.type === 'GMAIL_AUTH_SUCCESS') {
            setIsConnected(true);
            checkConnection();
            toast({
              title: "Gmail Connected",
              description: "You can now scan for subscriptions.",
            });
            window.removeEventListener('message', handleMessage);
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (error) {
      console.error('Error connecting Gmail:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect Gmail integration.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase
        .from('user_integrations')
        .update({ is_active: false })
        .eq('integration_type', 'gmail');

      if (error) throw error;

      setIsConnected(false);
      setLastSyncAt(null);
      toast({
        title: "Gmail Disconnected",
        description: "Gmail integration has been disconnected.",
      });
    } catch (error) {
      console.error('Error disconnecting Gmail:', error);
      toast({
        title: "Error",
        description: "Failed to disconnect Gmail integration.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const scan = async () => {
    if (!isConnected) {
      toast({
        title: "Gmail Not Connected",
        description: "Please connect Gmail first.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsScanning(true);
      
      const { data, error } = await supabase.functions.invoke('gmail-scan');

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Scan Complete",
          description: data.message,
        });
        
        setLastSyncAt(new Date().toISOString());
        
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
      setIsScanning(false);
    }
  };

  return {
    isConnected,
    isLoading,
    isScanning,
    lastSyncAt,
    connect,
    disconnect,
    scan,
  };
};