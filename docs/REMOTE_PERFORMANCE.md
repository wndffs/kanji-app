# Remote Performance Sidecar

This is an on-demand Task123/124 source sample, not production acceptance or a
whole-app installation/reminder implementation. No live run was performed while
authoring it. A maintainer reviews and manually dispatches `Manual Remote Study
Smoke`. There is no scheduled trigger, polling, automatic retry or paid service.

The workflow uses fixed public web/API origins and a strict manual `v1`/`v2`
choice (default `v1`), mapped only to the corresponding published finite pilot
slug. Selecting an unpublished pilot fails closed; it never publishes it.
It needs Node 22, no dependencies or secrets.
`npm run smoke:remote` remains the CLI entry. Both `STAGING_WEB_URL` and
`STAGING_API_URL` must explicitly name an HTTPS origin or exact loopback HTTP
origin (`localhost`, `127.0.0.1`, `[::1]`, optional port). Credentials, query,
fragment, non-root paths, alternate loopback spellings and redirects are rejected.
Origins and response/exception content are never printed.

Each manual generated-profile run retains one disposable audit account with a
cryptographically random email/password. It does not delete that account or save
its credentials. Registration can auto-enroll default courses via the existing
API. An explicit `STAGING_SMOKE_COURSE_SLUG` searches at most five 20-entry keyset
catalog pages, enrolls that generated profile and selects it with
`PATCH /courses/current {courseId}`. No seed, reset, import, global publication,
settings, answer, session completion or schedule writes occur. The runner also
reads the public reminder preferences, verifies the generated profile is opted
out at hour 9 with no private timestamp exposed, and submits one empty disabled
reminder claim. It must return exactly `{shouldNotify:false}`; this must not
create a claim timestamp or notification. No permission or enablement is requested.

Supplying both `STAGING_SMOKE_EMAIL` and `STAGING_SMOKE_PASSWORD` switches to
**login only**. Missing/empty halves and any explicit course slug in this mode
fail before requests. Existing accounts are never registered, enrolled or modified.
They must already have a current course and a nonempty lesson queue.
Their public preference shape is validated, but a reminder is never claimed for
a configured account, even when its existing preference is enabled.

The runner checks web/API health and API database readiness once, authenticates
once, then sequentially samples dashboard, lesson queue, review queue, character
hub and a UUID-validated first lesson item endpoint. Each authenticated study GET
has three samples by default; `STAGING_SMOKE_SAMPLES` permits only 1, 2 or 3.
Before timing those five routes, it reads `/users/settings`, both explicit
`/kana/lessons?script=hiragana|katakana` paths and the fixed public search query
月 with page 1/limit 5. Settings must expose only a supported translation mode
and public reminder preferences. Kana responses must match the requested script,
have bounded consistent unit/item counts and no duplicate characters. Search
must have a nonempty, bounded UUID-identified result page. These four reads are
response checks, not additional latency samples. No kana-practice GET is made:
that route can create a session. No kana answer/progress or settings write occurs.
Every response is streamed with a 2 MiB decoded-body byte cap. Each request has a
75-second deadline including body consumption; the whole API run has a five-minute
deadline. Timeout/error paths abort requests, cancel readers and clear timers.
The workflow has a separate ten-minute job ceiling.

## Initial Targets

Initial targets are **2,000 ms per warm sample** for each of dashboard, lessons,
reviews, characters and item. These are explicit starting targets, not measured
baselines or demonstrated production budgets. Each endpoint reports individual
`elapsedMs`/`bytes`, plus elapsed min/median/max. Samples after the first are
compared with the target; `warmExceeded` records any excess, not a rewritten
threshold. A run can pass response checks while exceeding the target. Consumers
must inspect that flag. With one sample there is no warm measurement.

Timings include fetch and complete body decoding/JSON parsing, not rendering.
The first sample is not a proven cold start; subsequent samples are only repeated
requests, not evidence of any particular cache state. Three samples cannot support
p95 estimates. This finite pilot source sample has empty reviews for a fresh
profile and does not represent a populated backlog, full course, browser CWV,
route bundles, SQL counts, query optimization or concurrent learner traffic.

## Sanitized Report

