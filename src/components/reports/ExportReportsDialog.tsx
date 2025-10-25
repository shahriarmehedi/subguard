import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon, Download } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { exportToCSV, generateReportName } from "@/lib/reportUtils";
import type { Subscription } from "@/hooks/useSubscriptionsData";

export interface ExportOptions {
  format: "csv" | "pdf";
  dateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
  includeTypes: {
    summary: boolean;
    subscriptions: boolean;
    kpis: boolean;
  };
  fileName: string;
}

interface ExportReportsDialogProps {
  subscriptions: Subscription[];
  kpis: {
    activeCount: number;
    monthlySpend: number;
    upcomingRenewals: number;
    estimatedSavings: number;
  };
}

export const ExportReportsDialog = ({ subscriptions, kpis }: ExportReportsDialogProps) => {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    format: "csv",
    dateRange: { from: undefined, to: undefined },
    includeTypes: {
      summary: true,
      subscriptions: true,
      kpis: true
    },
    fileName: generateReportName()
  });

  const handleExport = async () => {
    setExporting(true);
    
    try {
      // Filter subscriptions by date range if specified
      let exportData = subscriptions;
      
      if (options.dateRange.from || options.dateRange.to) {
        exportData = subscriptions.filter(sub => {
          const subDate = new Date(sub.created_at);
          
          if (options.dateRange.from && subDate < options.dateRange.from) {
            return false;
          }
          
          if (options.dateRange.to && subDate > options.dateRange.to) {
            return false;
          }
          
          return true;
        });
      }

      if (options.format === "csv") {
        await exportToCSV(exportData, kpis, options);
        toast({
          title: "Export successful",
          description: `Report exported as ${options.fileName}.csv`,
        });
      } else {
        // PDF export would be implemented here
        toast({
          title: "PDF Export",
          description: "PDF export feature coming soon!",
        });
      }
      
      setOpen(false);
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting your report.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[92vw] sm:w-full max-w-md max-h-[85vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Export Report</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Export Format */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Export Format</Label>
            <Select
              value={options.format}
              onValueChange={(value: "csv" | "pdf") => 
                setOptions(prev => ({ ...prev, format: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV Spreadsheet</SelectItem>
                <SelectItem value="pdf">PDF Document</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Date Range (Optional)</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">From</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !options.dateRange.from && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {options.dateRange.from ? format(options.dateRange.from, "MMM dd") : "Any date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={options.dateRange.from}
                      onSelect={(date) => 
                        setOptions(prev => ({ 
                          ...prev, 
                          dateRange: { ...prev.dateRange, from: date }
                        }))
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">To</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !options.dateRange.to && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {options.dateRange.to ? format(options.dateRange.to, "MMM dd") : "Any date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={options.dateRange.to}
                      onSelect={(date) => 
                        setOptions(prev => ({ 
                          ...prev, 
                          dateRange: { ...prev.dateRange, to: date }
                        }))
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Include Types */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Include in Export</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="summary"
                  checked={options.includeTypes.summary}
                  onCheckedChange={(checked) =>
                    setOptions(prev => ({
                      ...prev,
                      includeTypes: { ...prev.includeTypes, summary: !!checked }
                    }))
                  }
                />
                <Label htmlFor="summary" className="text-sm">Executive Summary</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="subscriptions"
                  checked={options.includeTypes.subscriptions}
                  onCheckedChange={(checked) =>
                    setOptions(prev => ({
                      ...prev,
                      includeTypes: { ...prev.includeTypes, subscriptions: !!checked }
                    }))
                  }
                />
                <Label htmlFor="subscriptions" className="text-sm">Detailed Subscriptions</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="kpis"
                  checked={options.includeTypes.kpis}
                  onCheckedChange={(checked) =>
                    setOptions(prev => ({
                      ...prev,
                      includeTypes: { ...prev.includeTypes, kpis: !!checked }
                    }))
                  }
                />
                <Label htmlFor="kpis" className="text-sm">Key Performance Indicators</Label>
              </div>
            </div>
          </div>

          {/* File Name */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">File Name</Label>
            <Input
              value={options.fileName}
              onChange={(e) => 
                setOptions(prev => ({ ...prev, fileName: e.target.value }))
              }
              placeholder="subscription-report"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={exporting} className="w-full sm:w-auto">
            {exporting ? "Exporting..." : "Export Report"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};