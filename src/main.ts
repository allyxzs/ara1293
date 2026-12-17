// main.ts — CLI of ARA 1293 Local Marketing Assistant
// (Assistente de Marketing Local).
//
//   bin/ara1293 demo [--json] [--lang en|pt|es]
//   bin/ara1293 plan exemplo/plano.json [--json] [--lang en|pt|es]
//   bin/ara1293 grafico [file.svg]
//   bin/ara1293 serve [--porta 12930]
//   bin/ara1293 --version

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { plan, ErroMarketing } from "./marketing.ts";
import type { Lang } from "./marketing.ts";
import { executarDemo, relatorio } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1293 · Local Marketing Assistant ${VERSAO}
A queue board for repetitive local marketing — local and private.

Give it your business, a start date, recurring marketing tasks
(posts, stories, promos, review replies) and recent reviews, and it
builds a 14-day plan: repeats expanded, overdue tasks pulled to
today, duplicates removed, minutes of load per day, and reply drafts
for unanswered reviews by rating band. It drafts and schedules;
it posts nothing and answers nobody by itself.

Usage:
  ./bin/ara1293 demo                          offline demo (fictional bakery)
  ./bin/ara1293 demo --lang pt                demo report + drafts in Portuguese
  ./bin/ara1293 demo --json                   the same demo as JSON
  ./bin/ara1293 plan exemplo/plano.json       plan from a JSON file
  ./bin/ara1293 plan file.json --json         full plan as JSON
  ./bin/ara1293 grafico                       print assets/grafico.svg
  ./bin/ara1293 grafico out.svg               write the chart to out.svg
  ./bin/ara1293 serve                         queue board at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1293 --version                     version
  ./bin/ara1293 help                          this help

Input JSON:
  {"business":"...","start":"2026-12-18","lang":"en",
   "tasks":[{"title":"Post weekend menu","type":"post",
             "channel":"instagram","due_in_days":1,"minutes":20,
             "priority":5,"repeat_days":7}],
   "reviews":[{"author":"Ana","rating":5,"answered":false}]}
Task types: post, story, reel, promo, event, review, email, other.
priority is 1..5; due_in_days < 0 means overdue (scheduled today).
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function langOpcao(args: string[]): Lang | undefined {
  const l = opcao(args, "--lang");
  if (l === undefined) return undefined;
  if (l !== "en" && l !== "pt" && l !== "es")
    throw new ErroMarketing(`--lang must be en, pt or es, got "${l}"`);
  return l;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1293 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo(langOpcao(rest) ?? "en");
      console.log(rest.includes("--json") ? JSON.stringify(demo, null, 2) : relatorio(demo).trimEnd());
    } else if (cmd === "plan" || cmd === "plano") {
      const file = rest.find((a) => !a.startsWith("--") && a !== opcao(rest, "--lang"));
      if (!file) throw new ErroMarketing("usage: ara1293 plan <plano.json> [--json] [--lang en|pt|es]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroMarketing(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const p = plan(parsed, langOpcao(rest));
      console.log(rest.includes("--json") ? JSON.stringify(p, null, 2) : relatorio(p, `plan from ${file}`).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroMarketing("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
