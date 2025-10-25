import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { EmailVerificationBanner } from "@/components/auth/EmailVerificationBanner";
import KPICards from "./KPICards";
import Charts from "./Charts";
import AIInsights from "./AIInsights";
import Integrations from "./Integrations";
import SubscriptionsList from "./SubscriptionsList";

const Dashboard = () => {
  return (
    <DashboardLayout>
      {/* Content */}
      <div className="bg-gradient-to-b from-white to-zinc-50 max-w-7xl mx-auto px-4 py-8 sm:px-8 lg:px-10 space-y-8 sm:space-y-10 lg:space-y-12 shadow-lg">
        {/* Email Verification Banner */}
        <EmailVerificationBanner />
        
        {/* KPI Cards */}
        <KPICards />
        
        {/* Charts */}
        <Charts />
        
        {/* AI Insights */}
        <AIInsights />
        
        {/* Integrations + Onboarding + Renewal Alerts */}
        <Integrations />
        
        {/* Subscriptions List */}
        <SubscriptionsList />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;