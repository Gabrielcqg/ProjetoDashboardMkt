import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sessionId, message, clientId, tone, language, userId } = await req.json();

    if (!sessionId || !message || !userId) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Processing AI chat request:', { sessionId, clientId, tone, language });

    // Get client information for context
    let clientContext = '';
    if (clientId) {
      const { data: client } = await supabase
        .from('clients')
        .select('name, category, description')
        .eq('id', clientId)
        .single();

      if (client) {
        clientContext = `Client: ${client.name} (${client.category})${client.description ? ` - ${client.description}` : ''}`;

        // Get recent metrics for context
        const { data: metrics } = await supabase
          .from('monthly_summaries')
          .select('total_reach, avg_engagement_rate, total_posts')
          .eq('client_id', clientId)
          .order('year', { ascending: false })
          .order('month', { ascending: false })
          .limit(3);

        if (metrics && metrics.length > 0) {
          const latestMetrics = metrics[0];
          clientContext += `\nRecent Performance: ${latestMetrics.total_reach} reach, ${latestMetrics.avg_engagement_rate}% engagement rate, ${latestMetrics.total_posts} posts`;
        }
      }
    }

    // Get conversation history for context
    const { data: chatHistory } = await supabase
      .from('ai_assistant_messages')
      .select('role, message_text')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(10);

    // Build conversation context
    const conversationHistory = chatHistory?.map(msg => ({
      role: msg.role,
      content: msg.message_text
    })) || [];

    // Create system prompt based on context
    const systemPrompt = `You are an expert social media marketing strategist and content creator. You provide personalized advice for social media marketing.

${clientContext ? `CLIENT CONTEXT:\n${clientContext}\n` : ''}

TONE: Respond in a ${tone} tone.
LANGUAGE: Respond in ${language}.

CAPABILITIES:
- Generate engaging captions and hashtags
- Analyze post performance and provide insights
- Recommend optimal posting times
- Suggest trending content ideas
- Provide platform-specific advice (Instagram, TikTok, etc.)
- Help with content strategy and planning

Always provide actionable, specific advice tailored to the client's industry and performance data when available.`;

    // Prepare messages for OpenAI
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const assistantMessage = aiResponse.choices[0].message.content;

    // Save user message to database
    await supabase
      .from('ai_assistant_messages')
      .insert({
        session_id: sessionId,
        role: 'user',
        message_text: message,
      });

    // Save assistant response to database
    await supabase
      .from('ai_assistant_messages')
      .insert({
        session_id: sessionId,
        role: 'assistant',
        message_text: assistantMessage,
      });

    console.log('AI chat processed successfully');

    return new Response(JSON.stringify({ 
      response: assistantMessage,
      sessionId 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in AI assistant chat:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to process chat message',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});