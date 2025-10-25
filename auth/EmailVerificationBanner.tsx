import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Mail, CheckCircle2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const EmailVerificationBanner = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [resending, setResending] = useState(false);

  // Don't show if user is not logged in or email is already confirmed
  if (!user || user.email_confirmed_at) {
    return null;
  }

  const handleResendVerification = async () => {
    if (!user?.email) return;
    
    setResending(true);
    
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });
      
      if (error) {
        throw error;
      }
      
      toast({
        title: "Verification email sent",
        description: "Please check your email for a new verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Failed to resend email",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <Alert className="mb-6 border-amber-200 bg-amber-50">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertDescription className="flex items-center justify-between w-full">
        <div className="flex-1">
          <span className="text-amber-800">
            Please verify your email address to access all features. Check your inbox for a verification link.
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResendVerification}
          disabled={resending}
          className="ml-4 border-amber-300 text-amber-700 hover:bg-amber-100 whitespace-nowrap"
        >
          {resending ? (
            <>
              <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Mail className="w-3 h-3 mr-2" />
              Resend Email
            </>
          )}
        </Button>
      </AlertDescription>
    </Alert>
  );
};

export const EmailVerificationCard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [resending, setResending] = useState(false);

  if (!user || user.email_confirmed_at) {
    return null;
  }

  const handleResendVerification = async () => {
    if (!user?.email) return;
    
    setResending(true);
    
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });
      
      if (error) {
        throw error;
      }
      
      toast({
        title: "Verification email sent",
        description: "Please check your email for a new verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Failed to resend email",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-amber-600" />
          <CardTitle className="text-lg text-amber-900">Verify Your Email</CardTitle>
        </div>
        <CardDescription className="text-amber-700">
          We've sent a verification link to <strong>{user.email}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm text-amber-800">
          <p>To complete your registration:</p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>Check your email inbox (and spam folder)</li>
            <li>Click the verification link in the email</li>
            <li>Return here to access your dashboard</li>
          </ol>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-amber-700">
            Didn't receive the email?
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleResendVerification}
            disabled={resending}
            className="border-amber-300 text-amber-700 hover:bg-amber-100"
          >
            {resending ? (
              <>
                <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              'Resend Email'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export const EmailVerifiedSuccess = () => {
  return (
    <Alert className="border-green-200 bg-green-50">
      <CheckCircle2 className="h-4 w-4 text-green-600" />
      <AlertDescription className="text-green-800">
        <span className="font-medium">Email verified successfully!</span> You now have full access to all features.
      </AlertDescription>
    </Alert>
  );
};