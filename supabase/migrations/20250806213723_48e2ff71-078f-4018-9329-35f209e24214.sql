-- Create activities table for tracking user actions
CREATE TABLE public.activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID,
  activity_type TEXT NOT NULL CHECK (activity_type IN (
    'ai_interaction',
    'trend_update', 
    'content_calendar_post',
    'client_approval',
    'ai_post_generation'
  )),
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Create policies for activities
CREATE POLICY "Users can view their own activities" 
ON public.activities 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Admin users can view all activities" 
ON public.activities 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'::user_role
));

CREATE POLICY "Users can create activities" 
ON public.activities 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

-- Create index for better performance
CREATE INDEX idx_activities_user_client ON public.activities(user_id, client_id);
CREATE INDEX idx_activities_created_at ON public.activities(created_at DESC);