import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ReplyFormProps {
  onSubmit: (content: string) => void;
  isSubmitting?: boolean;
}

const ReplyForm: React.FC<ReplyFormProps> = ({ onSubmit, isSubmitting }) => {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || content.length < 10 || content.length > 5000) return;
    
    onSubmit(content.trim());
    setContent('');
  };

  const isValid = content.trim().length >= 10 && content.trim().length <= 5000;

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-lg border p-4">
      <div className="space-y-4">
        <div>
          <Label htmlFor="reply-content">Your Reply</Label>
          <Textarea
            id="reply-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your reply (10-5,000 characters)... Markdown supported"
            className="min-h-[120px] resize-y"
            maxLength={5000}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {content.length}/5,000 characters (minimum 10)
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setContent('')}
            disabled={!content || isSubmitting}
          >
            Clear
          </Button>
          <Button
            type="submit"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Posting...' : 'Post Reply'}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ReplyForm;
