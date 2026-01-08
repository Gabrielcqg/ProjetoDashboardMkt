import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const method = req.method;

    // GET /proposals - List proposals
    if (method === 'GET' && pathParts.length === 1) {
      const clientId = url.searchParams.get('clientId');
      const status = url.searchParams.get('status');
      const from = url.searchParams.get('from');
      const to = url.searchParams.get('to');
      const q = url.searchParams.get('q');

      let query = supabaseClient
        .from('proposals')
        .select(`
          *,
          client:clients(id, name, category),
          creator:profiles!created_by(full_name),
          brief:proposal_briefs(*),
          schedule:proposal_schedule(*),
          comments:proposal_comments(count),
          history:proposal_history(*)
        `)
        .order('created_at', { ascending: false });

      if (clientId) query = query.eq('client_id', clientId);
      if (status) query = query.eq('status', status);
      if (from) query = query.gte('period_from', from);
      if (to) query = query.lte('period_to', to);
      if (q) query = query.or(`title.ilike.%${q}%,objective.ilike.%${q}%`);

      const { data, error } = await query;

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /proposals/:id - Get single proposal
    if (method === 'GET' && pathParts.length === 2) {
      const proposalId = pathParts[1];

      const { data, error } = await supabaseClient
        .from('proposals')
        .select(`
          *,
          client:clients(*),
          creator:profiles!created_by(full_name, email),
          updater:profiles!updated_by(full_name),
          brief:proposal_briefs(*),
          schedule:proposal_schedule(*),
          comments:proposal_comments(*, author:profiles(full_name, email)),
          history:proposal_history(*, changer:profiles!changed_by(full_name))
        `)
        .eq('id', proposalId)
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /proposals - Create proposal
    if (method === 'POST' && pathParts.length === 1) {
      const body = await req.json();

      const { data: proposal, error: proposalError } = await supabaseClient
        .from('proposals')
        .insert({
          client_id: body.clientId,
          title: body.title,
          objective: body.objective,
          platforms: body.platforms || [],
          period_from: body.period?.from,
          period_to: body.period?.to,
          kpis: body.kpis || {},
          budget: body.budget,
          status: 'draft',
          created_by: user.id,
          updated_by: user.id,
        })
        .select()
        .single();

      if (proposalError) throw proposalError;

      // Create brief if provided
      if (body.brief) {
        const { error: briefError } = await supabaseClient
          .from('proposal_briefs')
          .insert({
            proposal_id: proposal.id,
            hook: body.brief.hook,
            cta: body.brief.cta || [],
            hashtags: body.brief.hashtags || [],
            reference_urls: body.brief.references || [],
          });

        if (briefError) throw briefError;
      }

      // Create schedule suggestions if provided
      if (body.schedule_suggestion?.length > 0) {
        const scheduleItems = body.schedule_suggestion.map((item: any) => ({
          proposal_id: proposal.id,
          scheduled_date: item.date,
          scheduled_time: item.time,
          platform: item.platform,
          format: item.format,
          title: item.title,
        }));

        const { error: scheduleError } = await supabaseClient
          .from('proposal_schedule')
          .insert(scheduleItems);

        if (scheduleError) throw scheduleError;
      }

      return new Response(JSON.stringify(proposal), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PUT /proposals/:id - Update proposal
    if (method === 'PUT' && pathParts.length === 2) {
      const proposalId = pathParts[1];
      const body = await req.json();

      const updateData: any = {
        updated_by: user.id,
      };

      if (body.title !== undefined) updateData.title = body.title;
      if (body.objective !== undefined) updateData.objective = body.objective;
      if (body.platforms !== undefined) updateData.platforms = body.platforms;
      if (body.period?.from !== undefined) updateData.period_from = body.period.from;
      if (body.period?.to !== undefined) updateData.period_to = body.period.to;
      if (body.kpis !== undefined) updateData.kpis = body.kpis;
      if (body.budget !== undefined) updateData.budget = body.budget;

      const { data, error } = await supabaseClient
        .from('proposals')
        .update(updateData)
        .eq('id', proposalId)
        .select()
        .single();

      if (error) throw error;

      // Update brief if provided
      if (body.brief) {
        const { error: briefError } = await supabaseClient
          .from('proposal_briefs')
          .upsert({
            proposal_id: proposalId,
            hook: body.brief.hook,
            cta: body.brief.cta || [],
            hashtags: body.brief.hashtags || [],
            reference_urls: body.brief.references || [],
          });

        if (briefError) throw briefError;
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /proposals/:id/status - Change status
    if (method === 'POST' && pathParts.length === 3 && pathParts[2] === 'status') {
      const proposalId = pathParts[1];
      const { status: newStatus, note } = await req.json();

      // Get current status
      const { data: current, error: fetchError } = await supabaseClient
        .from('proposals')
        .select('status')
        .eq('id', proposalId)
        .single();

      if (fetchError) throw fetchError;

      // Update status
      const { data, error } = await supabaseClient
        .from('proposals')
        .update({ status: newStatus, updated_by: user.id })
        .eq('id', proposalId)
        .select()
        .single();

      if (error) throw error;

      // Log history
      const { error: historyError } = await supabaseClient
        .from('proposal_history')
        .insert({
          proposal_id: proposalId,
          status_before: current.status,
          status_after: newStatus,
          note,
          changed_by: user.id,
        });

      if (historyError) throw historyError;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /proposals/:id/comments - Add comment
    if (method === 'POST' && pathParts.length === 3 && pathParts[2] === 'comments') {
      const proposalId = pathParts[1];
      const { message, mentions } = await req.json();

      const { data, error } = await supabaseClient
        .from('proposal_comments')
        .insert({
          proposal_id: proposalId,
          author_id: user.id,
          message,
          mentions: mentions || [],
        })
        .select('*, author:profiles(full_name, email)')
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /proposals/:id/duplicate - Duplicate proposal
    if (method === 'POST' && pathParts.length === 3 && pathParts[2] === 'duplicate') {
      const proposalId = pathParts[1];

      const { data: original, error: fetchError } = await supabaseClient
        .from('proposals')
        .select('*, brief:proposal_briefs(*), schedule:proposal_schedule(*)')
        .eq('id', proposalId)
        .single();

      if (fetchError) throw fetchError;

      const { data: duplicate, error: duplicateError } = await supabaseClient
        .from('proposals')
        .insert({
          client_id: original.client_id,
          title: `${original.title} (Cópia)`,
          objective: original.objective,
          platforms: original.platforms,
          period_from: original.period_from,
          period_to: original.period_to,
          kpis: original.kpis,
          budget: original.budget,
          status: 'draft',
          created_by: user.id,
          updated_by: user.id,
        })
        .select()
        .single();

      if (duplicateError) throw duplicateError;

      // Copy brief
      if (original.brief && original.brief.length > 0) {
        const brief = original.brief[0];
        await supabaseClient.from('proposal_briefs').insert({
          proposal_id: duplicate.id,
          hook: brief.hook,
          cta: brief.cta,
          hashtags: brief.hashtags,
          reference_urls: brief.reference_urls,
        });
      }

      // Copy schedule
      if (original.schedule && original.schedule.length > 0) {
        const scheduleItems = original.schedule.map((item: any) => ({
          proposal_id: duplicate.id,
          scheduled_date: item.scheduled_date,
          scheduled_time: item.scheduled_time,
          platform: item.platform,
          format: item.format,
          title: item.title,
        }));
        await supabaseClient.from('proposal_schedule').insert(scheduleItems);
      }

      return new Response(JSON.stringify(duplicate), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Rota não encontrada' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in proposals-api:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});