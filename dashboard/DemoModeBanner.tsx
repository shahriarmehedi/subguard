import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Info, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface DemoModeBannerProps {
    demoSubscriptionCount: number;
}

/**
 * Banner that displays when demo mode is active
 * Shows prominently at the top of pages to indicate demo data is being shown
 */
export const DemoModeBanner = ({ demoSubscriptionCount }: DemoModeBannerProps) => {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    return (
        <Alert className="bg-blue-50 border-blue-200 mb-6">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="flex items-center justify-between gap-4">
                <div className="flex-1">
                    <span className="font-semibold text-blue-900">Demo Mode Active</span>
                    <span className="text-blue-700 ml-2">
                        You're viewing {demoSubscriptionCount} demo subscription{demoSubscriptionCount !== 1 ? 's' : ''}.
                    </span>
                    <Link to="/settings" className="text-blue-600 hover:text-blue-800 underline ml-2">
                        Manage in Settings
                    </Link>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDismissed(true)}
                    className="h-6 w-6 p-0 hover:bg-blue-100"
                    aria-label="Dismiss banner"
                >
                    <X className="h-4 w-4 text-blue-600" />
                </Button>
            </AlertDescription>
        </Alert>
    );
};
