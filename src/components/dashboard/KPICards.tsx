import { Grid2x2Check, Wallet, CalendarDays, CircleDollarSign, TrendingUp, TrendingDown, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { KPICardSkeleton } from "@/components/ui/loading-skeleton";
import { useSubscriptionsData } from "@/hooks/useSubscriptionsData";
import { formatCurrency } from "@/lib/utils";

const KPICards = () => {
  const { loading, getKPIs } = useSubscriptionsData();
  
  if (loading) {
    return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {Array.from({ length: 4 }).map((_, index) => (
          <KPICardSkeleton key={index} />
        ))}
      </section>
    );
  }

  const kpis = getKPIs();
  
  const kpiCards = [
    {
      title: "Active Subscriptions",
      value: kpis.activeCount.toString(),
      icon: Grid2x2Check,
      trend: { value: "+2 added this month", positive: true, icon: TrendingUp }
    },
    {
      title: "Monthly Spend",
      value: formatCurrency(kpis.monthlySpend),
      icon: Wallet,
      trend: { value: "-12% vs last month", positive: false, icon: TrendingDown }
    },
    {
      title: "Upcoming Renewals",
      value: kpis.upcomingRenewals.toString(),
      icon: CalendarDays,
      trend: { value: "Next 30 days", neutral: true }
    },
    {
      title: "Money Saved (30d)",
      value: formatCurrency(kpis.estimatedSavings),
      icon: CircleDollarSign,
      trend: { value: "AI suggestions accepted", positive: true, icon: CheckCircle2 }
    }
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
      {kpiCards.map((kpi, index) => (
        <Card 
          key={index} 
          className="group transition-all duration-200 hover:shadow-md relative overflow-hidden bg-gradient-to-br from-white to-zinc-50 border-zinc-200/80"
        >
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-zinc-600 font-medium">{kpi.title}</div>
              <div className="h-7 w-7 p-1 rounded-lg bg-zinc-50 text-zinc-600 flex items-center justify-center ring-1 ring-inset ring-zinc-200/60">
                <kpi.icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="mt-2 md:mt-2.5 text-lg md:text-xl tracking-tight font-semibold text-zinc-900 leading-tight tabular-nums">
              {kpi.value}
            </div>
            <div className={`mt-1 text-xs inline-flex items-center gap-1 ${
              kpi.trend.positive ? 'text-emerald-600' : 
              kpi.trend.neutral ? 'text-zinc-500' : 'text-rose-600'
            }`}>
              {kpi.trend.icon && <kpi.trend.icon className="w-3.5 h-3.5" />}
              {kpi.trend.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
};

export default KPICards;