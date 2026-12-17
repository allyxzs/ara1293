# ARA 1293 · Assistente de Marketing Local

[English](README.md) · **Português** · [Español](README.es.md)

![Demonstração do ARA 1293 Assistente de Marketing Local](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 1293" width="96" align="left">

**Um quadro de fila para o marketing local repetitivo — posts,
promoções e respostas a avaliações planejados por 14 dias, tudo na sua
máquina.**

O ARA 1293 automatiza o lado do planejamento do marketing local: você
informa o negócio, uma data de início, as tarefas recorrentes que
sempre fica devendo (posts, stories, promoções, respostas a
avaliações) e as avaliações recentes, e ele monta um plano de 14 dias
— repetições expandidas, tarefas atrasadas trazidas para hoje,
duplicadas removidas, minutos de carga por dia — além de modelos de
resposta prontos para editar para cada avaliação sem resposta. Tudo
roda localmente: sem conta, sem telemetria, sem rede externa, zero
dependências (só a biblioteca padrão do Node 22+).

<br clear="left">

![Quadro kanban: Hoje / Semana à frente / Avaliações](assets/print.png)

## O que ele faz

- **Fila de 14 dias** — cada tarefa cai na sua data; `repeat_days`
  expande posts semanais e varreduras de avaliações dentro da janela,
  ordenados por data e prioridade (1–5).
- **Resgate de atrasadas** — `due_in_days < 0` significa atrasada: a
  tarefa é agendada para hoje com a marca ATRASADA, em vez de apodrecer
  em silêncio.
- **Deduplicação** — mesmo título + canal + data vira uma entrada só,
  mantendo a maior prioridade.
- **Carga por dia** — minutos agendados em cada dia, total, média
  diária e o dia mais cheio, para o marketing caber na semana que você
  realmente tem.
- **Modelos de resposta a avaliações** — só para as não respondidas,
  pior nota primeiro, por faixa: positiva (≥4, agradecer e convidar a
  voltar), neutra (3, agradecer e perguntar o que melhorar), negativa
  (≤2, pedir desculpas e oferecer correção) — em inglês, português ou
  espanhol.
- **Regras de automação** — próximos passos curtos e honestos derivados
  do plano (responder primeiro às negativas, limpar as atrasadas hoje,
  dividir um dia pesado, manter a cadência recorrente…).
- **Quadro trilíngue** — interface completa em inglês (padrão),
  português e espanhol, com seletor EN/PT/ES visível e preferência
  salva em `localStorage`. Colunas kanban Hoje / Semana à frente /
  Avaliações, faixa de carga de 14 dias e formulário para planejar sua
  própria fila.

![Minutos de carga de marketing por dia, gerado pelo agente](assets/grafico.svg)

## Exemplo real (demo determinística)

```console
$ ./bin/ara1293 demo --lang pt
ARA 1293 · Assistente de Marketing Local — demo (negócio fictício)
Sunrise Bakery · Janela de 14 dias: 2026-12-18 → 2026-12-31
17 tarefas agendadas de 8 tarefas de entrada · 1 duplicadas removidas · 1 atrasadas trazidas para hoje · 1 fora da janela
Carga total: 285 min (20.4 min/dia em média) · Dia mais cheio: 2026-12-24 (70 min)

Hoje (2026-12-18, 55 min):
  2026-12-18  [google] Answer Google reviews — 15 min · prioridade 5 · ↻
  2026-12-18  [whatsapp] Holiday pre-order promo — 30 min · prioridade 5 · ATRASADA
  2026-12-18  [instagram] Story: fresh bread at 7am — 10 min · prioridade 4 · ↻
  ...

Avaliações: 5 · 4 sem resposta · nota média 3.6
Modelos de resposta (só não respondidas, pior nota primeiro):
  ★1 Diego Rocha [negative/apologize-and-fix]
    "Olá, Diego, sentimos muito que sua experiência no Sunrise Bakery ficou abaixo do esperado — ..."
  ...
Regras de automação: answer-negative-reviews-first, clear-overdue-today, keep-recurring-cadence, reply-to-every-review
```

Planeje sua própria fila a partir de um JSON (veja
`exemplo/plano.json`):

```console
$ ./bin/ara1293 plan exemplo/plano.json
$ ./bin/ara1293 plan exemplo/plano.json --json --lang es
```

JSON de entrada:

```json
{"business":"Sunrise Bakery","start":"2026-12-18","lang":"en",
 "tasks":[{"title":"Post weekend menu","type":"post","channel":"instagram",
           "due_in_days":1,"minutes":20,"priority":5,"repeat_days":7}],
 "reviews":[{"author":"Ana","rating":5,"answered":false}]}
```

Tipos de tarefa: `post`, `story`, `reel`, `promo`, `event`, `review`,
`email`, `other`. `priority` vai de 1 a 5, `minutes` de 1 a 480,
`repeat_days` de 1 a 30 (omita para tarefa única), `rating` de 1 a 5.
Entrada inválida falha com erro claro nomeando o campo.

## Como rodar

Requer Node.js 22.18+ (type stripping nativo de TypeScript). Sem passo
de instalação, sem dependências.

```console
./bin/ara1293 demo            # demo offline com uma padaria fictícia
./bin/ara1293 demo --lang pt  # relatório da demo + modelos em português
./bin/ara1293 serve           # quadro em http://127.0.0.1:12930/
./bin/ara1293 grafico         # imprime o gráfico SVG determinístico
./bin/ara1293 --version
make test                     # node --test tests/*.test.ts
make check                    # testes + diff do gráfico + demo + exemplo
```

## API local

O servidor escuta **só** em `127.0.0.1:12930`.

| Rota | Descrição |
|---|---|
| `GET /` | Quadro de fila trilíngue (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1293","porta":12930}` |
| `GET /api/demo?lang=en\|pt\|es` | Plano completo da demo fictícia |
| `POST /api/plan` | Corpo: JSON de entrada → dias, tarefas agendadas, modelos de resposta, resumo |

Entrada inválida retorna HTTP 400 com mensagem de `error` clara.

## Testes

```console
make test
```

18 testes cobrem expansão de repetições, resgate de atrasadas,
deduplicação, ordenação e carga diária, modelos de resposta por faixa
nos três idiomas, validação de entrada, determinismo da demo e do
gráfico, o contrato HTTP e a regra trilíngue (dicionários EN/PT/ES com
conjuntos de chaves idênticos, seletor + preferência salva + inglês
padrão no HTML servido e os três READMEs se linkando).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1`, sem
CDN, sem telemetria, sem conta e sem requisição externa. Suas tarefas
e avaliações nunca saem da máquina; a única preferência guardada é o
idioma da interface no `localStorage` do navegador.

## Limites honestos

Este assistente **rascunha e agenda — não publica nada, não responde
ninguém e não se conecta a nenhuma rede social**. Os modelos de
resposta são textos educados por faixa de nota, não uma leitura do que
o cliente realmente escreveu: revise e personalize cada um antes de
enviar, especialmente os negativos. O plano é tão bom quanto as
tarefas, minutos e prioridades que você fornece, e o negócio, as
tarefas e as avaliações da demo são fictícios, com data de início fixa
(2026-12-18).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
