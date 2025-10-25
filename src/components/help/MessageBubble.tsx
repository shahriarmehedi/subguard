import { cn } from "@/lib/utils";
import { SubscriptionCard } from "./SubscriptionCard";
import { FeedbackButtons } from "./FeedbackButtons";

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  messageType?: 'text' | 'card' | 'cards';
  metadata?: {
    subscriptions?: Array<{
      id: string;
      name: string;
      cost: number;
      renewal_date: string;
      category: string;
      currency?: string;
    }>;
  };
  messageId?: string;
  onFeedback?: (messageId: string, feedback: 'positive' | 'negative', comment?: string) => Promise<void>;
}

export const MessageBubble = ({ 
  role, 
  content, 
  timestamp, 
  messageType = 'text',
  metadata,
  messageId,
  onFeedback 
}: MessageBubbleProps) => {
  const isUser = role === 'user';

  return (
    <div className={cn(
      "flex mb-4 animate-in fade-in-50 slide-in-from-bottom-2",
      isUser ? "justify-end" : "justify-start"
    )}>
      <div className={cn(
        "max-w-[80%] rounded-lg px-4 py-3 shadow-sm",
        isUser 
          ? "bg-primary text-primary-foreground ml-12" 
          : "bg-muted text-foreground mr-12"
      )}>
        {messageType === 'cards' && metadata?.subscriptions ? (
          <div className="space-y-3">
            <div className="text-sm whitespace-pre-wrap break-words mb-3">
              {content}
            </div>
            {metadata.subscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
              />
            ))}
          </div>
        ) : (
          <div className="text-sm whitespace-pre-wrap break-words">
            {content}
          </div>
        )}
        
        {timestamp && (
          <div className={cn(
            "text-xs mt-1 opacity-70",
            isUser ? "text-primary-foreground" : "text-muted-foreground"
          )}>
            {timestamp}
          </div>
        )}
        
        {!isUser && messageId && onFeedback && (
          <FeedbackButtons
            messageId={messageId}
            onFeedback={onFeedback}
          />
        )}
      </div>
    </div>
  );
};
