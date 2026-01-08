-- Insert sample trending hashtags
INSERT INTO public.trending_hashtags (name, platform, total_posts, growth_percentage) VALUES
('fyp', 'tiktok', 1200000, 15.5),
('viral', 'instagram', 890000, 22.3),
('trending', 'tiktok', 750000, -5.2),
('explore', 'instagram', 650000, 8.7),
('foryou', 'tiktok', 580000, 31.1),
('reels', 'instagram', 420000, 12.9);

-- Insert sample viral sounds
INSERT INTO public.viral_sounds (name, artist_or_source, duration_seconds, total_uses, growth_percentage) VALUES
('Original Sound - @username', '@creativecreator', 15, 45000, 125.4),
('Trending Beat 2024', 'Various Artists', 30, 32000, 89.2),
('Viral Dance Mix', 'DJ TrendSetter', 20, 28000, 67.8);