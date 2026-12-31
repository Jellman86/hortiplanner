# Bench plant health check

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

The nursery wants to check the plant health of a whole bench in one go rather than opening each tray, while still noting problems on particular trays. Today a crop health check is recorded tray by tray, and the 14-day reminder clears as soon as any single tray is checked, so the examination log can look current while most trays were never recorded. A bench check records an examination on every tray on the bench.

## What it does

- A **Check plant health here** button on a place's page (a bench, a bay or a whole polytunnel) opens a list of every tray, pot group, bench lot and garden bed there, including places inside it.
- Every tray starts as **No concerns**. On any tray you can choose instead:
  - **Minor problem**: an everyday issue such as aphids, mildew or damping off. A note is required. No hold.
  - **Suspected notifiable pest or disease**: the same as today's single-tray report. A note is required, the tray goes on hold and the APHA advice is shown.
- One **Save** button records an examination on each tray. Trays that saved drop off the list, and any that couldn't be saved stay so the save can be retried without recording them twice.
- The single-tray form gains the **Minor problem** option too, so minor and notifiable problems are told apart everywhere.

## Decisions

- **Minor problems are a new examination outcome (`MinorProblem`)**, not a Clear check with a note. They show distinctly on the timeline, in recent work and in the plant health register ("Minor problem noted. ..."), and they never create, extend or end a hold.
- **Each tray is its own examination**, posted one by one to the existing `POST /api/containers/{id}/plant-health`, which already covers idempotency, holds and permissions. This matches how the other bulk work (germinated, move, treat) is recorded. Each tray keeps its event id until its outcome or note changes, so retrying never doubles up.
- **It needs a signal**, like the single-tray form: examinations are timed on the server and are not queued on the device.
- **Holds:** a tray already on hold stays on hold whatever the bench check records. Releasing a hold stays on the tray's own page and remains owner only.
- **Only while Plant passports is on**, as with the single-tray check.

## Not doing

- No change to the 14-day reminder rule. It could later require every active tray to have been checked.
- No bench check from **Trays & bulk work**. The place page is where a bench's QR label leads.
- No offline queueing of examinations.
