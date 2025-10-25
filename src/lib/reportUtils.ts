import { format } from "date-fns";
import type { Subscription } from "@/hooks/useSubscriptionsData";
import type { ExportOptions } from "@/components/reports/ExportReportsDialog";
import { formatCurrency } from "@/lib/utils";

export const generateReportName = () => {
  const date = format(new Date(), "yyyy-MM-dd");
  return `subscription-report-${date}`;
};

export const exportToCSV = async (
  subscriptions: Subscription[],
  kpis: {
    activeCount: number;
    monthlySpend: number;
    upcomingRenewals: number;
    estimatedSavings: number;
  },
  options: ExportOptions
) => {
  let csvContent = "";

  // Add KPIs section if included
  if (options.includeTypes.kpis) {
    csvContent += "KEY PERFORMANCE INDICATORS\n";
    csvContent += "Metric,Value\n";
    csvContent += `Active Subscriptions,${kpis.activeCount}\n`;
    csvContent += `Monthly Spend,${formatCurrency(kpis.monthlySpend)}\n`;
    csvContent += `Upcoming Renewals,${kpis.upcomingRenewals}\n`;
    csvContent += `Estimated Savings,${formatCurrency(kpis.estimatedSavings)}\n`;
    csvContent += "\n";
  }

  // Add summary section if included
  if (options.includeTypes.summary) {
    csvContent += "EXECUTIVE SUMMARY\n";
    csvContent += `Report Generated,${format(new Date(), "PPP")}\n`;
    csvContent += `Total Subscriptions,${subscriptions.length}\n`;
    csvContent += `Active Subscriptions,${subscriptions.filter(s => s.status === 'active').length}\n`;
    csvContent += `Total Monthly Cost,${formatCurrency(subscriptions.reduce((sum, s) => sum + Number(s.cost), 0))}\n`;
    csvContent += "\n";
  }

  // Add detailed subscriptions if included
  if (options.includeTypes.subscriptions) {
    csvContent += "SUBSCRIPTION DETAILS\n";
    csvContent += "Name,Vendor,Category,Cost,Currency,Status,Renewal Date,Owner,Created Date\n";
    
    subscriptions.forEach(sub => {
      const renewalDate = format(new Date(sub.renewal_date), "yyyy-MM-dd");
      const createdDate = format(new Date(sub.created_at), "yyyy-MM-dd");
      
      csvContent += `"${sub.name}","${sub.vendor}","${sub.category}",${sub.cost},"USD","${sub.status}","${renewalDate}","${sub.owner || 'N/A'}","${createdDate}"\n`;
    });
  }

  // Create and trigger download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${options.fileName}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export const applyFilters = (
  subscriptions: Subscription[],
  filters: {
    dateRange: { from: Date | undefined; to: Date | undefined };
    category: string;
    status: string;
    costRange: { min: number | undefined; max: number | undefined };
  }
) => {
  return subscriptions.filter(sub => {
    // Date range filter
    if (filters.dateRange.from || filters.dateRange.to) {
      const subDate = new Date(sub.created_at);
      
      if (filters.dateRange.from && subDate < filters.dateRange.from) {
        return false;
      }
      
      if (filters.dateRange.to && subDate > filters.dateRange.to) {
        return false;
      }
    }

    // Category filter
    if (filters.category !== "all" && sub.category !== filters.category) {
      return false;
    }

    // Status filter
    if (filters.status !== "all" && sub.status !== filters.status) {
      return false;
    }

    // Cost range filter
    const cost = Number(sub.cost);
    if (filters.costRange.min !== undefined && cost < filters.costRange.min) {
      return false;
    }
    
    if (filters.costRange.max !== undefined && cost > filters.costRange.max) {
      return false;
    }

    return true;
  });
};

export const getUniqueCategories = (subscriptions: Subscription[]): string[] => {
  const categories = subscriptions.map(sub => sub.category);
  return Array.from(new Set(categories)).sort();
};