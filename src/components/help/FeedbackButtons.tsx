import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface FeedbackButtonsProps {
  messageId: string;
  onFeedback: (messageId: string, feedback: 'positive' | 'negative', comment?: string) => Promise<void>;
}

export const FeedbackButtons = ({ messageId, onFeedback }: FeedbackButtonsProps) => {
  const [feedback, setFeedback] = useState<'positive' | 'negative' | null>(null);
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleFeedback = async (type: 'positive' | 'negative') => {
    if (feedback) return; // Already submitted

    if (type === 'negative') {
      setShowCommentDialog(true);
      setFeedback(type);
    } else {
      setFeedback(type);
      setIsSubmitting(true);
      try {
        await onFeedback(messageId, type);
        toast({
          title: "Thank you!",
          description: "Your feedback helps us improve.",
        });
      } catch (error) {
        console.error('Error submitting feedback:', error);
        setFeedback(null);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleCommentSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onFeedback(messageId, 'negative', comment);
      setShowCommentDialog(false);
      toast({
        title: "Thank you!",
        description: "Your feedback helps us improve.",
      });
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setFeedback(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex gap-1 mt-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleFeedback('positive')}
          disabled={feedback !== null || isSubmitting}
          className={feedback === 'positive' ? 'text-green-600' : ''}
        >
          <ThumbsUp className={`w-3 h-3 ${feedback === 'positive' ? 'fill-current' : ''}`} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleFeedback('negative')}
          disabled={feedback !== null || isSubmitting}
          className={feedback === 'negative' ? 'text-red-600' : ''}
        >
          <ThumbsDown className={`w-3 h-3 ${feedback === 'negative' ? 'fill-current' : ''}`} />
        </Button>
        {feedback && (
          <span className="text-xs text-muted-foreground ml-2 self-center">
            Thank you!
          </span>
        )}
      </div>

      <Dialog open={showCommentDialog} onOpenChange={setShowCommentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Help us improve</DialogTitle>
            <DialogDescription>
              What could have been better about this response?
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional: Tell us more..."
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCommentDialog(false);
                setFeedback(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCommentSubmit} disabled={isSubmitting}>
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
