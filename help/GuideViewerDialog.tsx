import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, FileText, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface GuideStep {
  id: string;
  title: string;
  content: string;
  completed?: boolean;
}

interface Guide {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  estimatedTime: string;
  steps: GuideStep[];
}

const guides: Record<string, Guide> = {
  "getting-started": {
    id: "getting-started",
    title: "Getting Started Guide", 
    description: "Learn the basics of managing your subscriptions",
    difficulty: "Beginner",
    estimatedTime: "10 minutes",
    steps: [
      {
        id: "welcome",
        title: "Welcome to SubGuard",
        content: `# Welcome to SubGuard! 🎉

SubGuard is your comprehensive subscription management platform designed to help you:

- **Track all your subscriptions** in one centralized location
- **Never miss a renewal** with smart alerts and notifications
- **Optimize your spending** with AI-powered insights
- **Collaborate with teams** on shared subscription management

Let's get you set up in just a few simple steps!

## What You'll Learn:
1. Setting up your profile
2. Adding your first subscription
3. Configuring renewal alerts
4. Understanding your dashboard

Ready? Let's begin! 🚀`
      },
      {
        id: "profile-setup",
        title: "Set Up Your Profile",
        content: `# Step 1: Complete Your Profile

Your profile helps personalize your SubGuard experience and enables team collaboration.

## To set up your profile:

1. **Click on your avatar** in the top right corner
2. **Select "Settings"** from the dropdown menu
3. **Fill in your information**:
   - Full name
   - Profile picture (optional)
   - Email preferences
   
## Why this matters:
- **Team identification**: Colleagues can easily recognize you
- **Personalized experience**: Customized insights and recommendations
- **Communication**: Proper contact information for alerts and notifications

💡 **Tip**: Upload a clear profile picture to make team collaboration more personal and professional.

**Next**: We'll add your first subscription to start tracking your spending.`
      },
      {
        id: "first-subscription",
        title: "Add Your First Subscription",
        content: `# Step 2: Add Your First Subscription

Let's add your first subscription to SubGuard. We recommend starting with your most expensive or frequently used service.

## Adding a subscription manually:

1. **Navigate to the Subscriptions page** (sidebar menu)
2. **Click "Add Subscription"** button
3. **Fill in the details**:
   - **Name**: e.g., "Netflix", "Spotify Premium"
   - **Vendor**: The company name
   - **Cost**: Monthly or annual amount
   - **Category**: Entertainment, Productivity, etc.
   - **Renewal Date**: When it renews next
   - **Description**: Optional notes

## Pro Tips:
- **Be specific** with names (e.g., "Adobe Creative Suite" vs. just "Adobe")
- **Check your email** for exact renewal dates and amounts
- **Use categories** to organize subscriptions logically

## Example Entry:
- **Name**: Netflix Premium
- **Vendor**: Netflix
- **Cost**: $15.99
- **Category**: Entertainment
- **Renewal Date**: 15th of each month

**Next**: Set up alerts so you never miss a renewal!`
      },
      {
        id: "renewal-alerts",
        title: "Configure Renewal Alerts",
        content: `# Step 3: Set Up Renewal Alerts

Never get surprised by subscription renewals again! SubGuard can notify you in advance.

## Setting up alerts:

1. **Go to "Renewal Alerts"** in the sidebar
2. **Configure your preferences**:
   - **Email notifications**: 24 hours, 7 days, or both
   - **In-app notifications**: Real-time alerts in SubGuard
   - **Custom email**: Use a different email for alerts (optional)

## Recommended Settings:
- **7 days before**: Gives you time to decide if you want to keep the subscription
- **24 hours before**: Final reminder to take action
- **Both email and in-app**: Ensures you don't miss important alerts

## What happens next:
- You'll receive notifications before renewals
- You can quickly cancel or modify subscriptions
- Track which subscriptions you're actually using

💡 **Pro Tip**: Set up email alerts to go to an email you check regularly, like your main inbox.

**Next**: Let's explore your dashboard to see your spending insights!`
      },
      {
        id: "dashboard-overview",
        title: "Understanding Your Dashboard",
        content: `# Step 4: Your Dashboard Overview

Your dashboard is mission control for all your subscriptions. Let's explore what each section shows you.

## Dashboard Components:

### 📊 **Total Monthly Spending**
- Shows your total recurring monthly costs
- Includes annual subscriptions converted to monthly amounts
- Color-coded: Green (low), Yellow (moderate), Red (high spending)

### 📅 **Upcoming Renewals**
- Subscriptions renewing in the next 30 days
- Click any item to view details or take action
- Sorted by renewal date (soonest first)

### 📈 **Spending Trends**
- Visual chart of your subscription costs over time
- Helps identify spending patterns and growth
- Spot seasonal subscriptions or cost increases

### 🤖 **AI Insights**
- Smart recommendations based on your usage patterns
- Identifies potential duplicate services
- Suggests subscriptions you might not be using
- Highlights cost optimization opportunities

## Quick Actions:
- **Add Subscription**: Plus button in top right
- **View All Subscriptions**: Click "View All" on any widget
- **Filter & Search**: Use the search bar to find specific subscriptions

**Congratulations! 🎉** You've completed the getting started guide. You're now ready to take full control of your subscriptions!`
      }
    ]
  },
  "team-collaboration": {
    id: "team-collaboration",
    title: "Team Collaboration",
    description: "Set up team access and shared subscription management",
    difficulty: "Intermediate", 
    estimatedTime: "15 minutes",
    steps: [
      {
        id: "team-intro",
        title: "Introduction to Team Features",
        content: `# Team Collaboration in SubGuard

Perfect for organizations, departments, or any group that shares subscriptions!

## What you can do with teams:
- **Share subscription management** across multiple people
- **Track team-wide spending** and optimize costs
- **Assign responsibilities** for different subscriptions
- **Maintain visibility** without compromising security
- **Collaborate on decisions** about renewals and cancellations

## Team Structure:
- **Team Owner**: Full control, billing, and management
- **Admins**: Can manage subscriptions and invite members
- **Members**: Can view and edit assigned subscriptions

## Common Use Cases:
- **Startups**: Manage all SaaS tools and services
- **Marketing Teams**: Track advertising and analytics tools
- **Development Teams**: Monitor hosting, tools, and services
- **Departments**: Split costs and responsibilities

Let's get your team set up! 🚀`
      },
      {
        id: "create-team",
        title: "Creating Your Team",
        content: `# Step 1: Create Your Team

Setting up a team is quick and easy. You'll become the team owner with full administrative privileges.

## To create a team:

1. **Navigate to the Team page** in the sidebar
2. **Click "Create Team"** button
3. **Enter team details**:
   - **Team Name**: Be descriptive (e.g., "Acme Corp Marketing", "Startup Dev Team")
   - **Description**: Optional but helpful for context

## Team Name Best Practices:
- **Be specific**: Include company or department name
- **Keep it professional**: Other members will see this
- **Make it searchable**: Use terms team members would recognize

## Example Team Names:
- "TechStartup Engineering Team"
- "Digital Marketing Department"
- "Product Design Team"
- "Finance & Operations"

## What happens after creation:
- You become the team owner
- You can start inviting members
- Team dashboard becomes available
- Shared subscription management is enabled

**Next**: Let's invite your team members!`
      },
      {
        id: "invite-members",
        title: "Inviting Team Members",
        content: `# Step 2: Invite Team Members

Add colleagues to your team so they can collaborate on subscription management.

## Inviting members:

1. **On the Team page**, click "Invite Team Member"
2. **Enter their email address**
3. **Select their role**:
   - **Admin**: Can manage all subscriptions and invite others
   - **Member**: Can view and edit assigned subscriptions
4. **Click "Send Invitation"**

## Role Permissions:

### **Team Owner (You)**
- All permissions
- Manage billing and team settings
- Delete team

### **Admin**
- Add/edit/delete subscriptions
- Invite new members (but can't change roles)
- View all team analytics

### **Member**  
- View team subscriptions
- Edit subscriptions they're assigned to
- Add new subscriptions (with approval if required)

## Invitation Process:
1. **Email sent** to the invited person
2. **They click the link** and sign up/log in
3. **Automatically added** to your team
4. **Start collaborating** immediately

💡 **Tip**: Start with fewer permissions and upgrade as needed. You can always change roles later.

**Next**: Let's set up shared subscriptions!`
      },
      {
        id: "shared-subscriptions",
        title: "Managing Shared Subscriptions",
        content: `# Step 3: Shared Subscription Management

Now that your team is set up, let's manage subscriptions that multiple people use.

## Adding Team Subscriptions:

When adding subscriptions, you can now:
- **Assign to team members**: Who manages this subscription?
- **Set visibility**: Who can see and edit this subscription?
- **Track usage**: Who actually uses this service?
- **Split costs**: How is the cost divided?

## Team Subscription Workflow:

1. **Add the subscription** as normal
2. **Assign a primary owner** (who manages renewals)
3. **Add team members** who use the service
4. **Set cost allocation** (equal split, by usage, etc.)
5. **Configure notifications** for the whole team or specific members

## Common Team Subscriptions:
- **Development Tools**: GitHub, AWS, Heroku, CI/CD services
- **Design Software**: Adobe Creative Suite, Figma, Sketch
- **Communication**: Slack, Microsoft Teams, Zoom
- **Project Management**: Asana, Trello, Notion, Jira
- **Analytics**: Google Analytics, Mixpanel, Hotjar

## Best Practices:
- **Assign clear ownership**: One person responsible for each subscription
- **Regular reviews**: Monthly team meetings to review subscriptions
- **Document usage**: Keep notes on who uses what
- **Cost awareness**: Make sure everyone knows the team's spending

**Next**: Learn about team analytics and reporting!`
      },
      {
        id: "team-analytics",
        title: "Team Analytics & Reporting",
        content: `# Step 4: Team Analytics & Insights

Get powerful insights into your team's subscription spending and usage patterns.

## Team Dashboard Features:

### 📊 **Team Spending Overview**
- Total monthly team costs
- Spending by category (Development, Marketing, etc.)
- Cost per team member
- Budget tracking and alerts

### 👥 **Member Activity**
- Who's adding/managing subscriptions
- Individual vs. shared subscriptions
- Usage patterns by team member

### 📈 **Trends & Forecasting**
- Team spending growth over time
- Seasonal subscription patterns
- Renewal forecasting for budget planning

### 🎯 **Optimization Opportunities**
- Duplicate tools across team members
- Underutilized subscriptions
- Bulk discount opportunities
- Cost-saving recommendations

## Reporting Features:
- **Export team data** for accounting/finance
- **Generate spending reports** by department, member, or category
- **Automated monthly summaries** sent to team owners
- **Custom date ranges** for specific reporting periods

## Team Collaboration Tips:
- **Weekly reviews**: Quick team check-ins on new subscriptions
- **Quarterly audits**: Deeper analysis of all team tools
- **Budget planning**: Use forecasting for next quarter/year planning
- **Knowledge sharing**: Document which tools work best for which tasks

## Advanced Features:
- **Approval workflows**: Require approval for subscriptions over certain amounts
- **Budget limits**: Set spending caps per team member or category
- **Integration with finance tools**: Export to accounting software

**Congratulations!** 🎉 Your team is now set up for effective subscription collaboration!`
      }
    ]
  },
  "advanced-analytics": {
    id: "advanced-analytics",
    title: "Advanced Analytics",
    description: "Understanding AI insights and spending patterns",
    difficulty: "Advanced",
    estimatedTime: "20 minutes", 
    steps: [
      {
        id: "analytics-intro",
        title: "Introduction to Advanced Analytics",
        content: `# Advanced Analytics & AI Insights

Unlock the full power of your subscription data with SubGuard's advanced analytics and AI-driven insights.

## What You'll Master:
- **AI-powered recommendations** for cost optimization
- **Deep spending analysis** and trend identification  
- **Predictive modeling** for future expenses
- **Usage pattern recognition** to eliminate waste
- **ROI analysis** for each subscription
- **Custom reporting** and data visualization

## Key Benefits:
- **Save money** by identifying unused or duplicate subscriptions
- **Make data-driven decisions** about renewals and cancellations
- **Predict future costs** for better budget planning
- **Optimize your subscription portfolio** for maximum value
- **Track ROI** to justify subscription expenses

## Analytics Features Overview:
- 🤖 **AI Insights Dashboard**
- 📊 **Custom Reports & Visualizations**  
- 📈 **Predictive Cost Modeling**
- 🎯 **Usage & ROI Analysis**
- 🚨 **Intelligent Alerting**

Ready to become a subscription analytics expert? Let's dive in! 🚀`
      },
      {
        id: "ai-insights",
        title: "Understanding AI Insights",
        content: `# AI-Powered Insights & Recommendations

SubGuard's AI analyzes your subscription patterns to provide intelligent recommendations.

## Types of AI Insights:

### 🔍 **Duplicate Detection**
- Identifies subscriptions with overlapping functionality
- Examples: Multiple cloud storage services, competing streaming platforms
- Suggests consolidation opportunities
- Estimates potential savings

### 📉 **Usage Analysis**
- Tracks when you last used each service
- Identifies "zombie subscriptions" (paid but unused)
- Correlates usage with cost to find low-value subscriptions
- Suggests trials before committing to annual plans

### 💡 **Optimization Recommendations**
- Suggests cheaper alternatives to current subscriptions
- Identifies bulk discount opportunities
- Recommends plan downgrades for underutilized services
- Highlights subscriptions to cancel during low-usage periods

### 📊 **Spending Pattern Recognition**
- Identifies seasonal subscription patterns
- Detects unusual spending spikes
- Recognizes subscription creep (gradual cost increases)
- Predicts future subscription needs based on growth patterns

## How to Use AI Insights:

1. **Review weekly insights** on your dashboard
2. **Click on recommendations** to see detailed analysis
3. **Take action** on high-impact suggestions first
4. **Track savings** from implemented recommendations
5. **Provide feedback** to improve future suggestions

## Pro Tips:
- **Connect integrations** (Gmail, banking) for more accurate insights
- **Update usage information** regularly for better recommendations
- **Set savings goals** and track progress with AI help

**Next**: Let's create custom reports and visualizations!`
      },
      {
        id: "custom-reports",
        title: "Custom Reports & Visualizations", 
        content: `# Custom Reports & Data Visualization

Create powerful, customized reports to analyze your subscription data from every angle.

## Report Types Available:

### 📊 **Spending Analysis Reports**
- Monthly/quarterly/annual spending breakdowns
- Category-based analysis (Entertainment, Productivity, etc.)
- Vendor comparison and concentration analysis
- Cost trend analysis with growth rates

### 🎯 **Usage & ROI Reports**
- Subscription utilization rates
- Cost per use calculations
- ROI analysis by subscription
- Value-based ranking of all subscriptions

### 👥 **Team & Collaboration Reports**
- Team spending by member
- Shared vs. individual subscription costs
- Department-wise expense allocation
- Team efficiency and cost optimization opportunities

### 📈 **Forecasting & Budget Reports**
- Future spending predictions (1-12 months)
- Budget vs. actual analysis
- Renewal scheduling and cash flow impact
- Growth trajectory modeling

## Creating Custom Reports:

1. **Go to Reports section** in the main menu
2. **Select report type** from available templates
3. **Customize parameters**:
   - Date ranges
   - Categories or vendors to include/exclude
   - Team members (if applicable)
   - Metrics to display
4. **Choose visualization style** (charts, tables, etc.)
5. **Generate and review** the report
6. **Export or schedule** for regular delivery

## Advanced Visualization Options:
- **Interactive charts** with drill-down capabilities
- **Heat maps** for spending intensity by category/time
- **Trend lines** with projections
- **Comparative analysis** (period-over-period)
- **Custom dashboards** with multiple widgets

## Automation Features:
- **Scheduled reports** sent via email
- **Automated insights** when patterns change
- **Alert triggers** based on custom thresholds
- **Data export** to Excel, CSV, or PDF formats

**Next**: Master predictive analytics and forecasting!`
      },
      {
        id: "predictive-analytics",
        title: "Predictive Analytics & Forecasting",
        content: `# Predictive Analytics & Cost Forecasting

Use advanced modeling to predict future subscription costs and make proactive financial decisions.

## Forecasting Capabilities:

### 📈 **Cost Prediction Models**
- **Linear Growth**: Based on historical spending trends
- **Seasonal Adjustments**: Account for cyclical subscription patterns
- **Growth-Based**: Factor in business/personal growth rates
- **Scenario Planning**: Model different growth/reduction scenarios

### 🎯 **Renewal Forecasting**
- Predict which subscriptions are likely to renew
- Estimate price increases based on historical data
- Model impact of plan changes or consolidation
- Cash flow planning for upcoming renewals

### 📊 **Usage Trend Analysis**
- Predict future usage patterns for each subscription
- Identify subscriptions likely to become underutilized
- Forecast when to upgrade or downgrade plans
- Model team growth impact on subscription needs

## Setting Up Predictive Models:

1. **Navigate to Analytics → Forecasting**
2. **Select prediction timeframe** (3, 6, or 12 months)
3. **Choose modeling approach**:
   - Conservative (based on current trends)
   - Aggressive (factor in growth assumptions)
   - Custom (set your own parameters)
4. **Review predictions** and key assumptions
5. **Export forecasts** for budget planning

## Key Metrics Predicted:
- **Total Monthly Costs** (3-12 months out)
- **Annual Spending Projections**
- **Individual Subscription Growth**
- **Category-Level Trends**
- **Team Expansion Costs** (if applicable)

## Using Forecasts for Planning:
- **Budget Planning**: Set realistic subscription budgets
- **Cash Flow Management**: Plan for large annual renewals
- **Growth Planning**: Understand subscription costs as you scale
- **Optimization Timing**: When to review and optimize subscriptions

## Advanced Features:
- **Confidence Intervals**: Understand prediction accuracy
- **Sensitivity Analysis**: How changes affect predictions
- **What-If Scenarios**: Model different decision outcomes
- **Alert Setup**: Get notified when actual spending deviates from predictions

**Next**: Learn advanced usage analysis and ROI optimization!`
      },
      {
        id: "roi-optimization",
        title: "ROI Analysis & Optimization",
        content: `# ROI Analysis & Subscription Optimization

Master the art of measuring and maximizing return on investment for every subscription.

## ROI Calculation Methods:

### 💰 **Direct Value Measurement**
- **Productivity gains**: Time saved using the tool
- **Revenue attribution**: Tools that directly generate income
- **Cost avoidance**: Subscriptions that prevent larger expenses
- **Efficiency multipliers**: Tools that amplify team output

### 📊 **Usage-Based ROI**
- **Cost per use**: Total cost divided by usage frequency
- **Active user ratio**: Percentage of team actually using the service
- **Feature utilization**: Are you using premium features you pay for?
- **Alternative cost comparison**: Cost vs. hiring or other solutions

### 🎯 **Strategic Value Assessment**
- **Competitive advantage**: Tools that give you an edge
- **Risk mitigation**: Security, backup, compliance tools
- **Future value**: Investments in growth and scalability
- **Integration value**: How well tools work together

## ROI Optimization Strategies:

### 🔍 **Regular ROI Audits**
1. **Monthly Quick Reviews**: Check usage stats for all subscriptions
2. **Quarterly Deep Dives**: Comprehensive ROI analysis
3. **Annual Strategic Reviews**: Align subscriptions with business goals
4. **Usage Tracking**: Monitor who uses what and how often

### 📈 **Optimization Actions**
- **Plan Downgrades**: Move to cheaper tiers when usage doesn't justify premium
- **Consolidation**: Replace multiple tools with comprehensive alternatives
- **Negotiation**: Use usage data to negotiate better rates
- **Elimination**: Cancel subscriptions with consistently low ROI

### 🚀 **Maximizing Value**
- **Training Programs**: Ensure teams fully utilize tools they pay for
- **Feature Exploration**: Regularly explore new features to increase value
- **Integration Setup**: Connect tools to multiply their effectiveness
- **Best Practice Sharing**: Team knowledge sharing on tool optimization

## Advanced ROI Metrics:

### 📊 **Quantitative Measures**
- **Revenue per dollar spent** on subscription
- **Time savings** (hours) × hourly rate
- **Error reduction** and quality improvements
- **Customer satisfaction** improvements

### 🎯 **Qualitative Assessments**
- **Strategic alignment** with business objectives
- **Team satisfaction** and adoption rates
- **Competitive positioning** and market advantage
- **Innovation enablement** and future readiness

## ROI Dashboard & Reporting:
- **Real-time ROI tracking** for all subscriptions
- **Comparative ROI analysis** across categories
- **ROI trend visualization** over time
- **Automated recommendations** based on ROI thresholds
- **Team ROI scorecards** for collaborative optimization

## Optimization Action Plan:
1. **Identify low-ROI subscriptions** (bottom 20%)
2. **Analyze usage patterns** and barriers to adoption
3. **Implement improvement strategies** or prepare for cancellation
4. **Track ROI improvements** over time
5. **Scale successful optimization strategies** across all subscriptions

**Congratulations!** 🎉 You're now equipped with advanced analytics skills to maximize your subscription ROI and make data-driven decisions about your subscription portfolio!`
      }
    ]
  }
};

