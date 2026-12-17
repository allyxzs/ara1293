import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, replyDraft, ratingBand, ErroMarketing } from "../src/marketing.ts";
import { executarDemo, DEMO_INPUT } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

const base = {
  business: "Bakery",
  start: "2026-12-18",
  lang: "en",
  tasks: [
    { title: "Post menu", type: "post", channel: "instagram", due_in_days: 1, minutes: 20, priority: 5, repeat_days: 7 },
  ],
  reviews: [],
};

test("repeats expand inside the 14-day window only", () => {
  const p = plan(base);
  assert.deepEqual(p.scheduled.map((o) => o.date), ["2026-12-19", "2026-12-26"]);
  assert.equal(p.windowDays, 14);
  assert.equal(p.end, "2026-12-31");
  assert.equal(p.days.length, 14);
});

test("overdue tasks are pulled to today with a flag, repeats continue from today", () => {
  const p = plan({
    ...base,
    tasks: [{ title: "Late promo", type: "promo", channel: "whatsapp", due_in_days: -3, minutes: 30, priority: 5, repeat_days: 7 }],
  });
  assert.deepEqual(p.scheduled.map((o) => [o.date, o.overdue]),
    [["2026-12-18", true], ["2026-12-25", false]]);
  assert.equal(p.summary.overdueTasks, 1);
  assert.ok(p.summary.rules.includes("clear-overdue-today"));
});

test("duplicates (same title+channel+date) are removed keeping highest priority", () => {
  const p = plan({
    ...base,
    tasks: [
      { title: "Post menu", type: "post", channel: "instagram", due_in_days: 1, minutes: 25, priority: 3 },
      { title: "post menu", type: "post", channel: "Instagram", due_in_days: 1, minutes: 20, priority: 5 },
      { title: "Post menu", type: "post", channel: "facebook", due_in_days: 1, minutes: 20, priority: 5 },
    ],
  });
  assert.equal(p.summary.scheduledTasks, 2);
  assert.equal(p.summary.duplicatesRemoved, 1);
  const ig = p.scheduled.find((o) => o.channel === "instagram");
  assert.equal(ig?.priority, 5);
  assert.equal(ig?.minutes, 20);
});

test("sorting is by date, then priority desc; load minutes are summed per day", () => {
  const p = plan({
    ...base,
    tasks: [
      { title: "Low", type: "post", channel: "site", due_in_days: 0, minutes: 10, priority: 1 },
      { title: "High", type: "post", channel: "site", due_in_days: 0, minutes: 15, priority: 5 },
      { title: "Later", type: "post", channel: "site", due_in_days: 2, minutes: 40, priority: 5 },
    ],
  });
  assert.deepEqual(p.scheduled.map((o) => o.title), ["High", "Low", "Later"]);
  assert.equal(p.days[0].totalMinutes, 25);
  assert.equal(p.summary.totalMinutes, 65);
  assert.deepEqual(p.summary.busiestDay, { date: "2026-12-20", totalMinutes: 40 });
  assert.equal(p.days[0].weekday, "friday");
});

test("tasks due after the window are counted as outside, not scheduled", () => {
  const p = plan({
    ...base,
    tasks: [{ title: "Newsletter", type: "email", channel: "email", due_in_days: 20, minutes: 60, priority: 2 }],
  });
  assert.equal(p.summary.scheduledTasks, 0);
  assert.equal(p.summary.outsideWindowTasks, 1);
  assert.equal(p.summary.busiestDay, null);
});

test("reply drafts: only unanswered, by rating band, worst first", () => {
  const p = plan({
    ...base,
    reviews: [
      { author: "Ana Souza", rating: 5, answered: false },
      { author: "Bob", rating: 3, answered: false },
      { author: "Cid", rating: 1, answered: false },
      { author: "Dee", rating: 5, answered: true },
    ],
  });
  assert.deepEqual(p.replyDrafts.map((d) => [d.author, d.band]),
    [["Cid", "negative"], ["Bob", "neutral"], ["Ana Souza", "positive"]]);
  assert.deepEqual(p.summary.bands, { positive: 1, neutral: 1, negative: 1 });
  assert.equal(p.summary.averageRating, 3.5);
  assert.ok(p.replyDrafts[2].draft.includes("Ana"));
  assert.ok(p.replyDrafts[2].draft.includes("Bakery"));
  assert.ok(p.summary.rules.includes("answer-negative-reviews-first"));
});

