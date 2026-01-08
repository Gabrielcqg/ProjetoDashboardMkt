import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ClientSelector } from '@/components/dashboard/ClientSelector';
import { Send, Copy, Save, Sparkles, Hash, Clock, TrendingUp, Volume2, MessageSquare, Bot } from 'lucide-react';
import SmartSuggestions from '@/components/ai-assistant/SmartSuggestions';
import PostDiagnostics from '@/components/ai-assistant/PostDiagnostics';
import ContentOpportunities from '@/components/ai-assistant/ContentOpportunities';
import { PrescriptiveSuggestions } from '@/components/ai/PrescriptiveSuggestions';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface QuickPrompt {
  id: string;
  label: string;
  description: string;
  prompt_template: string;
}

interface ClientData {
  id: string;
  name: string;
  category: string;
  custom_category?: string;
  description?: string;
}

const AIAssistant = () => {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [tone, setTone] = useState('professional');
  const [language, setLanguage] = useState('portuguese');
  const [isLoading, setIsLoading] = useState(false);
  const [quickPrompts, setQuickPrompts] = useState<QuickPrompt[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessagesLength = useRef(0);

  useEffect(() => {
    loadQuickPrompts();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchClientData();
      createNewSession();
    } else {
      setClientData(null);
    }
  }, [selectedClientId]);

  useEffect(() => {
    // Only scroll to bottom when new messages are added, not on page load
    if (messages.length > prevMessagesLength.current && messages.length > 0) {
      scrollToBottom();
    }
    prevMessagesLength.current = messages.length;
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchClientData = async () => {
    if (!selectedClientId) return;
    
    const { data, error } = await supabase
      .from('clients')
      .select('id, name, category, custom_category, description')
      .eq('id', selectedClientId)
      .single();

    if (error) {
      console.error('Error fetching client data:', error);
      return;
    }

    setClientData(data);
  };

  const loadQuickPrompts = async () => {
    const { data, error } = await supabase
      .from('ai_quick_prompts')
      .select('*')
      .eq('is_active', true)
      .order('label');

    if (error) {
      console.error('Error loading quick prompts:', error);
      return;
    }

    setQuickPrompts(data || []);
  };

  const createNewSession = async () => {
    if (!userProfile?.user_id) return;

    const { data, error } = await supabase
      .from('ai_assistant_sessions')
      .insert({
        client_id: selectedClientId,
        user_id: userProfile.user_id,
        language,
        tone,
        session_title: `Chat ${new Date().toLocaleString()}`
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating session:', error);
      return;
    }

    setCurrentSessionId(data.id);
    setMessages([]);
  };

  const sendMessage = async (messageText: string) => {
    if (!currentSessionId || !userProfile?.user_id || !messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('ai-assistant-chat', {
        body: {
          sessionId: currentSessionId,
          message: messageText,
          clientId: selectedClientId,
          tone,
          language,
          userId: userProfile.user_id
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: QuickPrompt) => {
    // Replace template variables with actual values
    const clientCategory = clientData?.custom_category || clientData?.category || 'sua categoria de negócio';
    let processedPrompt = prompt.prompt_template
      .replace('{tone}', tone)
      .replace('{language}', language)
      .replace('{platform}', 'Instagram/TikTok')
      .replace('{client_category}', clientCategory);

    setInputMessage(processedPrompt);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Texto copiado para a área de transferência",
    });
  };

  const saveSuggestion = async (content: string, type: string) => {
    if (!userProfile?.user_id) return;

    const { error } = await supabase
      .from('ai_saved_suggestions')
      .insert({
        client_id: selectedClientId,
        user_id: userProfile.user_id,
        suggestion_type: type,
        content_text: content
      });

    if (error) {
      console.error('Error saving suggestion:', error);
      return;
    }

    toast({
      title: "Salvo!",
      description: "Sugestão salva nos seus rascunhos",
    });
  };

  const quickPromptIcons = {
    'Sugerir hashtags': Hash,
    'Escrever legenda': MessageSquare,
    'Analisar último post': TrendingUp,
    'Recomendar horário': Clock,
    'Dicas de áudio viral': Volume2,
    'O que está em alta no meu nicho?': Sparkles,
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-8 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Assistente de IA</h1>
              <p className="text-muted-foreground">Seu painel estratégico de conteúdo inteligente</p>
              {clientData && (
                <Badge variant="outline" className="mt-1">
                  {clientData.custom_category || clientData.category}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="w-full sm:w-64">
              <ClientSelector
                selectedClientId={selectedClientId}
                onClientChange={setSelectedClientId}
              />
            </div>
            
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="playful">Playful</SelectItem>
                <SelectItem value="educational">Educational</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
              </SelectContent>
            </Select>

            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">Inglês</SelectItem>
                <SelectItem value="portuguese">Português</SelectItem>
                <SelectItem value="spanish">Espanhol</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Smart Suggestions Section */}
        <SmartSuggestions clientId={selectedClientId} tone={tone} clientCategory={clientData?.custom_category || clientData?.category} />

        {/* Post Diagnostics Section */}
        <PostDiagnostics clientId={selectedClientId} tone={tone} clientCategory={clientData?.custom_category || clientData?.category} />

        {/* Content Opportunities Section */}
        <ContentOpportunities clientId={selectedClientId} tone={tone} clientCategory={clientData?.custom_category || clientData?.category} />

        {/* Prescriptive Suggestions Section */}
        <PrescriptiveSuggestions clientId={selectedClientId} />

        {/* Chat Interface */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Assistente de Chat IA</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
              {quickPrompts.map((prompt) => {
                const IconComponent = quickPromptIcons[prompt.label as keyof typeof quickPromptIcons] || MessageSquare;
                return (
                  <Button
                    key={prompt.id}
                    variant="outline"
                    size="sm"
                    className="justify-start h-auto p-3 text-left"
                    onClick={() => handleQuickPrompt(prompt)}
                  >
                    <IconComponent className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-sm">{prompt.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[600px]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Inicie uma conversa com seu assistente de IA</p>
                <p className="text-sm">Selecione um cliente e use prompts rápidos ou faça qualquer pergunta</p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-3 rounded-lg ${
                  message.role === 'user' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                  
                  {message.role === 'assistant' && (
                    <div className="flex gap-2 mt-3 pt-2 border-t border-border/50">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(message.content)}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copiar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => saveSuggestion(message.content, 'assistant_response')}
                      >
                        <Save className="w-3 h-3 mr-1" />
                        Salvar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-pulse flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                    </div>
                    <span className="text-sm text-muted-foreground">IA está pensando...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Pergunte-me qualquer coisa sobre marketing de mídia social..."
                className="min-h-[60px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(inputMessage);
                  }
                }}
                disabled={!currentSessionId || isLoading}
              />
              <Button
                onClick={() => sendMessage(inputMessage)}
                disabled={!inputMessage.trim() || !currentSessionId || isLoading}
                size="lg"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AIAssistant;