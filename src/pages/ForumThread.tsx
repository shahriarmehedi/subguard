import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useThread, useReplies, useCreateReply, useThreadVote, useVoteThread } from '@/hooks/useForumData';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Lock, Pin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MarkdownRenderer } from '@/components/help/MarkdownRenderer';
import ReplyCard from '@/components/forum/ReplyCard';
import ReplyForm from '@/components/forum/ReplyForm';
import VotingButtons from '@/components/forum/VotingButtons';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { useAnalytics } from '@/hooks/useAnalytics';

const ForumThread = () => {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { trackFeatureUsage } = useAnalytics();
  const { data: thread, isLoading: threadLoading } = useThread(threadId!);
  const { replies, isLoading: repliesLoading } = useReplies(threadId!);
  const createReply = useCreateReply();
  const { data: threadVote } = useThreadVote(threadId!);
  const voteThread = useVoteThread();

  useEffect(() => {
    if (thread) {
      trackFeatureUsage('community_forum', 'thread_viewed', { 
        thread_id: threadId,
        category: thread.category?.slug 
      });
    }
  }, [thread, threadId]);

  const handleReplySubmit = (content: string) => {
    if (!user || !threadId) return;
    
    createReply.mutate({
      content,
      thread_id: threadId,
      user_id: user.id,
    });

    trackFeatureUsage('community_forum', 'reply_posted', { thread_id: threadId });
  };

  const handleThreadVote = (voteType: 'upvote' | 'downvote') => {
    if (!threadId) return;
    voteThread.mutate({ threadId, voteType });
    trackFeatureUsage('community_forum', 'thread_voted', { 
      thread_id: threadId, 
      vote_type: voteType 
    });
  };

  if (threadLoading) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!thread) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 max-w-4xl mx-auto text-center">
          <p className="text-muted-foreground mb-4">Thread not found</p>
          <Button onClick={() => navigate('/forum')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Forum
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 md:p-8 max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <Button
          variant="ghost"
          onClick={() => navigate('/forum')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Forum
        </Button>

        {/* Thread Header */}
        <div className="bg-card rounded-lg border p-4 sm:p-6 mb-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <VotingButtons
              upvoteCount={thread.upvote_count}
              downvoteCount={thread.downvote_count}
              currentVote={threadVote?.vote_type || null}
              onVote={handleThreadVote}
              size="md"
            />
            
            <Avatar className="h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0">
              <AvatarImage src={thread.author?.avatar_url || ''} />
              <AvatarFallback>
                {thread.author?.full_name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {thread.is_pinned && (
                  <Badge variant="secondary">
                    <Pin className="h-3 w-3 mr-1" />
                    Pinned
                  </Badge>
                )}
                {thread.is_locked && (
                  <Badge variant="secondary">
                    <Lock className="h-3 w-3 mr-1" />
                    Locked
                  </Badge>
                )}
                {thread.category && (
                  <Badge variant="outline">{thread.category.name}</Badge>
                )}
              </div>
              
              <h1 className="text-xl sm:text-2xl font-bold mb-2 break-words">{thread.title}</h1>
              
              <div className="flex items-center gap-2 sm:gap-4 text-sm text-muted-foreground flex-wrap">
                <span>By {thread.author?.full_name || 'Anonymous'}</span>
                <span>•</span>
                <span>{format(new Date(thread.created_at), 'MMM d, yyyy')}</span>
                <span>•</span>
                <span>{thread.view_count} views</span>
                <span>•</span>
                <span>{thread.reply_count} replies</span>
              </div>
            </div>
          </div>

          <div className="mt-6 prose prose-sm max-w-none dark:prose-invert">
            <MarkdownRenderer content={thread.content} />
          </div>
        </div>

        {/* Replies Section */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">
            Replies ({thread.reply_count})
          </h2>
          
          {repliesLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : replies.length > 0 ? (
            <div className="space-y-4">
              {replies.map((reply) => (
                <ReplyCard key={reply.id} reply={reply} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No replies yet. Be the first to respond!
            </p>
          )}
        </div>

        {/* Reply Form */}
        {!thread.is_locked ? (
          <ReplyForm
            onSubmit={handleReplySubmit}
            isSubmitting={createReply.isPending}
          />
        ) : (
          <div className="bg-muted rounded-lg p-6 text-center">
            <Lock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">
              This thread is locked and cannot accept new replies
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ForumThread;
