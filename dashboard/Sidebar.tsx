import { Search, Home, CreditCard, BellRing, Bot, FileChartColumn, Users, Plug, HelpCircle, Settings, LogOut, ChevronLeft } from "lucide-react";
import subguardLogo from "@/assets/subguard-no-bg.png";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate, useLocation } from "react-router-dom";
import { useSearchContext } from "@/contexts/SearchContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getAuthErrorMessage } from "@/shared/auth";
import { useState } from "react";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsOpen } = useSearchContext();
  const { signOut } = useAuth();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      const { error } = await signOut();
      if (error) {
        toast({
          title: "Error",
          description: getAuthErrorMessage(error),
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "You have been logged out successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Error", 
        description: "An unexpected error occurred during logout.",
        variant: "destructive",
      });
    }
  };

  const navigationItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/subscriptions", icon: CreditCard, label: "Subscriptions" },
    { path: "/renewal-alerts", icon: BellRing, label: "Renewal Alerts" },
    { path: "/ai-insights", icon: Bot, label: "AI Insights" },
    { path: "/reports", icon: FileChartColumn, label: "Reports" },
  ];

  const adminItems = [
    { path: "/team", icon: Users, label: "Team" },
    { path: "/billing", icon: CreditCard, label: "Billing" },
    { path: "/integrations", icon: Plug, label: "Integrations" },
  ];

  const otherItems = [
    { path: "/help", icon: HelpCircle, label: "Get Help" },
    { path: "/settings", icon: Settings, label: "Settings" },
    { path: "/logout", action: handleLogout, icon: LogOut, label: "Logout" },
  ];

  const renderNavButton = (item: any, showTooltip = false) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;
    
    const button = (
      <Button 
        variant={isActive ? "default" : "ghost"}
        className={isActive 
          ? `${isCollapsed ? 'w-10 h-10 p-0' : 'w-full justify-start gap-2 md:gap-2.5'} bg-zinc-900 text-white hover:bg-zinc-800 touch-target`
          : `${isCollapsed ? 'w-10 h-10 p-0' : 'w-full justify-start gap-2 md:gap-2.5'} text-zinc-700 hover:bg-zinc-100 touch-target`
        }
        onClick={item.action || (() => navigate(item.path))}
      >
        <Icon className="w-4 h-4" />
        {!isCollapsed && <span className="text-sm md:text-base">{item.label}</span>}
      </Button>
    );

    if (showTooltip && isCollapsed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            {button}
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            <p className="text-sm">{item.label}</p>
          </TooltipContent>
        </Tooltip>
      );
    }

    return button;
  };

  return (
    <TooltipProvider>
      <aside className={`hidden md:flex flex-col border-r border-zinc-200 bg-white/90 shadow-sm backdrop-blur sticky top-0 h-screen max-h-screen overflow-y-hidden transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-16' : 'md:w-60 lg:w-72'
      }`}>
        {/* Header */}
        <div className={`flex items-center px-4 py-6 ${isCollapsed ? 'justify-center' : 'justify-center'}`}>
          {!isCollapsed && (
            <div className="flex-1 flex justify-center">
              <img 
                src={subguardLogo} 
                alt="Subguard" 
                className="h-8 w-auto object-contain"
              />
            </div>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            className={`p-1.5 h-auto w-auto ${!isCollapsed ? 'absolute right-4' : ''}`}
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {/* Search - hidden when collapsed */}
        {!isCollapsed && (
          <div className="px-4 pb-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(true)}
              className="w-full justify-start gap-2 h-9 bg-white/90 border-zinc-200/60 text-zinc-500 hover:text-zinc-700 hover:bg-white/95"
            >
              <Search className="w-4 h-4" />
              <span>Search subscriptions...</span>
              <kbd className="ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className={`mt-1 space-y-3 flex-1 ${isCollapsed ? 'px-3' : 'px-4'}`}>
          {/* Overview & Insights */}
          <div>
            {!isCollapsed && (
              <div className="flex items-center px-2 py-1">
                <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Overview & Insights</div>
                <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
              </div>
            )}
            <div className={`mt-1 space-y-1 ${isCollapsed ? 'flex flex-col items-center space-y-2' : 'p-1.5 rounded-md ring-1 ring-inset ring-zinc-200/60 bg-white/80'}`}>
              {navigationItems.map((item) => (
                <div key={item.path}>
                  {renderNavButton(item, true)}
                </div>
              ))}
            </div>
          </div>

          {/* Administration */}
          <div>
            {!isCollapsed && (
              <div className="flex items-center px-2 py-1">
                <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Administration</div>
                <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
              </div>
            )}
            <div className={`mt-1 space-y-1 ${isCollapsed ? 'flex flex-col items-center space-y-2' : 'p-1.5 rounded-md ring-1 ring-inset ring-zinc-200/60 bg-white/80'}`}>
              {adminItems.map((item) => (
                <div key={item.path}>
                  {renderNavButton(item, true)}
                </div>
              ))}
            </div>
          </div>

          {/* Others - positioned at bottom */}
          <div className={`absolute bottom-4 ${isCollapsed ? 'left-3 right-3' : 'left-4 right-4'}`}>
            {!isCollapsed && (
              <div className="flex items-center px-2 py-1">
                <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Others</div>
                <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
              </div>
            )}
            <div className={`mt-1 space-y-1 ${isCollapsed ? 'flex flex-col items-center space-y-2' : 'p-1.5 rounded-md ring-1 ring-inset ring-zinc-200/60 bg-white/80'}`}>
              {otherItems.map((item) => (
                <div key={item.path || item.label}>
                  {renderNavButton(item, true)}
                </div>
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </TooltipProvider>
  );
};

export default Sidebar;
