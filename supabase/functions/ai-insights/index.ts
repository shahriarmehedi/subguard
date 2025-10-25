import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client
    const supabase = createClient(supabaseUrl!, supabaseKey!);

    // Get user from JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    console.log(`[AI-INSIGHTS] Generating insights for user: ${user.id}`);

    // Get user's subscriptions
    const { data: subscriptions, error: subsError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active');

    if (subsError) {
      throw new Error(`Error fetching subscriptions: ${subsError.message}`);
    }

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(JSON.stringify({
        insights: [],
        duplicates: [],
        summary: "No active subscriptions found to analyze."
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Anonymize subscription data for AI analysis
    const anonymizedSubs = subscriptions.map(sub => ({
      id: sub.id,
      name: sub.name,
      vendor: sub.vendor,
      cost: sub.cost,
      currency: sub.currency || 'USD',
      category: sub.category,
      renewal_date: sub.renewal_date
    }));

    console.log(`[AI-INSIGHTS] Analyzing ${anonymizedSubs.length} subscriptions`);

    // AI analysis prompt
    const prompt = `Analyze these subscription services and provide optimization insights:

${JSON.stringify(anonymizedSubs, null, 2)}

Please provide:
1. Cost optimization suggestions (cheaper alternatives)
2. Duplicate/overlapping service detection
3. Usage optimization recommendations
4. Potential monthly savings calculations

Respond with a JSON object containing:
{
  "insights": [
    {
      "type": "success|warning|info",
      "title": "Brief insight title",
      "description": "Detailed explanation with specific savings amounts",
      "action": "Suggested action",
      "subscriptionId": "relevant subscription ID if applicable"
    }
  ],
  "duplicates": [
    {
      "services": ["Service 1", "Service 2"],
      "overlap": "Description of overlap",
      "savings": "$X/month",
      "subscriptionIds": ["id1", "id2"]
    }
  ],
  "totalPotentialSavings": "$X/month"
}

Focus on realistic, actionable insights with specific dollar amounts when possible.`;

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a financial advisor specializing in subscription optimization. Provide practical, money-saving advice based on current market knowledge. Always include specific dollar amounts when suggesting savings.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[AI-INSIGHTS] OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const aiContent = aiResponse.choices[0].message.content;

    console.log('[AI-INSIGHTS] AI response received, parsing JSON');

    // Parse AI response - handle markdown code blocks
    let aiInsights;
    try {
      // Extract JSON from markdown code blocks if present
      let cleanContent = aiContent.trim();
      
      // Remove markdown code block markers
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      aiInsights = JSON.parse(cleanContent);
      console.log('[AI-INSIGHTS] Successfully parsed AI response');
    } catch (parseError) {
      console.error('[AI-INSIGHTS] Failed to parse AI response:', aiContent);
      console.error('[AI-INSIGHTS] Parse error:', parseError);
      
      // Fallback insights
      aiInsights = {
        insights: [
          {
            type: "info",
            title: "Analysis Complete", 
            description: `Analyzed ${subscriptions.length} active subscriptions. Consider reviewing your services for potential optimizations.`,
            action: "Review Subscriptions"
          }
        ],
        duplicates: [],
        totalPotentialSavings: "$0/month"
      };
    }

    console.log('[AI-INSIGHTS] Insights generated successfully');

    return new Response(JSON.stringify(aiInsights), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('[AI-INSIGHTS] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      insights: [],
      duplicates: []
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});