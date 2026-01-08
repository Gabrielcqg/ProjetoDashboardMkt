import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { clientId } = await req.json();
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get client information
    const { data: client } = await supabase
      .from('clients')
      .select('name, category, description')
      .eq('id', clientId)
      .single();

    if (!client) {
      throw new Error('Client not found');
    }

    // Get client's recent metrics
    const { data: metrics } = await supabase
      .from('daily_metrics')
      .select('*')
      .eq('client_id', clientId)
      .order('date', { ascending: false })
      .limit(30);

    const avgEngagement = metrics?.length ? 
      metrics.reduce((acc, m) => acc + (m.engagement_rate || 0), 0) / metrics.length : 0;
    
    const totalReach = metrics?.reduce((acc, m) => acc + (m.reach || 0), 0) || 0;

    // Generate AI content ideas
    const contentIdeasPrompt = `
    Generate 4 creative social media content ideas for a ${client.category} business called "${client.name}".
    
    Business description: ${client.description}
    Recent performance: ${avgEngagement.toFixed(2)}% avg engagement, ${totalReach} total reach
    
    For each idea, provide:
    - Format type (video, carousel, reel, story)
    - Engagement level prediction (high, medium, low)
    - Description (2-3 sentences)
    - Suggested platforms (instagram, tiktok, facebook)
    
    Return as JSON array with this structure:
    [
      {
        "format_type": "video",
        "engagement_level": "high", 
        "description": "Create a behind-the-scenes video...",
        "platforms": ["instagram", "tiktok"]
      }
    ]
    `;

    const contentResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a creative social media strategist. Always respond with valid JSON.' },
          { role: 'user', content: contentIdeasPrompt }
        ],
        temperature: 0.8,
        max_tokens: 1500,
      }),
    });

    const contentData = await contentResponse.json();
    const contentIdeas = JSON.parse(contentData.choices[0].message.content);

    // Insert AI content ideas
    const contentInserts = contentIdeas.map((idea: any) => ({
      client_id: clientId,
      category: client.category,
      format_type: idea.format_type,
      engagement_level: idea.engagement_level,
      description: idea.description,
      platforms: idea.platforms,
      generated_idea: idea.description
    }));

    await supabase.from('ai_content_ideas').insert(contentInserts);

    // Generate industry insights
    const insightsPrompt = `
    Generate 2 industry insights for the ${client.category} industry.
    
    For each insight, provide:
    - Impact level (high, medium, low)
    - Insight text (2-3 sentences about trends, opportunities, or challenges)
    - Recommended action (specific actionable advice)
    
    Return as JSON array:
    [
      {
        "impact_level": "high",
        "insight_text": "The fashion industry is seeing...",
        "recommended_action": "Focus on sustainable materials and transparent supply chains"
      }
    ]
    `;

    const insightsResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an industry analyst. Always respond with valid JSON.' },
          { role: 'user', content: insightsPrompt }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    const insightsData = await insightsResponse.json();
    const insights = JSON.parse(insightsData.choices[0].message.content);

    // Insert industry insights
    const insightInserts = insights.map((insight: any) => ({
      client_id: clientId,
      category: client.category,
      impact_level: insight.impact_level,
      insight_text: insight.insight_text,
      recommended_action: insight.recommended_action
    }));

    await supabase.from('industry_insights').insert(insightInserts);

    console.log('Generated AI ideas and insights for client:', clientId);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        contentIdeas: contentIdeas.length,
        insights: insights.length 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error generating AI ideas:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});