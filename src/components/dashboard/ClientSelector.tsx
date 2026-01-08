import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AddClientDialog } from './AddClientDialog';

interface Client {
  id: string;
  name: string;
  category: string;
  is_active: boolean;
}

interface ClientSelectorProps {
  selectedClientId?: string;
  onClientChange: (clientId: string | null) => void;
}

export const ClientSelector = ({ selectedClientId, onClientChange }: ClientSelectorProps) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { userProfile } = useAuth();

  useEffect(() => {
    fetchClients();
  }, [userProfile]);

  const fetchClients = async () => {
    if (!userProfile) return;

    try {
      // If user is a client, only show their assigned clients
      if (userProfile.role === 'client') {
        const { data: userClients, error: userClientsError } = await supabase
          .from('user_clients')
          .select('client_id')
          .eq('user_id', userProfile.user_id);

        if (userClientsError) throw userClientsError;

        const clientIds = userClients?.map(uc => uc.client_id) || [];
        
        if (clientIds.length === 0) {
          setClients([]);
          return;
        }

        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .in('id', clientIds)
          .eq('is_active', true)
          .order('name');

        if (error) throw error;
        setClients(data || []);
      } else {
        // Admin can see all clients
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('is_active', true)
          .order('name');

        if (error) throw error;
        setClients(data || []);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-64">
        <div className="h-10 bg-muted/50 rounded-md animate-pulse" />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="w-64">
          <Select value={selectedClientId && selectedClientId !== '' ? selectedClientId : 'all'} onValueChange={(value) => 
            onClientChange(value === 'all' ? null : value)
          }>
            <SelectTrigger className="bg-card/50 border-border/50 focus:border-primary/50">
              <SelectValue placeholder="Select a client" />
            </SelectTrigger>
            <SelectContent>
              {userProfile?.role === 'admin' && (
                <SelectItem value="all">All Clients</SelectItem>
              )}
              {clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{client.name}</span>
                    <span className="ml-2 text-xs text-muted-foreground capitalize">
                      {client.category}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {userProfile?.role === 'admin' && (
          <Button
            size="icon"
            variant="outline"
            onClick={() => setShowAddDialog(true)}
            className="shrink-0"
            title="Adicionar Cliente"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      <AddClientDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onClientAdded={fetchClients}
      />
    </>
  );
};