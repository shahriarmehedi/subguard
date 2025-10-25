import DashboardLayout from "@/components/dashboard/DashboardLayout";
import TeamDashboard from "@/components/team/TeamDashboard";

export const Team = () => {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Team</h1>
            <p className="text-muted-foreground">
              Manage your team members, view collaboration insights, and track shared subscriptions.
            </p>
          </div>
          
          <TeamDashboard />
        </div>
      </div>
    </DashboardLayout>
  );
};