-- Create trending_items table
CREATE TABLE public.trending_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('hashtag', 'song')),
  name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'facebook', 'twitter')),
  engagement_score INTEGER DEFAULT 0,
  weekly_growth_percentage NUMERIC DEFAULT 0.00,
  date_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create ai_content_ideas table
CREATE TABLE public.ai_content_ideas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.clients(id),
  category TEXT NOT NULL,
  generated_idea TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create industry_insights table
CREATE TABLE public.industry_insights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  insight_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.trending_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.industry_insights ENABLE ROW LEVEL SECURITY;

-- Create policies for trending_items
CREATE POLICY "Authenticated users can view trends" 
ON public.trending_items 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can manage trends" 
ON public.trending_items 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'::user_role
));

-- Create policies for ai_content_ideas
CREATE POLICY "Admin users can manage all content ideas" 
ON public.ai_content_ideas 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Client users can view their content ideas" 
ON public.ai_content_ideas 
FOR SELECT 
USING (
  client_id IS NULL OR 
  EXISTS (
    SELECT 1 FROM user_clients uc 
    WHERE uc.client_id = ai_content_ideas.client_id AND uc.user_id = auth.uid()
  )
);

-- Create policies for industry_insights
CREATE POLICY "Authenticated users can view industry insights" 
ON public.industry_insights 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can manage industry insights" 
ON public.industry_insights 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'::user_role
));

-- Create indexes for better performance
CREATE INDEX idx_trending_items_platform ON public.trending_items(platform);
CREATE INDEX idx_trending_items_date_updated ON public.trending_items(date_updated);
CREATE INDEX idx_ai_content_ideas_client_id ON public.ai_content_ideas(client_id);
CREATE INDEX idx_ai_content_ideas_category ON public.ai_content_ideas(category);
CREATE INDEX idx_industry_insights_category ON public.industry_insights(category);