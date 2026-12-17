// marketing.ts — core of ARA 1293 Local Marketing Assistant
// (Assistente de Marketing Local). Pure, deterministic, zero deps.
//
// Input:  { business, start: "YYYY-MM-DD", lang: "en"|"pt"|"es",
//           tasks: [{ title, type, channel, due_in_days, minutes,
//                     priority (1..5), repeat_days? }],
//           reviews: [{ author, rating (1..5), answered }] }
// Output: a 14-day plan — occurrences sorted by date/priority, repeats
// expanded inside the window, overdue tasks pulled to day 0 with a
// flag, duplicates (same title+channel+date) removed, minutes of load
// per day, and reply drafts for unanswered reviews by rating band
// (positive >= 4, neutral = 3, negative <= 2) in the requested
// language. It drafts and schedules; it posts nothing anywhere.

export type Lang = "en" | "pt" | "es";
export const LANGS: Lang[] = ["en", "pt", "es"];
export const WINDOW_DAYS = 14;

export class ErroMarketing extends Error {}

export interface TaskInput {
  title: string;
  type: string;
  channel: string;
  due_in_days: number;
  minutes: number;
  priority: number;
  repeat_days?: number | null;
}

export interface ReviewInput {
  author: string;
  rating: number;
  answered?: boolean;
}

export interface PlanInput {
  business: string;
  start: string;
  lang?: Lang;
  tasks: TaskInput[];
  reviews?: ReviewInput[];
}

export interface Occurrence {
  date: string;
  dayOffset: number;
  title: string;
  type: string;
  channel: string;
  minutes: number;
  priority: number;
  overdue: boolean;
  recurring: boolean;
}

export interface DayPlan {
  date: string;
  dayOffset: number;
  weekday: string;
  tasks: Occurrence[];
  taskCount: number;
  totalMinutes: number;
}

export type RatingBand = "positive" | "neutral" | "negative";

export interface ReplyDraft {
  author: string;
  rating: number;
  band: RatingBand;
  action: string;
  draft: string;
}

export interface Plan {
  business: string;
  start: string;
  end: string;
  lang: Lang;
  windowDays: number;
  days: DayPlan[];
  scheduled: Occurrence[];
  replyDrafts: ReplyDraft[];
  summary: {
    inputTasks: number;
    scheduledTasks: number;
    duplicatesRemoved: number;
    overdueTasks: number;
    outsideWindowTasks: number;
    totalMinutes: number;
    averageMinutesPerDay: number;
    busiestDay: { date: string; totalMinutes: number } | null;
    byChannel: Record<string, number>;
    byType: Record<string, number>;
    reviewsTotal: number;
    reviewsUnanswered: number;
    averageRating: number | null;
    replyDrafts: number;
    bands: Record<RatingBand, number>;
    rules: string[];
  };
}

const TASK_TYPES = ["post", "story", "reel", "promo", "event", "review", "email", "other"];
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const TEMPLATES: Record<Lang, Record<RatingBand, { action: string; text: string }>> = {
  en: {
    positive: {
      action: "thank-and-invite",
      text: "Hi {author}, thank you so much for the kind words! The whole team at {business} is glad you enjoyed it. Come back soon — and bring a friend next time!",
    },
    neutral: {
      action: "thank-and-ask",
      text: "Hi {author}, thanks for visiting {business} and for the honest rating. What could we do better on your next visit? Your feedback helps us improve.",
    },
    negative: {
      action: "apologize-and-fix",
      text: "Hi {author}, we are sorry your experience at {business} fell short — that is not the standard we aim for. Please reach out to us directly so we can make it right.",
    },
  },
  pt: {
    positive: {
      action: "thank-and-invite",
      text: "Olá, {author}, muito obrigado pelas palavras gentis! Toda a equipe do {business} fica feliz que você gostou. Volte logo — e traga um amigo na próxima vez!",
    },
    neutral: {
      action: "thank-and-ask",
      text: "Olá, {author}, obrigado por visitar o {business} e pela avaliação sincera. O que podemos fazer melhor na sua próxima visita? Seu retorno nos ajuda a melhorar.",
    },
    negative: {
      action: "apologize-and-fix",
      text: "Olá, {author}, sentimos muito que sua experiência no {business} ficou abaixo do esperado — não é o padrão que buscamos. Fale com a gente diretamente para podermos corrigir isso.",
    },
  },
  es: {
    positive: {
      action: "thank-and-invite",
      text: "¡Hola, {author}, muchas gracias por tus amables palabras! Todo el equipo de {business} se alegra de que lo hayas disfrutado. ¡Vuelve pronto y trae a un amigo la próxima vez!",
    },
    neutral: {
      action: "thank-and-ask",
      text: "Hola, {author}, gracias por visitar {business} y por tu valoración sincera. ¿Qué podríamos hacer mejor en tu próxima visita? Tu opinión nos ayuda a mejorar.",
    },
    negative: {
      action: "apologize-and-fix",
      text: "Hola, {author}, lamentamos que tu experiencia en {business} no haya estado a la altura: no es el nivel que buscamos. Escríbenos directamente para que podamos solucionarlo.",
    },
  },
};

