import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { 
  Mail, 
  Phone, 
  MessageCircle, 
  Globe, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Copy,
  ExternalLink
} from "lucide-react";

interface VendorContact {
  id: string;
  vendor_name: string;
  cancellation_email?: string;
  cancellation_phone?: string;
  cancellation_url?: string;
  cancellation_method: string;
  difficulty_rating: number;
  average_time_days: number;
  notes?: string;
}

interface CancellationAttempt {
  id: string;
  method: string;
  status: string;
  notes?: string;
  attempted_at: string;
  completed_at?: string;
}

interface CancellationHelperProps {
  subscriptionId: string;
  subscriptionName: string;
  vendor: string;
}

const CancellationHelper = ({ subscriptionId, subscriptionName, vendor }: CancellationHelperProps) => {
  const { user } = useAuth();
  const [vendorContact, setVendorContact] = useState<VendorContact | null>(null);
  const [attempts, setAttempts] = useState<CancellationAttempt[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [emailTemplate, setEmailTemplate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendorContact();
    fetchCancellationAttempts();
  }, [vendor, subscriptionId]);

  const fetchVendorContact = async () => {
    try {
      const { data, error } = await supabase
        .from('vendor_contacts')
        .select('*')
        .ilike('vendor_name', `%${vendor}%`)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setVendorContact(data);
      if (data) {
        setSelectedMethod(data.cancellation_method);
        generateEmailTemplate(data);
      }
    } catch (error) {
      console.error('Error fetching vendor contact:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCancellationAttempts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cancellation_attempts')
        .select('*')
        .eq('subscription_id', subscriptionId)
        .eq('user_id', user.id)
        .order('attempted_at', { ascending: false });

      if (error) throw error;
      setAttempts(data || []);
    } catch (error) {
      console.error('Error fetching cancellation attempts:', error);
    }
  };

  const generateEmailTemplate = (contact: VendorContact) => {
    const template = `Subject: Cancellation Request for ${subscriptionName}

Dear ${contact.vendor_name} Support Team,

I am writing to request the immediate cancellation of my subscription to ${subscriptionName}.

Account Details:
- Service: ${subscriptionName}
- Subscription holder: [Your Name]
- Account email: [Your Email]
- Account ID/Number: [If available]

I would like to cancel this subscription effective immediately. Please confirm the cancellation and provide details about:
1. The last billing date
2. Any final charges
3. Data retention policy

Please process this cancellation request within your standard timeframe and send me a confirmation email once completed.

Thank you for your assistance.

Best regards,
[Your Name]
[Your Contact Information]`;

    setEmailTemplate(template);
  };

  const recordCancellationAttempt = async () => {
    if (!user || !selectedMethod) return;

    try {
      const { error } = await supabase
        .from('cancellation_attempts')
        .insert({
          user_id: user.id,
          subscription_id: subscriptionId,
          method: selectedMethod,
          notes,
          status: 'attempted'
        });

      if (error) throw error;

      toast.success('Cancellation attempt recorded');
      setNotes("");
      await fetchCancellationAttempts();
    } catch (error: any) {
      console.error('Error recording attempt:', error);
      toast.error('Failed to record cancellation attempt');
    }
  };

  const markAsCompleted = async (attemptId: string) => {
    try {
      const { error } = await supabase
        .from('cancellation_attempts')
        .update({ 
          status: 'successful', 
          completed_at: new Date().toISOString() 
        })
        .eq('id', attemptId);

      if (error) throw error;

      toast.success('Marked as successfully cancelled');
      await fetchCancellationAttempts();
    } catch (error: any) {
      console.error('Error updating attempt:', error);
      toast.error('Failed to update attempt');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const getDifficultyColor = (rating: number) => {
    if (rating <= 2) return "bg-green-500";
    if (rating <= 3) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      case 'chat': return <MessageCircle className="h-4 w-4" />;
      case 'portal': return <Globe className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="animate-pulse bg-muted h-6 w-48 rounded"></CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="animate-pulse bg-muted h-4 w-full rounded"></div>
            <div className="animate-pulse bg-muted h-4 w-3/4 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <AlertTriangle className="h-4 w-4 mr-2" />
          Cancel Subscription
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[95vw] sm:w-full max-w-[500px] sm:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Cancel {subscriptionName}</DialogTitle>
          <DialogDescription>
            Get help cancelling your subscription with pre-drafted templates and contact information.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Vendor Information */}
          {vendorContact && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Cancellation Information for {vendorContact.vendor_name}</span>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getDifficultyColor(vendorContact.difficulty_rating)} text-white`}>
                      Difficulty: {vendorContact.difficulty_rating}/5
                    </Badge>
                    <Badge variant="outline">
                      <Clock className="h-3 w-3 mr-1" />
                      ~{vendorContact.average_time_days} days
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {vendorContact.notes && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">{vendorContact.notes}</p>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  {vendorContact.cancellation_email && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="text-sm">{vendorContact.cancellation_email}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => copyToClipboard(vendorContact.cancellation_email!)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {vendorContact.cancellation_phone && (
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span className="text-sm">{vendorContact.cancellation_phone}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => copyToClipboard(vendorContact.cancellation_phone!)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {vendorContact.cancellation_url && (
                    <div className="flex items-center justify-between p-3 border rounded-lg md:col-span-2">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <span className="text-sm">{vendorContact.cancellation_url}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => copyToClipboard(vendorContact.cancellation_url!)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => window.open(vendorContact.cancellation_url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Email Template */}
          {selectedMethod === 'email' && emailTemplate && (
            <Card>
              <CardHeader>
                <CardTitle>Pre-drafted Email Template</CardTitle>
                <CardDescription>
                  Copy this template and customize it with your account details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Textarea 
                    value={emailTemplate}
                    onChange={(e) => setEmailTemplate(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                  <div className="flex gap-2">
                    <Button onClick={() => copyToClipboard(emailTemplate)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Template
                    </Button>
                    {vendorContact?.cancellation_email && (
                      <Button 
                        variant="outline"
                        onClick={() => window.open(`mailto:${vendorContact.cancellation_email}?subject=Cancellation Request for ${subscriptionName}&body=${encodeURIComponent(emailTemplate)}`)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Open in Email
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Record Attempt */}
          <Card>
            <CardHeader>
              <CardTitle>Record Cancellation Attempt</CardTitle>
              <CardDescription>
                Track your cancellation efforts to follow up if needed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select cancellation method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="chat">Live Chat</SelectItem>
                  <SelectItem value="portal">Online Portal</SelectItem>
                </SelectContent>
              </Select>

              <Textarea
                placeholder="Add notes about your cancellation attempt..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />

              <Button onClick={recordCancellationAttempt} disabled={!selectedMethod}>
                Record Attempt
              </Button>
            </CardContent>
          </Card>

          {/* Previous Attempts */}
          {attempts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Previous Attempts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attempts.map((attempt) => (
                    <div key={attempt.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getMethodIcon(attempt.method)}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium capitalize">{attempt.method}</span>
                            <Badge variant={attempt.status === 'successful' ? 'default' : 'secondary'}>
                              {attempt.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {new Date(attempt.attempted_at).toLocaleDateString()}
                          </p>
                          {attempt.notes && (
                            <p className="text-sm text-muted-foreground mt-1">{attempt.notes}</p>
                          )}
                        </div>
                      </div>
                      {attempt.status === 'attempted' && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => markAsCompleted(attempt.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Successful
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CancellationHelper;