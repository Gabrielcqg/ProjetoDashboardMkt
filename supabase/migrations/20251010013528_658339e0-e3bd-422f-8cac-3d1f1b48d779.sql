-- Create kpi_targets table for per-client monthly targets
CREATE TABLE IF NOT EXISTS public.kpi_targets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  metric TEXT NOT NULL,
  period TEXT NOT NULL, -- YYYY-MM format
  target_value NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_client_metric_period UNIQUE (client_id, metric, period)
);

-- Enable RLS
ALTER TABLE public.kpi_targets ENABLE ROW LEVEL SECURITY;

-- Create policies for kpi_targets
CREATE POLICY "Admin users can manage all targets"
ON public.kpi_targets
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid()
    AND profiles.role = 'admin'::public.user_role
  )
);

CREATE POLICY "Client users can view their targets"
ON public.kpi_targets
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_clients uc
    WHERE uc.client_id = kpi_targets.client_id
    AND uc.user_id = auth.uid()
  )
);

-- Create benchmarks table for category averages
CREATE TABLE IF NOT EXISTS public.benchmarks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  metric TEXT NOT NULL,
  period TEXT NOT NULL, -- YYYY-MM format
  mean NUMERIC NOT NULL,
  stddev NUMERIC NOT NULL DEFAULT 0,
  sample_size INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_category_metric_period UNIQUE (category, metric, period)
);

-- Enable RLS
ALTER TABLE public.benchmarks ENABLE ROW LEVEL SECURITY;

-- Create policies for benchmarks
CREATE POLICY "Admin users can manage benchmarks"
ON public.benchmarks
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid()
    AND profiles.role = 'admin'::public.user_role
  )
);

CREATE POLICY "Authenticated users can view benchmarks"
ON public.benchmarks
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Create trigger for updating updated_at on kpi_targets
CREATE TRIGGER update_kpi_targets_updated_at
BEFORE UPDATE ON public.kpi_targets
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for updating updated_at on benchmarks
CREATE TRIGGER update_benchmarks_updated_at
BEFORE UPDATE ON public.benchmarks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_kpi_targets_client_period ON public.kpi_targets(client_id, period);
CREATE INDEX IF NOT EXISTS idx_benchmarks_category_period ON public.benchmarks(category, period);