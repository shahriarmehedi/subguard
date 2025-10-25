-- Support chat sessions table
CREATE TABLE public.support_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'escalated')),
  title TEXT,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Chat messages table
CREATE TABLE public.support_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.support_chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS
ALTER TABLE public.support_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for support_chats
CREATE POLICY "Users can view their own chats"
  ON public.support_chats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own chats"
  ON public.support_chats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chats"
  ON public.support_chats FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for support_chat_messages
CREATE POLICY "Users can view messages in their chats"
  ON public.support_chat_messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.support_chats 
    WHERE id = support_chat_messages.chat_id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Users can create messages in their chats"
  ON public.support_chat_messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.support_chats 
    WHERE id = support_chat_messages.chat_id 
    AND user_id = auth.uid()
  ));

-- Indexes for performance
CREATE INDEX idx_support_chats_user_id ON public.support_chats(user_id);
CREATE INDEX idx_support_chats_status ON public.support_chats(status);
CREATE INDEX idx_support_chat_messages_chat_id ON public.support_chat_messages(chat_id);
CREATE INDEX idx_support_chat_messages_created_at ON public.support_chat_messages(created_at);

-- Trigger to update updated_at
CREATE TRIGGER update_support_chats_updated_at
  BEFORE UPDATE ON public.support_chats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();