-- Insert some sample clients for testing with valid enum values
INSERT INTO public.clients (name, category, description, is_active) VALUES
('Tech Startup Inc', 'technology', 'Innovative technology startup focused on AI solutions', true),
('Fashion Forward', 'fashion', 'Modern fashion brand targeting young professionals', true),
('Business Solutions Co', 'business', 'Professional business consulting services', true);

-- Update scheduled_posts table to make client_id nullable to support posts without clients
ALTER TABLE public.scheduled_posts ALTER COLUMN client_id DROP NOT NULL;