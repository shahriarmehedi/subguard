import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Search, FileText, Users, BarChart3, CreditCard, Settings, Bell, Calendar, X } from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface DocumentationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const documentationSections = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: <FileText className="w-4 h-4" />,
    content: `
# Getting Started with SubGuard

Welcome to SubGuard! This guide will help you get up and running quickly with managing your subscriptions.

## Setting Up Your Account

1. **Complete Your Profile**: Add your name and profile picture in Settings
2. **Connect Payment Methods**: Link your bank accounts or credit cards for automatic detection
3. **Add Your First Subscription**: Start by manually adding a few of your current subscriptions

## Adding Subscriptions

### Manual Entry
- Go to the Subscriptions page
- Click "Add Subscription"
- Fill in the subscription details:
  - Name (e.g., "Netflix", "Spotify")
  - Vendor/Company name
  - Cost per billing cycle
  - Category (Entertainment, Productivity, etc.)
  - Renewal date
  - Description (optional)

### Automatic Detection
Connect your Gmail account to automatically detect new subscriptions from confirmation emails.

## Dashboard Overview

Your dashboard shows:
- **Total Monthly Spending**: Sum of all active subscriptions
- **Upcoming Renewals**: Subscriptions renewing in the next 30 days
- **Cost Trends**: Spending patterns over time
- **AI Insights**: Smart recommendations to optimize your subscriptions

## Next Steps
- Set up renewal alerts
- Explore AI insights
- Invite team members (if needed)
    `
  },
  {
    id: "subscriptions",
    title: "Managing Subscriptions",
    icon: <CreditCard className="w-4 h-4" />,
    content: `
# Managing Subscriptions

Learn how to effectively track, organize, and optimize your subscriptions.

## Subscription Details

Each subscription includes:
- **Basic Info**: Name, vendor, cost, category
- **Billing Details**: Cycle, renewal date, payment method
- **Usage Tracking**: How much you're using the service
- **Cancellation Info**: Easy access to cancellation methods

## Categories

Organize subscriptions by category:
- **Entertainment**: Netflix, Spotify, YouTube Premium
- **Productivity**: Microsoft Office, Adobe Creative Suite
- **Development**: GitHub, AWS, hosting services
- **Health & Fitness**: Gym memberships, nutrition apps
- **News & Media**: Newspaper subscriptions, podcast services

## Bulk Operations
- Filter by category, status, or cost
- Export subscription data
- Bulk edit multiple subscriptions

## Cost Tracking
- View spending by category
- Track cost changes over time
- Set spending budgets and alerts
    `
  },
  {
    id: "teams",
    title: "Team Collaboration",
    icon: <Users className="w-4 h-4" />,
    content: `
# Team Collaboration

Manage subscriptions collaboratively with your team or organization.

## Creating Teams

1. Go to the Team page
2. Click "Create Team"
3. Enter team name and description
4. Invite team members via email

## Team Roles

- **Owner**: Full access, can manage team settings and billing
- **Admin**: Can manage subscriptions and invite members
- **Member**: Can view and edit assigned subscriptions

## Shared Subscriptions

- Add subscriptions that multiple team members use
- Track who has access to each service
- Split costs across team members
- Manage renewal responsibilities

## Team Dashboard

View team-wide metrics:
- Total team spending
- Subscriptions by department
- Usage analytics
- Cost optimization opportunities

## Permission Management
- Control who can add/edit subscriptions
- Set approval workflows for new subscriptions
- Manage access to sensitive billing information
    `
  },
  {
    id: "analytics",
    title: "Analytics & Reports",
    icon: <BarChart3 className="w-4 h-4" />,
    content: `
# Analytics & Reports

Gain insights into your subscription spending and usage patterns.

## AI Insights

Our AI analyzes your subscription data to provide:
- **Duplicate Services**: Identify overlapping subscriptions
- **Unused Subscriptions**: Services you're not actively using
- **Cost Optimization**: Suggestions to reduce spending
- **Usage Patterns**: When and how you use different services

## Reports

Generate detailed reports:
- **Spending Reports**: Monthly/yearly cost breakdown
- **Category Analysis**: Spending by subscription type
- **Renewal Forecasting**: Predict future expenses
- **ROI Analysis**: Value assessment of each subscription

## Custom Dashboards
- Create personalized views of your data
- Set up automated report delivery
- Export data for external analysis

## Alerts & Notifications
- Spending threshold alerts
- Unusual activity notifications
- Renewal reminders
- Price change alerts
    `
  },
  {
    id: "integrations",
    title: "Integrations",
    icon: <Settings className="w-4 h-4" />,
    content: `
# Integrations

Connect SubGuard with your other tools and services for seamless subscription management.

## Gmail Integration

Connect your Gmail account to:
- Automatically detect new subscriptions from confirmation emails
- Track subscription-related communications
- Import billing information and renewal dates

### Setup Process:
1. Go to Integrations page
2. Click "Connect Gmail"
3. Authorize SubGuard to access your email
4. Configure scanning preferences

## Bank Account Integration

Link your bank accounts to:
- Automatically detect subscription charges
- Verify payment methods
- Track actual spending vs. budgets

## API Access

For developers:
- REST API for subscription data
- Webhooks for real-time updates
- Export capabilities
- Custom integrations

## Third-Party Tools
- Calendar integration for renewal reminders
- Slack notifications for team updates
- Expense tracking software integration
    `
  },
  {
    id: "billing",
    title: "Billing & Payments",
    icon: <CreditCard className="w-4 h-4" />,
    content: `
# Billing & Payments

Manage your SubGuard subscription and payment information.

## Subscription Plans

- **Free Plan**: Up to 10 subscriptions, basic features
- **Pro Plan**: Unlimited subscriptions, AI insights, team collaboration
- **Enterprise**: Advanced features, priority support, custom integrations

## Payment Methods
- Credit/debit cards
- PayPal
- Bank transfers (Enterprise)

## Billing Cycle
- Monthly or annual billing
- Automatic renewals
- Prorated upgrades/downgrades

## Invoices & Receipts
- Download invoices from the Billing page
- Email receipts for expense reports
- Tax information for business accounts

## Support
- 24/7 support for paid plans
- Priority support for Enterprise customers
- Dedicated account management for large teams
    `
  }
];

