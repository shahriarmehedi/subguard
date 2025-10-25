import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTeamData } from "@/hooks/useTeamData";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { teamSchema } from "@/lib/validation";

interface CreateTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateTeamDialog = ({ open, onOpenChange }: CreateTeamDialogProps) => {
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(false);
  const { createTeam } = useTeamData();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!teamName.trim()) {
      toast.error("Please enter a team name");
      return;
    }

    // Validate using the team schema
    const result = teamSchema.safeParse({ name: teamName.trim() });
    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }

    setLoading(true);
    try {
      await createTeam(teamName.trim());
      setTeamName("");
      onOpenChange(false);
    } catch (error) {
      // Error is handled in the hook
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full max-w-[425px] sm:max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Users className="h-4 w-4 sm:h-5 sm:w-5" />
            Create Team
          </DialogTitle>
          <DialogDescription className="text-sm">
            Create a new team to start collaborating on subscription management with your colleagues.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="teamName">Team Name</Label>
            <Input
              id="teamName"
              type="text"
              placeholder="My Team"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              maxLength={50}
              autoFocus
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="w-full sm:w-auto touch-target"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto touch-target">
              {loading ? "Creating..." : "Create Team"}
            </Button>
          </div>
        </form>

        <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted rounded-lg">
          <p className="font-medium mb-1">Note:</p>
          <p>As team owner, you'll be able to:</p>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>Invite and manage team members</li>
            <li>View team-wide subscription statistics</li>
            <li>Access team insights and reports</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
};