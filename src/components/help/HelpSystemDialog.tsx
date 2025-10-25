import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Search, 
  BookOpen, 
  MessageCircle, 
  Video, 
  FileText, 
  Lightbulb,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  Ticket,
  Shield
} from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { ContactEmailDialog } from "./ContactEmailDialog";
import { TicketingDialog } from "./TicketingDialog";
import { GDPRComplianceDialog } from "./GDPRComplianceDialog";
import { useAnalytics } from "@/hooks/useAnalytics";

interface HelpSystemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface GuideSection {
  id: string;
  title: string;
  description: string;
  content: string;
  category: "getting-started" | "subscriptions" | "features" | "troubleshooting";
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime?: string;
  tags: string[];
  lastUpdated: string;
}

const helpGuides: GuideSection[] = [
  {
    id: "getting-started",
    title: "Getting Started with SubGuard",
    description: "Learn the basics of managing your subscriptions",
    category: "getting-started",
    difficulty: "beginner",
    estimatedTime: "5 min",
    tags: ["basics", "setup", "dashboard"],
    lastUpdated: "2024-01-15",
    content: `# Getting Started with SubGuard

Welcome to SubGuard! This guide will help you get up and running quickly.

## Quick Setup
1. **Add Your First Subscription**: Click the "+" button in your dashboard
2. **Set Up Notifications**: Configure renewal alerts in Settings
3. **Connect Integrations**: Link your email for automatic detection

## Dashboard Overview
- **KPI Cards**: See your monthly costs and subscription count at a glance
- **Subscription List**: Manage all your services in one place
- **AI Insights**: Get personalized recommendations to save money

## Tips for Success
- Set up email notifications to never miss renewals
- Review your subscriptions monthly
- Use categories to organize your services
- Check AI insights regularly for optimization tips

## Next Steps
Once you're comfortable with the basics, explore:
- Advanced filtering and search
- Team collaboration features
- Detailed analytics and reports`
  },
  {
    id: "adding-subscriptions",
    title: "Adding and Managing Subscriptions",
    description: "How to add, edit, and organize your subscriptions",
    category: "subscriptions",
    difficulty: "beginner",
    estimatedTime: "3 min",
    tags: ["subscriptions", "management", "organization"],
    lastUpdated: "2024-01-10",
    content: `# Adding and Managing Subscriptions

## Adding a New Subscription

### Manual Entry
1. Click the **"Add Subscription"** button
2. Fill in the required fields:
   - Service name
   - Cost and billing cycle
   - Renewal date
   - Category (optional)
3. Click **"Save"** to add the subscription

### Automatic Detection
- Connect your Gmail account for automatic subscription detection
- SubGuard will scan for subscription emails and suggest new entries

## Editing Subscriptions
- Click on any subscription card to edit details
- Update costs, renewal dates, or categories as needed
- Changes are saved automatically

## Organization Tips
- Use **categories** to group similar services (Entertainment, Productivity, etc.)
- Add **notes** for important details (family plan, student discount, etc.)
- Set **custom renewal dates** if they differ from billing dates

## Bulk Actions
- Select multiple subscriptions using checkboxes
- Perform bulk operations like category updates or deletion
- Export selected subscriptions to CSV`
  },
  {
    id: "ai-insights",
    title: "Understanding AI Insights",
    description: "Get the most out of AI-powered recommendations",
    category: "features",
    difficulty: "intermediate",
    estimatedTime: "4 min",
    tags: ["ai", "insights", "optimization", "savings"],
    lastUpdated: "2024-01-12",
    content: `# Understanding AI Insights

AI Insights analyzes your subscriptions and provides personalized recommendations to help you save money and optimize your services.

## Types of Insights

### Cost Optimization
- **Alternative Services**: Cheaper alternatives to expensive subscriptions
- **Plan Downgrades**: When you might be paying for features you don't use
- **Bundle Opportunities**: Family or team plans that could save money

### Duplicate Detection
- **Overlapping Services**: Services with similar functionality
- **Redundant Features**: Multiple services providing the same features
- **Consolidation Opportunities**: Ways to reduce service overlap

### Usage Optimization
- **Underutilized Services**: Subscriptions you rarely use
- **Seasonal Adjustments**: Services to pause during certain periods
- **Feature Recommendations**: Making better use of existing subscriptions

## How AI Analysis Works
1. **Data Analysis**: Reviews your subscription portfolio
2. **Market Research**: Compares with current market offerings
3. **Pattern Recognition**: Identifies optimization opportunities
4. **Personalized Recommendations**: Tailored advice based on your usage

## Acting on Insights
- Review each recommendation carefully
- Click **"Learn More"** for detailed explanations
- Use the **"Take Action"** buttons for quick implementation
- Track your savings over time

## Best Practices
- Check insights monthly for new opportunities
- Implement high-impact recommendations first
- Monitor changes after implementing suggestions
- Provide feedback to improve future recommendations`
  },
  {
    id: "troubleshooting",
    title: "Common Issues and Solutions",
    description: "Resolve common problems quickly",
    category: "troubleshooting",
    difficulty: "beginner",
    estimatedTime: "5 min",
    tags: ["troubleshooting", "support", "issues"],
    lastUpdated: "2024-01-08",
    content: `# Common Issues and Solutions

## Subscription Detection Issues

### Gmail Integration Not Working
**Problem**: Automatic subscription detection isn't finding services
**Solutions**:
1. Check Gmail permissions in Settings → Integrations
2. Re-authorize Gmail access
3. Ensure subscription emails aren't in spam folder
4. Wait 24 hours for initial scan to complete

### Missing Renewals
**Problem**: Renewal dates showing incorrectly
**Solutions**:
1. Verify the original subscription email for correct date
2. Account for trial periods that might extend renewal dates
3. Check if the service uses different billing and renewal dates
4. Manually update the date if automatic detection is incorrect

## Notification Problems

### Not Receiving Alerts
**Problem**: Missing renewal notifications
**Solutions**:
1. Check email settings in Settings → Notifications
2. Verify email address is correct in your profile
3. Check spam/junk folder
4. Ensure notifications are enabled for the subscription

### Too Many Notifications
**Problem**: Receiving excessive alerts
**Solutions**:
1. Adjust notification timing in settings
2. Disable notifications for specific subscriptions
3. Use digest mode instead of individual alerts
4. Set up filters in your email client

## Performance Issues

### Slow Loading
**Problem**: Dashboard takes too long to load
**Solutions**:
1. Clear browser cache and cookies
2. Disable browser extensions temporarily
3. Check internet connection
4. Try a different browser

### Sync Issues
**Problem**: Changes not saving or syncing
**Solutions**:
1. Check internet connection
2. Refresh the page
3. Log out and log back in
4. Contact support if issues persist

## Getting Help
If these solutions don't resolve your issue:
1. Use the in-app help chat
2. Email support with detailed description
3. Include screenshots if relevant
4. Mention your browser and device type`
  }
];

