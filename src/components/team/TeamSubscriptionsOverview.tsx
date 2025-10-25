import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { AlertTriangle, DollarSign, Users, Eye } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

interface TeamSubscription {
  id: string;
  name: string;
  vendor: string;
  cost: number;
  category: string;
  user_id: string;
  profiles?: {
    full_name: string;
    email: string;
  } | null;
}

interface DuplicateGroup {
  key: string;
  subscriptions: TeamSubscription[];
  totalCost: number;
  potentialSaving: number;
}

interface TeamSubscriptionsOverviewProps {
  teamId: string;
}

export const TeamSubscriptionsOverview = ({ teamId }: TeamSubscriptionsOverviewProps) => {
  const [subscriptions, setSubscriptions] = useState<TeamSubscription[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchTeamSubscriptions();
  }, [teamId]);

  const fetchTeamSubscriptions = async () => {
    try {
      setLoading(true);
      
      // Get all team members
      const { data: members, error: membersError } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId);

      if (membersError) throw membersError;

      if (!members || members.length === 0) {
        setSubscriptions([]);
        setDuplicates([]);
        return;
      }

      const memberIds = members.map(m => m.user_id);

      // Get all subscriptions for team members
      const { data: subsData, error: subsError } = await supabase
        .from('subscriptions')
        .select('id, name, vendor, cost, category, user_id')
        .in('user_id', memberIds)
        .eq('status', 'active');

      if (subsError) throw subsError;

      // Get profiles for the users who have subscriptions
      if (subsData && subsData.length > 0) {
        const subscriptionUserIds = [...new Set(subsData.map(s => s.user_id))];
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, full_name, email')
          .in('user_id', subscriptionUserIds);

        if (profilesError) throw profilesError;

        // Join the data manually
        const subsWithProfiles = subsData.map(sub => ({
          ...sub,
          profiles: profilesData?.find(p => p.user_id === sub.user_id) || null
        }));

        setSubscriptions(subsWithProfiles);
        identifyDuplicates(subsWithProfiles);
      } else {
        setSubscriptions([]);
        setDuplicates([]);
      }
    } catch (error: any) {
      console.error('Error fetching team subscriptions:', error);
      toast.error('Failed to load team subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const identifyDuplicates = (subs: TeamSubscription[]) => {
    // Group subscriptions by vendor-name combination
    const groups: Record<string, TeamSubscription[]> = {};
    
    subs.forEach(sub => {
      const key = `${sub.vendor}-${sub.name}`.toLowerCase();
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(sub);
    });

    // Find groups with more than one subscription (duplicates)
    const duplicateGroups: DuplicateGroup[] = [];
    
    Object.entries(groups).forEach(([key, groupSubs]) => {
      if (groupSubs.length > 1) {
        const totalCost = groupSubs.reduce((sum, sub) => sum + parseFloat(sub.cost.toString()), 0);
        const cheapestCost = Math.min(...groupSubs.map(sub => parseFloat(sub.cost.toString())));
        const potentialSaving = totalCost - cheapestCost;

        duplicateGroups.push({
          key,
          subscriptions: groupSubs,
          totalCost,
          potentialSaving
        });
      }
    });

    setDuplicates(duplicateGroups);
  };

  const totalPotentialSavings = duplicates.reduce((sum, group) => sum + group.potentialSaving, 0);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="animate-pulse bg-muted h-6 w-48 rounded"></CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse bg-muted h-12 w-full rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Subscriptions
        </CardTitle>
        <CardDescription>
          Overview of all team subscriptions and potential optimizations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 border rounded-lg">
              <div className="text-2xl font-bold">{subscriptions.length}</div>
              <p className="text-sm text-muted-foreground">Total Subscriptions</p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(totalPotentialSavings)}
              </div>
              <p className="text-sm text-muted-foreground">Potential Savings</p>
            </div>
          </div>

          {/* Duplicates Section */}
          {duplicates.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span className="font-medium">Duplicate Subscriptions Found</span>
                <Badge variant="secondary">{duplicates.length}</Badge>
              </div>

              {duplicates.slice(0, showAll ? duplicates.length : 2).map((group) => (
                <div key={group.key} className="p-4 border rounded-lg bg-orange-50 border-orange-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">
                      {group.subscriptions[0].vendor} - {group.subscriptions[0].name}
                    </span>
                    <Badge className="bg-orange-500 text-white">
                      Save {formatCurrency(group.potentialSaving)}/mo
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    {group.subscriptions.map((sub) => (
                      <div key={sub.id} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <Users className="h-3 w-3" />
                          {sub.profiles?.full_name || 'Unknown User'}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {formatCurrency(sub.cost)}/mo
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-2">
                    Consider consolidating to a team plan or cancelling duplicate subscriptions
                  </p>
                </div>
              ))}

              {duplicates.length > 2 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowAll(!showAll)}
                  className="w-full"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {showAll ? 'Show Less' : `Show ${duplicates.length - 2} More`}
                </Button>
              )}
            </div>
          )}

          {/* Recent Subscriptions */}
          <div className="space-y-3">
            <span className="font-medium">Recent Team Subscriptions</span>
            
            {subscriptions.slice(0, 5).map((sub) => (
              <div key={sub.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium">{sub.name}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3" />
                    {sub.profiles?.full_name || 'Unknown User'}
                    <Badge variant="outline" className="text-xs">{sub.category}</Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(sub.cost)}</div>
                  <div className="text-xs text-muted-foreground">per month</div>
                </div>
              </div>
            ))}

            {subscriptions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No team subscriptions yet</p>
                <p className="text-sm">Team members can start adding their subscriptions</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};