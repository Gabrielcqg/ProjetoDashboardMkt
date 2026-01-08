-- Content Proposals System Tables

-- Create status enum
CREATE TYPE public.proposal_status AS ENUM (
  'draft',
  'in_review', 
  'approved',
  'rejected',
  'scheduled'
);

-- Main proposals table
CREATE TABLE public.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL,
  title TEXT NOT NULL,
  objective TEXT,
  platforms JSONB DEFAULT '[]'::jsonb,
  period_from DATE,
  period_to DATE,
  kpis JSONB DEFAULT '{}'::jsonb,
  budget NUMERIC,
  status public.proposal_status DEFAULT 'draft'::proposal_status NOT NULL,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Proposal briefs (creative details)
CREATE TABLE public.proposal_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  hook TEXT,
  cta JSONB DEFAULT '[]'::jsonb,
  hashtags JSONB DEFAULT '[]'::jsonb,
  reference_urls JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(proposal_id)
);

-- Proposal schedule suggestions
CREATE TABLE public.proposal_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME,
  platform TEXT NOT NULL,
  format TEXT,
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Proposal comments
CREATE TABLE public.proposal_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  message TEXT NOT NULL,
  mentions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Proposal status history
CREATE TABLE public.proposal_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  status_before public.proposal_status,
  status_after public.proposal_status NOT NULL,
  note TEXT,
  changed_by UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_proposals_client_id ON public.proposals(client_id);
CREATE INDEX idx_proposals_status ON public.proposals(status);
CREATE INDEX idx_proposals_period ON public.proposals(period_from, period_to);
CREATE INDEX idx_proposal_comments_proposal_id ON public.proposal_comments(proposal_id);
CREATE INDEX idx_proposal_history_proposal_id ON public.proposal_history(proposal_id);
CREATE INDEX idx_proposal_schedule_proposal_id ON public.proposal_schedule(proposal_id);

-- Trigger for updated_at
CREATE TRIGGER update_proposals_updated_at
  BEFORE UPDATE ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_proposal_briefs_updated_at
  BEFORE UPDATE ON public.proposal_briefs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for proposals
CREATE POLICY "Admin users can manage all proposals"
  ON public.proposals
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'::user_role
    )
  );

CREATE POLICY "Client users can view their proposals"
  ON public.proposals
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_clients uc
      WHERE uc.client_id = proposals.client_id
      AND uc.user_id = auth.uid()
    )
  );

-- RLS Policies for proposal_briefs
CREATE POLICY "Admin users can manage all briefs"
  ON public.proposal_briefs
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'::user_role
    )
  );

CREATE POLICY "Users can view briefs for their proposals"
  ON public.proposal_briefs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      LEFT JOIN public.user_clients uc ON uc.client_id = p.client_id
      WHERE p.id = proposal_briefs.proposal_id
      AND (
        uc.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.user_id = auth.uid()
          AND profiles.role = 'admin'::user_role
        )
      )
    )
  );

-- RLS Policies for proposal_schedule
CREATE POLICY "Admin users can manage all schedules"
  ON public.proposal_schedule
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'::user_role
    )
  );

CREATE POLICY "Users can view schedules for their proposals"
  ON public.proposal_schedule
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      LEFT JOIN public.user_clients uc ON uc.client_id = p.client_id
      WHERE p.id = proposal_schedule.proposal_id
      AND (
        uc.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.user_id = auth.uid()
          AND profiles.role = 'admin'::user_role
        )
      )
    )
  );

-- RLS Policies for proposal_comments
CREATE POLICY "Admin users can manage all comments"
  ON public.proposal_comments
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'::user_role
    )
  );

CREATE POLICY "Users can view comments on their proposals"
  ON public.proposal_comments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      LEFT JOIN public.user_clients uc ON uc.client_id = p.client_id
      WHERE p.id = proposal_comments.proposal_id
      AND (
        uc.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.user_id = auth.uid()
          AND profiles.role = 'admin'::user_role
        )
      )
    )
  );

CREATE POLICY "Users can create comments on accessible proposals"
  ON public.proposal_comments
  FOR INSERT
  WITH CHECK (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.proposals p
      LEFT JOIN public.user_clients uc ON uc.client_id = p.client_id
      WHERE p.id = proposal_comments.proposal_id
      AND (
        uc.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.user_id = auth.uid()
          AND profiles.role = 'admin'::user_role
        )
      )
    )
  );

-- RLS Policies for proposal_history
CREATE POLICY "Admin users can manage all history"
  ON public.proposal_history
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'::user_role
    )
  );

CREATE POLICY "Users can view history for their proposals"
  ON public.proposal_history
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      LEFT JOIN public.user_clients uc ON uc.client_id = p.client_id
      WHERE p.id = proposal_history.proposal_id
      AND (
        uc.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE profiles.user_id = auth.uid()
          AND profiles.role = 'admin'::user_role
        )
      )
    )
  );