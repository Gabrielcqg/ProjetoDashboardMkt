-- Create AI assistant sessions table
CREATE TABLE public.ai_assistant_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID,
  user_id UUID NOT NULL,
  session_title TEXT,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  language TEXT DEFAULT 'english',
  tone TEXT DEFAULT 'professional',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI assistant messages table
CREATE TABLE public.ai_assistant_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  message_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI quick prompts table
CREATE TABLE public.ai_quick_prompts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT,
  prompt_template TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI saved suggestions table
CREATE TABLE public.ai_saved_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID,
  user_id UUID NOT NULL,
  suggestion_type TEXT NOT NULL,
  content_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.ai_assistant_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_assistant_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_quick_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_saved_suggestions ENABLE ROW LEVEL SECURITY;

-- Create policies for ai_assistant_sessions
CREATE POLICY "Users can manage their own sessions" 
ON public.ai_assistant_sessions 
FOR ALL 
USING (user_id = auth.uid());

-- Create policies for ai_assistant_messages
CREATE POLICY "Users can view messages from their sessions" 
ON public.ai_assistant_messages 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.ai_assistant_sessions s 
  WHERE s.id = ai_assistant_messages.session_id 
  AND s.user_id = auth.uid()
));

CREATE POLICY "Users can create messages in their sessions" 
ON public.ai_assistant_messages 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.ai_assistant_sessions s 
  WHERE s.id = ai_assistant_messages.session_id 
  AND s.user_id = auth.uid()
));

-- Create policies for ai_quick_prompts
CREATE POLICY "All authenticated users can view quick prompts" 
ON public.ai_quick_prompts 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin users can manage quick prompts" 
ON public.ai_quick_prompts 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() 
  AND profiles.role = 'admin'::user_role
));

-- Create policies for ai_saved_suggestions
CREATE POLICY "Users can manage their own suggestions" 
ON public.ai_saved_suggestions 
FOR ALL 
USING (user_id = auth.uid());

-- Add foreign key constraints
ALTER TABLE public.ai_assistant_messages 
ADD CONSTRAINT fk_messages_session 
FOREIGN KEY (session_id) REFERENCES public.ai_assistant_sessions(id) ON DELETE CASCADE;

-- Add trigger for updating timestamps
CREATE TRIGGER update_ai_sessions_updated_at
BEFORE UPDATE ON public.ai_assistant_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default quick prompts
INSERT INTO public.ai_quick_prompts (label, description, prompt_template) VALUES
('Suggest hashtags', 'Generate relevant hashtags for content', 'Generate 10 trending hashtags for {client_category} content that would work well for {platform}. Consider the client''s target audience and current trends.'),
('Write a caption', 'Create engaging captions', 'Write an engaging {tone} caption for a {client_category} post on {platform}. Make it {language} and include relevant emojis and call-to-action.'),
('Analyze my last post', 'Analyze recent performance', 'Based on the client''s recent post performance data, analyze what worked well and what could be improved. Provide specific actionable insights.'),
('Recommend post time', 'Suggest optimal posting times', 'Based on the client''s engagement data and {platform} best practices, recommend the optimal times and days to post for maximum reach.'),
('Give viral audio tips', 'Suggest trending audio', 'Recommend currently viral audio tracks and sounds that would work well for {client_category} content on {platform}.'),
('What''s trending in my niche?', 'Niche trend analysis', 'Analyze current trends specifically relevant to {client_category} and provide actionable content ideas for {platform}.');