Set `STAGING_SMOKE_REPORT_PATH` to an absolute JSON destination outside the repo.
The parent directory must exist; the writer resolves its real path and creates
the file exclusively (`wx`, mode 0600), never replacing an existing artifact.
The workflow uses exactly `${RUNNER_TEMP}/remote-study-smoke.json`. Only a
successful report write by this invocation sets `report_ready=true`; upload uses
that flag even for failed smoke checks, and uploads only that exact JSON path.
No wildcard, raw response, token, email, password, UUID or private body is emitted.
Reports contain fixed step labels, numeric timings/bytes, aggregates and optional
fixed failure code/step/status. Status 0 means no HTTP status was obtained.
They also contain fixed `web`/`api` deployment records: a validated full commit
SHA or null, and an explicit-expectation match flag. Optional independent full
SHA inputs can fail the run before readiness/account writes on a version
mismatch. Unknown metadata is never inferred from the runner commit; see
`DEPLOYMENT_REVISION.md` for the source, compatibility and privacy boundaries.
CLI output is a fixed success marker followed by the same sanitized samples and
aggregates, or a fixed failure code/step/status. No raw response is printed.

Mock-only unit tests cover URL safety, request/body deadlines, redirects, privacy,
response validation, bounded reads/catalog traversal, exclusive report writes and
account write guards. These tests do not contact the deployment, database or live
accounts. Real deployment behavior and measured target attainment remain for a
maintainer's reviewed manual dispatch. No external data or licence changes apply.

## Verified V1 Pilot Sample: 2026-10-22

