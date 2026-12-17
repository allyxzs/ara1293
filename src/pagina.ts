// pagina.ts — trilingual queue-board page (EN default, PT, ES).
// Layout: kanban columns Today / Week ahead / Reviews, a 14-day load
// strip and an automation-rules panel, in dark magenta glass/neon.
// Every UI string comes from DICIONARIOS; all three languages share
// the exact same key set (enforced by tests/i18n.test.ts). Preference
// is saved in localStorage; English is the default with no saved choice.

export const DICIONARIOS = {
  en: {
    title: "Local Marketing Assistant",
    subtitle: "A queue board for repetitive local marketing: posts, promos and review replies planned 14 days ahead.",
    pill: "Post & review automation · local only",
    statScheduled: "Scheduled tasks",
    statMinutes: "Minutes of load",
    statOverdue: "Overdue → today",
    statReviews: "Reviews to answer",
    colToday: "Today",
    colWeek: "Week ahead",
    colReviews: "Reviews",
    minutes: "min",
    priority: "priority",
    overdue: "OVERDUE",
    recurring: "recurring",
    noTasks: "Nothing queued here.",
    noReviews: "Every review is answered. 🎉",
    avgRating: "average rating",
    unanswered: "unanswered",
    loadTitle: "Load per day — 14 days",
    loadHint: "Minutes scheduled each day; amber dot = overdue task pulled to today.",
    rulesTitle: "Automation rules",
    "rule_answer-negative-reviews-first": "Answer negative reviews first — they cost the most trust.",
    "rule_clear-overdue-today": "Clear overdue tasks today before adding new posts.",
    "rule_split-heavy-day": "Split the heaviest day: over 120 minutes of marketing in one day rarely happens.",
    "rule_keep-recurring-cadence": "Keep the recurring cadence — repeats are already expanded in the queue.",
    "rule_reply-to-every-review": "Reply to every review; drafts are ready in the Reviews column.",
    "rule_plan-weekly-post": "Queue is calm: plan one post per week to stay visible.",
    band_positive: "Positive", band_neutral: "Neutral", band_negative: "Negative",
    "act_thank-and-invite": "Thank & invite back",
    "act_thank-and-ask": "Thank & ask what to improve",
    "act_apologize-and-fix": "Apologize & offer to fix",
    formTitle: "Plan your own queue",
    formHint: "One task and one review to start; nothing leaves this machine. Use the JSON API or CLI for full lists.",
    fBusiness: "Business", fStart: "Start date", fTitle: "Task title",
    fType: "Type", fChannel: "Channel", fDue: "Due in (days, <0 = overdue)",
    fMinutes: "Minutes", fPriority: "Priority (1–5)", fRepeat: "Repeat every (days, blank = once)",
    fAuthor: "Review author", fRating: "Review rating (1–5)",
    build: "Build my plan",
    loadDemo: "Reload demo queue",
    result: "Your plan is on the board above.",
    error: "Could not build the plan. Check the values and try again.",
    loading: "Loading demo queue…",
    type_post: "Post", type_story: "Story", type_reel: "Reel", type_promo: "Promo",
    type_event: "Event", type_review: "Review reply", type_email: "Email", type_other: "Other",
    wd_sunday: "Sunday", wd_monday: "Monday", wd_tuesday: "Tuesday", wd_wednesday: "Wednesday",
    wd_thursday: "Thursday", wd_friday: "Friday", wd_saturday: "Saturday",
    limits: "Honest limits: this assistant drafts and schedules from the tasks and reviews you give it. It posts nothing, answers nobody and connects to no social network — you review every draft and send it yourself. Demo business and reviews are fictional.",
    footer: "ARA 1293 · runs only on 127.0.0.1 · no account, no telemetry, no external network.",
  },
  pt: {
    title: "Assistente de Marketing Local",
    subtitle: "Um quadro de fila para o marketing local repetitivo: posts, promoções e respostas a avaliações planejados por 14 dias.",
    pill: "Automação de posts e avaliações · só local",
    statScheduled: "Tarefas agendadas",
    statMinutes: "Minutos de carga",
    statOverdue: "Atrasadas → hoje",
    statReviews: "Avaliações a responder",
    colToday: "Hoje",
    colWeek: "Semana à frente",
    colReviews: "Avaliações",
    minutes: "min",
    priority: "prioridade",
    overdue: "ATRASADA",
    recurring: "recorrente",
    noTasks: "Nada na fila aqui.",
    noReviews: "Todas as avaliações respondidas. 🎉",
    avgRating: "nota média",
    unanswered: "sem resposta",
    loadTitle: "Carga por dia — 14 dias",
    loadHint: "Minutos agendados em cada dia; ponto âmbar = tarefa atrasada trazida para hoje.",
    rulesTitle: "Regras de automação",
    "rule_answer-negative-reviews-first": "Responda primeiro às avaliações negativas — são as que mais custam confiança.",
    "rule_clear-overdue-today": "Limpe as tarefas atrasadas hoje antes de adicionar novos posts.",
    "rule_split-heavy-day": "Divida o dia mais cheio: mais de 120 minutos de marketing num dia só raramente acontece.",
    "rule_keep-recurring-cadence": "Mantenha a cadência recorrente — as repetições já estão expandidas na fila.",
    "rule_reply-to-every-review": "Responda a todas as avaliações; os modelos estão prontos na coluna Avaliações.",
    "rule_plan-weekly-post": "Fila tranquila: planeje um post por semana para continuar visível.",
    band_positive: "Positiva", band_neutral: "Neutra", band_negative: "Negativa",
    "act_thank-and-invite": "Agradecer e convidar a voltar",
    "act_thank-and-ask": "Agradecer e perguntar o que melhorar",
    "act_apologize-and-fix": "Pedir desculpas e oferecer correção",
    formTitle: "Planeje sua própria fila",
    formHint: "Uma tarefa e uma avaliação para começar; nada sai desta máquina. Use a API JSON ou a CLI para listas completas.",
    fBusiness: "Negócio", fStart: "Data de início", fTitle: "Título da tarefa",
    fType: "Tipo", fChannel: "Canal", fDue: "Vence em (dias, <0 = atrasada)",
    fMinutes: "Minutos", fPriority: "Prioridade (1–5)", fRepeat: "Repetir a cada (dias, vazio = uma vez)",
    fAuthor: "Autor da avaliação", fRating: "Nota da avaliação (1–5)",
    build: "Montar meu plano",
    loadDemo: "Recarregar fila da demo",
    result: "Seu plano está no quadro acima.",
    error: "Não foi possível montar o plano. Confira os valores e tente de novo.",
    loading: "Carregando fila da demo…",
    type_post: "Post", type_story: "Story", type_reel: "Reel", type_promo: "Promoção",
    type_event: "Evento", type_review: "Resposta a avaliação", type_email: "E-mail", type_other: "Outro",
    wd_sunday: "domingo", wd_monday: "segunda-feira", wd_tuesday: "terça-feira", wd_wednesday: "quarta-feira",
    wd_thursday: "quinta-feira", wd_friday: "sexta-feira", wd_saturday: "sábado",
    limits: "Limites honestos: este assistente rascunha e agenda a partir das tarefas e avaliações que você fornece. Não publica nada, não responde ninguém e não se conecta a nenhuma rede social — você revisa cada modelo e envia por conta própria. Negócio e avaliações da demo são fictícios.",
    footer: "ARA 1293 · roda só em 127.0.0.1 · sem conta, sem telemetria, sem rede externa.",
  },
  es: {
    title: "Asistente de Marketing Local",
    subtitle: "Un tablero de cola para el marketing local repetitivo: publicaciones, promociones y respuestas a reseñas planificadas a 14 días.",
    pill: "Automatización de publicaciones y reseñas · solo local",
    statScheduled: "Tareas programadas",
    statMinutes: "Minutos de carga",
    statOverdue: "Atrasadas → hoy",
    statReviews: "Reseñas por responder",
    colToday: "Hoy",
    colWeek: "Semana por delante",
    colReviews: "Reseñas",
    minutes: "min",
    priority: "prioridad",
    overdue: "ATRASADA",
    recurring: "recurrente",
    noTasks: "Nada en la cola aquí.",
    noReviews: "Todas las reseñas respondidas. 🎉",
    avgRating: "nota media",
    unanswered: "sin responder",
    loadTitle: "Carga por día — 14 días",
    loadHint: "Minutos programados cada día; punto ámbar = tarea atrasada traída a hoy.",
    rulesTitle: "Reglas de automatización",
    "rule_answer-negative-reviews-first": "Responde primero a las reseñas negativas: son las que más confianza cuestan.",
    "rule_clear-overdue-today": "Limpia hoy las tareas atrasadas antes de añadir nuevas publicaciones.",
    "rule_split-heavy-day": "Divide el día más cargado: más de 120 minutos de marketing en un día rara vez ocurre.",
    "rule_keep-recurring-cadence": "Mantén la cadencia recurrente: las repeticiones ya están expandidas en la cola.",
    "rule_reply-to-every-review": "Responde a todas las reseñas; los borradores están listos en la columna Reseñas.",
    "rule_plan-weekly-post": "Cola tranquila: planifica una publicación por semana para seguir visible.",
    band_positive: "Positiva", band_neutral: "Neutra", band_negative: "Negativa",
    "act_thank-and-invite": "Agradecer e invitar a volver",
    "act_thank-and-ask": "Agradecer y preguntar qué mejorar",
    "act_apologize-and-fix": "Disculparse y ofrecer solución",
    formTitle: "Planifica tu propia cola",
    formHint: "Una tarea y una reseña para empezar; nada sale de esta máquina. Usa la API JSON o la CLI para listas completas.",
    fBusiness: "Negocio", fStart: "Fecha de inicio", fTitle: "Título de la tarea",
    fType: "Tipo", fChannel: "Canal", fDue: "Vence en (días, <0 = atrasada)",
    fMinutes: "Minutos", fPriority: "Prioridad (1–5)", fRepeat: "Repetir cada (días, vacío = una vez)",
    fAuthor: "Autor de la reseña", fRating: "Nota de la reseña (1–5)",
    build: "Crear mi plan",
    loadDemo: "Recargar cola de la demo",
    result: "Tu plan está en el tablero de arriba.",
    error: "No se pudo crear el plan. Revisa los valores e inténtalo de nuevo.",
    loading: "Cargando cola de la demo…",
    type_post: "Publicación", type_story: "Historia", type_reel: "Reel", type_promo: "Promoción",
    type_event: "Evento", type_review: "Respuesta a reseña", type_email: "Correo", type_other: "Otro",
    wd_sunday: "domingo", wd_monday: "lunes", wd_tuesday: "martes", wd_wednesday: "miércoles",
    wd_thursday: "jueves", wd_friday: "viernes", wd_saturday: "sábado",
    limits: "Límites honestos: este asistente redacta y programa a partir de las tareas y reseñas que tú le das. No publica nada, no responde a nadie y no se conecta a ninguna red social: tú revisas cada borrador y lo envías. El negocio y las reseñas de la demo son ficticios.",
    footer: "ARA 1293 · funciona solo en 127.0.0.1 · sin cuenta, sin telemetría, sin red externa.",
  },
} as const;

