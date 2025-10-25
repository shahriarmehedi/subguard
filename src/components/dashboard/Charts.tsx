import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, BarChart3 } from "lucide-react";
import { useSubscriptionsData } from "@/hooks/useSubscriptionsData";

const Charts = () => {
  const spendChartRef = useRef<HTMLCanvasElement>(null);
  const renewalChartRef = useRef<HTMLCanvasElement>(null);
  const { loading, getChartData } = useSubscriptionsData();

  useEffect(() => {
    if (loading) return;
    
    // Initialize Chart.js when component mounts and data is ready
    const initCharts = async () => {
      try {
        const { Chart, registerables } = await import('chart.js');
        Chart.register(...registerables);

        const chartData = getChartData();

        // Spend & Savings Chart
        if (spendChartRef.current) {
          new Chart(spendChartRef.current, {
            type: 'bar',
            data: chartData.spendData,
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: true,
                  position: 'bottom',
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: function(value) {
                      return '$' + value;
                    }
                  }
                }
              }
            }
          });
        }

        // Renewals Chart  
        if (renewalChartRef.current) {
          new Chart(renewalChartRef.current, {
            type: 'bar',
            data: chartData.renewalData,
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false,
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                }
              }
            }
          });
        }
      } catch (error) {
        console.error('Error loading Chart.js:', error);
      }
    };

    initCharts();
  }, [loading, getChartData]);

  if (loading) {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 bg-white/90 backdrop-blur border-zinc-200/80">
          <CardHeader className="pb-3 border-b border-zinc-100">
            <div className="flex items-center justify-between">
              <div>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-3 w-20 mt-1" />
              </div>
              <Skeleton className="h-8 w-24" />
            </div>
          </CardHeader>
          <CardContent className="p-4 md:p-5">
            <Skeleton className="h-48 md:h-56 w-full" />
          </CardContent>
        </Card>
        <Card className="bg-white/90 backdrop-blur border-zinc-200/80">
          <CardHeader className="pb-3 border-b border-zinc-100">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-7 w-7" />
            </div>
          </CardHeader>
          <CardContent className="p-4 md:p-5">
            <Skeleton className="h-48 md:h-56 w-full" />
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Spend & Savings Chart */}
      <Card className="lg:col-span-2 bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl leading-none font-semibold tracking-tight">
                Spend & Savings
              </CardTitle>
              <p className="text-xs text-zinc-500 mt-1">Last 6 months</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-auto px-2.5 py-1.5 bg-white border-zinc-200/60 text-zinc-700 hover:bg-zinc-50"
            >
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              This Year
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-5">
          <div className="h-48 md:h-56">
            <canvas 
              ref={spendChartRef}
              className="w-full h-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Renewals by Month Chart */}
      <Card className="bg-white/90 backdrop-blur border-zinc-200/80 transition-shadow hover:shadow-md">
        <CardHeader className="pb-3 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg md:text-xl leading-none font-semibold text-zinc-900 tracking-tight">
              Renewals by Month
            </CardTitle>
            <div className="h-7 w-7 p-1.5 text-zinc-600 bg-zinc-50 rounded-md ring-1 ring-inset ring-zinc-200/60">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-5">
          <div className="h-48 md:h-56">
            <canvas 
              ref={renewalChartRef}
              className="w-full h-full"
            />
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default Charts;