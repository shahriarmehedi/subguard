import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Search, Home, CreditCard, BellRing, Bot, FileChartColumn, Users, Plug, HelpCircle, Settings, LogOut, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSearchContext } from '@/contexts/SearchContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getAuthErrorMessage } from '@/shared/auth';
import { useMobileNavigation } from '@/contexts/MobileNavigationContext';
import subguardLogo from '@/assets/subguard-logo.png';

const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsOpen: setSearchOpen } = useSearchContext();
  const { signOut } = useAuth();
  const { toast } = useToast();
  const { isOpen, setIsOpen } = useMobileNavigation();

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
    setIsOpen(false);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleSearch = () => {
    setSearchOpen(true);
    setIsOpen(false);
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
  ];

  const renderNavButton = (item: any) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;
    
    return (
      <Button 
        key={item.path}
        variant={isActive ? "default" : "ghost"}
        className={`w-full justify-start gap-3 h-12 px-4 text-base ${
          isActive 
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'text-foreground hover:bg-muted'
        }`}
        onClick={() => handleNavigation(item.path)}
      >
        <Icon className="w-5 h-5" />
        {item.label}
      </Button>
    );
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="left" className="w-[85vw] max-w-sm p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4 border-b">
          <div className="flex items-center">
            <img 
              src={subguardLogo} 
              alt="Subguard Logo" 
              className="h-10 w-auto"
            />
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Search Button */}
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={handleSearch}
              className="w-full justify-start gap-3 h-12 px-4 text-base bg-muted/50 hover:bg-muted"
            >
              <Search className="w-5 h-5" />
              <span>Search subscriptions...</span>
              <kbd className="ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
          </div>

          {/* Navigation Sections */}
          <nav className="space-y-6">
            {/* Overview & Insights */}
            <div>
              <div className="flex items-center mb-3">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Overview & Insights
                </div>
                <div className="h-px bg-border ml-3 flex-1"></div>
              </div>
              <div className="space-y-1">
                {navigationItems.map(renderNavButton)}
              </div>
            </div>

            {/* Administration */}
            <div>
              <div className="flex items-center mb-3">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Administration
                </div>
                <div className="h-px bg-border ml-3 flex-1"></div>
              </div>
              <div className="space-y-1">
                {adminItems.map(renderNavButton)}
              </div>
            </div>

            {/* Others */}
            <div>
              <div className="flex items-center mb-3">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Others
                </div>
                <div className="h-px bg-border ml-3 flex-1"></div>
              </div>
              <div className="space-y-1">
                {otherItems.map(renderNavButton)}
                <Button 
                  variant="ghost"
                  className="w-full justify-start gap-3 h-12 px-4 text-base text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogout}
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </Button>
              </div>
            </div>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNavigation;
