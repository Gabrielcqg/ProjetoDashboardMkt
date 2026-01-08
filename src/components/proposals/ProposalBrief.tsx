import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Save } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ProposalBriefProps {
  proposal: any;
  onUpdate: (updated: any) => void;
}

export function ProposalBrief({ proposal, onUpdate }: ProposalBriefProps) {
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';
  const brief = proposal.brief?.[0] || {};

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [formData, setFormData] = useState({
    hook: brief.hook || '',
    cta: brief.cta || [],
    hashtags: brief.hashtags || [],
    reference_urls: brief.reference_urls || [],
  });

  const handleSave = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase.functions.invoke('proposals-api', {
        body: {
          brief: formData,
        },
        method: 'PUT',
      });

      if (error) throw error;

      onUpdate(data);
      setEditing(false);
      toast.success('Brief atualizado!');
    } catch (error: any) {
      console.error('Error updating brief:', error);
      toast.error('Erro ao atualizar brief');
    } finally {
      setLoading(false);
    }
  };

  const handleAISuggest = async () => {
    try {
      setAiLoading(true);

      const { data, error } = await supabase.functions.invoke('proposals-ai-suggest', {
        body: {
          clientId: proposal.client_id,
          category: proposal.client?.category,
          diagnostics: {},
        },
      });

      if (error) throw error;

      setFormData({
        hook: data.hook || '',
        cta: data.ctas || [],
        hashtags: data.hashtags || [],
        reference_urls: [],
      });

      toast.success('Sugestões geradas pela IA!');
    } catch (error: any) {
      console.error('Error generating AI suggestions:', error);
      toast.error('Erro ao gerar sugestões');
    } finally {
      setAiLoading(false);
    }
  };

  if (!isAdmin && !editing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Brief Criativo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Hook</h4>
            <p className="text-sm text-muted-foreground">
              {brief.hook || 'Não especificado'}
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-2">CTAs</h4>
            <div className="flex flex-wrap gap-2">
              {brief.cta?.map((item: string, idx: number) => (
                <Badge key={idx} variant="outline">
                  {item}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Hashtags</h4>
            <div className="flex flex-wrap gap-2">
              {brief.hashtags?.map((tag: string, idx: number) => (
                <Badge key={idx}>#{tag}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Brief Criativo</CardTitle>
        <div className="flex gap-2">
          {isAdmin && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAISuggest}
              disabled={aiLoading}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {aiLoading ? 'Gerando...' : 'Sugerir com IA'}
            </Button>
          )}
          {editing ? (
            <>
              <Button size="sm" onClick={handleSave} disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                Salvar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(false)}
              >
                Cancelar
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => setEditing(true)}>
              Editar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Hook</label>
          <Textarea
            value={formData.hook}
            onChange={(e) => setFormData({ ...formData, hook: e.target.value })}
            placeholder="Primeira frase para capturar atenção..."
            rows={2}
            disabled={!editing}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">CTAs (um por linha)</label>
          <Textarea
            value={(formData.cta as string[]).join('\n')}
            onChange={(e) =>
              setFormData({ ...formData, cta: e.target.value.split('\n').filter(Boolean) })
            }
            placeholder="Chamadas para ação..."
            rows={3}
            disabled={!editing}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Hashtags (separadas por vírgula)</label>
          <Input
            value={(formData.hashtags as string[]).join(', ')}
            onChange={(e) =>
              setFormData({
                ...formData,
                hashtags: e.target.value.split(',').map((h) => h.trim()).filter(Boolean),
              })
            }
            placeholder="hashtag1, hashtag2, hashtag3"
            disabled={!editing}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Referências (URLs, uma por linha)</label>
          <Textarea
            value={(formData.reference_urls as string[]).join('\n')}
            onChange={(e) =>
              setFormData({
                ...formData,
                reference_urls: e.target.value.split('\n').filter(Boolean),
              })
            }
            placeholder="https://exemplo.com/referencia1"
            rows={2}
            disabled={!editing}
          />
        </div>
      </CardContent>
    </Card>
  );
}