import { useMemo, useState } from "react";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Instagram,
  ListTodo,
  Sparkles,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { AddPostDialog } from "@/components/calendar/AddPostDialog";
import { AddTaskDialog } from "@/components/calendar/AddTaskDialog";
import { EventDetailsDialog } from "@/components/calendar/EventDetailsDialog";
import { useCalendarData } from "@/hooks/useCalendarData";
import { ClientSelector } from "@/components/dashboard/ClientSelector";
import {
  addDays,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  endOfMonth,
} from "date-fns";

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedClient, setSelectedClient] = useState<string>("all");
  const [showAddPost, setShowAddPost] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);

  // ✅ supondo que seu hook retorna publishedIgPosts e lastUpdatedAt
  const {
  posts,
  tasks,
  clients,
  publishedIgPosts = [],
  loading,
  lastUpdatedAt,
  refetch,
} = useCalendarData(
  selectedClient,
  monthStart.toISOString(),
  monthEnd.toISOString()
);

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      setSelectedEvent(null);
    }
  };

  // =========================
  // ✅ DADOS REAIS DO MÊS
  // =========================
  const monthPlannedPosts = useMemo(() => {
    return posts.filter((p) => isSameMonth(new Date(p.scheduled_date), selectedDate));
  }, [posts, selectedDate]);

  const monthTasks = useMemo(() => {
    return tasks.filter((t) => isSameMonth(new Date(t.scheduled_date), selectedDate));
  }, [tasks, selectedDate]);

  const monthPublishedIg = useMemo(() => {
    // posted_at vindo do instagram_media
    return publishedIgPosts.filter((p: any) =>
      isSameMonth(new Date(p.posted_at), selectedDate)
    );
  }, [publishedIgPosts, selectedDate]);

  const openTasks = useMemo(
    () => monthTasks.filter((t) => !t.is_completed),
    [monthTasks]
  );
  const doneTasks = useMemo(
    () => monthTasks.filter((t) => t.is_completed),
    [monthTasks]
  );

  const executionPct = useMemo(() => {
    const planned = monthPlannedPosts.length;
    const published = monthPublishedIg.length;
    if (planned <= 0) return 0;
    return Math.min(100, Math.round((published / planned) * 100));
  }, [monthPlannedPosts.length, monthPublishedIg.length]);

  // =========================
  // ✅ PRÓXIMOS 7 DIAS (REAL)
  // =========================
  const next7Days = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => addDays(selectedDate, i));
    return days.map((d) => {
      const dayPosts = posts.filter((p) => isSameDay(new Date(p.scheduled_date), d));
      const dayTasks = tasks.filter((t) => isSameDay(new Date(t.scheduled_date), d));
      const dayPublished = publishedIgPosts.filter((p: any) =>
        isSameDay(new Date(p.posted_at), d)
      );

      return {
        date: d,
        planned: dayPosts,
        tasks: dayTasks,
        published: dayPublished,
      };
    });
  }, [posts, tasks, publishedIgPosts, selectedDate]);

  // =========================
  // ✅ “DOTS” NO DIA (sem ícone minúsculo)
  // =========================
  const dayHasPlanned = (date: Date) =>
    posts.some((p) => isSameDay(new Date(p.scheduled_date), date));
  const dayHasTask = (date: Date) =>
    tasks.some((t) => isSameDay(new Date(t.scheduled_date), date));
  const dayHasPublished = (date: Date) =>
    publishedIgPosts.some((p: any) => isSameDay(new Date(p.posted_at), date));

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full space-y-6">
        {/* TOP BAR */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Visão mensal
            </h1>
            <p className="text-muted-foreground">
              Planeje posts e acompanhe o que foi publicado no Instagram
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ClientSelector selectedClientId={selectedClient} onClientChange={setSelectedClient} />

            <Dialog open={showAddPost} onOpenChange={setShowAddPost}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Post
                </Button>
              </DialogTrigger>
            </Dialog>

            <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Task
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
        </div>

        {/* MAIN CARD */}
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                  Calendário do mês
                </CardTitle>

                {/* LEGEND */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-400" />
                    Planejado
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
                    Publicado (IG)
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Tarefa
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {lastUpdatedAt ? (
                  <Badge variant="secondary" className="gap-2">
                    <Sparkles className="h-3 w-3" />
                    Atualizado: {format(new Date(lastUpdatedAt), "dd/MM HH:mm")}
                  </Badge>
                ) : (
                  <Badge variant="secondary">Atualizado</Badge>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-2">
            {/* ✅ Aqui é o segredo: calendário fixo + painel */}
            <div className="grid grid-cols-1 xl:grid-cols-[520px_minmax(0,1fr)] gap-6 items-start">
              {/* LEFT: CALENDAR (width fixo) */}
              <div className="w-full xl:w-[520px]">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  className="w-full rounded-xl border border-border/50 p-3"
                  // ✅ melhora seleção quadrada feia + deixa mais “SaaS”
                  classNames={{
                    day_selected:
                      "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground rounded-full",
                    day_today: "rounded-full border border-primary/40",
                  }}
                  // ✅ marcações discretas (pontos) em cada dia
                  components={{
                    DayContent: ({ date }) => {
                      const planned = dayHasPlanned(date);
                      const task = dayHasTask(date);
                      const published = dayHasPublished(date);

                      return (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <span>{date.getDate()}</span>

                          {(planned || task || published) && (
                            <div className="absolute -bottom-1.5 flex items-center gap-1">
                              {planned && <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />}
                              {published && (
                                <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                              )}
                              {task && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
                            </div>
                          )}
                        </div>
                      );
                    },
                  }}
                />
              </div>

              {/* RIGHT: SAAS PANEL */}
              <div className="space-y-4">
                {/* Resumo do mês */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>Resumo de {format(selectedDate, "MMMM yyyy")}</span>
                      <Badge variant="outline" className="gap-2">
                        <Instagram className="h-3.5 w-3.5" />
                        IG
                      </Badge>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg border border-border/50 p-3">
                        <div className="text-xs text-muted-foreground">Planejados</div>
                        <div className="text-xl font-semibold">{monthPlannedPosts.length}</div>
                      </div>

                      <div className="rounded-lg border border-border/50 p-3">
                        <div className="text-xs text-muted-foreground">Publicados (IG)</div>
                        <div className="text-xl font-semibold">{monthPublishedIg.length}</div>
                      </div>

                      <div className="rounded-lg border border-border/50 p-3">
                        <div className="text-xs text-muted-foreground">Tarefas abertas</div>
                        <div className="text-xl font-semibold">{openTasks.length}</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Execução do mês</span>
                        <span className="font-medium">{executionPct}%</span>
                      </div>
                      <Progress value={executionPct} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {monthPlannedPosts.length === 0
                          ? "Crie posts planejados para acompanhar a execução."
                          : `Você publicou ${monthPublishedIg.length} de ${monthPlannedPosts.length} planejados.`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="secondary" className="gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Concluídas: {doneTasks.length}
                      </Badge>
                      <Badge variant="secondary" className="gap-2">
                        <ListTodo className="h-3.5 w-3.5" />
                        Abertas: {openTasks.length}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Próximos 7 dias */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Próximos 7 dias</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {next7Days.map((d) => {
                      const total = d.planned.length + d.tasks.length + d.published.length;
                      return (
                        <div
                          key={d.date.toISOString()}
                          className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2 hover:bg-accent/30 cursor-pointer"
                          onClick={() => setSelectedDate(d.date)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="text-sm font-medium w-14">
                              {format(d.date, "dd/MM")}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              {d.planned.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <span className="h-2 w-2 rounded-full bg-blue-400" />
                                  {d.planned.length}
                                </span>
                              )}
                              {d.published.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
                                  {d.published.length}
                                </span>
                              )}
                              {d.tasks.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                                  {d.tasks.length}
                                </span>
                              )}
                              {total === 0 && <span>Nenhum item</span>}
                            </div>
                          </div>

                          {total > 0 ? (
                            <Badge variant="outline">{total}</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>

                {/* Tarefas em aberto */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Tarefas em aberto</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {openTasks.slice(0, 5).map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2 hover:bg-accent/30 cursor-pointer"
                        onClick={() => setSelectedEvent({ type: "task", data: t })}
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{t.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(t.scheduled_date), "dd/MM")} • {t.priority}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant={
                            t.priority === "high"
                              ? "destructive"
                              : t.priority === "medium"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {t.priority}
                        </Badge>
                      </div>
                    ))}

                    {openTasks.length === 0 && (
                      <div className="text-sm text-muted-foreground py-2">
                        Sem tarefas pendentes no mês 🎉
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <AddPostDialog
        open={showAddPost}
        onOpenChange={setShowAddPost}
        selectedDate={selectedDate}
        selectedClient={selectedClient}
        clients={clients}
        onSuccess={refetch}
      />

      <AddTaskDialog
        open={showAddTask}
        onOpenChange={setShowAddTask}
        selectedDate={selectedDate}
        selectedClient={selectedClient}
        clients={clients}
        onSuccess={refetch}
      />

      {selectedEvent && "type" in selectedEvent && (
        <EventDetailsDialog
          event={selectedEvent}
          onOpenChange={() => setSelectedEvent(null)}
          onSuccess={refetch}
        />
      )}
    </DashboardLayout>
  );
}
