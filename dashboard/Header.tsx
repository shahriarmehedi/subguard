import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useMobileNavigation } from '@/contexts/MobileNavigationContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AvatarUpload } from '@/components/ui/avatar-upload';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Fab } from '@/components/ui/fab';
import { Bell, Search, Settings, User, LogOut, Shield, Plus, CalendarDays, Menu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { NotificationCenter } from './NotificationCenter';
import { AddSubscriptionDialog } from './AddSubscriptionDialog';
import { LoadingSpinner } from '@/components/ui/loading-skeleton';

// Route to title mapping
const routeToTitle: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/subscriptions': 'Subscriptions',
  '/renewal-alerts': 'Renewal Alerts',
  '/ai-insights': 'AI Insights',
  '/reports': 'Reports',
  '/team': 'Team',
  '/billing': 'Billing',
  '/integrations': 'Integrations',
  '/help': 'Get Help',
  '/settings': 'Settings',
};

const getCurrentPageTitle = (pathname: string): string => {
  return routeToTitle[pathname] || 'Dashboard';
};

const Header = () => {
  const { user, signOut } = useAuth();
  const { profile, uploading, uploadAvatar } = useProfile();
  const { toast } = useToast();
  const { toggle } = useMobileNavigation();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const date = new Date();
    const weekday = date.toLocaleDateString([], { weekday: 'long' });
    const month = date.toLocaleDateString([], { month: 'long' });
    const day = date.getDate();
    setCurrentDate(`${weekday}, ${month} ${day}`);
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    const { error } = await signOut();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
    }
    setIsSigningOut(false);
  };

  const getUserInitials = (user: unknown) => {
    const userData = user as { user_metadata?: { full_name?: string; name?: string }; email?: string };
    const fullName = profile?.full_name || userData?.user_metadata?.full_name || userData?.user_metadata?.name;
    if (fullName) {
      return fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase();
    }
    return profile?.email?.charAt(0).toUpperCase() || userData?.email?.charAt(0).toUpperCase() || 'U';
  };

  return (
    <>
      <header className="sticky top-0 z-20 glass border-b border-zinc-200">
        <div className="flex bg-white/90 max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8 shadow-sm backdrop-blur items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden h-10 w-10 p-0 touch-manipulation"
              onClick={toggle}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-lg md:text-xl leading-none font-semibold text-zinc-900 tracking-tight">
              {getCurrentPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex gap-3 items-center">
            <AddSubscriptionDialog>
              <Button
                className="hidden sm:inline-flex items-center gap-2 h-10 px-4 text-sm bg-gradient-to-br from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 touch-manipulation"
              >
                <Plus className="w-4 h-4" />
                Add Subscription
              </Button>
            </AddSubscriptionDialog>

            <div className="hidden sm:block w-px bg-zinc-200 h-5 mx-2" />

            <div className="flex gap-3 ml-2 items-center">
              <NotificationCenter />

              <span className="hidden sm:inline-flex items-center gap-2 text-sm text-zinc-700 h-8 px-3 rounded-md shadow-sm">
                <CalendarDays className="w-4 h-4 text-zinc-500" />
                <span className="font-medium tracking-tight text-xs">{currentDate}</span>
              </span>

              {/* User Profile Panel */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2 p-2 h-auto touch-manipulation">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile?.avatar_url || user?.user_metadata?.avatar_url} alt="Profile" />
                      <AvatarFallback className="text-xs">{getUserInitials(user)}</AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-medium leading-none">
                        {profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'User'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{profile?.email || user?.email}</p>
                    </div>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[90vw] max-w-sm">
                  <SheetHeader className="pb-6">
                    <div className="flex items-center space-x-4">
                      <AvatarUpload
                        avatarUrl={profile?.avatar_url}
                        fallbackText={getUserInitials(user)}
                        onUpload={uploadAvatar}
                        uploading={uploading}
                        size="lg"
                      />
                      <div className="flex-1">
                        <SheetTitle className="text-left text-lg">
                          {profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'User'}
                        </SheetTitle>
                        <p className="text-sm text-muted-foreground">{profile?.email || user?.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">Click avatar to change profile picture</p>
                      </div>
                    </div>
                  </SheetHeader>

                  <div className="space-y-4">
                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-start h-12 px-4 touch-manipulation"
                        onClick={() => navigate('/settings')}
                      >
                        <User className="mr-3 h-5 w-5" />
                        Profile Settings
                      </Button>
                    </SheetClose>

                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-start h-12 px-4 touch-manipulation"
                        onClick={() => navigate('/settings')}
                      >
                        <Settings className="mr-3 h-5 w-5" />
                        Account Settings
                      </Button>
                    </SheetClose>

                    <div className="border-t pt-4">
                      <Button
                        variant="ghost"
                        className="w-full justify-start h-12 px-4 text-destructive hover:text-destructive hover:bg-destructive/10 touch-manipulation"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                      >
                        {isSigningOut ? (
                          <>
                            <LoadingSpinner size="sm" className="mr-3" />
                            Signing out...
                          </>
                        ) : (
                          <>
                            <LogOut className="mr-3 h-5 w-5" />
                            Sign Out
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Floating Action Button for Mobile */}
      <AddSubscriptionDialog>
        <Fab aria-label="Add subscription">
          <Plus className="w-6 h-6" />
        </Fab>
      </AddSubscriptionDialog>
    </>
  );
};

export default Header;