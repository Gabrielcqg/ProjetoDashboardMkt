import { useState, useEffect, useMemo } from "react";
import { Plus, Building2, Globe, Mail, Phone, Eye, Pencil, Trash2, Instagram } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { MonthlyPacingEditable } from "@/components/business/MonthlyPacingEditable";
import { GoalsBenchmarkCard } from "@/components/business/GoalsBenchmarkCard";

interface Client {
  id: string;
  name: string;
  description?: string;
  category: string;
  custom_category?: string;
  is_active: boolean;
  contact_email?: string;
  contact_phone?: string;
  website_url?: string;
  brand_colors?: any;
  created_at: string;
}

const CATEGORIES = [
  "technology",
  "fashion",
  "beauty",
  "food_beverage",
  "health_fitness",
  "travel",
  "education",
  "finance",
  "entertainment",
  "automotive",
  "real_estate",
  "other",
];

export default function ClientManagement() {
  const { userProfile } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [igStatusByClient, setIgStatusByClient] = useState<Record<string, boolean>>({});

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) ?? null,
    [clients, selectedClientId]
  );

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    custom_category: "",
    is_active: true,
    contact_email: "",
    contact_phone: "",
    website_url: "",
  });

  useEffect(() => {
    if (userProfile?.role === "admin") {
      fetchClients();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
      if (error) throw error;

      const clientsData = data || [];
      setClients(clientsData);

      const clientIds = clientsData.map((c) => c.id);
      if (!clientIds.length) {
        setIgStatusByClient({});
        return;
      }

      const { data: igRows, error: igErr } = await supabase
        .from("instagram_connections")
        .select("client_id")
        .in("client_id", clientIds);

      if (igErr) throw igErr;

      const map: Record<string, boolean> = {};
      (igRows || []).forEach((row: any) => {
        if (row.client_id) map[row.client_id] = true;
      });

      setIgStatusByClient(map);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to fetch clients",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const clientData = {
        ...formData,
        category: formData.category as any,
        custom_category: formData.category === "other" ? formData.custom_category : null,
      };

      if (editingClient) {
        const { error } = await supabase.from("clients").update(clientData).eq("id", editingClient.id);
        if (error) throw error;
        toast({ title: "Success", description: "Client updated successfully" });
      } else {
        const { error } = await supabase.from("clients").insert([clientData]);
        if (error) throw error;
        toast({ title: "Success", description: "Client created successfully" });
      }

      fetchClients();
      resetForm();
      setShowAddDialog(false);
      setEditingClient(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      custom_category: "",
      is_active: true,
      contact_email: "",
      contact_phone: "",
      website_url: "",
    });
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      description: client.description || "",
      category: client.category,
      custom_category: client.custom_category || "",
      is_active: client.is_active,
      contact_email: client.contact_email || "",
      contact_phone: client.contact_phone || "",
      website_url: client.website_url || "",
    });
    setShowAddDialog(true);
  };

  const handleDelete = async (clientId: string) => {
    if (!confirm("Are you sure you want to delete this client?")) return;

    try {
      const { error } = await supabase.from("clients").delete().eq("id", clientId);
      if (error) throw error;

      toast({ title: "Success", description: "Client deleted successfully" });
      if (selectedClientId === clientId) setSelectedClientId(null);
      fetchClients();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  async function connectInstagramForClient(clientId: string) {
    const returnTo = `${window.location.origin}/clients`;

    const { data, error } = await supabase.functions.invoke("instagram-auth-start", {
      body: { client_id: clientId, return_to: returnTo },
    });

    if (error) throw error;
    if (!data?.auth_url) throw new Error("auth_url não retornou da função.");

    window.location.href = data.auth_url;
  }

  if (userProfile?.role !== "admin") {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-muted-foreground">Access Denied</h2>
          <p className="text-muted-foreground mt-2">Only admin users can manage clients.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8 min-h-screen">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Clientes
            </h1>
            <p className="text-muted-foreground">Gerencie seus clientes de marketing</p>
          </div>

          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setEditingClient(null); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Client
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingClient ? "Edit Client" : "Add New Client"}</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="name">Client Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.category === "other" && (
                    <div>
                      <Label htmlFor="custom_category">Custom Category</Label>
                      <Input
                        id="custom_category"
                        value={formData.custom_category}
                        onChange={(e) => setFormData({ ...formData, custom_category: e.target.value })}
                        placeholder="Enter custom category"
                      />
                    </div>
                  )}

                  <div className="col-span-2">
                    <Label htmlFor="contact_email">Contact Email</Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="contact_phone">Contact Phone</Label>
                    <Input
                      id="contact_phone"
                      value={formData.contact_phone}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="website_url">Website</Label>
                    <Input
                      id="website_url"
                      type="url"
                      value={formData.website_url}
                      onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                    />
                  </div>

                  <div className="col-span-2 flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label htmlFor="is_active">Active Client</Label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingClient ? "Update" : "Create"} Client</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Client List */}
          <div className="lg:col-span-5">
            {loading ? (
              <div className="grid grid-cols-1 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader className="space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {clients.map((client) => {
                  const igConnected = !!igStatusByClient[client.id];

                  return (
                  <Card
  key={client.id}
  onClick={() => setSelectedClientId(client.id)}
  className={`group cursor-pointer transition-all duration-200 rounded-xl border
  bg-card/35 backdrop-blur-xl hover:bg-card/50 hover:shadow-md
  ${selectedClientId === client.id ? "border-primary/60 ring-1 ring-primary/20" : "border-border/40"}`}
>
  <CardHeader className="pb-2 pt-3 px-4">
    <div className="space-y-1.5">
      {/* Nome + IG */}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <CardTitle className="text-[15px] font-semibold leading-snug tracking-tight line-clamp-2 sm:line-clamp-1">
            {client.name}
          </CardTitle>
        </div>

        <Badge
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium
          ${igStatusByClient[client.id] ? "bg-blue-500/90 text-white" : "bg-muted text-muted-foreground"}`}
        >
          IG: {igStatusByClient[client.id] ? "Conectado" : "Desconectado"}
        </Badge>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium
          ${client.is_active ? "bg-primary/15 text-primary border border-primary/20" : "bg-muted text-muted-foreground"}`}
        >
          {client.is_active ? "Ativo" : "Inativo"}
        </Badge>

        <Badge
          variant="outline"
          className="rounded-full px-2.5 py-0.5 text-[10px] font-medium bg-background/25"
        >
          {(client.custom_category || client.category).replace("_", " ")}
        </Badge>
      </div>
    </div>
  </CardHeader>

  <CardContent className="px-4 pb-3 pt-0">
    <div className="border-t border-border/35 pt-3 space-y-2">
      {client.description && (
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {client.description}
        </p>
      )}

      {(client.contact_email || client.contact_phone || client.website_url) && (
        <div className="space-y-1.5">
          {client.contact_email && (
            <div className="flex items-center text-xs text-muted-foreground min-w-0">
              <Mail className="h-3.5 w-3.5 mr-2 shrink-0 opacity-80" />
              <span className="truncate">{client.contact_email}</span>
            </div>
          )}

          {client.contact_phone && (
            <div className="flex items-center text-xs text-muted-foreground min-w-0">
              <Phone className="h-3.5 w-3.5 mr-2 shrink-0 opacity-80" />
              <span className="truncate">{client.contact_phone}</span>
            </div>
          )}

          {client.website_url && (
            <div className="flex items-center text-xs text-muted-foreground min-w-0">
              <Globe className="h-3.5 w-3.5 mr-2 shrink-0 opacity-80" />
              <a
                href={client.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary truncate"
                onClick={(e) => e.stopPropagation()}
              >
                {client.website_url.replace(/^https?:\/\//, "")}
              </a>
            </div>
          )}
        </div>
      )}

      {/* AÇÕES (compactas + responsivas) */}
      <div className="pt-1.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant={igStatusByClient[client.id] ? "outline" : "default"}
            size="sm"
            className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap
            w-full sm:w-auto sm:min-w-[150px]
            ${igStatusByClient[client.id] ? "bg-background/25 hover:bg-background/40" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              connectInstagramForClient(client.id).catch((err) =>
                toast({ title: "Erro", description: err.message, variant: "destructive" })
              );
            }}
          >
            {igStatusByClient[client.id] ? "Reautorizar IG" : "Conectar IG"}
          </Button>

          <div className="flex items-center justify-end gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg border bg-background/15 hover:bg-background/30"
              title="Editar"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(client);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg border bg-background/15 hover:bg-destructive/10 hover:text-destructive"
              title="Excluir"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(client.id);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  </CardContent>
</Card>

                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Client Detail Panel */}
          <div className="lg:col-span-7">
            {!selectedClientId ? (
              <Card className="glass-card h-full flex items-center justify-center min-h-[420px]">
                <CardContent className="text-center">
                  <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Selecione um cliente</h3>
                  <p className="text-muted-foreground">
                    Selecione um cliente à esquerda para ver metas, performance e ritmo mensal.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* ✅ substitui CategoryBenchmark */}
                <GoalsBenchmarkCard clientId={selectedClientId} mode="monthly" />
              </div>
            )}
          </div>
        </div>

        {!loading && clients.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum cliente ainda</h3>
              <p className="text-muted-foreground mb-4">
                Comece adicionando seu primeiro cliente para gerenciar campanhas
              </p>
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Cliente
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