export function ratingBand(rating: number): RatingBand {
  return rating >= 4 ? "positive" : rating === 3 ? "neutral" : "negative";
}

export function replyDraft(author: string, rating: number, business: string, lang: Lang): ReplyDraft {
  const band = ratingBand(rating);
  const tpl = TEMPLATES[lang][band];
  const first = author.trim().split(/\s+/)[0];
  return {
    author, rating, band, action: tpl.action,
    draft: tpl.text.replace("{author}", first).replace("{business}", business),
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function reqString(v: unknown, field: string): string {
  if (typeof v !== "string" || v.trim() === "")
    throw new ErroMarketing(`${field} must be a non-empty string`);
  return v.trim();
}

function reqInt(v: unknown, field: string, min: number, max: number): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    throw new ErroMarketing(`${field} must be an integer between ${min} and ${max}`);
  return v;
}

export function parseDate(s: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new ErroMarketing(`start must be a date in YYYY-MM-DD format, got "${s}"`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3]))
    throw new ErroMarketing(`start is not a real calendar date: "${s}"`);
  return d;
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(base: Date, n: number): Date {
  return new Date(base.getTime() + n * 86_400_000);
}

export function validateInput(raw: unknown): Required<PlanInput> {
  if (!isRecord(raw)) throw new ErroMarketing("input must be a JSON object");
  const business = reqString(raw.business, "business");
  const start = reqString(raw.start, "start");
  parseDate(start);
  const lang = raw.lang === undefined ? "en" : raw.lang;
  if (lang !== "en" && lang !== "pt" && lang !== "es")
    throw new ErroMarketing(`lang must be "en", "pt" or "es", got ${JSON.stringify(raw.lang)}`);
  if (!Array.isArray(raw.tasks)) throw new ErroMarketing("tasks must be an array");
  if (raw.tasks.length > 500) throw new ErroMarketing("tasks must have at most 500 entries");

  const tasks: TaskInput[] = raw.tasks.map((t, i) => {
    if (!isRecord(t)) throw new ErroMarketing(`tasks[${i}] must be an object`);
    const title = reqString(t.title, `tasks[${i}].title`);
    const type = reqString(t.type, `tasks[${i}].type`).toLowerCase();
    if (!TASK_TYPES.includes(type))
      throw new ErroMarketing(`tasks[${i}].type must be one of ${TASK_TYPES.join(", ")}, got "${type}"`);
    const channel = reqString(t.channel, `tasks[${i}].channel`).toLowerCase();
    const due = reqInt(t.due_in_days, `tasks[${i}].due_in_days`, -60, 365);
    const minutes = reqInt(t.minutes, `tasks[${i}].minutes`, 1, 480);
    const priority = reqInt(t.priority, `tasks[${i}].priority`, 1, 5);
    let repeat: number | null = null;
    if (t.repeat_days !== undefined && t.repeat_days !== null)
      repeat = reqInt(t.repeat_days, `tasks[${i}].repeat_days`, 1, 30);
    return { title, type, channel, due_in_days: due, minutes, priority, repeat_days: repeat };
  });

  const rawReviews = raw.reviews === undefined ? [] : raw.reviews;
  if (!Array.isArray(rawReviews)) throw new ErroMarketing("reviews must be an array");
  if (rawReviews.length > 500) throw new ErroMarketing("reviews must have at most 500 entries");
  const reviews: ReviewInput[] = rawReviews.map((r, i) => {
    if (!isRecord(r)) throw new ErroMarketing(`reviews[${i}] must be an object`);
    const author = reqString(r.author, `reviews[${i}].author`);
    const rating = reqInt(r.rating, `reviews[${i}].rating`, 1, 5);
    if (r.answered !== undefined && typeof r.answered !== "boolean")
      throw new ErroMarketing(`reviews[${i}].answered must be a boolean`);
    return { author, rating, answered: r.answered === true };
  });

  return { business, start, lang: lang as Lang, tasks, reviews };
}

