# ARA 1293 · Asistente de Marketing Local

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![Demostración del ARA 1293 Asistente de Marketing Local](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo del ARA 1293" width="96" align="left">

**Un tablero de cola para el marketing local repetitivo:
publicaciones, promociones y respuestas a reseñas planificadas a 14
días, todo en tu máquina.**

ARA 1293 automatiza la parte de planificación del marketing local: le
das tu negocio, una fecha de inicio, las tareas recurrentes que
siempre vas postergando (publicaciones, historias, promociones,
respuestas a reseñas) y tus reseñas recientes, y construye un plan de
14 días — repeticiones expandidas, tareas atrasadas traídas a hoy,
duplicadas eliminadas, minutos de carga por día — además de
borradores de respuesta listos para editar para cada reseña sin
responder. Todo funciona localmente: sin cuenta, sin telemetría, sin
red externa, cero dependencias (solo la biblioteca estándar de
Node 22+).

<br clear="left">

![Tablero kanban: Hoy / Semana por delante / Reseñas](assets/print.png)

## Qué hace

- **Cola de 14 días** — cada tarea cae en su fecha; `repeat_days`
  expande publicaciones semanales y barridos de reseñas dentro de la
  ventana, ordenados por fecha y prioridad (1–5).
- **Rescate de atrasadas** — `due_in_days < 0` significa atrasada: la
  tarea se programa para hoy con la marca ATRASADA, en vez de pudrirse
  en silencio.
- **Deduplicación** — mismo título + canal + fecha se convierte en una
  sola entrada, conservando la mayor prioridad.
- **Carga por día** — minutos programados cada día, total, promedio
  diario y el día más cargado, para que el marketing quepa en la
  semana que realmente tienes.
- **Borradores de respuesta a reseñas** — solo para las no respondidas,
  peor nota primero, por banda: positiva (≥4, agradecer e invitar a
  volver), neutra (3, agradecer y preguntar qué mejorar), negativa
  (≤2, disculparse y ofrecer solución) — en inglés, portugués o
  español.
- **Reglas de automatización** — próximos pasos cortos y honestos
  derivados del plan (responder primero a las negativas, limpiar hoy
  las atrasadas, dividir un día pesado, mantener la cadencia
  recurrente…).
- **Tablero trilingüe** — interfaz completa en inglés (predeterminado),
  portugués y español, con selector EN/PT/ES visible y preferencia
  guardada en `localStorage`. Columnas kanban Hoy / Semana por delante
  / Reseñas, franja de carga de 14 días y formulario para planificar
  tu propia cola.

![Minutos de carga de marketing por día, generado por el agente](assets/grafico.svg)

## Ejemplo real (demo determinística)

```console
$ ./bin/ara1293 demo --lang es
ARA 1293 · Asistente de Marketing Local — demo (negocio ficticio)
Sunrise Bakery · Ventana de 14 días: 2026-12-18 → 2026-12-31
17 tareas programadas de 8 tareas de entrada · 1 duplicadas eliminadas · 1 atrasadas traídas a hoy · 1 fuera de la ventana
Carga total: 285 min (20.4 min/día en promedio) · Día más cargado: 2026-12-24 (70 min)

Hoy (2026-12-18, 55 min):
  2026-12-18  [google] Answer Google reviews — 15 min · prioridad 5 · ↻
  2026-12-18  [whatsapp] Holiday pre-order promo — 30 min · prioridad 5 · ATRASADA
  2026-12-18  [instagram] Story: fresh bread at 7am — 10 min · prioridad 4 · ↻
  ...

Reseñas: 5 · 4 sin responder · nota media 3.6
Borradores de respuesta (solo sin responder, peor nota primero):
  ★1 Diego Rocha [negative/apologize-and-fix]
    "Hola, Diego, lamentamos que tu experiencia en Sunrise Bakery no haya estado a la altura: ..."
  ...
Reglas de automatización: answer-negative-reviews-first, clear-overdue-today, keep-recurring-cadence, reply-to-every-review
```

Planifica tu propia cola desde un JSON (mira `exemplo/plano.json`):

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

Tipos de tarea: `post`, `story`, `reel`, `promo`, `event`, `review`,
`email`, `other`. `priority` va de 1 a 5, `minutes` de 1 a 480,
`repeat_days` de 1 a 30 (omítelo para tarea única), `rating` de 1 a 5.
Una entrada inválida falla con un error claro que nombra el campo.

## Cómo ejecutar

Requiere Node.js 22.18+ (type stripping nativo de TypeScript). Sin
paso de instalación, sin dependencias.

```console
./bin/ara1293 demo            # demo sin conexión con una panadería ficticia
./bin/ara1293 demo --lang es  # informe de la demo + borradores en español
./bin/ara1293 serve           # tablero en http://127.0.0.1:12930/
./bin/ara1293 grafico         # imprime el gráfico SVG determinístico
./bin/ara1293 --version
make test                     # node --test tests/*.test.ts
make check                    # pruebas + diff del gráfico + demo + ejemplo
```

## API local

El servidor escucha **solo** en `127.0.0.1:12930`.

| Ruta | Descripción |
|---|---|
| `GET /` | Tablero de cola trilingüe (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1293","porta":12930}` |
| `GET /api/demo?lang=en\|pt\|es` | Plan completo de la demo ficticia |
| `POST /api/plan` | Cuerpo: JSON de entrada → días, tareas programadas, borradores de respuesta, resumen |

Una entrada inválida devuelve HTTP 400 con un mensaje de `error` claro.

## Pruebas

```console
make test
```

18 pruebas cubren la expansión de repeticiones, el rescate de
atrasadas, la deduplicación, el orden y la carga diaria, los
borradores de respuesta por banda en los tres idiomas, la validación
de entrada, el determinismo de la demo y del gráfico, el contrato HTTP
y la regla trilingüe (diccionarios EN/PT/ES con conjuntos de claves
idénticos, selector + preferencia guardada + inglés predeterminado en
el HTML servido y los tres README enlazándose entre sí).

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1`,
sin CDN, sin telemetría, sin cuenta y sin peticiones externas. Tus
tareas y reseñas nunca salen de la máquina; la única preferencia
guardada es el idioma de la interfaz en el `localStorage` del
navegador.

## Límites honestos

Este asistente **redacta y programa: no publica nada, no responde a
nadie y no se conecta a ninguna red social**. Los borradores de
respuesta son textos amables por banda de nota, no una lectura de lo
que el cliente escribió realmente: revisa y personaliza cada uno
antes de enviarlo, especialmente los negativos. El plan es tan bueno
como las tareas, minutos y prioridades que le des, y el negocio, las
tareas y las reseñas de la demo son ficticios, con fecha de inicio fija
(2026-12-18).

## Licencia

MIT © 2026 allyxzs — mira [LICENSE](LICENSE).
