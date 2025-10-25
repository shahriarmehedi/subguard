import React, { useState, useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import Charts from "@/components/dashboard/Charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, Calendar, Users } from "lucide-react";
import { useSubscriptionsData } from "@/hooks/useSubscriptionsData";
import { FilterReportsDialog, type FilterCriteria } from "@/components/reports/FilterReportsDialog";
import { ExportReportsDialog } from "@/components/reports/ExportReportsDialog";
import { applyFilters, getUniqueCategories } from "@/lib/reportUtils";
import { formatCurrency } from "@/lib/utils";

const Reports = () => {
  const { subscriptions, getKPIs, loading } = useSubscriptionsData();
  
  const [filters, setFilters] = useState<FilterCriteria>({
    dateRange: { from: undefined, to: undefined },
    category: "all",
    status: "all",
    costRange: { min: undefined, max: undefined }
  });

  // Apply filters to subscriptions data
  const filteredSubscriptions = useMemo(() => {
    return applyFilters(subscriptions, filters);
  }, [subscriptions, filters]);

  // Calculate KPIs based on filtered data
  const kpis = useMemo(() => {
    const activeSubscriptions = filteredSubscriptions.filter(sub => sub.status === 'active');
    const totalMonthlyCost = activeSubscriptions.reduce((sum, sub) => sum + Number(sub.cost), 0);
    
    // Calculate upcoming renewals (next 30 days)
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const upcomingRenewals = activeSubscriptions.filter(sub => {
      const renewalDate = new Date(sub.renewal_date);
      return renewalDate >= today && renewalDate <= thirtyDaysFromNow;
    });

    // Mock savings calculation
    const estimatedSavings = Math.floor(totalMonthlyCost * 0.15);

    return {
      activeCount: activeSubscriptions.length,
      monthlySpend: Number(totalMonthlyCost.toFixed(2)),
      upcomingRenewals: upcomingRenewals.length,
      estimatedSavings: Number(estimatedSavings.toFixed(2))
    };
  }, [filteredSubscriptions]);

  const availableCategories = useMemo(() => {
    return getUniqueCategories(subscriptions);
  }, [subscriptions]);

  const handleApplyFilters = (newFilters: FilterCriteria) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">Reports</h1>
                    <p className="text-muted-foreground">
                      Comprehensive analytics and insights for your subscription portfolio.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <FilterReportsDialog
                      onApplyFilters={handleApplyFilters}
                      availableCategories={availableCategories}
                      currentFilters={filters}
                    />
                    <ExportReportsDialog
                      subscriptions={filteredSubscriptions}
                      kpis={kpis}
                    />
                  </div>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Monthly Spend</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(kpis.monthlySpend)}</div>
                    <p className="text-xs text-muted-foreground">
                      Across all subscriptions
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpis.activeCount}</div>
                    <p className="text-xs text-muted-foreground">
                      Currently active
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Upcoming Renewals</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpis.upcomingRenewals}</div>
                    <p className="text-xs text-muted-foreground">
                      Next 30 days
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(kpis.estimatedSavings)}</div>
                    <p className="text-xs text-muted-foreground">
                      Optimization opportunities
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Analytics Overview</h2>
                <Charts />
              </div>

              {/* Additional Report Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader>
                    <CardTitle>Subscription Categories</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Category breakdown and spending distribution across different subscription types.
                    </p>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Software & Tools</span>
                        <span className="font-medium">45%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Entertainment</span>
                        <span className="font-medium">30%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Business Services</span>
                        <span className="font-medium">25%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
                  <CardHeader>
                    <CardTitle>Cost Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Monthly cost evolution and spending patterns over time.
                    </p>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Average Monthly Growth</span>
                        <span className="font-medium text-green-600">+2.3%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Largest Expense</span>
                        <span className="font-medium">$49.99</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Cost per Category</span>
                        <span className="font-medium">$23.45</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
export default Reports;