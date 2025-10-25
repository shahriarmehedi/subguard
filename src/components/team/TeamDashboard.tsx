import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, UserPlus, Crown, TrendingUp, DollarSign, AlertTriangle } from "lucide-react";
import { useTeamData } from "@/hooks/useTeamData";
import { InviteTeamMemberDialog } from "./InviteTeamMemberDialog";
import { CreateTeamDialog } from "./CreateTeamDialog";
import { TeamMembersList } from "./TeamMembersList";
import { TeamSubscriptionsOverview } from "./TeamSubscriptionsOverview";
import { formatCurrency } from "@/lib/utils";

const TeamDashboard = () => {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { team, teamMembers, teamStats, loading } = useTeamData();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Users className="h-16 w-16 text-muted-foreground" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">No Team Found</h3>
          <p className="text-muted-foreground">Create a team to start collaborating on subscription management.</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Create Team
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Team Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 text-yellow-500" />
            {team.name}
          </h1>
          <p className="text-muted-foreground">
            {teamMembers.length} of {team.member_limit} members
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary">{team.plan_type}</Badge>
          <Button onClick={() => setShowInviteDialog(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite Member
          </Button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamMembers.length}</div>
            <p className="text-xs text-muted-foreground">
              {team.member_limit - teamMembers.length} slots available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Spending</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(teamStats?.totalSpending || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Monthly across all members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(teamStats?.potentialSavings || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              From duplicate subscriptions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duplicates Found</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {teamStats?.duplicateCount || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Across team members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Team Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TeamMembersList members={teamMembers} teamId={team.id} />
        <TeamSubscriptionsOverview teamId={team.id} />
      </div>

      <InviteTeamMemberDialog 
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        teamId={team.id}
      />
      
      <CreateTeamDialog 
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  );
};

export default TeamDashboard;