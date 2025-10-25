import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, CreditCard, Crown, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";

interface SubscriptionStatus {
  subscribed: boolean;
  plan: string | null;
  subscription_end: string | null;
  trial_end: string | null;
  status: string;
  subscription_id?: string;
}

const PRICING_PLANS = {
  freelancer: {
    name: "Freelancer",
    price: 15,
    priceId: "price_1SBTmOBzrpi81J27T5RaVg7E",
    icon: Crown,
    trialDays: 7,
    features: [
      "Track unlimited subscriptions",
      "Gmail integration",
      "Basic analytics",
      "Email notifications"
    ]
  },
  team: {
    name: "Team", 
    price: 30,
    priceId: "price_1SBTmfBzrpi81J27TeUb09tf",
    icon: Users,
    trialDays: 14,
    features: [
      "Everything in Freelancer",
      "Team collaboration",
      "Advanced analytics",
      "Custom integrations", 
      "Priority support",
      "API access"
    ]
  }
};

const Billing = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [refreshLoading, setRefreshLoading] = useState(false);

  const checkSubscription = async (isManualRefresh = false) => {
    if (!user) return;
    
    if (isManualRefresh) {
      setRefreshLoading(true);
    } else {
      setLoading(true);
    }
    
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) throw error;
      
      setSubscriptionStatus(data);
      
      if (isManualRefresh) {
        toast({
          title: "Success",
          description: "Subscription status refreshed successfully",
        });
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
      toast({
        title: "Error",
        description: "Failed to check subscription status",
        variant: "destructive",
      });
    } finally {
      if (isManualRefresh) {
        setRefreshLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  const handleCheckout = async (plan: string, priceId: string) => {
    if (!user) return;
    
    setCheckoutLoading(plan);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId, plan }
      });
      
      if (error) throw error;
      
      if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Error",
        description: "Failed to start checkout process",
        variant: "destructive",
      });
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleManageSubscription = async () => {
    if (!user) return;
    
    setPortalLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      
      if (error) throw error;
      
      if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Error", 
        description: "Failed to open subscription management",
        variant: "destructive",
      });
    } finally {
      setPortalLoading(false);
    }
  };

  useEffect(() => {
    checkSubscription();
    
    // Auto-refresh subscription status every 30 seconds
    const interval = setInterval(checkSubscription, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Check for success/cancel URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      toast({
        title: "Success!",
        description: "Your subscription has been activated successfully",
      });
      // Refresh subscription status
      setTimeout(checkSubscription, 2000);
    } else if (urlParams.get('canceled') === 'true') {
      toast({
        title: "Checkout Canceled",
        description: "Your checkout was canceled. You can try again anytime.",
        variant: "destructive",
      });
    }
  }, []);

  const isSubscribed = subscriptionStatus?.subscribed || false;
  const currentPlan = subscriptionStatus?.plan;
  const isTrialing = subscriptionStatus?.status === 'trialing';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
        <div className="flex">
          <Sidebar />
          <div className="flex-1">
            <Header />
            <main className="p-6">
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1">
          <Header />
          
          <main className="p-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">Billing & Subscription</h1>
                <p className="text-muted-foreground text-lg">Manage your Subguard subscription and billing information</p>
              </div>

              {/* Current Subscription Status */}
              {isSubscribed && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <Check className="h-5 w-5 text-green-600" />
                          Active Subscription
                        </CardTitle>
                        <CardDescription>
                          You're currently subscribed to the {PRICING_PLANS[currentPlan as keyof typeof PRICING_PLANS]?.name || 'Unknown'} plan
                        </CardDescription>
                      </div>
                      <Badge variant={isTrialing ? "secondary" : "default"}>
                        {isTrialing ? "Free Trial" : "Active"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {isTrialing && subscriptionStatus?.trial_end && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Free Trial Active:</strong> Your trial ends on {new Date(subscriptionStatus.trial_end).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {subscriptionStatus?.subscription_end && (
                      <div className="text-sm text-muted-foreground">
                        Next billing date: {new Date(subscriptionStatus.subscription_end).toLocaleDateString()}
                      </div>
                    )}
                    <Button 
                      onClick={handleManageSubscription}
                      disabled={portalLoading}
                      className="w-full sm:w-auto"
                    >
                      {portalLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <CreditCard className="mr-2 h-4 w-4" />
                          Manage Subscription
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Pricing Plans */}
              <div className="grid md:grid-cols-2 gap-6 items-stretch">
                {Object.entries(PRICING_PLANS).map(([planKey, plan]) => {
                  const isCurrentPlan = currentPlan === planKey;
                  const PlanIcon = plan.icon;
                  
                  return (
                    <Card key={planKey} className={`relative h-full flex flex-col ${isCurrentPlan ? 'ring-2 ring-primary border-primary/50' : ''}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                              <PlanIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <CardTitle className="text-xl">{plan.name}</CardTitle>
                              <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold">${plan.price}</span>
                                <span className="text-muted-foreground">/month</span>
                              </div>
                            </div>
                          </div>
                          {isCurrentPlan && (
                            <Badge variant="default">Current Plan</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="flex flex-col flex-grow space-y-6">
                        <ul className="space-y-3 flex-grow">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2 text-sm">
                              <Check className="h-4 w-4 text-green-600 shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        
                        {!isSubscribed || !isCurrentPlan ? (
                          <Button
                            onClick={() => handleCheckout(planKey, plan.priceId)}
                            disabled={checkoutLoading === planKey}
                            className="w-full"
                            variant={planKey === 'team' ? 'default' : 'outline'}
                          >
                            {checkoutLoading === planKey ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Loading...
                              </>
                            ) : (
                              <>Start {plan.trialDays}-Day Free Trial</>
                            )}
                          </Button>
                        ) : (
                          <Button className="w-full" disabled>
                            <Check className="mr-2 h-4 w-4" />
                            Current Plan
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Refresh Button */}
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => checkSubscription(true)}
                  disabled={refreshLoading}
                >
                  {refreshLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Refreshing...
                    </>
                  ) : (
                    <>Refresh Subscription Status</>
                  )}
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Billing;