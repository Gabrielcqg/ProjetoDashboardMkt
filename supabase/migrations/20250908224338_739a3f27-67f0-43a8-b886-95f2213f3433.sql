-- Create table for AI post performance analysis
CREATE TABLE public.post_performance_ai_analysis (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.clients(id),
  post_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  metrics_snapshot JSONB,
  what_worked TEXT,
  what_failed TEXT,
  improvement_suggestion TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.post_performance_ai_analysis ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin users can manage all post analysis" 
ON public.post_performance_ai_analysis 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Client users can view their post analysis" 
ON public.post_performance_ai_analysis 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM user_clients uc 
  WHERE uc.client_id = post_performance_ai_analysis.client_id 
  AND uc.user_id = auth.uid()
));

-- Create table for AI assistant suggestions
CREATE TABLE public.ai_assistant_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.clients(id),
  suggestion_type TEXT NOT NULL,
  content TEXT NOT NULL,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_assistant_suggestions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin users can manage all suggestions" 
ON public.ai_assistant_suggestions 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Client users can view their suggestions" 
ON public.ai_assistant_suggestions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM user_clients uc 
  WHERE uc.client_id = ai_assistant_suggestions.client_id 
  AND uc.user_id = auth.uid()
));

-- Create table for AI content opportunities
CREATE TABLE public.ai_content_opportunities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.clients(id),
  category TEXT NOT NULL,
  idea_title TEXT NOT NULL,
  idea_description TEXT NOT NULL,
  format_type TEXT DEFAULT 'video',
  platform_recommendation TEXT DEFAULT 'instagram',
  target_audience TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_content_opportunities ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admin users can manage all content opportunities" 
ON public.ai_content_opportunities 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Client users can view their content opportunities" 
ON public.ai_content_opportunities 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM user_clients uc 
  WHERE uc.client_id = ai_content_opportunities.client_id 
  AND uc.user_id = auth.uid()
));

-- Insert sample data for testing
INSERT INTO public.ai_assistant_suggestions (client_id, suggestion_type, content) 
SELECT 
  id,
  'caption',
  'Transform your morning routine ✨ Share what fuels your productivity and watch engagement soar! Try posting between 7-9 AM for maximum reach.'
FROM public.clients 
LIMIT 3;

INSERT INTO public.ai_assistant_suggestions (client_id, suggestion_type, content) 
SELECT 
  id,
  'hashtags',
  '#MorningMotivation #ProductivityTips #Success #Mindset #GrowthMindset #EntrepreneurLife #DailyHabits #WellnessJourney #GoalDigger #Inspiration'
FROM public.clients 
LIMIT 3;

INSERT INTO public.ai_content_opportunities (client_id, category, idea_title, idea_description, format_type, platform_recommendation, target_audience)
SELECT 
  id,
  'business',
  'Quick Tips for Busy Entrepreneurs',
  'Create a carousel post with 5 time-saving tips that busy entrepreneurs can implement immediately. Focus on productivity hacks, automation tools, and priority management.',
  'carousel',
  'instagram',
  'Business owners, entrepreneurs, freelancers'
FROM public.clients 
LIMIT 3;

INSERT INTO public.ai_content_opportunities (client_id, category, idea_title, idea_description, format_type, platform_recommendation, target_audience)
SELECT 
  id,
  'lifestyle',
  'Behind the Scenes Day in Life',
  'Show an authentic day in your life as a content creator. Include morning routine, work setup, challenges, and wins. Use trending audio for maximum reach.',
  'reel',
  'instagram',
  'Content creators, lifestyle enthusiasts'
FROM public.clients 
LIMIT 3;