export function plan(raw: unknown, langOverride?: Lang): Plan {
  const input = validateInput(raw);
  const lang = langOverride ?? input.lang;
  const base = parseDate(input.start);

  // Expand occurrences inside the 14-day window.
  const rawOcc: Occurrence[] = [];
  let outsideWindowTasks = 0;
  for (const t of input.tasks) {
    const overdue = t.due_in_days < 0;
    const first = Math.max(t.due_in_days, 0);
    if (first >= WINDOW_DAYS) { outsideWindowTasks++; continue; }
    const offsets = [first];
    if (t.repeat_days) {
      for (let o = first + t.repeat_days; o < WINDOW_DAYS; o += t.repeat_days) offsets.push(o);
    }
    offsets.forEach((offset, k) => {
      rawOcc.push({
        date: iso(addDays(base, offset)),
        dayOffset: offset,
        title: t.title,
        type: t.type,
        channel: t.channel,
        minutes: t.minutes,
        priority: t.priority,
        overdue: overdue && k === 0,
        recurring: Boolean(t.repeat_days),
      });
    });
  }

  // Deduplicate same title+channel+date, keeping the highest priority
  // (then the shortest), and sort by date, priority desc, title.
  const byKey = new Map<string, Occurrence>();
  for (const occ of rawOcc) {
    const key = `${occ.title.toLowerCase()}|${occ.channel}|${occ.date}`;
    const prev = byKey.get(key);
    if (!prev || occ.priority > prev.priority ||
        (occ.priority === prev.priority && occ.minutes < prev.minutes)) {
      byKey.set(key, occ);
    }
  }
  const scheduled = [...byKey.values()].sort((a, b) =>
    a.dayOffset - b.dayOffset || b.priority - a.priority ||
    a.minutes - b.minutes || a.title.localeCompare(b.title));
  const duplicatesRemoved = rawOcc.length - scheduled.length;

  const days: DayPlan[] = Array.from({ length: WINDOW_DAYS }, (_, offset) => {
    const date = addDays(base, offset);
    const dayTasks = scheduled.filter((o) => o.dayOffset === offset);
    return {
      date: iso(date),
      dayOffset: offset,
      weekday: WEEKDAYS[date.getUTCDay()],
      tasks: dayTasks,
      taskCount: dayTasks.length,
      totalMinutes: dayTasks.reduce((s, o) => s + o.minutes, 0),
    };
  });

  const totalMinutes = scheduled.reduce((s, o) => s + o.minutes, 0);
  const busiest = days.reduce<DayPlan | null>(
    (best, d) => (d.totalMinutes > 0 && (!best || d.totalMinutes > best.totalMinutes) ? d : best), null);
  const countBy = (pick: (o: Occurrence) => string): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const o of scheduled) out[pick(o)] = (out[pick(o)] ?? 0) + 1;
    return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  };

  const unanswered = input.reviews.filter((r) => !r.answered);
  const drafts = unanswered
    .map((r) => replyDraft(r.author, r.rating, input.business, lang))
    .sort((a, b) => a.rating - b.rating || a.author.localeCompare(b.author));
  const bands: Record<RatingBand, number> = { positive: 0, neutral: 0, negative: 0 };
  for (const d of drafts) bands[d.band]++;

  const overdueTasks = scheduled.filter((o) => o.overdue).length;
  const rules: string[] = [];
  if (bands.negative > 0) rules.push("answer-negative-reviews-first");
  if (overdueTasks > 0) rules.push("clear-overdue-today");
  if (busiest && busiest.totalMinutes > 120) rules.push("split-heavy-day");
  if (scheduled.some((o) => o.recurring)) rules.push("keep-recurring-cadence");
  if (drafts.length > 0) rules.push("reply-to-every-review");
  if (rules.length === 0) rules.push("plan-weekly-post");

  return {
    business: input.business,
    start: input.start,
    end: iso(addDays(base, WINDOW_DAYS - 1)),
    lang,
    windowDays: WINDOW_DAYS,
    days,
    scheduled,
    replyDrafts: drafts,
    summary: {
      inputTasks: input.tasks.length,
      scheduledTasks: scheduled.length,
      duplicatesRemoved,
      overdueTasks,
      outsideWindowTasks,
      totalMinutes,
      averageMinutesPerDay: Math.round((totalMinutes / WINDOW_DAYS) * 10) / 10,
      busiestDay: busiest ? { date: busiest.date, totalMinutes: busiest.totalMinutes } : null,
      byChannel: countBy((o) => o.channel),
      byType: countBy((o) => o.type),
      reviewsTotal: input.reviews.length,
      reviewsUnanswered: unanswered.length,
      averageRating: input.reviews.length
        ? Math.round((input.reviews.reduce((s, r) => s + r.rating, 0) / input.reviews.length) * 100) / 100
        : null,
      replyDrafts: drafts.length,
      bands,
      rules,
    },
  };
}
