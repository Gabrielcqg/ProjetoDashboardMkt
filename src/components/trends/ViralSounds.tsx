import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Music, Play, TrendingUp, Clock, Users } from 'lucide-react';

interface ViralSound {
  id: string;
  name: string;
  artist_or_source: string;
  duration_seconds: number;
  total_uses: number;
  growth_percentage: number;
  date_updated: string;
}

interface ViralSoundsProps {
  sounds: ViralSound[];
  loading: boolean;
}

export const ViralSounds = ({ sounds, loading }: ViralSoundsProps) => {
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 50) return 'text-green-600';
    if (growth > 0) return 'text-emerald-500';
    return 'text-red-500';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Music className="w-5 h-5" />
            <span>Viral Music & Sounds</span>
          </CardTitle>
          <CardDescription>Top trending sounds for content</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-secondary/50 rounded-lg"></div>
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
          <Music className="w-5 h-5" />
          <span>Viral Music & Sounds</span>
        </CardTitle>
        <CardDescription>Top trending sounds for content</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sounds.slice(0, 3).map((sound) => (
            <div
              key={sound.id}
              className="p-4 rounded-lg border border-border bg-secondary/20 hover:bg-secondary/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-sm">{sound.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {sound.artist_or_source}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatDuration(sound.duration_seconds)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-3 h-3" />
                      <span>{sound.total_uses.toLocaleString()} uses</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-3 h-3" />
                      <span className={getGrowthColor(sound.growth_percentage)}>
                        +{sound.growth_percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <Button variant="outline" size="sm" className="ml-4">
                  <Play className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
          {sounds.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No viral sounds available. Check back later for updates.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};