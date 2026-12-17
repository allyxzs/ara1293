# Changelog

## 1.0.0 — 2026-12-17

- First release: ARA 1293 Local Marketing Assistant (Assistente de
  Marketing Local), family 12xx Trabalho, Negócios & Produção.
- 14-day marketing queue planner: repeats expanded inside the window,
  overdue tasks pulled to today with a flag, duplicates
  (title+channel+date) removed, minutes of load per day, busiest day,
  channel/type counts and automation-rule codes.
- Reply drafts for unanswered reviews by rating band (positive ≥ 4,
  neutral = 3, negative ≤ 2) in English, Portuguese and Spanish.
- CLI: `demo`, `plan <plano.json>`, `grafico`, `serve`, `--version`,
  with `--lang en|pt|es` on `demo`/`plan`.
- Local API on 127.0.0.1:12930 (`/api/health`, `/api/demo?lang=`,
  `POST /api/plan`) and a trilingual kanban queue board
  (Today / Week ahead / Reviews, EN default, PT, ES) with a saved
  language preference.
- Deterministic demo (fictional Sunrise Bakery, 2026-12-18) and chart.
