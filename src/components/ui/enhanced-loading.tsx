import React from 'react';
import { cn } from '@/lib/utils';
import { LoadingSpinner } from './loading-skeleton';

interface LoadingOverlayProps {
  loading: boolean;
  children: React.ReactNode;
  className?: string;
  spinnerSize?: "sm" | "default" | "lg";
  message?: string;
}

export const LoadingOverlay = ({ 
  loading, 
  children, 
  className, 
  spinnerSize = "default", 
  message 
}: LoadingOverlayProps) => {
  return (
    <div className={cn("relative", className)}>
      {children}
      {loading && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-md touch-manipulation">
          <div className="flex flex-col items-center gap-2 sm:gap-3 px-4">
            <LoadingSpinner size={spinnerSize} />
            {message && (
              <p className="text-xs sm:text-sm text-muted-foreground font-medium text-center">{message}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface ProgressiveLoadingProps {
  steps: string[];
  currentStep: number;
  className?: string;
}

export const ProgressiveLoading = ({ steps, currentStep, className }: ProgressiveLoadingProps) => {
  return (
    <div className={cn("space-y-3 sm:space-y-4 px-4", className)}>
      <div className="text-center space-y-2">
        <LoadingSpinner size="lg" />
        <p className="text-sm sm:text-base font-medium">
          {steps[currentStep] || "Loading..."}
        </p>
      </div>
      
      <div className="space-y-2">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center gap-2 sm:gap-3">
            <div className={cn(
              "w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 touch-manipulation",
              index < currentStep ? "bg-primary border-primary" : 
              index === currentStep ? "border-primary animate-pulse" : 
              "border-muted-foreground/30"
            )}>
              {index < currentStep && (
                <div className="w-2 h-2 bg-primary-foreground rounded-full" />
              )}
            </div>
            <span className={cn(
              "text-xs sm:text-sm",
              index <= currentStep ? "text-foreground font-medium" : "text-muted-foreground"
            )}>
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface AsyncActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  loading?: boolean;
  loadingText?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "sm" | "default" | "lg";
}

export const AsyncActionButton = ({ 
  children, 
  loading = false, 
  loadingText, 
  variant = "default",
  size = "default",
  className,
  disabled,
  ...props 
}: AsyncActionButtonProps) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  
  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  };
  
  const sizeClasses = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
    lg: "h-11 px-8",
  };

  return (
    <button
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" className="mr-2" />}
      {loading ? (loadingText || children) : children}
    </button>
  );
};

export const LazyLoadingWrapper = ({ 
  children, 
  fallback, 
  className 
}: { 
  children: React.ReactNode; 
  fallback?: React.ReactNode; 
  className?: string; 
}) => {
  return (
    <div className={cn("min-h-[150px] sm:min-h-[200px]", className)}>
      <React.Suspense fallback={fallback || <LoadingSpinner size="lg" className="mx-auto mt-12 sm:mt-20" />}>
        {children}
      </React.Suspense>
    </div>
  );
};