import DashboardLayout from "@/components/dashboard/DashboardLayout";
import SubscriptionsList from "@/components/dashboard/SubscriptionsList";

const Subscriptions = () => {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 mb-2">Subscriptions</h1>
          <p className="text-zinc-600">Manage and track all your subscriptions</p>
        </div>
        
        <SubscriptionsList />
      </div>
    </DashboardLayout>
  );
};

export default Subscriptions;