const faqs = [
  {
    question: "How does SubGuard detect my subscriptions automatically?",
    answer: "SubGuard scans your connected Gmail account for subscription-related emails, including receipts, renewal notices, and welcome emails. It uses AI to extract relevant information like service names, costs, and renewal dates.",
    category: "features"
  },
  {
    question: "Is my financial data secure?",
    answer: "Yes, SubGuard uses bank-level encryption and security measures. We never store your payment information and only access the minimum data needed to provide our service. All data is encrypted in transit and at rest.",
    category: "security"
  },
  {
    question: "Can I cancel subscriptions directly through SubGuard?",
    answer: "SubGuard helps you track and manage your subscriptions, but cancellations must be done directly with each service provider. We provide quick links and cancellation guides to make this process easier.",
    category: "subscriptions"
  },
  {
    question: "How accurate are the AI insights?",
    answer: "AI insights are based on current market data and your usage patterns. While we strive for accuracy, we recommend reviewing each suggestion carefully as your specific needs may vary.",
    category: "ai"
  },
  {
    question: "Can I share my subscription data with family members?",
    answer: "Yes! SubGuard offers team collaboration features that allow you to share subscription management with family members or team members while maintaining privacy controls.",
    category: "features"
  }
];

export function HelpSystemDialog({ open, onOpenChange }: HelpSystemDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGuide, setSelectedGuide] = useState<GuideSection | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [showTicketing, setShowTicketing] = useState(false);
  const [showGDPR, setShowGDPR] = useState(false);
  const [activeTab, setActiveTab] = useState("guides");
  const { trackFeatureUsage, trackSearch } = useAnalytics();

  useEffect(() => {
    if (open) {
      trackFeatureUsage("help_system", "opened");
    }
  }, [open, trackFeatureUsage]);

  const filteredGuides = helpGuides.filter(guide =>
    guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guide.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guide.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredFAQs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (value.length > 2) {
      trackSearch(value, filteredGuides.length + filteredFAQs.length);
    }
  };

  const handleGuideClick = (guide: GuideSection) => {
    setSelectedGuide(guide);
    trackFeatureUsage("help_system", "guide_viewed", { guide_id: guide.id });
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "intermediate": return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "advanced": return <Star className="h-4 w-4 text-red-500" />;
      default: return null;
    }
  };

  if (selectedGuide) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[80vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedGuide(null)}
                >
                  ← Back to Help
                </Button>
                <Separator orientation="vertical" className="h-4" />
                <DialogTitle>{selectedGuide.title}</DialogTitle>
              </div>
              <div className="flex items-center gap-2">
                {getDifficultyIcon(selectedGuide.difficulty)}
                <Badge variant="secondary" className="capitalize">
                  {selectedGuide.difficulty}
                </Badge>
                {selectedGuide.estimatedTime && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {selectedGuide.estimatedTime}
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            <MarkdownRenderer content={selectedGuide.content} />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[80vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Help & Documentation
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search help articles, guides, and FAQs..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="guides" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Guides
                </TabsTrigger>
                <TabsTrigger value="faqs" className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  FAQs
                </TabsTrigger>
                <TabsTrigger value="contact" className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Contact
                </TabsTrigger>
              </TabsList>

              <TabsContent value="guides" className="space-y-4">
                <ScrollArea className="h-[50vh]">
                  <div className="grid gap-4">
                    {filteredGuides.map((guide) => (
                      <Card 
                        key={guide.id} 
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                        onClick={() => handleGuideClick(guide)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <CardTitle className="text-base">{guide.title}</CardTitle>
                              <CardDescription>{guide.description}</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              {getDifficultyIcon(guide.difficulty)}
                              {guide.estimatedTime && (
                                <Badge variant="outline" className="flex items-center gap-1 text-xs">
                                  <Clock className="h-3 w-3" />
                                  {guide.estimatedTime}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <div className="flex gap-1">
                              {guide.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                            <Badge variant="outline" className="capitalize">
                              {guide.category.replace('-', ' ')}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="faqs" className="space-y-4">
                <ScrollArea className="h-[50vh]">
                  <div className="space-y-4">
                    {filteredFAQs.map((faq, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle className="text-base">{faq.question}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{faq.answer}</p>
                          <Badge variant="outline" className="mt-2 capitalize">
                            {faq.category}
                          </Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="contact" className="space-y-4">
                <ScrollArea className="h-[50vh]">
                  <div className="grid gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <MessageCircle className="h-5 w-5" />
                          Contact Support
                        </CardTitle>
                        <CardDescription>
                          Get help with general questions and feedback.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button onClick={() => setShowContact(true)} className="w-full" variant="outline">
                          Send Email Message
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Ticket className="h-5 w-5" />
                          Support Tickets
                        </CardTitle>
                        <CardDescription>
                          Create and track support tickets for technical issues.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button onClick={() => setShowTicketing(true)} className="w-full">
                          Manage Tickets
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Shield className="h-5 w-5" />
                          Data & Privacy
                        </CardTitle>
                        <CardDescription>
                          GDPR compliance, data export, and privacy controls.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button onClick={() => setShowGDPR(true)} className="w-full" variant="outline">
                          Privacy Rights
                        </Button>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Video className="h-5 w-5" />
                          Video Tutorials
                        </CardTitle>
                        <CardDescription>
                          Coming soon: Step-by-step video guides for common tasks.
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      <ContactEmailDialog 
        open={showContact} 
        onOpenChange={setShowContact} 
      />
      
      <TicketingDialog
        open={showTicketing}
        onOpenChange={setShowTicketing}
      />
      
      <GDPRComplianceDialog
        open={showGDPR}
        onOpenChange={setShowGDPR}
      />
    </>
  );
}