-- Ensure the handle_new_user function exists and is up to date
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'client')::public.user_role
  );
  RETURN NEW;
END;
$function$;

-- Ensure the trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Fix foreign keys to allow user deletion
-- Drop existing foreign keys and recreate with ON DELETE SET NULL

-- Fix scheduled_posts.created_by
ALTER TABLE public.scheduled_posts 
DROP CONSTRAINT IF EXISTS scheduled_posts_created_by_fkey;

ALTER TABLE public.scheduled_posts 
ADD CONSTRAINT scheduled_posts_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Fix content_proposals.created_by
ALTER TABLE public.content_proposals 
DROP CONSTRAINT IF EXISTS content_proposals_created_by_fkey;

ALTER TABLE public.content_proposals 
ADD CONSTRAINT content_proposals_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Fix content_proposals.reviewed_by
ALTER TABLE public.content_proposals 
DROP CONSTRAINT IF EXISTS content_proposals_reviewed_by_fkey;

ALTER TABLE public.content_proposals 
ADD CONSTRAINT content_proposals_reviewed_by_fkey 
FOREIGN KEY (reviewed_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Fix tasks.created_by (add foreign key if it doesn't exist)
ALTER TABLE public.tasks 
DROP CONSTRAINT IF EXISTS tasks_created_by_fkey;

ALTER TABLE public.tasks 
ADD CONSTRAINT tasks_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Fix clients.created_by
ALTER TABLE public.clients 
DROP CONSTRAINT IF EXISTS clients_created_by_fkey;

ALTER TABLE public.clients 
ADD CONSTRAINT clients_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Add safe delete user function
CREATE OR REPLACE FUNCTION public.safe_delete_user(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE
  profile_user_id uuid;
BEGIN
  -- Get the profile's user_id to ensure it exists
  SELECT user_id INTO profile_user_id 
  FROM public.profiles 
  WHERE user_id = p_user_id;
  
  IF profile_user_id IS NULL THEN
    RETURN false; -- User profile not found
  END IF;
  
  -- Clean up user_clients relationships
  DELETE FROM public.user_clients WHERE user_id = p_user_id;
  
  -- Clean up activities
  DELETE FROM public.activities WHERE user_id = p_user_id;
  
  -- Delete the profile (other tables will be set to NULL via ON DELETE SET NULL)
  DELETE FROM public.profiles WHERE user_id = p_user_id;
  
  RETURN true;
END;
$function$;

-- Add RLS policy for admins to manage profiles (for admin UI)
DROP POLICY IF EXISTS "Admin users can view all profiles" ON public.profiles;
CREATE POLICY "Admin users can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.profiles p 
  WHERE p.user_id = auth.uid() AND p.role = 'admin'::public.user_role
));