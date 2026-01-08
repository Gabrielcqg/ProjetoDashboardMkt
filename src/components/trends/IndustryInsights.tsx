import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

interface IndustryInsight {
  id: string;
  client_id?: string;
  category: string;
  impact_level: string;
  insight_text: string;
  recommended_action: string;
  created_at: string;
}

interface IndustryInsightsProps {
  insights: IndustryInsight[];
  loading: boolean;
}

export const IndustryInsights = ({ insights, loading }: IndustryInsightsProps) => {
  const getImpactColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getImpactIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return AlertCircle;
      case 'medium': return TrendingUp;
      case 'low': return CheckCircle;
      default: return BarChart3;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Industry Insights</span>
          </CardTitle>
          <CardDescription>Strategic recommendations for your industry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-40 bg-secondary/50 rounded-lg"></div>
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
          <BarChart3 className="w-5 h-5" />
          <span>Industry Insights</span>
        </CardTitle>
        <CardDescription>Strategic recommendations based on industry analysis</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.slice(0, 3).map((insight) => {
            const ImpactIcon = getImpactIcon(insight.impact_level);
            return (
              <Card 
                key={insight.id} 
                className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20"
              >
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Badge className={`flex items-center space-x-1 ${getImpactColor(insight.impact_level)}`}>
                        <ImpactIcon className="w-3 h-3" />
                        <span className="capitalize">{insight.impact_level} Impact</span>
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        {insight.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(insight.created_at), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Market Insight</h4>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {insight.insight_text}
                      </p>
                    </div>
                    
                    {insight.recommended_action && (
                      <div>
                        <h4 className="font-medium text-sm mb-2">Recommended Action</h4>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {insight.recommended_action}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <Button variant="outline" size="sm">
                      Implement
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {insights.length === 0 && (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No industry insights available yet. Click "Generate Ideas" to create strategic recommendations.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};