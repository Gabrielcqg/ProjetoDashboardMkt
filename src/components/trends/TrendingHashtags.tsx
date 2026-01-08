import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Hash, TrendingUp, TrendingDown } from 'lucide-react';

interface TrendingHashtag {
  id: string;
  name: string;
  platform: string;
  total_posts: number;
  growth_percentage: number;
  date_updated: string;
}

interface TrendingHashtagsProps {
  hashtags: TrendingHashtag[];
  loading: boolean;
}

export const TrendingHashtags = ({ hashtags, loading }: TrendingHashtagsProps) => {
  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'tiktok': return 'bg-gradient-to-r from-black to-gray-800';
      case 'facebook': return 'bg-blue-600';
      case 'twitter': return 'bg-blue-400';
      default: return 'bg-gray-500';
    }
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return 'text-green-600';
    return 'text-red-500';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Hash className="w-5 h-5" />
            <span>Trending Hashtags</span>
          </CardTitle>
          <CardDescription>Popular hashtags across platforms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-12 bg-secondary/50 rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Hash className="w-5 h-5" />
          <span>Trending Hashtags</span>
        </CardTitle>
        <CardDescription>Popular hashtags across platforms</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {hashtags.slice(0, 6).map((hashtag) => (
            <div
              key={hashtag.id}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${getPlatformColor(hashtag.platform)}`} />
                <div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      #{hashtag.name}
                    </Badge>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {hashtag.platform}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {hashtag.total_posts.toLocaleString()} posts
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                {hashtag.growth_percentage > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${getGrowthColor(hashtag.growth_percentage)}`}>
                  {hashtag.growth_percentage > 0 ? '+' : ''}{hashtag.growth_percentage.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
          {hashtags.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No trending hashtags available. Check back later for updates.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};