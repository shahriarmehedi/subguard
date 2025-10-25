import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowRight, Mail, CreditCard, BarChart3, Shield, Clock, DollarSign } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface OnboardingFlowProps {
  onComplete: () => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to Subguard! 🎉',
      description: 'Take control of your subscriptions and start saving money today.',
      icon: Shield,
    },
    {
      id: 'demo',
      title: 'See Your Dashboard',
      description: 'We\'ve prepared demo data so you can explore features before connecting accounts.',
      icon: BarChart3,
    },
    {
      id: 'integrations',
      title: 'Connect When Ready',
      description: 'Later, you can connect Gmail and payment accounts to automatically track subscriptions.',
      icon: Mail,
    }
  ];

  const benefits = [
    {
      icon: DollarSign,
      title: 'Save Money',
      description: 'Average users save $50+ per month by canceling unused subscriptions'
    },
    {
      icon: Clock,
      title: 'Never Forget',
      description: 'Get alerts 7 days and 24 hours before renewals'
    },
    {
      icon: BarChart3,
      title: 'Smart Insights',
      description: 'AI-powered recommendations to optimize your subscription spending'
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);

    try {
      // Update user profile to mark onboarding as completed
      const { error } = await supabase
        .from('profiles')
        .update({ onboarding_completed: true })
        .eq('user_id', user?.id);

      if (error) {
        console.error('Error updating profile:', error);
        toast({
          title: "Error",
          description: "Failed to complete onboarding. Please try again.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Welcome to Subguard!",
          description: "Your account is ready. Let's start tracking your subscriptions!",
        });
        onComplete();
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }

    setIsCompleting(false);
  };

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted px-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-xl">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="p-3 rounded-full bg-primary/10">
                <currentStepData.icon className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">{currentStepData.title}</CardTitle>
            <CardDescription className="text-lg">
              {currentStepData.description}
            </CardDescription>
            
            {/* Progress indicator */}
            <div className="flex justify-center mt-4 space-x-2">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-8 rounded-full ${
                    index <= currentStep ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </CardHeader>

          <CardContent>
            {currentStep === 0 && (
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-muted-foreground mb-6">
                    Join thousands of freelancers and small business owners who are already saving money with Subguard.
                  </p>
                </div>

                <div className="grid gap-4 md:gap-6">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 rounded-lg border bg-card/50">
                      <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                        <benefit.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{benefit.title}</h3>
                        <p className="text-sm text-muted-foreground">{benefit.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-muted-foreground mb-6">
                    We believe in showing value first. Explore your dashboard with sample data to see how Subguard works.
                  </p>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
                  <div className="flex items-center gap-2 text-primary mb-3">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Trust-First Approach</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    No need to connect accounts right away. See the dashboard, explore features, and connect integrations only when you're ready.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-primary">$127</div>
                    <div className="text-sm text-muted-foreground">Demo Monthly Spend</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-success">$43</div>
                    <div className="text-sm text-muted-foreground">Potential Savings</div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-muted-foreground mb-6">
                    When you're ready, connect your accounts to automatically detect and track real subscriptions.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <Mail className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                      <h3 className="font-medium">Gmail Integration</h3>
                      <p className="text-sm text-muted-foreground">
                        Scan emails for subscription receipts and renewal notices
                      </p>
                    </div>
                    <Badge variant="secondary">Optional</Badge>
                  </div>

                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <CreditCard className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                      <h3 className="font-medium">Payment Accounts</h3>
                      <p className="text-sm text-muted-foreground">
                        Connect Stripe or bank accounts to track recurring charges
                      </p>
                    </div>
                    <Badge variant="secondary">Optional</Badge>
                  </div>
                </div>

                <div className="bg-muted/50 border rounded-lg p-4">
                  <p className="text-sm text-center text-muted-foreground">
                    🔒 Your data is encrypted and secure. You can disconnect integrations at any time.
                  </p>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-6">
            <Button 
              onClick={handleNext} 
              className="w-full" 
              size="lg"
              disabled={isCompleting}
            >
              {isCompleting ? (
                'Setting up your account...'
              ) : currentStep < steps.length - 1 ? (
                <>
                  Next Step
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                'Start Using Subguard'
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default OnboardingFlow;