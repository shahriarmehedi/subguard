import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSubscriptionsData } from "@/hooks/useSubscriptionsData";
import { 
  Heart, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle, 
  Target,
  Award,
  Zap
} from "lucide-react";
import { toast } from "sonner";

interface HealthMetric {
  name: string;
  score: number;
  maxScore: number;
  description: string;
  icon: React.ReactNode;
  recommendations: string[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  achieved: boolean;
  progress: number;
  target: number;
}

const HealthScore = () => {
  const { subscriptions, getKPIs } = useSubscriptionsData();
  const [overallScore, setOverallScore] = useState(0);
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');

  useEffect(() => {
    calculateHealthScore();
    calculateAchievements();
  }, [subscriptions]);

  const calculateHealthScore = () => {
    if (!subscriptions.length) {
      setOverallScore(0);
      setHealthMetrics([]);
      return;
    }

    const kpis = getKPIs();
    const now = new Date();
    const metrics: HealthMetric[] = [];

    // 1. Unused Subscriptions (30 points max)
    const totalSubscriptions = subscriptions.length;
    const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active').length;
    const unusedCount = totalSubscriptions - activeSubscriptions;
    const unusedScore = Math.max(0, 30 - (unusedCount * 10));
    
    metrics.push({
      name: "Active Usage",
      score: unusedScore,
      maxScore: 30,
      description: `${activeSubscriptions} of ${totalSubscriptions} subscriptions are active`,
      icon: <Zap className="h-4 w-4" />,
      recommendations: unusedCount > 0 ? [
        `Cancel ${unusedCount} unused subscription${unusedCount > 1 ? 's' : ''}`,
        "Review usage patterns monthly"
      ] : ["Great! All subscriptions are active"]
    });

    // 2. Cost Optimization (25 points max)
    const totalCost = subscriptions.reduce((sum, sub) => sum + parseFloat(sub.cost.toString()), 0);
    const averageCost = totalCost / subscriptions.length;
    const highCostSubs = subscriptions.filter(sub => parseFloat(sub.cost.toString()) > averageCost * 1.5);
    const costScore = Math.max(0, 25 - (highCostSubs.length * 5));

    metrics.push({
      name: "Cost Efficiency",
      score: costScore,
      maxScore: 25,
      description: `${highCostSubs.length} subscriptions are significantly above average cost`,
      icon: <Target className="h-4 w-4" />,
      recommendations: highCostSubs.length > 0 ? [
        "Review high-cost subscriptions for alternatives",
        "Negotiate better rates with vendors",
        "Consider annual billing for discounts"
      ] : ["Excellent cost management!"]
    });

    // 3. Renewal Management (25 points max)
    const upcomingRenewals = subscriptions.filter(sub => {
      const renewalDate = new Date(sub.renewal_date);
      const daysUntilRenewal = Math.ceil((renewalDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilRenewal <= 30 && daysUntilRenewal >= 0;
    });
    const overdueRenewals = subscriptions.filter(sub => {
      const renewalDate = new Date(sub.renewal_date);
      return renewalDate < now;
    });
    
    const renewalScore = Math.max(0, 25 - (overdueRenewals.length * 10) - (upcomingRenewals.length * 2));

    metrics.push({
      name: "Renewal Tracking",
      score: renewalScore,
      maxScore: 25,
      description: `${upcomingRenewals.length} renewals in next 30 days, ${overdueRenewals.length} overdue`,
      icon: <AlertCircle className="h-4 w-4" />,
      recommendations: [
        ...(overdueRenewals.length > 0 ? ["Update overdue renewal dates"] : []),
        ...(upcomingRenewals.length > 0 ? ["Review upcoming renewals"] : []),
        "Set up renewal alerts"
      ]
    });

    // 4. Category Diversification (20 points max)
    const categories = [...new Set(subscriptions.map(sub => sub.category))];
    const categoryScore = Math.min(20, categories.length * 4);

    metrics.push({
      name: "Portfolio Balance",
      score: categoryScore,
      maxScore: 20,
      description: `Subscriptions span ${categories.length} different categories`,
      icon: <CheckCircle className="h-4 w-4" />,
      recommendations: categories.length < 3 ? [
        "Consider diversifying subscription types",
        "Review business needs across categories"
      ] : ["Well-balanced subscription portfolio"]
    });

    setHealthMetrics(metrics);
    
    const totalScore = metrics.reduce((sum, metric) => sum + metric.score, 0);
    const maxTotalScore = metrics.reduce((sum, metric) => sum + metric.maxScore, 0);
    const percentage = Math.round((totalScore / maxTotalScore) * 100);
    
    setOverallScore(percentage);
    
    // Set trend (simplified - in real app you'd compare with historical data)
    if (percentage >= 80) setTrend('up');
    else if (percentage < 60) setTrend('down');
    else setTrend('stable');
  };

  const calculateAchievements = () => {
    const kpis = getKPIs();
    const totalCost = subscriptions.reduce((sum, sub) => sum + parseFloat(sub.cost.toString()), 0);

    const achievementList: Achievement[] = [
      {
        id: "first-sub",
        title: "Getting Started",
        description: "Add your first subscription",
        icon: <Zap className="h-4 w-4" />,
        achieved: subscriptions.length >= 1,
        progress: Math.min(subscriptions.length, 1),
        target: 1
      },
      {
        id: "cost-conscious",
        title: "Cost Conscious",
        description: "Keep monthly spending under $100",
        icon: <Target className="h-4 w-4" />,
        achieved: totalCost < 100,
        progress: Math.max(0, 100 - totalCost),
        target: 100
      },
      {
        id: "organized",
        title: "Well Organized",
        description: "Track 10 or more subscriptions",
        icon: <CheckCircle className="h-4 w-4" />,
        achieved: subscriptions.length >= 10,
        progress: Math.min(subscriptions.length, 10),
        target: 10
      },
      {
        id: "saver",
        title: "Smart Saver",
        description: "Identify $50+ in potential savings",
        icon: <Award className="h-4 w-4" />,
        achieved: kpis.estimatedSavings >= 50,
        progress: Math.min(kpis.estimatedSavings, 50),
        target: 50
      }
    ];

    setAchievements(achievementList);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <TrendingUp className="h-4 w-4 text-gray-600" />;
    }
  };

  const improveScore = () => {
    toast.info("Check the recommendations below to improve your health score!");
  };

  return (
    <div className="space-y-6">
      {/* Overall Health Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Subscription Health Score
          </CardTitle>
          <CardDescription>
            Your overall subscription management health based on usage, costs, and organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold flex items-center gap-2">
                <span className={getScoreColor(overallScore)}>{overallScore}</span>
                <span className="text-muted-foreground text-2xl">/100</span>
              </div>
              {getTrendIcon()}
            </div>
            <Badge className={`${getScoreBadgeColor(overallScore)} text-white`}>
              {overallScore >= 80 ? 'Excellent' : overallScore >= 60 ? 'Good' : 'Needs Improvement'}
            </Badge>
          </div>
          
          <Progress value={overallScore} className="mb-4" />
          
          {overallScore < 80 && (
            <Button onClick={improveScore} variant="outline" className="w-full">
              <Target className="h-4 w-4 mr-2" />
              Get Improvement Tips
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Health Metrics Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        {healthMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                {metric.icon}
                {metric.name}
              </CardTitle>
              <CardDescription>{metric.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">
                    {metric.score}/{metric.maxScore}
                  </span>
                  <Badge variant="outline">
                    {Math.round((metric.score / metric.maxScore) * 100)}%
                  </Badge>
                </div>
                
                <Progress value={(metric.score / metric.maxScore) * 100} />
                
                <div className="space-y-1">
                  {metric.recommendations.map((rec, idx) => (
                    <p key={idx} className="text-xs text-muted-foreground">
                      • {rec}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-500" />
            Achievements
          </CardTitle>
          <CardDescription>
            Unlock achievements as you improve your subscription management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((achievement) => (
              <div 
                key={achievement.id}
                className={`p-4 border rounded-lg ${achievement.achieved ? 'bg-green-50 border-green-200' : 'bg-gray-50'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {achievement.icon}
                    <span className="font-medium">{achievement.title}</span>
                  </div>
                  {achievement.achieved && (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground mb-2">
                  {achievement.description}
                </p>
                
                {!achievement.achieved && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Progress</span>
                      <span>{achievement.progress}/{achievement.target}</span>
                    </div>
                    <Progress value={(achievement.progress / achievement.target) * 100} className="h-2" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HealthScore;