test("rating bands and templates exist in en, pt and es", () => {
  assert.equal(ratingBand(5), "positive");
  assert.equal(ratingBand(4), "positive");
  assert.equal(ratingBand(3), "neutral");
  assert.equal(ratingBand(2), "negative");
  assert.equal(ratingBand(1), "negative");
  const en = replyDraft("Ana Souza", 5, "Bakery", "en");
  const pt = replyDraft("Ana Souza", 5, "Bakery", "pt");
  const es = replyDraft("Ana Souza", 5, "Bakery", "es");
  assert.ok(en.draft.startsWith("Hi Ana"));
  assert.ok(pt.draft.startsWith("Olá, Ana"));
  assert.ok(es.draft.startsWith("¡Hola, Ana"));
  assert.equal(new Set([en.draft, pt.draft, es.draft]).size, 3);
  for (const lang of ["en", "pt", "es"] as const) {
    for (const rating of [5, 3, 1]) {
      const d = replyDraft("Ana", rating, "Bakery", lang);
      assert.ok(d.draft.includes("Ana") && d.draft.includes("Bakery"), `${lang}/${rating}`);
      assert.ok(d.action.length > 0);
    }
  }
});

test("plan lang drives draft language; override wins over input lang", () => {
  const input = { ...base, lang: "pt", reviews: [{ author: "Ana", rating: 1, answered: false }] };
  assert.ok(plan(input).replyDrafts[0].draft.startsWith("Olá"));
  assert.ok(plan(input, "es").replyDrafts[0].draft.startsWith("Hola"));
  assert.equal(plan(input, "es").lang, "es");
});

test("validation rejects bad input with clear errors", () => {
  const bad: unknown[] = [
    null, [], {},
    { ...base, business: "  " },
    { ...base, start: "18/12/2026" },
    { ...base, start: "2026-02-30" },
    { ...base, lang: "fr" },
    { ...base, tasks: "nope" },
    { ...base, tasks: [{ title: "", type: "post", channel: "ig", due_in_days: 0, minutes: 5, priority: 3 }] },
    { ...base, tasks: [{ title: "X", type: "tweet", channel: "ig", due_in_days: 0, minutes: 5, priority: 3 }] },
    { ...base, tasks: [{ title: "X", type: "post", channel: "ig", due_in_days: 0, minutes: 0, priority: 3 }] },
    { ...base, tasks: [{ title: "X", type: "post", channel: "ig", due_in_days: 0, minutes: 5, priority: 6 }] },
    { ...base, tasks: [{ title: "X", type: "post", channel: "ig", due_in_days: 0.5, minutes: 5, priority: 3 }] },
    { ...base, tasks: [{ title: "X", type: "post", channel: "ig", due_in_days: 0, minutes: 5, priority: 3, repeat_days: 0 }] },
    { ...base, reviews: [{ author: "Ana", rating: 6, answered: false }] },
    { ...base, reviews: [{ author: "Ana", rating: 5, answered: "yes" }] },
  ];
  for (const b of bad) assert.throws(() => plan(b), ErroMarketing, JSON.stringify(b));
});

test("demo is deterministic with the documented shape", () => {
  const a = executarDemo("en");
  const b = executarDemo("en");
  assert.deepEqual(a, b);
  assert.equal(a.business, "Sunrise Bakery");
  assert.equal(a.start, "2026-12-18");
  assert.equal(a.summary.inputTasks, DEMO_INPUT.tasks.length);
  assert.equal(a.summary.duplicatesRemoved, 1);
  assert.equal(a.summary.overdueTasks, 1);
  assert.equal(a.summary.outsideWindowTasks, 1);
  assert.equal(a.summary.reviewsUnanswered, 4);
  assert.equal(a.replyDrafts.length, 4);
  const pt = executarDemo("pt");
  assert.ok(pt.replyDrafts.every((d) => /^(Olá|Obrigado)/.test(d.draft)));
  const es = executarDemo("es");
  assert.ok(es.replyDrafts.every((d) => /^(¡?Hola)/.test(d.draft)));
});

test("chart is deterministic SVG with 14 day bars", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("ARA 1293"));
  assert.equal((svg.match(/<rect x=/g) ?? []).length, 14);
});
