import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Team {
  id: string;
  name: string;
  owner_id: string;
  plan_type: string;
  member_limit: number;
  created_at: string;
  updated_at: string;
}

interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
  profiles?: {
    full_name: string;
    email: string;
    avatar_url?: string;
  } | null;
}

interface TeamStats {
  totalSpending: number;
  potentialSavings: number;
  duplicateCount: number;
  totalSubscriptions: number;
}

export const useTeamData = () => {
  const { user } = useAuth();
  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamStats, setTeamStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeamData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch user's team (either owned or member of)
      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .or(`owner_id.eq.${user.id},id.in.(select team_id from team_members where user_id = ${user.id})`)
        .single();

      if (teamsError && teamsError.code !== 'PGRST116') {
        throw teamsError;
      }

      if (teamsData) {
        setTeam(teamsData);

        // Fetch team members
        const { data: membersData, error: membersError } = await supabase
          .from('team_members')
          .select('*')
          .eq('team_id', teamsData.id);

        if (membersError) throw membersError;

        // Fetch profiles for team members if we have members
        if (membersData && membersData.length > 0) {
          const memberUserIds = membersData.map(m => m.user_id);
          const { data: profilesData, error: profilesError } = await supabase
            .from('profiles')
            .select('user_id, full_name, email, avatar_url')
            .in('user_id', memberUserIds);

          if (profilesError) throw profilesError;

          // Join the data manually
          const membersWithProfiles = membersData.map(member => ({
            ...member,
            role: member.role as 'owner' | 'member',
            profiles: profilesData?.find(p => p.user_id === member.user_id) || null
          }));

          setTeamMembers(membersWithProfiles);
        } else {
          setTeamMembers([]);
        }

        // Calculate team statistics
        await calculateTeamStats(teamsData.id);
      }
    } catch (error: any) {
      console.error('Error fetching team data:', error);
      setError(error.message);
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  const calculateTeamStats = async (teamId: string) => {
    try {
      // Get all team members' user IDs
      const { data: members } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId);

      if (!members || members.length === 0) return;

      const memberIds = members.map(m => m.user_id);

      // Get all subscriptions for team members
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('name, vendor, cost, user_id')
        .in('user_id', memberIds)
        .eq('status', 'active');

      if (!subscriptions) return;

      // Calculate total spending
      const totalSpending = subscriptions.reduce((sum, sub) => sum + parseFloat(sub.cost.toString()), 0);

      // Find duplicates (same vendor across different users)
      const vendorCounts = subscriptions.reduce((acc, sub) => {
        const key = `${sub.vendor}-${sub.name}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const duplicates = Object.entries(vendorCounts).filter(([, count]) => count > 1);
      const duplicateCount = duplicates.length;

      // Calculate potential savings (assume 50% savings on duplicates)
      const duplicateSubscriptions = subscriptions.filter(sub => {
        const key = `${sub.vendor}-${sub.name}`;
        return vendorCounts[key] > 1;
      });

      const potentialSavings = duplicateSubscriptions.reduce((sum, sub) => 
        sum + (parseFloat(sub.cost.toString()) * 0.5), 0
      );

      setTeamStats({
        totalSpending,
        potentialSavings,
        duplicateCount,
        totalSubscriptions: subscriptions.length
      });
    } catch (error) {
      console.error('Error calculating team stats:', error);
    }
  };

  const createTeam = async (name: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('teams')
        .insert({
          name,
          owner_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      // Add owner as team member
      await supabase.from('team_members').insert({
        team_id: data.id,
        user_id: user.id,
        role: 'owner'
      });

      setTeam(data);
      toast.success('Team created successfully!');
      await fetchTeamData();
    } catch (error: any) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
      throw error;
    }
  };

  const inviteTeamMember = async (email: string) => {
    if (!team || !user) return;

    try {
      const { error } = await supabase
        .from('team_invitations')
        .insert({
          team_id: team.id,
          email,
          invited_by: user.id
        });

      if (error) throw error;

      toast.success(`Invitation sent to ${email}`);
      // Here you would typically send an email invitation
    } catch (error: any) {
      console.error('Error inviting team member:', error);
      toast.error('Failed to send invitation');
      throw error;
    }
  };

  const removeTeamMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast.success('Team member removed');
      await fetchTeamData();
    } catch (error: any) {
      console.error('Error removing team member:', error);
      toast.error('Failed to remove team member');
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [user]);

  // Set up real-time subscriptions for team changes
  useEffect(() => {
    if (!user || !team) return;

    const teamsChannel = supabase
      .channel('team_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'team_members',
          filter: `team_id=eq.${team.id}`
        },
        () => {
          fetchTeamData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'teams',
          filter: `id=eq.${team.id}`
        },
        () => {
          fetchTeamData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(teamsChannel);
    };
  }, [user, team?.id]);

  return {
    team,
    teamMembers,
    teamStats,
    loading,
    error,
    createTeam,
    inviteTeamMember,
    removeTeamMember,
    refreshTeamData: fetchTeamData
  };
};