-- Add feedback system columns to support_chat_messages
ALTER TABLE support_chat_messages 
ADD COLUMN IF NOT EXISTS feedback TEXT CHECK (feedback IN ('positive', 'negative', NULL)),
ADD COLUMN IF NOT EXISTS feedback_comment TEXT,
ADD COLUMN IF NOT EXISTS feedback_at TIMESTAMPTZ;

-- Add language preference to support_chats
ALTER TABLE support_chats
ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en';

-- Add message type and metadata for rich cards
ALTER TABLE support_chat_messages
ADD COLUMN IF NOT EXISTS message_type TEXT DEFAULT 'text',
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Create index for faster feedback queries
CREATE INDEX IF NOT EXISTS idx_support_chat_messages_feedback ON support_chat_messages(feedback) WHERE feedback IS NOT NULL;