interface GuideViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guideId?: string;
}

export function GuideViewerDialog({ open, onOpenChange, guideId = "getting-started" }: GuideViewerDialogProps) {
  const [currentGuide, setCurrentGuide] = useState(guides[guideId]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  const currentStep = currentGuide?.steps[currentStepIndex];
  const progress = currentGuide ? ((currentStepIndex + 1) / currentGuide.steps.length) * 100 : 0;

  const handleNextStep = () => {
    if (currentGuide && currentStepIndex < currentGuide.steps.length - 1) {
      if (currentStep) {
        setCompletedSteps(prev => new Set([...prev, currentStep.id]));
      }
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleStepSelect = (stepIndex: number) => {
    setCurrentStepIndex(stepIndex);
  };

  // Update guide when guideId prop changes
  useEffect(() => {
    if (guideId && guides[guideId] && guides[guideId] !== currentGuide) {
      setCurrentGuide(guides[guideId]);
      setCurrentStepIndex(0);
      setCompletedSteps(new Set());
    }
  }, [guideId, currentGuide]);

  if (!currentGuide) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-6xl max-h-[85vh] min-h-[400px] sm:min-h-[600px] p-0 flex flex-col">
        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <div className="w-80 border-r bg-muted/30 flex flex-col">
            <DialogHeader className="p-6 pb-4 flex-shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {currentGuide.title}
              </DialogTitle>
              <div className="flex gap-2 pt-2">
                <Badge variant="outline">{currentGuide.difficulty}</Badge>
                <Badge variant="secondary">{currentGuide.estimatedTime}</Badge>
              </div>
            </DialogHeader>
            
            <div className="px-6 pb-4 flex-shrink-0">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </div>
            
            <ScrollArea className="flex-1 min-h-0">
              <div className="px-6 pb-6 space-y-1">
                {currentGuide.steps.map((step, index) => (
                  <Button
                    key={step.id}
                    variant={currentStepIndex === index ? "secondary" : "ghost"}
                    className="w-full justify-start text-left h-auto py-3"
                    onClick={() => handleStepSelect(index)}
                  >
                    <div className="flex items-center gap-3">
                      {completedSteps.has(step.id) ? (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-muted-foreground flex-shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-medium">{step.title}</div>
                        <div className="text-xs text-muted-foreground">Step {index + 1}</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
          
          {/* Content */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="p-6 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">{currentStep?.title}</h2>
                  <p className="text-muted-foreground">Step {currentStepIndex + 1} of {currentGuide.steps.length}</p>
                </div>
              </div>
            </div>
            
            <ScrollArea className="flex-1 min-h-0">
              <div className="p-6 max-w-4xl">
                <MarkdownRenderer content={currentStep?.content || ""} />
              </div>
            </ScrollArea>
            
            <div className="p-6 border-t flex-shrink-0">
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                
                {currentStepIndex < currentGuide.steps.length - 1 ? (
                  <Button onClick={handleNextStep}>
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button onClick={() => onOpenChange(false)}>
                    Complete Guide
                    <CheckCircle className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}