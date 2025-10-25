import React from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import AIInsights from "@/components/dashboard/AIInsights";

const AIInsightsPage = () => {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">AI Insights</h1>
            <p className="text-muted-foreground">
              Get intelligent recommendations to optimize your subscription spending and identify potential savings opportunities.
            </p>
          </div>
          <AIInsights />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AIInsightsPage;