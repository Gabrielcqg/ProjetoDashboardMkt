import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Mock trending hashtags data (in production, this would fetch from TikTok/Instagram APIs)
    const mockHashtags = [
      { name: 'fyp', platform: 'tiktok', total_posts: 1200000, growth_percentage: 15.5 },
      { name: 'viral', platform: 'instagram', total_posts: 890000, growth_percentage: 22.3 },
      { name: 'trending', platform: 'tiktok', total_posts: 750000, growth_percentage: -5.2 },
      { name: 'explore', platform: 'instagram', total_posts: 650000, growth_percentage: 8.7 },
      { name: 'foryou', platform: 'tiktok', total_posts: 580000, growth_percentage: 31.1 },
      { name: 'reels', platform: 'instagram', total_posts: 420000, growth_percentage: 12.9 }
    ];

    // Mock viral sounds data
    const mockSounds = [
      { 
        name: 'Original Sound - @username', 
        artist_or_source: '@creativecreator', 
        duration_seconds: 15, 
        total_uses: 45000, 
        growth_percentage: 125.4 
      },
      { 
        name: 'Trending Beat 2024', 
        artist_or_source: 'Various Artists', 
        duration_seconds: 30, 
        total_uses: 32000, 
        growth_percentage: 89.2 
      },
      { 
        name: 'Viral Dance Mix', 
        artist_or_source: 'DJ TrendSetter', 
        duration_seconds: 20, 
        total_uses: 28000, 
        growth_percentage: 67.8 
      }
    ];

    // Clear existing data for today
    const today = new Date().toISOString().split('T')[0];
    
    await supabase
      .from('trending_hashtags')
      .delete()
      .eq('date_updated', today);
      
    await supabase
      .from('viral_sounds')
      .delete()
      .eq('date_updated', today);

    // Insert new trending hashtags
    const { error: hashtagError } = await supabase
      .from('trending_hashtags')
      .insert(mockHashtags);

    if (hashtagError) {
      throw hashtagError;
    }

    // Insert new viral sounds
    const { error: soundError } = await supabase
      .from('viral_sounds')
      .insert(mockSounds);

    if (soundError) {
      throw soundError;
    }

    console.log('Successfully generated trends data for:', today);
    
    return new Response(
      JSON.stringify({ 
        success: true,
        hashtags: mockHashtags.length,
        sounds: mockSounds.length,
        date: today
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error generating trends data:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});