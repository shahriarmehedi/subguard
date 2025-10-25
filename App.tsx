import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { SearchProvider } from "@/contexts/SearchContext";
import { MobileNavigationProvider } from "@/contexts/MobileNavigationContext";
import { GlobalSearchDialog } from "@/components/search/GlobalSearchDialog";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import AuthGuard from "@/components/auth/AuthGuard";
import Dashboard from "@/components/dashboard/Dashboard";
import Landing from "./pages/Landing";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Logout from "./pages/Logout";
import AuthCallback from "./pages/AuthCallback";
import DatabaseDemo from "./pages/DatabaseDemo";
import Billing from "./pages/Billing";
import TeamDashboard from "@/components/team/TeamDashboard";
import HealthScore from "@/components/gamification/HealthScore";
import Subscriptions from "./pages/Subscriptions";
import RenewalAlerts from "./pages/RenewalAlerts";
import AIInsightsPage from "./pages/AIInsights";
import Reports from "./pages/Reports";
import { Team } from "./pages/Team";
import { IntegrationsPage } from "./pages/Integrations";
import { HelpPage } from "./pages/Help";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Forum from "./pages/Forum";
import ForumThread from "./pages/ForumThread";
import GmailTest from "./pages/GmailTest";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary context="App Root">
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SearchProvider>
          <MobileNavigationProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <ErrorBoundary context="Navigation">
                  <GlobalSearchDialog />
                  <Routes>
                    {/* Public landing page */}
                    <Route path="/" element={
                      <ErrorBoundary context="Landing">
                        <Landing />
                      </ErrorBoundary>
                    } />

                    {/* Authentication routes */}
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/auth/callback" element={<AuthCallback />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/logout" element={<Logout />} />

                    {/* Protected routes */}
                    <Route path="/home" element={
                      <ErrorBoundary context="Index">
                        <AuthGuard>
                          <Index />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/dashboard" element={
                      <ErrorBoundary context="Dashboard">
                        <AuthGuard>
                          <Dashboard />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/database-demo" element={
                      <ErrorBoundary context="Database Demo">
                        <AuthGuard>
                          <DatabaseDemo />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/gmail-test" element={
                      <ErrorBoundary context="Gmail Test">
                        <AuthGuard>
                          <GmailTest />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/billing" element={
                      <ErrorBoundary context="Billing">
                        <AuthGuard>
                          <Billing />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/team" element={
                      <ErrorBoundary context="Team">
                        <AuthGuard>
                          <Team />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/integrations" element={
                      <ErrorBoundary context="Integrations">
                        <AuthGuard>
                          <IntegrationsPage />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/help" element={
                      <ErrorBoundary context="Help">
                        <AuthGuard>
                          <HelpPage />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/settings" element={
                      <ErrorBoundary context="Settings">
                        <AuthGuard>
                          <SettingsPage />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/health" element={
                      <ErrorBoundary context="Health Score">
                        <AuthGuard>
                          <HealthScore />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/subscriptions" element={
                      <ErrorBoundary context="Subscriptions">
                        <AuthGuard>
                          <Subscriptions />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/renewal-alerts" element={
                      <ErrorBoundary context="Renewal Alerts">
                        <AuthGuard>
                          <RenewalAlerts />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/ai-insights" element={
                      <ErrorBoundary context="AI Insights">
                        <AuthGuard>
                          <AIInsightsPage />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/reports" element={
                      <ErrorBoundary context="Reports">
                        <AuthGuard>
                          <Reports />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/forum" element={
                      <ErrorBoundary context="Forum">
                        <AuthGuard>
                          <Forum />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />
                    <Route path="/forum/:threadId" element={
                      <ErrorBoundary context="Forum Thread">
                        <AuthGuard>
                          <ForumThread />
                        </AuthGuard>
                      </ErrorBoundary>
                    } />

                    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </ErrorBoundary>
              </BrowserRouter>
            </TooltipProvider>
          </MobileNavigationProvider>
        </SearchProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
