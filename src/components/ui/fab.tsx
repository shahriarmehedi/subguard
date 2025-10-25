import * as React from "react";
import { cn } from "@/lib/utils";

interface FabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const Fab = React.forwardRef<HTMLButtonElement, FabProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "fixed bottom-6 right-6 z-50",
          "h-14 w-14 rounded-full shadow-lg",
          "bg-gradient-to-br from-primary to-primary/80",
          "text-primary-foreground",
          "flex items-center justify-center",
          "hover:shadow-xl hover:scale-110",
          "active:scale-95",
          "transition-all duration-200",
          "touch-manipulation",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "sm:hidden", // Only show on mobile
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Fab.displayName = "Fab";

export { Fab };
