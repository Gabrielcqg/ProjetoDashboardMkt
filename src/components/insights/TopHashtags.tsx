import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hash, Copy, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface TopHashtagsProps {
  clientId?: string | null;
}

export const TopHashtags = ({ clientId }: TopHashtagsProps) => {
  const { toast } = useToast();

  // Mock data - replace with actual API call
  const hashtags = [
    { tag: '#marketingdigital', er: 5.2, reach: 12500, trend: 'up' },
    { tag: '#socialmedia', er: 4.8, reach: 10200, trend: 'up' },
    { tag: '#conteudo', er: 4.5, reach: 9800, trend: 'stable' },
    { tag: '#branding', er: 4.1, reach: 8500, trend: 'down' },
    { tag: '#criativos', er: 3.9, reach: 7200, trend: 'up' },
  ];

  const copyHashtag = (tag: string) => {
    navigator.clipboard.writeText(tag);
    toast({
      title: "Copiado!",
      description: `${tag} copiado para a área de transferência`,
    });
  };

  const copyAllHashtags = () => {
    const allTags = hashtags.map(h => h.tag).join(' ');
    navigator.clipboard.writeText(allTags);
    toast({
      title: "Todas as hashtags copiadas!",
      description: "Use no seu próximo post",
    });
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
              <Hash className="h-5 w-5 text-primary" />
              Hashtags Vencedoras
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Melhor performance nos últimos 30 dias
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={copyAllHashtags}
            className="gap-2"
          >
            <Copy className="h-3 w-3" />
            Copiar Todas
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {hashtags.map((item, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between p-3 glass-card hover:bg-primary/5 transition-colors group"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {item.tag}
                  </span>
                  {item.trend === 'up' && (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  )}
                  {idx === 0 && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      Top
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{item.er}% ER</span>
                  <span>•</span>
                  <span>{(item.reach / 1000).toFixed(1)}k alcance</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => copyHashtag(item.tag)}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>

        <Button 
          className="w-full mt-4 btn-aurora" 
          onClick={() => copyAllHashtags()}
        >
          Usar no Próximo Post
        </Button>
      </CardContent>
    </Card>
  );
};
