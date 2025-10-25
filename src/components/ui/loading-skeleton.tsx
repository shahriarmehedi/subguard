import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "animate-pulse rounded-md bg-muted",
        className
      )}
      {...props}
    />
  )
);
Skeleton.displayName = "Skeleton";

export const CardSkeleton = () => (
  <div className="rounded-lg border bg-card p-4 sm:p-6 space-y-3 sm:space-y-4">
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
    <div className="space-y-2">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  </div>
);

export const SubscriptionCardSkeleton = () => (
  <div className="rounded-lg border bg-card p-3 sm:p-4 space-y-3">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 sm:gap-3">
        <Skeleton className="h-8 w-8 sm:h-10 sm:w-10 rounded-full" />
        <div className="space-y-1">
          <Skeleton className="h-3 sm:h-4 w-20 sm:w-24" />
          <Skeleton className="h-2 sm:h-3 w-12 sm:w-16" />
        </div>
      </div>
      <Skeleton className="h-5 sm:h-6 w-12 sm:w-16" />
    </div>
    <div className="flex items-center justify-between text-sm">
      <Skeleton className="h-2 sm:h-3 w-16 sm:w-20" />
      <Skeleton className="h-2 sm:h-3 w-20 sm:w-24" />
    </div>
  </div>
);

export const KPICardSkeleton = () => (
  <div className="rounded-lg border bg-card p-4 sm:p-6 space-y-2">
    <div className="flex items-center justify-between">
      <Skeleton className="h-3 sm:h-4 w-20 sm:w-24" />
      <Skeleton className="h-3 sm:h-4 w-3 sm:w-4" />
    </div>
    <Skeleton className="h-6 sm:h-8 w-16 sm:w-20" />
    <Skeleton className="h-2 sm:h-3 w-24 sm:w-32" />
  </div>
);

export const TableRowSkeleton = () => (
  <div className="flex items-center space-x-4 py-4 border-b">
    <Skeleton className="h-8 w-8 rounded-full" />
    <div className="flex-1 space-y-1">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-24" />
    </div>
    <Skeleton className="h-4 w-16" />
    <Skeleton className="h-4 w-20" />
    <Skeleton className="h-8 w-8" />
  </div>
);

export const ChartSkeleton = () => (
  <div className="rounded-lg border bg-card p-4 sm:p-6 space-y-3 sm:space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 sm:h-5 w-24 sm:w-32" />
      <Skeleton className="h-3 sm:h-4 w-16 sm:w-20" />
    </div>
    <div className="space-y-2 sm:space-y-3">
      <div className="flex items-end justify-between h-24 sm:h-32">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="w-6 sm:w-8" style={{ height: `${Math.random() * 80 + 20}%` }} />
        ))}
      </div>
      <div className="flex justify-between">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-2 sm:h-3 w-6 sm:w-8" />
        ))}
      </div>
    </div>
  </div>
);

export const DashboardLoadingSkeleton = () => (
  <div className="space-y-6 sm:space-y-8">
    {/* KPI Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <KPICardSkeleton key={i} />
      ))}
    </div>
    
    {/* Charts */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <ChartSkeleton />
      <ChartSkeleton />
    </div>
    
    {/* Subscriptions List */}
    <div className="space-y-3 sm:space-y-4">
      <Skeleton className="h-5 sm:h-6 w-36 sm:w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SubscriptionCardSkeleton key={i} />
        ))}
      </div>
    </div>
  </div>
);

export const LoadingSpinner = ({ size = "default", className }: { size?: "sm" | "default" | "lg"; className?: string }) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    default: "h-5 w-5 sm:h-6 sm:w-6", 
    lg: "h-7 w-7 sm:h-8 sm:w-8"
  };

  return (
    <div className={cn("animate-spin rounded-full border-2 border-primary border-t-transparent touch-manipulation", sizeClasses[size], className)} />
  );
};