export function DocumentationDialog({ open, onOpenChange }: DocumentationDialogProps) {
  const [selectedSection, setSelectedSection] = useState(documentationSections[0]);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSections = documentationSections.filter(section =>
    section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    section.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-6xl max-h-[85vh] min-h-[400px] sm:min-h-[600px] p-0 flex flex-col">
        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <div className="w-80 border-r bg-muted/30 flex flex-col">
            <DialogHeader className="p-6 pb-4 flex-shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Documentation
              </DialogTitle>
            </DialogHeader>
            
            <div className="px-6 pb-4 flex-shrink-0 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search documentation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted"
                    onClick={() => setSearchTerm("")}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
              
              {searchTerm && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>
                    {filteredSections.length} result{filteredSections.length !== 1 ? 's' : ''} found
                  </span>
                  {filteredSections.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => setSearchTerm("")}
                    >
                      Clear search
                    </Button>
                  )}
                </div>
              )}
            </div>
            
            <ScrollArea className="flex-1 min-h-0">
              <div className="px-6 pb-6 space-y-2">
                {filteredSections.length > 0 ? (
                  filteredSections.map((section) => (
                    <Button
                      key={section.id}
                      variant={selectedSection.id === section.id ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => setSelectedSection(section)}
                    >
                      {section.icon}
                      <span className="ml-2">{section.title}</span>
                    </Button>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-sm font-medium">No results found</p>
                    <p className="text-xs mt-1">
                      Try adjusting your search terms or{" "}
                      <Button
                        variant="link"
                        className="p-0 h-auto text-xs underline"
                        onClick={() => setSearchTerm("")}
                      >
                        clear the search
                      </Button>
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
          
          {/* Content */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="p-6 border-b flex-shrink-0">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                {selectedSection.icon}
                {selectedSection.title}
              </h2>
            </div>
            
            <ScrollArea className="flex-1 min-h-0">
              <div className="p-6 max-w-4xl">
                <MarkdownRenderer content={selectedSection.content} />
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}