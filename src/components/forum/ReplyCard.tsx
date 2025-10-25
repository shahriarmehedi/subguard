import React from 'react';
import { ForumReply, useReplyVote, useVoteReply } from '@/hooks/useForumData';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Flag } from 'lucide-react';
import { format } from 'date-fns';
import { MarkdownRenderer } from '@/components/help/MarkdownRenderer';
import { useAuth } from '@/contexts/AuthContext';
import { useFlagReply } from '@/hooks/useForumData';
import { useToast } from '@/hooks/use-toast';
import VotingButtons from './VotingButtons';
import { useAnalytics } from '@/hooks/useAnalytics';

interface ReplyCardProps {
  reply: ForumReply;
}

const ReplyCard: React.FC<ReplyCardProps> = ({ reply }) => {
  const { user } = useAuth();
  const flagReply = useFlagReply();
  const { toast } = useToast();
  const { data: replyVote } = useReplyVote(reply.id);
  const voteReply = useVoteReply();
  const { trackFeatureUsage } = useAnalytics();

  const handleFlag = () => {
    if (!user) return;
    
    const reason = prompt('Please provide a reason for flagging this reply:');
    if (!reason) return;

    flagReply.mutate({ replyId: reply.id, reason });
  };

  const handleVote = (voteType: 'upvote' | 'downvote') => {
    voteReply.mutate({ replyId: reply.id, voteType });
    trackFeatureUsage('community_forum', 'reply_voted', { 
      reply_id: reply.id, 
      vote_type: voteType 
    });
  };

  return (
    <Card className={`p-3 sm:p-4 ${reply.is_flagged ? 'border-destructive' : ''}`}>
      <div className="flex gap-3 sm:gap-4">
        <VotingButtons
          upvoteCount={reply.upvote_count}
          downvoteCount={reply.downvote_count}
          currentVote={replyVote?.vote_type || null}
          onVote={handleVote}
          size="sm"
        />
        
        <Avatar className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
          <AvatarImage src={reply.author?.avatar_url || ''} />
          <AvatarFallback>
            {reply.author?.full_name?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="font-semibold text-sm">
                {reply.author?.full_name || 'Anonymous'}
              </span>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {format(new Date(reply.created_at), 'MMM d, yyyy h:mm a')}
              </span>
            </div>
            
            {user && user.id !== reply.user_id && !reply.is_flagged && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleFlag}
                disabled={flagReply.isPending}
              >
                <Flag className="h-3 w-3 mr-1" />
                Flag
              </Button>
            )}
          </div>

          <div className="prose prose-sm max-w-none dark:prose-invert">
            <MarkdownRenderer content={reply.content} />
          </div>

          {reply.is_flagged && (
            <p className="text-xs text-destructive mt-2">
              This reply has been flagged for review
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ReplyCard;
