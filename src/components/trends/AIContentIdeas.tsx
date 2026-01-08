import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Video, Image, FileText } from 'lucide-react';
import { format } from 'date-fns';

interface AIContentIdea {
  id: string;
  client_id: string;
  category: string;
  format_type: string;
  engagement_level: string;
  description: string;
  platforms: string[];
  created_at: string;
}

interface AIContentIdeasProps {
  ideas: AIContentIdea[];
  loading: boolean;
}

export const AIContentIdeas = ({ ideas, loading }: AIContentIdeasProps) => {
  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'video':
      case 'reel':
        return Video;
      case 'carousel':
        return Image;
      case 'story':
        return FileText;
      default:
        return Video;
    }
  };

  const getEngagementColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white';
      case 'tiktok': return 'bg-black text-white';
      case 'facebook': return 'bg-blue-600 text-white';
      case 'twitter': return 'bg-blue-400 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5" />
            <span>AI Content Ideas</span>
          </CardTitle>
          <CardDescription>Personalized content suggestions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-secondary/50 rounded-lg"></div>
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
          <Sparkles className="w-5 h-5" />
          <span>AI Content Ideas</span>
        </CardTitle>
        <CardDescription>Personalized content suggestions based on your metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {ideas.slice(0, 4).map((idea) => {
            const FormatIcon = getFormatIcon(idea.format_type);
            return (
              <Card key={idea.id} className="border-l-4 border-l-primary">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-3">
                        <Badge variant="outline" className="flex items-center space-x-1">
                          <FormatIcon className="w-3 h-3" />
                          <span className="capitalize">{idea.format_type}</span>
                        </Badge>
                        <Badge className={getEngagementColor(idea.engagement_level)}>
                          {idea.engagement_level.charAt(0).toUpperCase() + idea.engagement_level.slice(1)} Engagement
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(idea.created_at), 'MMM d, yyyy')}
                        </span>
                      </div>
                      
                      <p className="text-sm leading-relaxed mb-3">{idea.description}</p>
                      
                      <div className="flex items-center space-x-2 mb-3">
                        {idea.platforms?.map((platform) => (
                          <Badge 
                            key={platform} 
                            className={`text-xs ${getPlatformColor(platform)}`}
                          >
                            {platform.charAt(0).toUpperCase() + platform.slice(1)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button variant="outline" size="sm">
                      Use Idea
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {ideas.length === 0 && (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No AI content ideas available yet. Click "Generate Ideas" to create personalized suggestions.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};