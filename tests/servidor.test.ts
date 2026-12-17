import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === "object");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(() => server.close());

test("health contract", async () => {
  assert.equal(PORTA_PADRAO, 12930);
  const r = await fetch(`${baseUrl}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1293", porta: 12930 });
});

test("demo endpoint serves the plan in the requested language", async () => {
  const en = await (await fetch(`${baseUrl}/api/demo`)).json();
  assert.equal(en.business, "Sunrise Bakery");
  assert.equal(en.days.length, 14);
  const pt = await (await fetch(`${baseUrl}/api/demo?lang=pt`)).json();
  assert.equal(pt.lang, "pt");
  assert.ok(pt.replyDrafts[0].draft.startsWith("Olá"));
  const bad = await fetch(`${baseUrl}/api/demo?lang=fr`);
  assert.equal(bad.status, 400);
});

test("POST /api/plan builds a plan; invalid input is 400", async () => {
  const ok = await fetch(`${baseUrl}/api/plan`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      business: "Bakery", start: "2026-12-18", lang: "es",
      tasks: [{ title: "Post", type: "post", channel: "instagram", due_in_days: -1, minutes: 20, priority: 5 }],
      reviews: [{ author: "Ana", rating: 2, answered: false }],
    }),
  });
  assert.equal(ok.status, 200);
  const p = await ok.json();
  assert.equal(p.scheduled[0].overdue, true);
  assert.ok(p.replyDrafts[0].draft.startsWith("Hola"));

  const bad = await fetch(`${baseUrl}/api/plan`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ business: "", start: "2026-12-18", tasks: [] }),
  });
  assert.equal(bad.status, 400);
  assert.ok((await bad.json()).error.includes("business"));

  const notJson = await fetch(`${baseUrl}/api/plan`, { method: "POST", body: "{" });
  assert.equal(notJson.status, 400);
});

test("page is served and unknown routes are 404", async () => {
  const page = await fetch(`${baseUrl}/`);
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes("ARA 1293"));
  const nf = await fetch(`${baseUrl}/nope`);
  assert.equal(nf.status, 404);
});
