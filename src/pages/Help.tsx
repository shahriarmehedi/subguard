import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MessageCircle, Mail, FileText, Video, ExternalLink } from "lucide-react";
import { ContactEmailDialog } from "@/components/help/ContactEmailDialog";
import { DocumentationDialog } from "@/components/help/DocumentationDialog";
import { GuideViewerDialog } from "@/components/help/GuideViewerDialog";
import { HelpSystemDialog } from "@/components/help/HelpSystemDialog";
import { AIChatDialog } from "@/components/help/AIChatDialog";
import { useAnalytics, usePageTiming } from "@/hooks/useAnalytics";
import { trackChatEvent } from "@/lib/monitoring";

export const HelpPage = () => {
  const navigate = useNavigate();
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [documentationOpen, setDocumentationOpen] = useState(false);
  const [guideViewerOpen, setGuideViewerOpen] = useState(false);
  const [helpSystemOpen, setHelpSystemOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [selectedGuideId, setSelectedGuideId] = useState<string>("getting-started");
  
  const { trackFeatureUsage, trackSearch } = useAnalytics();
  usePageTiming('help_page');

  const handleGuideClick = (guideId: string) => {
    setSelectedGuideId(guideId);
    setGuideViewerOpen(true);
    trackFeatureUsage('help_system', 'guide_opened', { guide_id: guideId });
  };

  const handleSearchChange = (value: string) => {
    if (value.length > 2) {
      trackSearch(value);
    }
  };

  const handleContactClick = () => {
    setContactDialogOpen(true);
    trackFeatureUsage('help_system', 'contact_opened');
  };

  const handleDocumentationClick = () => {
    setDocumentationOpen(true);
    trackFeatureUsage('help_system', 'documentation_opened');
  };

  const handleHelpSystemClick = () => {
    setHelpSystemOpen(true);
    trackFeatureUsage('help_system', 'comprehensive_help_opened');
  };
  const faqItems = [
    {
      question: "How do I add a new subscription?",
      answer: "Go to the Subscriptions page and click 'Add Subscription'. Fill in the subscription details including name, cost, billing cycle, and renewal date."
    },
    {
      question: "How do I set up renewal alerts?",
      answer: "Visit the Renewal Alerts page to configure when and how you want to be notified about upcoming subscription renewals. You can set email notifications and customize the timing."
    },
    {
      question: "How do I connect my Gmail account?",
      answer: "Go to Integrations and click 'Connect Gmail'. This allows the app to scan your emails for subscription confirmations and automatically detect new subscriptions."
    },
    {
      question: "Can I invite team members?",
      answer: "Yes! Go to the Team page and click 'Invite Team Member'. You can add colleagues to collaborate on subscription management for your organization."
    },
    {
      question: "How do I cancel a subscription?",
      answer: "On the Subscriptions page, click on any subscription to view details. Use the 'Cancel Subscription' feature or follow the provided cancellation guidance."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards, PayPal, and bank transfers. You can manage your payment methods in the Billing section."
    }
  ];

  const guides = [
    {
      title: "Getting Started Guide",
      description: "Learn the basics of managing your subscriptions",
      icon: <FileText className="w-5 h-5" />,
      badge: "Beginner"
    },
    {
      title: "Team Collaboration",
      description: "Set up team access and shared subscription management",
      icon: <Video className="w-5 h-5" />,
      badge: "Intermediate"
    },
    {
      title: "Advanced Analytics",
      description: "Understanding AI insights and spending patterns",
      icon: <FileText className="w-5 h-5" />,
      badge: "Advanced"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1">
          <Header />
          
          <main className="p-6">
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Header Section */}
              <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">Help & Support</h1>
                <p className="text-muted-foreground">
                  Find answers to common questions, learn how to use features, and get support when you need it.
                </p>
                
                 {/* Search Bar */}
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    placeholder="Search help articles..." 
                    className="pl-10"
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
                
                {/* Quick Access */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleHelpSystemClick}
                    className="flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Complete Help System
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleContactClick}
                    className="flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Get Support
                  </Button>
                </div>
              </div>

              <div className="grid gap-8 lg:grid-cols-3">
                {/* Quick Help Section */}
                <div className="lg:col-span-2 space-y-6">
                  {/* FAQ Section */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Frequently Asked Questions</CardTitle>
                      <CardDescription>
                        Quick answers to the most common questions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="single" collapsible className="w-full">
                        {faqItems.map((item, index) => (
                          <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="text-left">
                              {item.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">
                              {item.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>

                  {/* Guides Section */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Guides & Tutorials</CardTitle>
                      <CardDescription>
                        Step-by-step guides to help you master the platform
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {guides.map((guide, index) => {
                        const guideId = guide.title === "Getting Started Guide" ? "getting-started" 
                          : guide.title === "Team Collaboration" ? "team-collaboration"
                          : "advanced-analytics";
                        
                        return (
                          <div 
                            key={index} 
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                            onClick={() => handleGuideClick(guideId)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                {guide.icon}
                              </div>
                              <div>
                                <h4 className="font-medium">{guide.title}</h4>
                                <p className="text-sm text-muted-foreground">{guide.description}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">{guide.badge}</Badge>
                              <ExternalLink className="w-4 h-4 text-muted-foreground" />
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </div>

                {/* Contact & Support Sidebar */}
                <div className="space-y-6">
                  {/* Contact Support */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        Contact Support
                      </CardTitle>
                      <CardDescription>
                        Need personal assistance? We're here to help.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Button 
                        className="w-full" 
                        variant="default"
                        onClick={() => {
                          setAiChatOpen(true);
                          trackFeatureUsage('ai_chat', 'opened');
                          trackChatEvent('session_started');
                        }}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Start AI Chat
                      </Button>
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={handleContactClick}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Send Email
                      </Button>
                      <div className="text-sm text-muted-foreground text-center">
                        Avg. response time: <strong>2 hours</strong>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Links */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Links</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start"
                        onClick={handleDocumentationClick}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Documentation
                      </Button>
                      <Button variant="ghost" className="w-full justify-start">
                        <Video className="w-4 h-4 mr-2" />
                        Video Tutorials
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start"
                        onClick={() => {
                          navigate('/forum');
                          trackFeatureUsage('community_forum', 'accessed');
                        }}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Community Forum
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Status */}
                  <Card>
                    <CardHeader>
                      <CardTitle>System Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm">All systems operational</span>
                      </div>
                      <Button variant="link" className="p-0 h-auto text-sm">
                        View status page
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      
      {/* Dialogs */}
      <ContactEmailDialog 
        open={contactDialogOpen} 
        onOpenChange={setContactDialogOpen} 
      />
      <DocumentationDialog 
        open={documentationOpen} 
        onOpenChange={setDocumentationOpen} 
      />
      <GuideViewerDialog 
        open={guideViewerOpen} 
        onOpenChange={setGuideViewerOpen}
        guideId={selectedGuideId}
      />
      <HelpSystemDialog 
        open={helpSystemOpen}
        onOpenChange={setHelpSystemOpen}
      />
      <AIChatDialog 
        open={aiChatOpen}
        onOpenChange={setAiChatOpen}
      />
    </div>
  );
};