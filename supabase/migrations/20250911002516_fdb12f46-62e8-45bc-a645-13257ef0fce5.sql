-- Fix recursive RLS policy issue on profiles table
-- Step 1: Create security definer function to check admin status (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin(_uid uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = COALESCE(_uid, auth.uid())
      AND role = 'admin'::public.user_role
  );
$$;

-- Step 2: Drop the problematic recursive policy
DROP POLICY IF EXISTS "Admin users can view all profiles" ON public.profiles;

-- Step 3: Create new non-recursive policy using the security definer function
CREATE POLICY "Admin users can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Step 4: Ensure handle_new_user function exists and is up to date
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

-- Step 5: Ensure trigger exists for auto-creating profiles on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 6: Verify foreign key constraints are properly set (these should already exist from previous migrations)
-- These ensure user deletion works properly with ON DELETE SET NULL

-- scheduled_posts.created_by -> profiles(user_id) ON DELETE SET NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'scheduled_posts_created_by_fkey'
  ) THEN
    ALTER TABLE public.scheduled_posts
    ADD CONSTRAINT scheduled_posts_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;
  END IF;
END $$;

-- content_proposals.created_by -> profiles(user_id) ON DELETE SET NULL  
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'content_proposals_created_by_fkey'
  ) THEN
    ALTER TABLE public.content_proposals
    ADD CONSTRAINT content_proposals_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;
  END IF;
END $$;

-- content_proposals.reviewed_by -> profiles(user_id) ON DELETE SET NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'content_proposals_reviewed_by_fkey'
  ) THEN
    ALTER TABLE public.content_proposals
    ADD CONSTRAINT content_proposals_reviewed_by_fkey
    FOREIGN KEY (reviewed_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;
  END IF;
END $$;

-- tasks.created_by -> profiles(user_id) ON DELETE SET NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'tasks_created_by_fkey'
  ) THEN
    ALTER TABLE public.tasks
    ADD CONSTRAINT tasks_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;
  END IF;
END $$;

-- clients.created_by -> profiles(user_id) ON DELETE SET NULL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'clients_created_by_fkey'
  ) THEN
    ALTER TABLE public.clients
    ADD CONSTRAINT clients_created_by_fkey
    FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;
  END IF;
END $$;