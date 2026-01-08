-- Update trending_items to separate hashtags and sounds
DROP TABLE IF EXISTS trending_items;

-- Create trending_hashtags table
CREATE TABLE public.trending_hashtags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT NOT NULL,
  total_posts INTEGER DEFAULT 0,
  growth_percentage NUMERIC DEFAULT 0.00,
  date_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create viral_sounds table
CREATE TABLE public.viral_sounds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  artist_or_source TEXT,
  duration_seconds INTEGER,
  total_uses INTEGER DEFAULT 0,
  growth_percentage NUMERIC DEFAULT 0.00,
  date_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Update ai_content_ideas table with new fields
ALTER TABLE public.ai_content_ideas 
ADD COLUMN IF NOT EXISTS format_type TEXT DEFAULT 'video',
ADD COLUMN IF NOT EXISTS engagement_level TEXT DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS platforms TEXT[] DEFAULT ARRAY['instagram'];

-- Update industry_insights table with new fields
ALTER TABLE public.industry_insights 
ADD COLUMN IF NOT EXISTS client_id UUID,
ADD COLUMN IF NOT EXISTS impact_level TEXT DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS recommended_action TEXT;

-- Enable RLS on new tables
ALTER TABLE public.trending_hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viral_sounds ENABLE ROW LEVEL SECURITY;

-- RLS policies for trending_hashtags
CREATE POLICY "Authenticated users can view trending hashtags" 
ON public.trending_hashtags 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can manage trending hashtags" 
ON public.trending_hashtags 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));

-- RLS policies for viral_sounds
CREATE POLICY "Authenticated users can view viral sounds" 
ON public.viral_sounds 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can manage viral sounds" 
ON public.viral_sounds 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));