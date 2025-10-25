import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SubscriptionCardSkeleton } from "@/components/ui/loading-skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, ChevronDown, CalendarClock, MoreHorizontal, Calendar } from "lucide-react";
import CancellationHelper from "@/components/subscriptions/CancellationHelper";
import { useSubscriptionsData, type Subscription } from "@/hooks/useSubscriptionsData";
import { formatCurrency } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

const SubscriptionsList = () => {
  const { subscriptions, loading } = useSubscriptionsData();
  const isMobile = useIsMobile();
  const [selectedCategory, setSelectedCategory] = useState("All categories");
  const [selectedRenewal, setSelectedRenewal] = useState("Any time");
  const [minCost, setMinCost] = useState("");
  const [maxCost, setMaxCost] = useState("");

  const categories = [
    "All",
    "Productivity", 
    "Design",
    "Development",
    "AI",
    "Communication",
    "Infrastructure"
  ];

  const renewalOptions = [
    { value: "any", label: "Any time" },
    { value: "7", label: "Next 7 days" },
    { value: "30", label: "Next 30 days" },
    { value: "90", label: "Next 90 days" }
  ];

  const getDaysUntilRenewal = (renewalDate: string) => {
    const today = new Date();
    const renewal = new Date(renewalDate);
    const diffTime = renewal.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatRenewalDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const getRenewalBadgeVariant = (daysUntil: number) => {
    if (daysUntil <= 7) return "destructive";
    if (daysUntil <= 30) return "default";
    return "secondary";
  };

  const filterSubscriptions = () => {
    return subscriptions.filter(sub => {
      // Category filter
      if (selectedCategory !== "All categories" && selectedCategory !== "All" && sub.category !== selectedCategory) {
        return false;
      }

      // Cost filter
      const cost = Number(sub.cost);
      if (minCost && cost < parseInt(minCost)) return false;
      if (maxCost && cost > parseInt(maxCost)) return false;

      // Renewal filter
      if (selectedRenewal !== "Any time") {
        const daysUntil = getDaysUntilRenewal(sub.renewal_date);
        const renewalDays = parseInt(selectedRenewal.replace("Next ", "").replace(" days", ""));
        if (daysUntil > renewalDays) return false;
      }

      return true;
    });
  };

  const clearFilters = () => {
    setSelectedCategory("All categories");
    setSelectedRenewal("Any time");
    setMinCost("");
    setMaxCost("");
  };

  const exportToCsv = () => {
    const filteredSubs = filterSubscriptions();
    const csvContent = [
      ['Name', 'Vendor', 'Cost', 'Renewal', 'Category', 'Owner', 'Status'],
      ...filteredSubs.map(sub => [
        sub.name,
        sub.vendor,
        `$${sub.cost}`,
        sub.renewal_date,
        sub.category,
        sub.owner || 'N/A',
        sub.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subscriptions.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredSubscriptions = filterSubscriptions();

  if (loading) {
    return (
      <Card className="overflow-hidden bg-white/90 backdrop-blur border-zinc-200/80">
        <CardHeader className="border-b border-zinc-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <SubscriptionCardSkeleton />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <SubscriptionCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <SubscriptionCardSkeleton key={index} />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
      <CardHeader className="border-b border-zinc-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <CardTitle className="text-xl tracking-tight font-semibold text-zinc-900">
              Subscriptions
            </CardTitle>
            <p className="text-xs text-zinc-500 mt-0.5">
              Detected from email and payment providers
            </p>
          </div>
          
          <div className={`flex ${isMobile ? 'flex-col' : 'flex-wrap'} items-center gap-2.5`}>
            {/* Mobile Filter Layout */}
            {isMobile ? (
              <>
                {/* First Row - Category and Renewal */}
                <div className="flex w-full gap-2">
                  <Select 
                    value={selectedCategory} 
                    onValueChange={(value) => setSelectedCategory(value === "All" ? "All categories" : value)}
                  >
                    <SelectTrigger className="h-9 gap-2 px-3 text-sm bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50 flex-1">
                      <Filter className="w-4 h-4" />
                      <SelectValue placeholder="All categories" />
                      <ChevronDown className="w-4 h-4" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem 
                          key={category} 
                          value={category === "All" ? "All categories" : category}
                        >
                          {category === "All" ? "All categories" : category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedRenewal} onValueChange={setSelectedRenewal}>
                    <SelectTrigger className="h-9 gap-2 px-3 text-sm bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50 flex-1">
                      <CalendarClock className="w-4 h-4" />
                      <SelectValue placeholder="Any time" />
                      <ChevronDown className="w-4 h-4" />
                    </SelectTrigger>
                    <SelectContent>
                      {renewalOptions.map((option) => (
                        <SelectItem key={option.value} value={option.label}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Second Row - Cost Range */}
                <div className="flex w-full items-center gap-2">
                  <div className="text-[11px] uppercase tracking-wide text-zinc-500 min-w-fit">Cost</div>
                  <Input
                    type="number"
                    placeholder="Min"
                    value={minCost}
                    onChange={(e) => setMinCost(e.target.value)}
                    className="h-9 px-3 text-sm flex-1"
                  />
                  <span className="text-zinc-300">—</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={maxCost}
                    onChange={(e) => setMaxCost(e.target.value)}
                    className="h-9 px-3 text-sm flex-1"
                  />
                </div>

                {/* Third Row - Action Buttons */}
                <div className="flex w-full gap-2">
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="h-9 text-sm px-3 flex-1"
                  >
                    Clear
                  </Button>
                  
                  <Button
                    onClick={exportToCsv}
                    className="h-9 text-sm px-3 bg-zinc-900 text-white hover:bg-zinc-800 flex-1"
                  >
                    Export CSV
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Desktop Filter Layout */}
                <Select 
                  value={selectedCategory} 
                  onValueChange={(value) => setSelectedCategory(value === "All" ? "All categories" : value)}
                >
                  <SelectTrigger className="h-9 gap-2 px-3 text-sm bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50 w-auto">
                    <Filter className="w-4 h-4" />
                    <SelectValue placeholder="All categories" />
                    <ChevronDown className="w-4 h-4" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem 
                        key={category} 
                        value={category === "All" ? "All categories" : category}
                      >
                        {category === "All" ? "All categories" : category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                  <div className="text-[11px] uppercase tracking-wide text-zinc-500">Cost</div>
                  <Input
                    type="number"
                    placeholder="Min"
                    value={minCost}
                    onChange={(e) => setMinCost(e.target.value)}
                    className="h-9 w-20 px-3 text-sm"
                  />
                  <span className="text-zinc-300">—</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={maxCost}
                    onChange={(e) => setMaxCost(e.target.value)}
                    className="h-9 w-20 px-3 text-sm"
                  />
                </div>

                <div className="hidden md:block h-6 w-px bg-zinc-200 mx-1" />

                <Select value={selectedRenewal} onValueChange={setSelectedRenewal}>
                  <SelectTrigger className="h-9 gap-2 px-3 text-sm bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50 w-auto">
                    <CalendarClock className="w-4 h-4" />
                    <SelectValue placeholder="Any time" />
                    <ChevronDown className="w-4 h-4" />
                  </SelectTrigger>
                  <SelectContent>
                    {renewalOptions.map((option) => (
                      <SelectItem key={option.value} value={option.label}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="h-9 text-sm px-3"
                >
                  Clear
                </Button>
                
                <Button
                  onClick={exportToCsv}
                  className="h-9 text-sm px-3 bg-zinc-900 text-white hover:bg-zinc-800"
                >
                  Export CSV
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {isMobile ? (
          /* Mobile Card Layout */
          <div className="space-y-3 p-4">
            {filteredSubscriptions.map((subscription) => {
              const daysUntil = getDaysUntilRenewal(subscription.renewal_date);
              return (
                <Card key={subscription.id} className="border border-zinc-200 bg-white hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      {/* Header with icon, name and cost */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-200 p-2 ring-1 ring-inset ring-zinc-200/60 flex items-center justify-center flex-shrink-0">
                            <div className="text-sm font-medium text-zinc-600">
                              {subscription.name.charAt(0)}
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-base text-zinc-900 truncate">{subscription.name}</div>
                            <div className="text-sm text-zinc-500 truncate">{subscription.vendor}</div>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-3">
                          <div className="font-semibold text-lg text-zinc-900">{formatCurrency(subscription.cost)}</div>
                          <div className="text-xs text-zinc-500">/month</div>
                        </div>
                      </div>
                      
                      {/* Renewal and Category */}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-zinc-400" />
                          <span className="text-zinc-600">{formatRenewalDate(subscription.renewal_date)}</span>
                          <Badge 
                            variant={getRenewalBadgeVariant(daysUntil)}
                            className="text-xs font-medium px-2 py-0.5"
                          >
                            {daysUntil > 0 ? `In ${daysUntil}d` : daysUntil === 0 ? 'Today' : `${Math.abs(daysUntil)}d ago`}
                          </Badge>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {subscription.category}
                        </Badge>
                      </div>
                      
                      {/* Owner and Status */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-zinc-50 ring-1 ring-inset ring-zinc-200/60 text-[11px] font-medium text-zinc-600">
                              {(subscription.owner || 'U').charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-zinc-600">{subscription.owner || 'Unknown'}</span>
                        </div>
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-100 ring-1 ring-inset ring-emerald-200/60 capitalize text-xs">
                          {subscription.status}
                        </Badge>
                      </div>
                      
                      {/* Cancel Subscription Button */}
                      <div className="pt-2 mt-2 border-t border-zinc-100">
                        <CancellationHelper
                          subscriptionId={subscription.id}
                          subscriptionName={subscription.name}
                          vendor={subscription.vendor}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {filteredSubscriptions.length === 0 && (
              <div className="text-center py-8 text-zinc-500">
                No subscriptions found matching your filters.
              </div>
            )}
          </div>
        ) : (
          /* Desktop Table Layout */
          <div className="overflow-x-auto pt-2.5 pr-5 pb-2.5 pl-5">
            <Table className="min-w-full text-sm">
              <TableHeader className="text-left bg-white border-b border-zinc-200 sticky top-0 z-10">
                <TableRow>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500">Subscription</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500">Vendor</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500 text-right">Cost</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500 text-right">Renewal</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500">Category</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500">Owner</TableHead>
                  <TableHead className="px-5 py-3 font-medium text-[11px] uppercase tracking-wide text-zinc-500">Status</TableHead>
                  <TableHead className="px-5 py-3"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-zinc-200">
                {filteredSubscriptions.map((subscription) => {
                  const daysUntil = getDaysUntilRenewal(subscription.renewal_date);
                  return (
                    <TableRow key={subscription.id} className="hover:bg-zinc-50">
                      <TableCell className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-zinc-100 to-zinc-200 p-1.5 ring-1 ring-inset ring-zinc-200/60 flex items-center justify-center">
                            <div className="text-xs font-medium text-zinc-600">
                              {subscription.name.charAt(0)}
                            </div>
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium truncate">{subscription.name}</div>
                            <div className="text-xs text-zinc-500 truncate">{subscription.vendor}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3">{subscription.vendor}</TableCell>
                      <TableCell className="px-5 py-3 text-right">{formatCurrency(subscription.cost)}/mo</TableCell>
                      <TableCell className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2 sm:gap-2.5 md:gap-3 whitespace-nowrap leading-none">
                          <span className="text-sm font-medium text-zinc-700 tabular-nums">
                            {formatRenewalDate(subscription.renewal_date)}
                          </span>
                          <Badge 
                            variant={getRenewalBadgeVariant(daysUntil)}
                            className="text-xs font-medium px-2.5 py-0.5"
                          >
                            {daysUntil > 0 ? `In ${daysUntil}d` : daysUntil === 0 ? 'Today' : `${Math.abs(daysUntil)}d ago`}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3">{subscription.category}</TableCell>
                      <TableCell className="px-5 py-3">
                        <div className="inline-flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-zinc-50 ring-1 ring-inset ring-zinc-200/60 text-[11px] font-medium text-zinc-600">
                              {(subscription.owner || 'U').charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-zinc-700">{subscription.owner || 'Unknown'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3">
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-100 ring-1 ring-inset ring-emerald-200/60 capitalize">
                          {subscription.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-5 py-3 text-right">
                        <CancellationHelper
                          subscriptionId={subscription.id}
                          subscriptionName={subscription.name}
                          vendor={subscription.vendor}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SubscriptionsList;