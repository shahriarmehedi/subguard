import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';

export interface ForumCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  thread_count?: number;
}

export interface ForumThread {
  id: string;
  title: string;
  content: string;
  user_id: string;
  category_id: string;
  is_pinned: boolean;
  is_locked: boolean;
  view_count: number;
  reply_count: number;
  upvote_count: number;
  downvote_count: number;
  last_reply_at: string | null;
  created_at: string;
  updated_at: string;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
  };
  category?: {
    name: string;
    slug: string;
  };
}

export interface ForumReply {
  id: string;
  content: string;
  thread_id: string;
  user_id: string;
  is_flagged: boolean;
  upvote_count: number;
  downvote_count: number;
  created_at: string;
  author?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface ForumThreadVote {
  id: string;
  thread_id: string;
  user_id: string;
  vote_type: 'upvote' | 'downvote';
  created_at: string;
  updated_at: string;
}

export interface ForumReplyVote {
  id: string;
  reply_id: string;
  user_id: string;
  vote_type: 'upvote' | 'downvote';
  created_at: string;
  updated_at: string;
}

// Fetch all categories
export const useCategories = () => {
  return useQuery({
    queryKey: ['forum-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('forum_categories')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data as ForumCategory[];
    },
  });
};

// Fetch threads with filters
export const useThreads = (categoryId?: string, searchQuery?: string, page: number = 1) => {
  const pageSize = 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['forum-threads', categoryId, searchQuery, page],
    queryFn: async () => {
      let query = supabase
        .from('forum_threads')
        .select(`
          *,
          author:profiles!forum_threads_user_id_fkey(full_name, avatar_url),
          category:forum_categories(name, slug)
        `, { count: 'exact' })
        .order('is_pinned', { ascending: false })
        .order('last_reply_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      if (searchQuery && searchQuery.trim()) {
        query = query.or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`);
      }

      const { data, error, count } = await query;

      if (error) throw error;
      return { threads: data as ForumThread[], count: count || 0 };
    },
  });
};

// Fetch single thread
export const useThread = (threadId: string) => {
  return useQuery({
    queryKey: ['forum-thread', threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('forum_threads')
        .select(`
          *,
          author:profiles!forum_threads_user_id_fkey(full_name, avatar_url),
          category:forum_categories(name, slug)
        `)
        .eq('id', threadId)
        .single();

      if (error) throw error;

      // Increment view count
      await supabase
        .from('forum_threads')
        .update({ view_count: (data.view_count || 0) + 1 })
        .eq('id', threadId);

      return data as ForumThread;
    },
    enabled: !!threadId,
  });
};

// Fetch replies for a thread with real-time
export const useReplies = (threadId: string) => {
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['forum-replies', threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('forum_replies')
        .select(`
          *,
          author:profiles!forum_replies_user_id_fkey(full_name, avatar_url)
        `)
        .eq('thread_id', threadId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as ForumReply[];
    },
    enabled: !!threadId,
  });

  useEffect(() => {
    if (data) {
      setReplies(data);
    }
  }, [data]);

  // Real-time subscription for new replies
  useEffect(() => {
    if (!threadId) return;

    const channel = supabase
      .channel(`forum-replies-${threadId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'forum_replies',
          filter: `thread_id=eq.${threadId}`,
        },
        async (payload) => {
          // Fetch author details for the new reply
          const { data: authorData } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('user_id', payload.new.user_id)
            .single();

          const newReply = {
            ...payload.new,
            author: authorData,
          } as ForumReply;

          setReplies((prev) => [...prev, newReply]);
          
          toast({
            title: "New reply",
            description: `${authorData?.full_name || 'Someone'} replied to this thread`,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, toast]);

  return { replies, isLoading };
};

// Create thread mutation
export const useCreateThread = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { title: string; content: string; category_id: string; user_id: string }) => {
      const { data: thread, error } = await supabase
        .from('forum_threads')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return thread;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads'] });
      toast({
        title: "Thread created",
        description: "Your thread has been posted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Create reply mutation
export const useCreateReply = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { content: string; thread_id: string; user_id: string }) => {
      const { data: reply, error } = await supabase
        .from('forum_replies')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      return reply;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['forum-replies', variables.thread_id] });
      queryClient.invalidateQueries({ queryKey: ['forum-thread', variables.thread_id] });
      toast({
        title: "Reply posted",
        description: "Your reply has been added",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Flag reply mutation
export const useFlagReply = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { replyId: string; reason: string }) => {
      const { error } = await supabase
        .from('forum_replies')
        .update({ is_flagged: true, flagged_reason: data.reason })
        .eq('id', data.replyId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Reply flagged",
        description: "Thank you for helping keep our community safe",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Voting hooks
export const useThreadVote = (threadId: string) => {
  return useQuery({
    queryKey: ['thread-vote', threadId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('forum_thread_votes')
        .select('*')
        .eq('thread_id', threadId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data as ForumThreadVote | null;
    },
  });
};

export const useReplyVote = (replyId: string) => {
  return useQuery({
    queryKey: ['reply-vote', replyId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('forum_reply_votes')
        .select('*')
        .eq('reply_id', replyId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data as ForumReplyVote | null;
    },
  });
};

export const useVoteThread = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ threadId, voteType }: { threadId: string; voteType: 'upvote' | 'downvote' }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: existingVote } = await supabase
        .from('forum_thread_votes')
        .select('*')
        .eq('thread_id', threadId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          const { error } = await supabase
            .from('forum_thread_votes')
            .delete()
            .eq('id', existingVote.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('forum_thread_votes')
            .update({ vote_type: voteType })
            .eq('id', existingVote.id);
          if (error) throw error;
        }
      } else {
        const { error } = await supabase
          .from('forum_thread_votes')
          .insert({
            thread_id: threadId,
            user_id: user.id,
            vote_type: voteType,
          });
        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['thread-vote', variables.threadId] });
      queryClient.invalidateQueries({ queryKey: ['forum-thread', variables.threadId] });
    },
  });
};

export const useVoteReply = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ replyId, voteType }: { replyId: string; voteType: 'upvote' | 'downvote' }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: existingVote } = await supabase
        .from('forum_reply_votes')
        .select('*')
        .eq('reply_id', replyId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          const { error } = await supabase
            .from('forum_reply_votes')
            .delete()
            .eq('id', existingVote.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('forum_reply_votes')
            .update({ vote_type: voteType })
            .eq('id', existingVote.id);
          if (error) throw error;
        }
      } else {
        const { error } = await supabase
          .from('forum_reply_votes')
          .insert({
            reply_id: replyId,
            user_id: user.id,
            vote_type: voteType,
          });
        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reply-vote', variables.replyId] });
      queryClient.invalidateQueries({ queryKey: ['forum-replies'] });
    },
  });
};
