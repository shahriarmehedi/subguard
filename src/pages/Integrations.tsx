import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Integrations from "@/components/dashboard/Integrations";

export const IntegrationsPage = () => {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
            <p className="text-muted-foreground">
              Connect your accounts, manage integrations, and configure notification settings.
            </p>
          </div>
          
          <Integrations />
        </div>
      </div>
    </DashboardLayout>
  );
};