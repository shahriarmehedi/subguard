-- Create forum_thread_votes table
CREATE TABLE public.forum_thread_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.forum_threads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type text NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(thread_id, user_id)
);

-- Enable RLS on forum_thread_votes
ALTER TABLE public.forum_thread_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for forum_thread_votes
CREATE POLICY "Anyone can view thread votes"
ON public.forum_thread_votes
FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own thread votes"
ON public.forum_thread_votes
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own thread votes"
ON public.forum_thread_votes
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own thread votes"
ON public.forum_thread_votes
FOR DELETE
USING (auth.uid() = user_id);

-- Create forum_reply_votes table
CREATE TABLE public.forum_reply_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reply_id uuid NOT NULL REFERENCES public.forum_replies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type text NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(reply_id, user_id)
);

-- Enable RLS on forum_reply_votes
ALTER TABLE public.forum_reply_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for forum_reply_votes
CREATE POLICY "Anyone can view reply votes"
ON public.forum_reply_votes
FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own reply votes"
ON public.forum_reply_votes
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reply votes"
ON public.forum_reply_votes
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reply votes"
ON public.forum_reply_votes
FOR DELETE
USING (auth.uid() = user_id);

-- Add vote count columns to forum_threads
ALTER TABLE public.forum_threads
ADD COLUMN upvote_count integer DEFAULT 0,
ADD COLUMN downvote_count integer DEFAULT 0;

-- Add vote count columns to forum_replies
ALTER TABLE public.forum_replies
ADD COLUMN upvote_count integer DEFAULT 0,
ADD COLUMN downvote_count integer DEFAULT 0;

-- Create trigger function to update thread vote counts
CREATE OR REPLACE FUNCTION public.update_thread_vote_counts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.forum_threads
  SET 
    upvote_count = (
      SELECT COUNT(*) 
      FROM public.forum_thread_votes 
      WHERE thread_id = COALESCE(NEW.thread_id, OLD.thread_id) 
      AND vote_type = 'upvote'
    ),
    downvote_count = (
      SELECT COUNT(*) 
      FROM public.forum_thread_votes 
      WHERE thread_id = COALESCE(NEW.thread_id, OLD.thread_id) 
      AND vote_type = 'downvote'
    )
  WHERE id = COALESCE(NEW.thread_id, OLD.thread_id);
  RETURN NULL;
END;
$$;

-- Create trigger for thread votes
CREATE TRIGGER thread_vote_counts_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.forum_thread_votes
FOR EACH ROW EXECUTE FUNCTION public.update_thread_vote_counts();

-- Create trigger function to update reply vote counts
CREATE OR REPLACE FUNCTION public.update_reply_vote_counts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.forum_replies
  SET 
    upvote_count = (
      SELECT COUNT(*) 
      FROM public.forum_reply_votes 
      WHERE reply_id = COALESCE(NEW.reply_id, OLD.reply_id) 
      AND vote_type = 'upvote'
    ),
    downvote_count = (
      SELECT COUNT(*) 
      FROM public.forum_reply_votes 
      WHERE reply_id = COALESCE(NEW.reply_id, OLD.reply_id) 
      AND vote_type = 'downvote'
    )
  WHERE id = COALESCE(NEW.reply_id, OLD.reply_id);
  RETURN NULL;
END;
$$;

-- Create trigger for reply votes
CREATE TRIGGER reply_vote_counts_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.forum_reply_votes
FOR EACH ROW EXECUTE FUNCTION public.update_reply_vote_counts();

-- Create updated_at trigger for forum_thread_votes
CREATE TRIGGER update_forum_thread_votes_updated_at
BEFORE UPDATE ON public.forum_thread_votes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for forum_reply_votes
CREATE TRIGGER update_forum_reply_votes_updated_at
BEFORE UPDATE ON public.forum_reply_votes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();