[Manual run 39811129567](https://github.com/wndffs/kanji-app/actions/runs/39811129567)
at commit `cd10aa4` passed all response checks on the fixed Vercel/Render targets.
It created one disposable profile, explicitly enrolled/selected the published
100-item Foundation pilot, and made three sequential requests per study endpoint.
Its [sanitized artifact](https://github.com/wndffs/kanji-app/actions/runs/39811129567/artifacts/12439592538)
contains all fifteen samples; no credentials or raw payloads were uploaded.

| Endpoint   | Min / Median / Max, ms | Response bytes | Repeated samples above 2,000 ms |
| ---------- | ---------------------- | -------------- | ------------------------------- |
| Dashboard  | 480 / 514 / 1,251      | 6,127          | 0 of 2                          |
| Lessons    | 686 / 893 / 900        | 24,407         | 0 of 2                          |
| Reviews    | 190 / 193 / 220        | 60             | 0 of 2                          |
| Characters | 285 / 291 / 321        | 69,820         | 0 of 2                          |
| Item       | 709 / 812 / 1,016      | 14,365         | 0 of 2                          |

These are GitHub-hosted-runner-to-deployment measurements, not the user's network
latency. Reviews were empty and the first lesson target was a component. This
does not cover a populated backlog, a full 2,300-kanji course, audio playback,
mobile rendering, browser CWV, p95, load tests or proven cold starts. The runtime
deployment SHA is not asserted by this runner; the commit identifies the runner
source, not an independent runtime-version attestation. Task123 remains open.

## Verified V2 Pilot Sample: 2026-10-22

[Manual run 39821968993](https://github.com/wndffs/kanji-app/actions/runs/39821968993),
job `119975292932`, passed at runner commit `1b4a209`, explicitly selecting
`v2`. Its generated profile enrolled in the published **174-item/295-card**
pilot. The new reminder checks also passed: default opt-out/hour 9, no private
last-claim timestamp in the public settings response, and exactly
`{shouldNotify:false}` from the disabled claim. It did not request browser
permission, enable reminders, submit answers or finish sessions.

The [sanitized artifact](https://github.com/wndffs/kanji-app/actions/runs/39821968993/artifacts/12444129375)
contains these fifteen sequential samples:

| Endpoint   | Min / Median / Max, ms | Response bytes | Repeated samples above 2,000 ms |
| ---------- | ---------------------- | -------------- | ------------------------------- |
| Dashboard  | 389 / 504 / 693        | 6,125          | 0 of 2                          |
| Lessons    | 799 / 887 / 1,096      | 24,407         | 0 of 2                          |
| Reviews    | 139 / 143 / 154        | 60             | 0 of 2                          |
| Characters | 204 / 261 / 431        | 76,394         | 0 of 2                          |
| Item       | 569 / 599 / 613        | 14,365         | 0 of 2                          |

The same limits as v1 apply: empty review backlog, first item a component,
GitHub-hosted network path, no runtime-SHA attestation, and no browser rendering,
CWV, mobile or full-course capacity claim. Neither pilot result demonstrates
2,300-kanji/8,000-word production budgets or background notification delivery.

## Exhausted Lesson-Cap Read Budget

When the course lesson cap is exhausted, `LessonsService.getAvailableItems`
now reads the user's full progress once, computes the global local-day cap,
and returns before course resolution or graph/example/target hydration. The
Prisma-spy budget is **one `userSrsState.findMany` call and zero course resolver,
enrollment, target, example or prerequisite-card calls**. These are ORM method
counts, not an inferred count of generated SQL statements.

Progress intentionally remains scoped only by user, not current course: lessons
from other courses/decks spend the same daily cap, multiple cards of one item
count once, and previous local days do not consume today's cap. Deck existence,
ownership and archived-state checks still precede an exhausted-cap response.
The course resolver previously returned an empty result rather than 404 for an
unavailable course; the short-circuit preserves that public result contract.

The positive-cap path now loads progress before the graph rather than in
parallel. This trades that path's concurrency for zero unnecessary graph reads
on exhausted days; no positive-path or full-scale latency improvement is claimed.
The 53 focused lesson/dashboard tests and API typecheck passed. Production
latency and the still-unbounded positive-path graph remain separate work.

## Full-Course Dashboard Baseline: 2026-12-10

A direct production API check on Render revision `44c1d2f` enrolled one
disposable account in the full main course. It made five sequential dashboard
requests over one network path, after the API was already responding.

| Measurement            |  Minimum |   Median |   Maximum |
| ---------------------- | -------: | -------: | --------: |
| Dashboard round trip   | 7,910 ms | 8,390 ms | 10,032 ms |
| Dashboard primary work | 7,320 ms | 7,904 ms |  9,439 ms |
| Dashboard hydration    |   194 ms |   270 ms |    393 ms |
| Authentication         |     7 ms |    10 ms |     13 ms |

The JSON response was 6,311 bytes in each sample. API `/health` took 124–279 ms.
An initial `/ready` was 1,970 ms; its immediate repeat was 153 ms, but the
readiness endpoint itself has a short cache. Neither observation proves a
database wake-up delay. The warm dashboard slowdown was independently
reproducible, and the seven-second UI message did not identify its cause.
This is one fresh account, not a loaded review history or p95 measure.

The dashboard optimization caches only the published course graph for two
minutes, with a maximum of three courses per API instance. Course selection,
active enrollment, completion and card state stay request-scoped. The same
fresh card states feed both lesson availability and course progress. Failure
does not poison the cache. An updated graph is visible after the short TTL;
lesson and review eligibility checks remain authoritative and uncached by this
change. The `course` phase in `Server-Timing` covers the course/progress path
and overlaps the other work in `primary`; do not add those durations.

Render's [free instance idle policy](https://render.com/docs/free#spinning-down-on-idle)
is a separate source of first-visit delay. Billing changes are not part of this
release. Pay for always-on API compute only if idle cold starts remain a
problem after measuring the optimized route. Consider paid Postgres only if
later observations isolate database wake-up, saturation or quota as a separate
bottleneck.

## Full-Course Dashboard After Optimization: 2026-12-10

The same direct Render check used the full published course and disposable
profiles. It measured each API revision separately. The API was already
answering health checks, so "first" and "after expiry" measure the application
catalog path, not Render startup or Neon wake-up.

| API revision                        | First dashboard | Four immediate repeats | After catalog expiry | Next repeat |
| ----------------------------------- | --------------: | ---------------------: | -------------------: | ----------: |
| `44c1d2f` (baseline)                |       10,032 ms |         7,910-8,999 ms |          not sampled | not sampled |
| `7fd8057` (public catalog cache)    |        8,443 ms |           300-1,003 ms |             7,636 ms |    1,296 ms |
| `cf62f04` (compact PostgreSQL read) |        3,376 ms |           328-1,074 ms |             2,381 ms |      397 ms |

The expiry run waited 124 seconds without further dashboard reads. Each
revision returned 6,311 bytes per dashboard response and stable counts for
the test profile. The latest run also returned lesson queues in 175-362 ms,
empty review queues in 77-87 ms, and the sampled hiragana endpoints in
76-84 ms. These are small, sequential samples, not p95, populated backlog
or browser rendering timings.

The database read now aggregates card IDs and prerequisites separately for
published slots, avoids transferring full Prisma relations, and keeps the
same course order and lesson audio checks. CI covered it on isolated
[PostgreSQL 18](https://github.com/wndffs/kanji-app/actions/runs/48407852617).
Both hosted health endpoints reported `cf62f04` before the latest sample.

For triage, a long initial `/health` suggests Render/network startup; compare it
with `/ready` (which can cache its short database check) and authenticated
`/dashboard` timings. [Neon Scale to Zero](https://neon.com/docs/introduction/scale-to-zero)
can suspend the database after five minutes, independently of Render's idle
policy. Do not infer either wake-up from the seven-second UI warning alone.
