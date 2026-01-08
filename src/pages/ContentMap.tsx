import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Grid3x3, List, TrendingUp, Eye, Heart, Bookmark } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ContentMap = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterFormat, setFilterFormat] = useState<string>('all');
  const [filterTheme, setFilterTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with actual API call
  const posts = [
    {
      id: 1,
      thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=400&fit=crop',
      format: 'Reel',
      theme: 'Marketing',
      cta: 'Saiba Mais',
      date: '2025-10-20',
      metrics: {
        reach: 52000,
        engagement: 4.2,
        saves: 380,
        likes: 2100
      },
      performance: 'high'
    },
    {
      id: 2,
      thumbnail: 'https://images.unsplash.com/photo-1557426272-fc759fdf7a8d?w=400&h=400&fit=crop',
      format: 'Carrossel',
      theme: 'Dicas',
      cta: 'Deslize →',
      date: '2025-10-18',
      metrics: {
        reach: 38000,
        engagement: 3.8,
        saves: 520,
        likes: 1450
      },
      performance: 'high'
    },
    {
      id: 3,
      thumbnail: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=400&h=400&fit=crop',
      format: 'Imagem',
      theme: 'Branding',
      cta: 'Link na Bio',
      date: '2025-10-15',
      metrics: {
        reach: 28000,
        engagement: 2.9,
        saves: 180,
        likes: 810
      },
      performance: 'medium'
    },
    {
      id: 4,
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=400&fit=crop',
      format: 'Reel',
      theme: 'Tutorial',
      cta: 'Aprenda →',
      date: '2025-10-12',
      metrics: {
        reach: 65000,
        engagement: 5.1,
        saves: 720,
        likes: 3300
      },
      performance: 'high'
    },
    {
      id: 5,
      thumbnail: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=400&fit=crop',
      format: 'Stories',
      theme: 'Behind the Scenes',
      cta: 'Ver Mais',
      date: '2025-10-10',
      metrics: {
        reach: 18000,
        engagement: 2.1,
        saves: 45,
        likes: 380
      },
      performance: 'medium'
    },
    {
      id: 6,
      thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop',
      format: 'Carrossel',
      theme: 'Estatísticas',
      cta: 'Descubra',
      date: '2025-10-08',
      metrics: {
        reach: 42000,
        engagement: 4.0,
        saves: 610,
        likes: 1680
      },
      performance: 'high'
    },
  ];

  const getPerformanceBadge = (performance: string) => {
    switch (performance) {
      case 'high':
        return <Badge className="bg-green-500 text-white text-xs">Alto</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="text-xs">Médio</Badge>;
      case 'low':
        return <Badge variant="destructive" className="text-xs">Baixo</Badge>;
      default:
        return null;
    }
  };

  const filteredPosts = posts.filter(post => {
    if (filterFormat !== 'all' && post.format !== filterFormat) return false;
    if (filterTheme !== 'all' && post.theme !== filterTheme) return false;
    if (searchQuery && !post.theme.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !post.cta.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-aurora">Mapa de Conteúdos</h1>
            <p className="text-muted-foreground">
              Explore e analise todos os seus posts publicados
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por tema ou CTA..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={filterFormat} onValueChange={setFilterFormat}>
                <SelectTrigger>
                  <SelectValue placeholder="Formato" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Formatos</SelectItem>
                  <SelectItem value="Reel">Reel</SelectItem>
                  <SelectItem value="Carrossel">Carrossel</SelectItem>
                  <SelectItem value="Imagem">Imagem</SelectItem>
                  <SelectItem value="Stories">Stories</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterTheme} onValueChange={setFilterTheme}>
                <SelectTrigger>
                  <SelectValue placeholder="Tema" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Temas</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Dicas">Dicas</SelectItem>
                  <SelectItem value="Tutorial">Tutorial</SelectItem>
                  <SelectItem value="Branding">Branding</SelectItem>
                  <SelectItem value="Estatísticas">Estatísticas</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Mais Filtros
              </Button>
            </div>

            <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
              <span>{filteredPosts.length} posts encontrados</span>
            </div>
          </CardContent>
        </Card>

        {/* Content Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="glass-card overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={post.thumbnail}
                    alt={post.theme}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    {getPerformanceBadge(post.performance)}
                    <Badge variant="secondary" className="text-xs">
                      {post.format}
                    </Badge>
                  </div>
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        <span>{(post.metrics.reach / 1000).toFixed(1)}k</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        <span>{post.metrics.engagement}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        <span>{(post.metrics.likes / 1000).toFixed(1)}k</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Bookmark className="h-3 w-3" />
                        <span>{post.metrics.saves}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <CardContent className="pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{post.theme}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(post.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    CTA: "{post.cta}"
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="glass-card group cursor-pointer hover:shadow-md transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <img
                      src={post.thumbnail}
                      alt={post.theme}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="md:col-span-2 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{post.theme}</span>
                          {getPerformanceBadge(post.performance)}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <Badge variant="secondary" className="text-xs">{post.format}</Badge>
                          <span className="text-muted-foreground">{post.cta}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(post.date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>

                      <div className="md:col-span-3 grid grid-cols-4 gap-4 text-center">
                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-1 text-muted-foreground">
                            <Eye className="h-3 w-3" />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {(post.metrics.reach / 1000).toFixed(1)}k
                          </p>
                          <p className="text-[10px] text-muted-foreground">Alcance</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-1 text-primary">
                            <TrendingUp className="h-3 w-3" />
                          </div>
                          <p className="text-sm font-medium text-primary">
                            {post.metrics.engagement}%
                          </p>
                          <p className="text-[10px] text-muted-foreground">ER</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-1 text-muted-foreground">
                            <Heart className="h-3 w-3" />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {(post.metrics.likes / 1000).toFixed(1)}k
                          </p>
                          <p className="text-[10px] text-muted-foreground">Curtidas</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-1 text-muted-foreground">
                            <Bookmark className="h-3 w-3" />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {post.metrics.saves}
                          </p>
                          <p className="text-[10px] text-muted-foreground">Saves</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ContentMap;
