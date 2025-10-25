import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface VotingButtonsProps {
  upvoteCount: number;
  downvoteCount: number;
  currentVote: 'upvote' | 'downvote' | null;
  onVote: (voteType: 'upvote' | 'downvote') => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

const VotingButtons: React.FC<VotingButtonsProps> = ({
  upvoteCount,
  downvoteCount,
  currentVote,
  onVote,
  disabled = false,
  size = 'md',
}) => {
  const { user } = useAuth();
  const isDisabled = disabled || !user;

  const netScore = upvoteCount - downvoteCount;
  const scoreColor = netScore > 0 ? 'text-green-600 dark:text-green-400' : netScore < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground';

  const buttonContent = (
    <div className="flex flex-col items-center gap-1">
      <Button
        variant="ghost"
        size={size === 'sm' ? 'sm' : 'icon'}
        className={cn(
          'h-8 w-8 rounded-md transition-colors',
          currentVote === 'upvote' && 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-950/30',
          !currentVote && 'hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/20'
        )}
        onClick={() => onVote('upvote')}
        disabled={isDisabled}
      >
        <ChevronUp className={cn(size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')} />
      </Button>

      <span className={cn(
        'font-semibold tabular-nums',
        size === 'sm' ? 'text-sm' : 'text-base',
        scoreColor
      )}>
        {netScore}
      </span>

      <Button
        variant="ghost"
        size={size === 'sm' ? 'sm' : 'icon'}
        className={cn(
          'h-8 w-8 rounded-md transition-colors',
          currentVote === 'downvote' && 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/30',
          !currentVote && 'hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20'
        )}
        onClick={() => onVote('downvote')}
        disabled={isDisabled}
      >
        <ChevronDown className={cn(size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')} />
      </Button>
    </div>
  );

  if (isDisabled && !user) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {buttonContent}
          </TooltipTrigger>
          <TooltipContent>
            <p>Sign in to vote</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return buttonContent;
};

export default VotingButtons;
