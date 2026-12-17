// demo.ts — deterministic offline demo: a fictional bakery, fixed
// start date 2026-12-18, one overdue task, weekly repeats, one exact
// duplicate (removed by the planner) and reviews in every band.
import { plan } from "./marketing.ts";
import type { Lang, Plan, PlanInput } from "./marketing.ts";

export const DATA_REFERENCIA = "2026-12-18";

export const DEMO_INPUT: PlanInput = {
  business: "Sunrise Bakery",
  start: DATA_REFERENCIA,
  lang: "en",
  tasks: [
    { title: "Post weekend menu", type: "post", channel: "instagram", due_in_days: 1, minutes: 20, priority: 5, repeat_days: 7 },
    { title: "Post weekend menu", type: "post", channel: "instagram", due_in_days: 1, minutes: 25, priority: 3 },
    { title: "Answer Google reviews", type: "review", channel: "google", due_in_days: 0, minutes: 15, priority: 5, repeat_days: 3 },
    { title: "Story: fresh bread at 7am", type: "story", channel: "instagram", due_in_days: 0, minutes: 10, priority: 4, repeat_days: 2 },
    { title: "Holiday pre-order promo", type: "promo", channel: "whatsapp", due_in_days: -2, minutes: 30, priority: 5 },
    { title: "Photo of the new croissant", type: "post", channel: "facebook", due_in_days: 3, minutes: 25, priority: 3 },
    { title: "Neighborhood tasting event", type: "event", channel: "google", due_in_days: 6, minutes: 45, priority: 4 },
    { title: "Monthly newsletter", type: "email", channel: "email", due_in_days: 20, minutes: 60, priority: 2 },
  ],
  reviews: [
    { author: "Ana Souza", rating: 5, answered: false },
    { author: "Bruno Lima", rating: 4, answered: false },
    { author: "Carla Mendes", rating: 3, answered: false },
    { author: "Diego Rocha", rating: 1, answered: false },
    { author: "Elisa Prado", rating: 5, answered: true },
  ],
};

export function executarDemo(lang: Lang = "en"): Plan {
  return plan({ ...DEMO_INPUT, lang }, lang);
}

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    title: "Local Marketing Assistant", demo: "demo (fictional business)",
    window: "14-day window", scheduled: "scheduled tasks", from: "from",
    inputTasks: "input tasks", duplicates: "duplicates removed",
    overdue: "overdue pulled to today", outside: "outside the window",
    load: "Total load", minutes: "min", perDay: "min/day on average",
    busiest: "Busiest day", today: "Today", week: "Next days",
    reviews: "Reviews", unanswered: "unanswered", avg: "average rating",
    drafts: "Reply drafts (unanswered only, worst rating first)",
    rules: "Automation rules", overdueFlag: "OVERDUE", priority: "priority",
    note: "Note: fictional demo data. This assistant drafts and schedules;\nit posts nothing and answers nobody by itself — you review and send.",
  },
  pt: {
    title: "Assistente de Marketing Local", demo: "demo (negócio fictício)",
    window: "Janela de 14 dias", scheduled: "tarefas agendadas", from: "de",
    inputTasks: "tarefas de entrada", duplicates: "duplicadas removidas",
    overdue: "atrasadas trazidas para hoje", outside: "fora da janela",
    load: "Carga total", minutes: "min", perDay: "min/dia em média",
    busiest: "Dia mais cheio", today: "Hoje", week: "Próximos dias",
    reviews: "Avaliações", unanswered: "sem resposta", avg: "nota média",
    drafts: "Modelos de resposta (só não respondidas, pior nota primeiro)",
    rules: "Regras de automação", overdueFlag: "ATRASADA", priority: "prioridade",
    note: "Nota: dados fictícios da demo. Este assistente rascunha e agenda;\nnão publica nada nem responde ninguém sozinho — você revisa e envia.",
  },
  es: {
    title: "Asistente de Marketing Local", demo: "demo (negocio ficticio)",
    window: "Ventana de 14 días", scheduled: "tareas programadas", from: "de",
    inputTasks: "tareas de entrada", duplicates: "duplicadas eliminadas",
    overdue: "atrasadas traídas a hoy", outside: "fuera de la ventana",
    load: "Carga total", minutes: "min", perDay: "min/día en promedio",
    busiest: "Día más cargado", today: "Hoy", week: "Próximos días",
    reviews: "Reseñas", unanswered: "sin responder", avg: "nota media",
    drafts: "Borradores de respuesta (solo sin responder, peor nota primero)",
    rules: "Reglas de automatización", overdueFlag: "ATRASADA", priority: "prioridad",
    note: "Nota: datos ficticios de la demo. Este asistente redacta y programa;\nno publica nada ni responde a nadie por sí solo: tú revisas y envías.",
  },
};

export function relatorio(p: Plan, titulo?: string): string {
  const L = LABELS[p.lang];
  const s = p.summary;
  const line = (o: Plan["scheduled"][number]) =>
    `  ${o.date}  [${o.channel}] ${o.title} — ${o.minutes} ${L.minutes} · ${L.priority} ${o.priority}` +
    (o.overdue ? ` · ${L.overdueFlag}` : "") + (o.recurring ? " · ↻" : "");
  const lines = [
    `ARA 1293 · ${L.title} — ${titulo ?? L.demo}`,
    `${p.business} · ${L.window}: ${p.start} → ${p.end}`,
    `${s.scheduledTasks} ${L.scheduled} ${L.from} ${s.inputTasks} ${L.inputTasks} · ` +
      `${s.duplicatesRemoved} ${L.duplicates} · ${s.overdueTasks} ${L.overdue} · ` +
      `${s.outsideWindowTasks} ${L.outside}`,
    `${L.load}: ${s.totalMinutes} ${L.minutes} (${s.averageMinutesPerDay} ${L.perDay}) · ` +
      `${L.busiest}: ${s.busiestDay ? `${s.busiestDay.date} (${s.busiestDay.totalMinutes} ${L.minutes})` : "—"}`,
    "",
    `${L.today} (${p.days[0].date}, ${p.days[0].totalMinutes} ${L.minutes}):`,
    ...p.days[0].tasks.map(line),
    "",
    `${L.week}:`,
    ...p.scheduled.filter((o) => o.dayOffset > 0).map(line),
    "",
    `${L.reviews}: ${s.reviewsTotal} · ${s.reviewsUnanswered} ${L.unanswered} · ${L.avg} ${s.averageRating ?? "—"}`,
    `${L.drafts}:`,
    ...p.replyDrafts.map((d) => `  ★${d.rating} ${d.author} [${d.band}/${d.action}]\n    "${d.draft}"`),
    "",
    `${L.rules}: ${s.rules.join(", ")}`,
    L.note,
  ];
  return lines.join("\n") + "\n";
}