export type Idioma = keyof typeof DICIONARIOS;

export function paginaHtml(): string {
  const i18nJson = JSON.stringify(DICIONARIOS).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1293 · Local Marketing Assistant</title>
<style>
:root{--bg:#160510;--panel:rgba(56,14,44,.66);--panel2:rgba(74,16,58,.55);--line:#5b1e49;--mag:#e879f9;--mag2:#c026d3;--pink:#fb7185;--amber:#fbbf24;--text:#fae8ff;--muted:#c98bb0}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(920px 520px at 88% -12%,#4a0e3d 0,transparent 60%),radial-gradient(720px 440px at -12% 34%,#33092a 0,transparent 55%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1220px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;justify-content:space-between}
.brand{display:flex;gap:16px;align-items:center;min-width:min(100%,340px);flex:1}
.mega{flex:0 0 66px;height:66px;border:2px solid var(--mag);border-radius:20px;background:linear-gradient(150deg,rgba(232,121,249,.35),rgba(192,38,211,.08));box-shadow:0 0 26px rgba(217,70,239,.45);display:grid;place-items:center;font-size:30px;color:var(--mag)}
h1{margin:0;font-size:clamp(27px,5vw,42px);letter-spacing:-.02em}h1 .n{color:var(--mag)}
.sub{color:var(--muted);max-width:640px;margin:6px 0 0;line-height:1.45}
.pill{display:inline-block;margin-top:10px;padding:4px 12px;border:1px solid var(--line);border-radius:999px;color:var(--mag);font-size:12.5px;background:var(--panel)}
.langs{display:flex;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:5px}
.langs button{border:0;background:transparent;color:var(--muted);padding:7px 16px;border-radius:999px;font-weight:700;cursor:pointer;font-size:14px}
.langs button.on{background:var(--mag);color:#2b0620}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px;margin:24px 0}
.stat{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 18px;backdrop-filter:blur(8px)}
.stat .v{font-size:38px;font-weight:800;color:var(--mag);line-height:1}
.stat .k{color:var(--muted);font-size:13px;margin-top:6px}
.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;align-items:start}
.col{background:linear-gradient(170deg,var(--panel2),var(--panel));border:1px solid var(--line);border-radius:22px;padding:16px;backdrop-filter:blur(8px)}
.col h2{margin:0 0 4px;font-size:19px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.col .count{background:var(--mag2);color:#fff;border-radius:999px;padding:1px 10px;font-size:13px}
.col .day{color:var(--muted);font-size:12.5px;margin:14px 0 8px;text-transform:capitalize}
.card{background:rgba(22,5,16,.55);border:1px solid var(--line);border-left:5px solid var(--mag2);border-radius:16px;padding:12px 14px;margin-bottom:10px}
.card.p5{border-left-color:var(--mag);box-shadow:0 0 14px rgba(217,70,239,.25)}
.card .t{font-weight:750;overflow-wrap:anywhere}
.meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tag{font-size:11.5px;font-weight:700;border:1px solid var(--line);border-radius:999px;padding:2px 9px;color:var(--muted)}
.tag.chan{color:var(--mag)}
.tag.over{color:#1c0a02;background:var(--amber);border-color:var(--amber)}
.draft{color:var(--muted);font-size:13.5px;line-height:1.55;margin-top:8px;overflow-wrap:anywhere}
.stars{color:var(--amber);letter-spacing:2px}
.band-positive{color:#4ade80}.band-neutral{color:var(--amber)}.band-negative{color:var(--pink)}
h2.sec{font-size:20px;margin:28px 0 12px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px}
.load{display:flex;gap:6px;align-items:flex-end;height:150px}
.load .bar{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end}
.load .fill{width:100%;max-width:44px;border-radius:7px 7px 3px 3px;background:linear-gradient(180deg,var(--mag),var(--mag2));min-height:3px;position:relative}
.load .fill.today{background:linear-gradient(180deg,#f5d0fe,var(--mag))}
.load .dot{position:absolute;top:-14px;left:50%;transform:translateX(-50%);width:9px;height:9px;border-radius:50%;background:var(--amber)}
.load .lab{font-size:10.5px;color:var(--muted);white-space:nowrap}
.load .val{font-size:11.5px;font-weight:700;color:var(--text)}
ul.rules{margin:0;padding-left:20px;line-height:1.75}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:12px}
label{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:5px}
input,select{background:#1d0716;border:1px solid var(--line);border-radius:12px;color:var(--text);padding:10px 12px;font-size:15px;width:100%}
.btn{background:var(--mag);color:#2b0620;border:0;border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;font-size:15px}
.btn.ghost{background:transparent;color:var(--mag);border:1px solid var(--mag2)}
#result{margin-top:14px;white-space:pre-wrap;line-height:1.55}
.muted{color:var(--muted)}footer{margin-top:30px;color:var(--muted);font-size:13px;line-height:1.6}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div class="brand"><div class="mega" aria-hidden="true"><svg width="38" height="38" viewBox="0 0 48 48" fill="none"><path d="M8 20 L32 9 L32 39 L8 28 Z" fill="rgba(232,121,249,.35)" stroke="#e879f9" stroke-width="2.5" stroke-linejoin="round"/><rect x="4" y="19" width="6" height="10" rx="2" fill="#c026d3"/><path d="M15 29 L19 41" stroke="#e879f9" stroke-width="3" stroke-linecap="round"/><path d="M37 16 Q42 24 37 32" stroke="#fb7185" stroke-width="2.5" stroke-linecap="round"/></svg></div>
    <div><h1><span class="n">ARA 1293</span> · <span data-i18n="title"></span></h1>
    <p class="sub" data-i18n="subtitle"></p>
    <span class="pill" data-i18n="pill"></span></div>
  </div>
  <nav class="langs" aria-label="Language">
    <button type="button" data-lang="en">EN</button>
    <button type="button" data-lang="pt">PT</button>
    <button type="button" data-lang="es">ES</button>
  </nav>
</header>

<section class="stats" id="stats"></section>
<p class="muted" id="bizline"></p>

<div class="board">
  <section class="col"><h2><span data-i18n="colToday"></span><span class="count" id="c-today">–</span></h2><div id="col-today"><p class="muted" data-i18n="loading"></p></div></section>
  <section class="col"><h2><span data-i18n="colWeek"></span><span class="count" id="c-week">–</span></h2><div id="col-week"></div></section>
  <section class="col"><h2><span data-i18n="colReviews"></span><span class="count" id="c-reviews">–</span></h2><div id="col-reviews"></div></section>
</div>
<p><button class="btn ghost" id="reload" type="button" data-i18n="loadDemo"></button></p>

<h2 class="sec" data-i18n="loadTitle"></h2>
<div class="panel"><div class="load" id="load"></div><p class="muted" data-i18n="loadHint"></p></div>

<h2 class="sec" data-i18n="rulesTitle"></h2>
<div class="panel"><ul class="rules" id="rules"></ul></div>

<h2 class="sec" data-i18n="formTitle"></h2>
<div class="panel">
  <p class="muted" data-i18n="formHint"></p>
  <form id="form">
    <label><span data-i18n="fBusiness"></span><input id="f-business" value="Sunrise Bakery"></label>
    <label><span data-i18n="fStart"></span><input id="f-start" type="date" value="2026-12-18"></label>
    <label><span data-i18n="fTitle"></span><input id="f-title" value="Post weekend menu"></label>
    <label><span data-i18n="fType"></span><select id="f-type">
      <option value="post" data-i18n="type_post"></option><option value="story" data-i18n="type_story"></option>
      <option value="reel" data-i18n="type_reel"></option><option value="promo" data-i18n="type_promo"></option>
      <option value="event" data-i18n="type_event"></option><option value="review" data-i18n="type_review"></option>
      <option value="email" data-i18n="type_email"></option><option value="other" data-i18n="type_other"></option>
    </select></label>
    <label><span data-i18n="fChannel"></span><input id="f-channel" value="instagram"></label>
    <label><span data-i18n="fDue"></span><input id="f-due" type="number" step="1" value="1"></label>
    <label><span data-i18n="fMinutes"></span><input id="f-minutes" type="number" step="1" value="20"></label>
    <label><span data-i18n="fPriority"></span><input id="f-priority" type="number" step="1" min="1" max="5" value="5"></label>
    <label><span data-i18n="fRepeat"></span><input id="f-repeat" type="number" step="1" value="7"></label>
    <label><span data-i18n="fAuthor"></span><input id="f-author" value="Ana"></label>
    <label><span data-i18n="fRating"></span><input id="f-rating" type="number" step="1" min="1" max="5" value="5"></label>
    <label><span>&nbsp;</span><button class="btn" type="submit" data-i18n="build"></button></label>
  </form>
  <div id="result" aria-live="polite"></div>
</div>

<footer><p data-i18n="limits"></p><p data-i18n="footer"></p></footer>
</div>
<script id="i18n-data" type="application/json">${i18nJson}</script>
<script>
var I18N = JSON.parse(document.getElementById("i18n-data").textContent);
var lang = localStorage.getItem("ara1293-lang") || "en";
if (!I18N[lang]) lang = "en";
var data = null, lastInput = null;
function t(k){ return I18N[lang][k] || k; }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function stat(v, k){ return '<div class="stat"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>'; }
function card(o){
  return '<article class="card p' + o.priority + '"><div class="t">' + esc(o.title) + '</div><div class="meta">' +
    '<span class="tag chan">' + esc(o.channel) + '</span><span class="tag">' + t("type_" + o.type) + '</span>' +
    '<span class="tag">' + o.minutes + ' ' + t("minutes") + '</span>' +
    '<span class="tag">' + t("priority") + ' ' + o.priority + '</span>' +
    (o.recurring ? '<span class="tag">↻ ' + t("recurring") + '</span>' : '') +
    (o.overdue ? '<span class="tag over">' + t("overdue") + '</span>' : '') + '</div></article>';
}
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1293 · " + t("title");
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === lang); });
  if (!data) return;
  var s = data.summary;
  document.getElementById("bizline").textContent = data.business + " · " + data.start + " → " + data.end;
  document.getElementById("stats").innerHTML =
    stat(s.scheduledTasks, t("statScheduled")) + stat(s.totalMinutes, t("statMinutes")) +
    stat(s.overdueTasks, t("statOverdue")) + stat(s.reviewsUnanswered, t("statReviews"));
  var today = data.days[0];
  document.getElementById("c-today").textContent = today.taskCount;
  document.getElementById("col-today").innerHTML =
    '<p class="day">' + t("wd_" + today.weekday) + " · " + today.date + " · " + today.totalMinutes + " " + t("minutes") + "</p>" +
    (today.tasks.length ? today.tasks.map(card).join("") : '<p class="muted">' + t("noTasks") + "</p>");
  var weekCount = 0, weekHtml = "";
  data.days.slice(1).forEach(function(d){
    if (!d.tasks.length) return;
    weekCount += d.taskCount;
    weekHtml += '<p class="day">' + t("wd_" + d.weekday) + " · " + d.date + " · " + d.totalMinutes + " " + t("minutes") + "</p>" + d.tasks.map(card).join("");
  });
  document.getElementById("c-week").textContent = weekCount;
  document.getElementById("col-week").innerHTML = weekHtml || '<p class="muted">' + t("noTasks") + "</p>";
  document.getElementById("c-reviews").textContent = s.reviewsUnanswered;
  document.getElementById("col-reviews").innerHTML =
    '<p class="day">' + s.reviewsTotal + " · " + s.reviewsUnanswered + " " + t("unanswered") +
    (s.averageRating !== null ? " · " + t("avgRating") + " " + s.averageRating : "") + "</p>" +
    (data.replyDrafts.length ? data.replyDrafts.map(function(d){
      return '<article class="card"><div class="t">' + esc(d.author) + ' <span class="stars">' +
        "★".repeat(d.rating) + "☆".repeat(5 - d.rating) + '</span></div><div class="meta">' +
        '<span class="tag band-' + d.band + '">' + t("band_" + d.band) + '</span>' +
        '<span class="tag">' + t("act_" + d.action) + '</span></div>' +
        '<p class="draft">“' + esc(d.draft) + '”</p></article>';
    }).join("") : '<p class="muted">' + t("noReviews") + "</p>");
  var max = Math.max.apply(null, data.days.map(function(d){ return d.totalMinutes; }).concat([1]));
  document.getElementById("load").innerHTML = data.days.map(function(d, i){
    var over = d.tasks.some(function(o){ return o.overdue; });
    return '<div class="bar"><span class="val">' + d.totalMinutes + '</span>' +
      '<div class="fill' + (i === 0 ? " today" : "") + '" style="height:' + Math.max(3, d.totalMinutes / max * 92) + 'px">' +
      (over ? '<span class="dot"></span>' : "") + '</div><span class="lab">' + d.date.slice(5) + "</span></div>";
  }).join("");
  document.getElementById("rules").innerHTML = s.rules.map(function(r){
    return "<li>" + t("rule_" + r) + "</li>";
  }).join("");
}
function loadDemo(){
  lastInput = null;
  fetch("/api/demo?lang=" + lang).then(function(r){ return r.json(); }).then(function(d){ data = d; render(); })
    .catch(function(){ document.getElementById("col-today").innerHTML = '<p class="muted">' + t("error") + "</p>"; });
}
function postPlan(input){
  input.lang = lang;
  return fetch("/api/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) })
    .then(function(r){ return r.json().then(function(d){ if (!r.ok) throw new Error(d.error || "error"); return d; }); });
}
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){
    lang = b.getAttribute("data-lang");
    localStorage.setItem("ara1293-lang", lang);
    render();
    if (lastInput) postPlan(lastInput).then(function(d){ data = d; render(); }).catch(function(){});
    else loadDemo();
  });
});
document.getElementById("reload").addEventListener("click", loadDemo);
document.getElementById("form").addEventListener("submit", function(ev){
  ev.preventDefault();
  var num = function(id){ return parseFloat(document.getElementById(id).value); };
  var repeatRaw = document.getElementById("f-repeat").value;
  var input = {
    business: document.getElementById("f-business").value,
    start: document.getElementById("f-start").value,
    tasks: [{ title: document.getElementById("f-title").value,
      type: document.getElementById("f-type").value,
      channel: document.getElementById("f-channel").value,
      due_in_days: num("f-due"), minutes: num("f-minutes"), priority: num("f-priority"),
      repeat_days: repeatRaw === "" ? null : parseFloat(repeatRaw) }],
    reviews: [{ author: document.getElementById("f-author").value, rating: num("f-rating"), answered: false }]
  };
  postPlan(input).then(function(d){
    lastInput = input; data = d; render();
    document.getElementById("result").textContent = t("result");
  }).catch(function(){ document.getElementById("result").textContent = t("error"); });
});
render(); loadDemo();
</script>
</body>
</html>
`;
}
