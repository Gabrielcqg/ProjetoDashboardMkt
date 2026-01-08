-- Update the existing profile to have the correct admin role
UPDATE public.profiles 
SET role = 'admin' 
WHERE user_id = '2e5ef902-a601-42b3-ad0f-03a5a059e9ed';

-- Also update the trigger function to properly extract role from user metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'client')::text
  );
  RETURN NEW;
END;
$$;