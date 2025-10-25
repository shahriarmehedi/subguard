import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { trackChatEvent } from '@/lib/monitoring';
import { detectUserLanguage, type SupportedLanguage } from '@/lib/i18n';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  message_type?: 'text' | 'card' | 'cards';
  metadata?: {
    subscriptions?: Array<{
      id: string;
      name: string;
      cost: number;
      renewal_date: string;
      category: string;
      currency?: string;
    }>;
    suggestedQuestions?: Array<{
      id: number;
      text: string;
      icon: string;
    }>;
  };
}

export const useAIChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [language] = useState<SupportedLanguage>(detectUserLanguage());
  const { toast } = useToast();

  const loadChatHistory = useCallback(async (sessionChatId: string) => {
    try {
      const { data, error } = await supabase
        .from('support_chat_messages')
        .select('*')
        .eq('chat_id', sessionChatId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const typedMessages: Message[] = (data || []).map(msg => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        created_at: msg.created_at
      }));

      setMessages(typedMessages);
      setChatId(sessionChatId);
    } catch (error) {
      console.error('Error loading chat history:', error);
      toast({
        title: 'Error',
        description: 'Failed to load chat history',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    setIsLoading(true);
    setIsTyping(true);

    // Add user message optimistically
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);

    try {
      const { data, error } = await supabase.functions.invoke('ai-support-chat', {
        body: { message: content, chatId, language }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      // Add assistant message
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.message,
        created_at: new Date().toISOString(),
        message_type: data.messageType || 'text',
        metadata: data.metadata || {},
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      if (!chatId && data.chatId) {
        setChatId(data.chatId);
      }

      // Track successful message
      trackChatEvent('message_sent', { 
        messageLength: content.length,
        chatId: data.chatId || chatId
      });

    } catch (error: any) {
      console.error('Error sending message:', error);
      
      let errorMessage = 'Failed to send message. Please try again.';
      
      if (error.message?.includes('Rate limit') || error.message?.includes('chatting fast')) {
        errorMessage = "You're chatting fast! Please wait a moment before sending another message.";
      } else if (error.message?.includes('temporarily unavailable')) {
        errorMessage = 'AI service is temporarily unavailable. Please try again later or contact support.';
      }

      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });

      // Remove the optimistic user message on error
      setMessages(prev => prev.filter(m => m.id !== userMessage.id));
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  }, [chatId, toast]);

  const clearChat = useCallback(async () => {
    if (!chatId) {
      setMessages([]);
      return;
    }

    try {
      const { error } = await supabase
        .from('support_chats')
        .update({ status: 'resolved' })
        .eq('id', chatId);

      if (error) throw error;

      setMessages([]);
      setChatId(null);

      trackChatEvent('chat_cleared', { previousChatId: chatId });

      toast({
        title: 'Chat cleared',
        description: 'Your conversation has been cleared.',
      });
    } catch (error) {
      console.error('Error clearing chat:', error);
      toast({
        title: 'Error',
        description: 'Failed to clear chat',
        variant: 'destructive',
      });
    }
  }, [chatId, toast]);

  const submitFeedback = useCallback(async (
    messageId: string,
    feedback: 'positive' | 'negative',
    comment?: string
  ) => {
    try {
      const { error } = await supabase.functions.invoke('save-chat-feedback', {
        body: { messageId, feedback, comment }
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw error;
    }
  }, []);

  return {
    messages,
    isLoading,
    isTyping,
    sendMessage,
    loadChatHistory,
    clearChat,
    submitFeedback,
    chatId,
    language,
  };
};
