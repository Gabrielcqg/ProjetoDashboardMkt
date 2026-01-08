import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type Scope = "global" | "client";

type ClientGoalsRow = {
  id?: string;
  user_id: string;
  client_id: string | null;
  period: string;
  reach_goal: number | null;
  engagement_rate_goal: number | null;
  posts_goal: number | null;
  saved_goal: number | null;
  created_at?: string;
  updated_at?: string;
};

async function saveGoalsManual(payload: {
  user_id: string;
  client_id: string | null;
  period: string;
  reach_goal: number | null;
  engagement_rate_goal: number | null;
  posts_goal: number | null;
  saved_goal: number | null;
}) {
  // ✅ encontra existente (global usa is null)
  let q = supabase
    .from("client_goals")
    .select("id")
    .eq("user_id", payload.user_id)
    .eq("period", payload.period);

  if (payload.client_id) q = q.eq("client_id", payload.client_id);
  else q = q.is("client_id", null);

  const { data: existing, error: findErr } = await q.maybeSingle();
  if (findErr) throw findErr;

  const nowIso = new Date().toISOString();

  if (existing?.id) {
    const { error: updErr } = await supabase
      .from("client_goals")
      .update({
        reach_goal: payload.reach_goal,
        engagement_rate_goal: payload.engagement_rate_goal,
        posts_goal: payload.posts_goal,
        saved_goal: payload.saved_goal,
        updated_at: nowIso,
      })
      .eq("id", existing.id);

    if (updErr) throw updErr;
    return;
  }

  const { error: insErr } = await supabase.from("client_goals").insert({
    ...payload,
    created_at: nowIso,
    updated_at: nowIso,
  });

  if (insErr) throw insErr;
}

export function EditGoalsDialog({
  open,
  onOpenChange,
  scope,
  clientId,
  period,
  initialGlobal,
  initialClient,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  scope: Scope; // ✅ global ou client
  clientId: string | null;
  period: string;
  initialGlobal: ClientGoalsRow | null;
  initialClient: ClientGoalsRow | null;
  onSaved?: () => Promise<void> | void;
}) {
  const { user } = useAuth();

  const initial = useMemo(() => {
    if (scope === "global") return initialGlobal;
    return initialClient ?? initialGlobal; // ✅ se editar cliente e não tiver, pré-preenche com global
  }, [scope, initialGlobal, initialClient]);

  const [reach, setReach] = useState<string>("");
  const [er, setEr] = useState<string>("");
  const [posts, setPosts] = useState<string>("");
  const [saved, setSaved] = useState<string>("");

  const canSave = useMemo(() => {
    if (!user?.id) return false;
    if (scope === "client" && !clientId) return false;
    return true;
  }, [user?.id, scope, clientId]);

  useEffect(() => {
    if (!open) return;

    setReach(initial?.reach_goal != null ? String(initial.reach_goal) : "");
    setEr(initial?.engagement_rate_goal != null ? String(initial.engagement_rate_goal) : "");
    setPosts(initial?.posts_goal != null ? String(initial.posts_goal) : "");
    setSaved(initial?.saved_goal != null ? String(initial.saved_goal) : "");
  }, [open, initial]);

  const toNumOrNull = (s: string) => {
    if (s == null) return null;
    const t = String(s).trim();
    if (!t) return null;
    const v = Number(t.replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };

  const handleSave = async () => {
    if (!canSave || !user?.id) return;

    const payload = {
      user_id: user.id,
      client_id: scope === "global" ? null : clientId,
      period,
      reach_goal: toNumOrNull(reach),
      engagement_rate_goal: toNumOrNull(er),
      posts_goal: toNumOrNull(posts),
      saved_goal: toNumOrNull(saved),
    };

    try {
      await saveGoalsManual(payload);
      await onSaved?.();
      onOpenChange(false);
    } catch (e: any) {
      console.error("[EditGoalsDialog] save error:", e);
      alert("Erro ao salvar metas: " + (e?.message || String(e)));
    }
  };

  const title =
    scope === "global"
      ? "Editar meta geral (All Clients)"
      : "Editar meta do cliente";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <p className="text-xs text-muted-foreground">Período: {period}</p>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground">Meta de Alcance</label>
            <Input value={reach} onChange={(e) => setReach(e.target.value)} placeholder="Ex: 50000" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Meta de Engajamento (%)</label>
            <Input value={er} onChange={(e) => setEr(e.target.value)} placeholder="Ex: 3.5" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Meta de Posts</label>
            <Input value={posts} onChange={(e) => setPosts(e.target.value)} placeholder="Ex: 12" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Meta de Salvos</label>
            <Input value={saved} onChange={(e) => setSaved(e.target.value)} placeholder="Ex: 300" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button className="btn-aurora" disabled={!canSave} onClick={handleSave}>
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
