import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

interface Client {
  id: string;
  name: string;
}

interface ScheduledPost {
  id: string;
  title?: string;
  content: string;
  platform: string;
  scheduled_date: string;
  client_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  status: string;
  hashtags?: string[];
  media_urls?: string[];
}

interface Task {
  id: string;
  title: string;
  description?: string;
  scheduled_date: string;
  client_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  is_completed: boolean;
  priority: string;
}

interface PublishedIgPost {
  client_id: string;
  posted_at: string;
  media_id: string;
  caption?: string | null;
  media_type?: string | null;
  permalink?: string | null;
}


export function useCalendarData(
  selectedClient: string,
  monthStartISO: string,
  monthEndISO: string
) {
  const { userProfile } = useAuth();

  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [publishedIgPosts, setPublishedIgPosts] = useState<PublishedIgPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const fetchUserClientIds = async (): Promise<string[]> => {
    const { data, error } = await supabase
      .from('user_clients')
      .select('client_id')
      .eq('user_id', userProfile?.user_id);

    if (error) throw error;
    return (data || []).map((uc: any) => uc.client_id).filter(Boolean);
  };

  const fetchClients = async () => {
    try {
      let query = supabase.from('clients').select('id, name');

      if (userProfile?.role !== 'admin') {
        const clientIds = await fetchUserClientIds();
        if (clientIds.length === 0) return [];
        query = query.in('id', clientIds);
      }

      const { data, error } = await query.order('name');
      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching clients:', error);
      return [];
    }
  };

  const fetchPosts = async () => {
    try {
      let query = supabase
        .from('scheduled_posts')
        .select('*')
        .gte('scheduled_date', monthStartISO)
        .lte('scheduled_date', monthEndISO);

      // filtro por client
      if (selectedClient !== 'all') query = query.eq('client_id', selectedClient);

      // não-admin: restringe por clients atribuídos (ou próprios)
      if (userProfile?.role !== 'admin') {
        if (selectedClient === 'all') {
          const clientIds = await fetchUserClientIds();
          if (clientIds.length > 0) {
            query = query.in('client_id', clientIds);
          } else {
            query = query.eq('created_by', userProfile?.user_id);
          }
        }
      }

      const { data, error } = await query.order('scheduled_date');
      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching posts:', error);
      return [];
    }
  };

  const fetchTasks = async () => {
    try {
      let query = supabase
        .from('tasks')
        .select('*')
        .gte('scheduled_date', monthStartISO)
        .lte('scheduled_date', monthEndISO);

      // filtro por client
      if (selectedClient !== 'all') query = query.eq('client_id', selectedClient);

      // não-admin: tasks podem ser globais (client_id null) + próprias + dos clients atribuídos
      if (userProfile?.role !== 'admin') {
        if (selectedClient === 'all') {
          const clientIds = await fetchUserClientIds();

          if (clientIds.length > 0) {
            // ✅ PostgREST OR correto
            // client_id.in.(uuid1,uuid2),client_id.is.null,created_by.eq.<user>
            query = query.or(
              `client_id.in.(${clientIds.join(',')}),client_id.is.null,created_by.eq.${userProfile?.user_id}`
            );
          } else {
            query = query.or(`client_id.is.null,created_by.eq.${userProfile?.user_id}`);
          }
        }
      }

      const { data, error } = await query.order('scheduled_date');
      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      return [];
    }
  };

  const fetchPublishedIgPosts = async () => {
  try {
    const start = new Date(`${monthStartISO}T00:00:00-03:00`).toISOString();
    const end = new Date(`${monthEndISO}T23:59:59.999-03:00`).toISOString();

    let query = supabase
      .from('instagram_media')
      // ✅ não pede coluna que não existe
      .select('client_id, posted_at, media_id, caption, media_type, permalink')
      .gte('posted_at', start)
      .lte('posted_at', end);

    if (selectedClient !== 'all') query = query.eq('client_id', selectedClient);

    if (userProfile?.role !== 'admin') {
      if (selectedClient === 'all') {
        const clientIds = await fetchUserClientIds();
        if (clientIds.length === 0) return [];
        query = query.in('client_id', clientIds);
      }
    }

    const { data, error } = await query.order('posted_at');
    if (error) throw error;

    // ✅ sem "as PublishedIgPost[]" (que quebra com SelectQueryError)
    return (data ?? []).map((r: any) => ({
      client_id: String(r.client_id),
      posted_at: String(r.posted_at),
      media_id: String(r.media_id),
      caption: r.caption ?? null,
      media_type: r.media_type ?? null,
      permalink: r.permalink ?? null,
    })) as PublishedIgPost[];
  } catch (error: any) {
    console.error('Error fetching published IG posts:', error);
    return [];
  }
};


  const fetchData = async () => {
    if (!userProfile) return;

    setLoading(true);
    try {
      const [clientsData, postsData, tasksData, igData] = await Promise.all([
        fetchClients(),
        fetchPosts(),
        fetchTasks(),
        fetchPublishedIgPosts(),
      ]);

      setClients(clientsData);
      setPosts(postsData);
      setTasks(tasksData);
      setPublishedIgPosts(igData);

      setLastUpdatedAt(new Date().toISOString());
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to fetch calendar data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile, selectedClient, monthStartISO, monthEndISO]);

  const refetch = () => fetchData();

  return {
    posts,
    tasks,
    clients,
    publishedIgPosts,
    loading,
    lastUpdatedAt,
    refetch,
  };
}
