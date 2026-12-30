# Scheduling: notes for agents

The recurring jobs in this project are **not** started by GitHub's `schedule:`
cron. They are dispatched by the Scheduler, a separate Cloudflare Worker
project at `~/Developer/Scheduler` (GitHub repo `scheduler`), which owns the
timetable for several projects.

- To add a scheduled job, or change when one runs, the change is made in the
  Scheduler project as well as here. Read its `AGENTS.md` and `README.md`
  before touching anything.
- The Cloudflare account is at its free limit of 5 cron triggers, so a new
  job cannot simply get a new trigger. The Scheduler documents the current
  workaround (sharing a trigger) and the planned fix (one tick trigger plus a
  job table) in `docs/single-tick-plan.md`.
- Any workflow the Scheduler dispatches must be idempotent and
  concurrency-grouped, because a duplicate dispatch can happen.
- Workflows dispatched here: `capture-forecast.yml`, `capture-actual.yml`.
