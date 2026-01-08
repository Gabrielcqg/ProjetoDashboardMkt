import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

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

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Não autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { clientId, category, diagnostics } = await req.json();

    // Fetch client details
    const { data: client, error: clientError } = await supabaseClient
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (clientError) throw clientError;

    // Build context for AI
    const context = {
      clientName: client.name,
      category: category || client.category,
      bestTimes: diagnostics?.best_times || [],
      formats: diagnostics?.formats || [],
      recentPosts: diagnostics?.recent_posts || [],
    };

    const systemPrompt = `Você é um especialista em marketing de conteúdo e estratégia de redes sociais.
Crie uma proposta de conteúdo personalizada baseada no cliente e seu contexto.
Retorne uma sugestão criativa e estratégica em português.`;

    const userPrompt = `Cliente: ${context.clientName}
Categoria: ${context.category}
Melhores horários de postagem: ${context.bestTimes.join(', ') || 'Não especificado'}
Formatos com melhor performance: ${context.formats.join(', ') || 'Não especificado'}

Crie uma proposta de conteúdo com:
1. Título criativo e chamativo
2. Hook inicial (primeira frase para capturar atenção)
3. 3 CTAs (chamadas para ação) específicos
4. 5 hashtags relevantes para a categoria
5. 2 formatos recomendados (carrossel, vídeo, stories, etc.)
6. Janela ideal de postagem (período e horário)

Responda em formato JSON com as chaves: title, hook, ctas (array), hashtags (array), formats (array), posting_window (string).`;

    console.log('Calling OpenAI with context:', context);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const suggestion = JSON.parse(data.choices[0].message.content);

    console.log('AI suggestion generated:', suggestion);

    return new Response(JSON.stringify(suggestion), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in proposals-ai-suggest:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});