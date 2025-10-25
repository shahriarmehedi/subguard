import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ForumThread } from '@/hooks/useForumData';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Eye, Pin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ThreadCardProps {
  thread: ForumThread;
}

const ThreadCard: React.FC<ThreadCardProps> = ({ thread }) => {
  const navigate = useNavigate();

  const contentPreview = thread.content.length > 150 
    ? thread.content.substring(0, 150) + '...' 
    : thread.content;

  return (
    <Card
      className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
      onClick={() => navigate(`/forum/${thread.id}`)}
    >
      <div className="flex gap-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={thread.author?.avatar_url || ''} />
          <AvatarFallback>
            {thread.author?.full_name?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {thread.is_pinned && (
              <Pin className="h-3 w-3 text-primary" />
            )}
            <h3 className="font-semibold text-base hover:text-primary transition-colors">
              {thread.title}
            </h3>
          </div>

          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
            {contentPreview}
          </p>

          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span className="font-medium">
              {thread.author?.full_name || 'Anonymous'}
            </span>
            
            {thread.category && (
              <Badge variant="outline" className="text-xs">
                {thread.category.name}
              </Badge>
            )}

            <div className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              <span>{thread.reply_count}</span>
            </div>

            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              <span>{thread.view_count}</span>
            </div>

            <span>
              {thread.last_reply_at
                ? `Last reply ${formatDistanceToNow(new Date(thread.last_reply_at), { addSuffix: true })}`
                : formatDistanceToNow(new Date(thread.created_at), { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ThreadCard;
