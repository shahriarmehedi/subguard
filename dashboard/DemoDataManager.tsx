import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface DemoSubscription {
    id: string;
}

/**
 * Demo Data Manager Component
 * Allows users to clear demo/seed subscriptions after connecting real accounts
 */
export const DemoDataManager = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(true);
    const [hasDemoData, setHasDemoData] = useState(false);
    const [subscriptionCount, setSubscriptionCount] = useState(0);
    const [gmailConnected, setGmailConnected] = useState(false);
    const [showDialog, setShowDialog] = useState(false);

    const checkForDemoData = useCallback(async () => {
        setChecking(true);
        try {
            // Check if user has demo subscriptions (marked with is_demo = true)
            // @ts-expect-error - Supabase type instantiation too deep
            const { count, error: subError } = await supabase
                .from('subscriptions')
                .select('*', { count: 'exact', head: true })
                .eq('is_demo', true);

            if (subError) throw subError;

            // Check if Gmail is connected
            const { data: integration, error: intError } = await supabase
                .from('user_integrations')
                .select('is_active')
                .eq('integration_type', 'gmail')
                .eq('is_active', true)
                .maybeSingle();

            const isGmailConnected = !intError && !!integration;
            setGmailConnected(isGmailConnected);

            // Show banner if there are demo subscriptions AND Gmail is connected
            const demoCount = count || 0;
            if (demoCount > 0 && isGmailConnected) {
                setHasDemoData(true);
                setSubscriptionCount(demoCount);
            } else {
                setHasDemoData(false);
                setSubscriptionCount(0);
            }
        } catch (error) {
            console.error('Error checking for demo data:', error);
        } finally {
            setChecking(false);
        }
    }, []);

    useEffect(() => {
        checkForDemoData();
    }, [checkForDemoData]);

    const handleClearDemoData = async () => {
        setLoading(true);
        try {
            const { data: currentUser } = await supabase.auth.getUser();
            if (!currentUser.user) throw new Error('Not authenticated');

            // Delete subscriptions marked as demo data (is_demo = true)
            const { error: deleteError } = await supabase
                .from('subscriptions')
                .delete()
                .eq('user_id', currentUser.user.id)
                .eq('is_demo', true);  // Only delete subscriptions marked as demo

            if (deleteError) throw deleteError;

            toast({
                title: "Demo Data Cleared",
                description: `Successfully removed ${subscriptionCount} demo subscription${subscriptionCount !== 1 ? 's' : ''}.`,
            });

            setHasDemoData(false);
            setSubscriptionCount(0);
            setShowDialog(false);

            // Reload page to show updated data
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } catch (error) {
            console.error('Error clearing demo data:', error);
            toast({
                title: "Error",
                description: "Failed to clear demo data. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    // Don't show anything if checking or no demo data
    if (checking || !hasDemoData || !gmailConnected) {
        return null;
    }

    return (
        <>
            <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                        <div className="flex-1">
                            <CardTitle className="text-base text-amber-900">Demo Data Detected</CardTitle>
                            <CardDescription className="text-sm text-amber-700 mt-1">
                                You have {subscriptionCount} demo subscription{subscriptionCount !== 1 ? 's' : ''} from your initial setup.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-amber-700">
                            Since you've connected your Gmail account, you can now remove these sample items.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowDialog(true)}
                            className="border-amber-300 text-amber-900 hover:bg-amber-100"
                        >
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                            Clear Demo Data
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-amber-600" />
                            Clear Demo Subscriptions?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-3 pt-2">
                            <p>
                                This will permanently delete <strong>{subscriptionCount} demo subscription{subscriptionCount !== 1 ? 's' : ''}</strong> from your account.
                            </p>
                            <p className="text-sm">
                                Your real subscriptions from Gmail will remain untouched. This action cannot be undone.
                            </p>
                            <div className="bg-green-50 border border-green-200 rounded-md p-3 mt-3">
                                <div className="flex items-center gap-2 text-green-800">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span className="text-xs font-medium">Real data from Gmail is safe</span>
                                </div>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleClearDemoData}
                            disabled={loading}
                            className="bg-amber-600 hover:bg-amber-700"
                        >
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {loading ? 'Clearing...' : 'Clear Demo Data'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};
