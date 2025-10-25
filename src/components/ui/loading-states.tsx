import React from 'react';
import { LoadingSpinner, Skeleton } from './loading-skeleton';
import { cn } from '@/lib/utils';

interface LoadingButtonProps {
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export const LoadingButton = ({ 
  loading = false, 
  children, 
  className, 
  onClick, 
  disabled,
  variant = "default",
  size = "default",
  ...props 
}: LoadingButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  
  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
  };
  
  const sizeClasses = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
    lg: "h-11 px-8",
  };

  return (
    <button
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" className="mr-2" />}
      {children}
    </button>
  );
};

interface LoadingCardProps {
  title?: string;
  description?: string;
  className?: string;
}

export const LoadingCard = ({ title, description, className }: LoadingCardProps) => (
  <div className={cn("rounded-lg border bg-card p-4 sm:p-6 space-y-3 sm:space-y-4", className)}>
    {title && <Skeleton className="h-4 sm:h-5 w-28 sm:w-32" />}
    {description && <Skeleton className="h-3 sm:h-4 w-40 sm:w-48" />}
    <div className="space-y-2">
      <Skeleton className="h-3 sm:h-4 w-full" />
      <Skeleton className="h-3 sm:h-4 w-3/4" />
      <Skeleton className="h-3 sm:h-4 w-1/2" />
    </div>
  </div>
);

interface LoadingStateProps {
  title?: string;
  description?: string;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export const LoadingState = ({ 
  title = "Loading...", 
  description, 
  size = "default",
  className 
}: LoadingStateProps) => {
  const containerClasses = {
    sm: "space-y-2",
    default: "space-y-3",
    lg: "space-y-4",
  };

  const spinnerSize = {
    sm: "sm" as const,
    default: "default" as const,
    lg: "lg" as const,
  };

  const titleClasses = {
    sm: "text-sm font-medium",
    default: "text-base font-medium",
    lg: "text-lg font-medium",
  };

  const descriptionClasses = {
    sm: "text-xs text-muted-foreground",
    default: "text-sm text-muted-foreground",
    lg: "text-base text-muted-foreground",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center text-center", containerClasses[size], className)}>
      <LoadingSpinner size={spinnerSize[size]} />
      <div className={titleClasses[size]}>{title}</div>
      {description && <div className={descriptionClasses[size]}>{description}</div>}
    </div>
  );
};

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({ title, description, icon, action, className }: EmptyStateProps) => (
  <div className={cn("flex flex-col items-center justify-center text-center space-y-3 sm:space-y-4 py-8 sm:py-12 px-4", className)}>
    {icon && <div className="text-muted-foreground text-4xl sm:text-5xl">{icon}</div>}
    <div className="space-y-1 sm:space-y-2">
      <h3 className="text-base sm:text-lg font-medium text-foreground">{title}</h3>
      {description && <p className="text-xs sm:text-sm text-muted-foreground max-w-sm px-4">{description}</p>}
    </div>
    {action && <div className="pt-2">{action}</div>}
  </div>
);

export const PageLoadingState = ({ title }: { title?: string }) => (
  <div className="min-h-[300px] sm:min-h-[400px] flex items-center justify-center px-4">
    <LoadingState
      title={title || "Loading..."}
      description="Please wait while we load your data"
      size="lg"
    />
  </div>
);