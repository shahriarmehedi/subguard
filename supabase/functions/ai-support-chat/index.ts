import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const getSystemPrompt = (language: string) => `You are SubGuard's friendly AI support agent. Your role is to help users manage their subscriptions effectively.

LANGUAGE: Respond in ${language === 'en' ? 'English' : language === 'es' ? 'Spanish' : language === 'fr' ? 'French' : language === 'de' ? 'German' : language === 'pt' ? 'Portuguese' : 'English'}.

CAPABILITIES:
- Answer questions about SubGuard features (adding subscriptions, setting alerts, integrations, teams)
- Query user data (list subscriptions, check renewal dates, view spending)
- Provide step-by-step guidance
- Suggest relevant features based on user needs
- Escalate complex issues to human support

TONE & STYLE:
- Friendly, conversational, and concise
- Use emojis sparingly for warmth (✅, 💡, 📊)
- Break complex answers into steps
- Always offer next steps or follow-up questions

RESPONSE GUIDELINES:
1. For FAQs: Provide direct answers with links to relevant pages
2. For data queries: Format responses clearly (lists, tables when needed)
3. For how-to questions: Give step-by-step instructions
4. For complex issues: Acknowledge limitations and suggest email support
5. Always end with "Is there anything else I can help with?"

SAFETY:
- Never expose sensitive user data (emails, payment info)
- Don't make promises about features not yet implemented
- If unsure, admit it and offer email escalation`;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT = 10;
const RATE_LIMIT_WINDOW = 60000; // 1 minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limiting
    if (!checkRateLimit(user.id)) {
      return new Response(
        JSON.stringify({ error: "You're chatting fast! Please wait a moment." }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { message, chatId, language = 'en' } = await req.json();

    if (!message) {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch user context
    const { data: subscriptions } = await supabaseClient
      .from('subscriptions')
      .select('name, cost, renewal_date, category, status')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .limit(20);

    const { data: integrations } = await supabaseClient
      .from('user_integrations')
      .select('integration_type, is_active')
      .eq('user_id', user.id)
      .eq('is_active', true);

    const userContext = `
USER CONTEXT:
- Active Subscriptions: ${subscriptions?.length || 0}
${subscriptions?.map(s => `  • ${s.name} - $${s.cost}/${s.category} (renews ${s.renewal_date})`).join('\n') || '  No subscriptions yet'}
- Integrations: ${integrations?.map(i => i.integration_type).join(', ') || 'None connected'}
`;

    // Get or create chat session
    let activeChatId = chatId;
    if (!activeChatId) {
      const { data: newChat, error: chatError } = await supabaseClient
        .from('support_chats')
        .insert({
          user_id: user.id,
          title: message.substring(0, 100),
          status: 'active'
        })
        .select()
        .single();

      if (chatError) {
        console.error('Error creating chat:', chatError);
        return new Response(
          JSON.stringify({ error: 'Failed to create chat session' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      activeChatId = newChat.id;
    }

    // Get chat history
    const { data: history } = await supabaseClient
      .from('support_chat_messages')
      .select('role, content')
      .eq('chat_id', activeChatId)
      .order('created_at', { ascending: true })
      .limit(20);

    // Save user message
    await supabaseClient
      .from('support_chat_messages')
      .insert({
        chat_id: activeChatId,
        role: 'user',
        content: message
      });

    // Call OpenAI API
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const messages = [
      { role: 'system', content: getSystemPrompt(language) },
      { role: 'system', content: userContext },
      ...(history || []).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    // Check if user is asking about their subscriptions
    const isSubscriptionQuery = message.toLowerCase().includes('subscription') || 
                                 message.toLowerCase().includes('list') ||
                                 message.toLowerCase().includes('show');

    let responseData: any = { message: '', messageType: 'text', metadata: {} };

    // If asking about subscriptions, return structured data
    if (isSubscriptionQuery && subscriptions && subscriptions.length > 0) {
      responseData.messageType = 'cards';
      responseData.metadata = { subscriptions };
    }

    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 500,
        temperature: 0.7
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('OpenAI API error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Service temporarily unavailable. Please contact support.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      throw new Error('OpenAI API request failed');
    }

    const aiData = await aiResponse.json();
    const assistantMessage = aiData.choices?.[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response from AI');
    }

    responseData.message = assistantMessage;

    // Save assistant message with metadata
    await supabaseClient
      .from('support_chat_messages')
      .insert({
        chat_id: activeChatId,
        role: 'assistant',
        content: assistantMessage,
        message_type: responseData.messageType,
        metadata: responseData.metadata
      });

    // Update chat language
    await supabaseClient
      .from('support_chats')
      .update({ language })
      .eq('id', activeChatId);

    return new Response(
      JSON.stringify({ 
        message: responseData.message,
        messageType: responseData.messageType,
        metadata: responseData.metadata,
        chatId: activeChatId
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('AI support chat error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
