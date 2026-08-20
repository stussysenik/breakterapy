# Release

Drop one. Dates are process — Claude proposes, the user vetoes. The wordmark and the maker are the user's, and neither is negotiable by schedule.

## Context

Recorded 2026-07-29. Wave 1 of 4, 8 changes specified, 129 tasks, none implemented, no commits.

Two dates, and only one of them is computable. **Window-open** depends on work and on two user decisions. **Ship** depends on `make.shipBy ≥ window.closes + lead time`, and lead time is unknown while Q3 stands open — so a ship date is refused here for the same reason the schema refuses it.

```mermaid
gantt
    title Drop one — window opens 2026-09-15
    dateFormat YYYY-MM-DD
    axisFormat %b %d

    section User
    Promote or veto D3-D18   :milestone, dec, 2026-08-03, 0d
    Wordmark                 :crit, wm, 2026-07-29, 2026-08-17
    Name the maker (Q3)      :crit, q3, 2026-07-29, 2026-08-17

    section Wave 1-2
    drop                     :d, 2026-08-03, 5d
    render                   :r, after d, 5d
    commerce                 :c, after d, 5d

    section Wave 3
    face                     :f, after wm, 10d
    store                    :s, after f, 11d

    section Prove
    Sample, photograph, gates :p, 2026-09-08, 7d

    section Live
    v1.0.0 window opens      :milestone, open, 2026-09-15, 0d
    Pre-order window         :w, 2026-09-15, 14d
    techpack + studio        :t, 2026-09-15, 14d
    Window closes            :milestone, close, 2026-09-29, 0d
    Ship - blocked on Q3     :done, ship, 2026-09-29, 1d
```

## Critical path

92 tasks stand between the board and revenue. The remaining 37 land inside the window.

| Order | Change | Tasks | Blocked by |
|---|---|---|---|
| 1 | `drop` | 22 | — |
| 2 | `render` · `commerce` | 33 | drop |
| 3 | `face` | 20 | **wordmark** |
| 4 | `store` | 17 | face, commerce, render |
| — | v1.0.0 — window opens | — | the four above |
| 5 | `techpack` · `studio` | 28 | runs during the window |
| 6 | `agentic` | 9 | store |

`techpack` is required at window-**close**, not at window-open. The maker receives the pack when the quantities are known, which is the day the window shuts.

## Dates

| Date | Event | Owner |
|---|---|---|
| 2026-08-03 | D3–D18 promoted or vetoed | user |
| 2026-08-03 | `drop` starts | student |
| 2026-08-17 | `render` · `commerce` complete | student |
| 2026-08-17 | **wordmark delivered** | user |
| 2026-09-07 | `face` · `store` complete | student |
| 2026-09-14 | sample printed, photographed, gates green | student · user |
| **2026-09-15** | **v1.0.0 — window opens, first pre-order** | — |
| 2026-09-29 | window closes, quantities known, pack cut | — |
| — | ship-by | **blocked on Q3** |

**Slip rule.** The wordmark is the single-item critical path from 2026-08-17. One day late is one day of release. Nothing else on this table can absorb it, because `face` gates `store` and `store` gates the window.

## Version map

Semver by commit type. A version number states what the tree can do, not how much of it was typed.

| Version | Meaning |
|---|---|
| none | specs only — `docs:`, no bump |
| 0.1.0 | `drop` — the closed type |
| 0.2.0 · 0.3.0 | `render` · `commerce` |
| 0.4.0 · 0.5.0 | `face` · `store` |
| **1.0.0** | **the window opens — the tree takes money** |
| 1.x.0 | one minor per drop |
| 2.0.0 | a breaking change to the drop schema |

`semantic-release` is not installed and does not run until `store` carries a `package.json`. A release tool with nothing to release is a paid clock in complexity.

## Money

| Moment | Direction | Amount |
|---|---|---|
| now → 2026-09-15 | out | €0 — Stripe test mode, CLO trial, Vercel free tier |
| 2026-09-15, first pre-order | **in** | pre-order funds the run |
| same day | out | Stripe % fees, no monthly |
| window clears MOQ | out | maker deposit |

The customer pays before production. That is the model, not a cash-flow trick.

## Open

| # | Question | Blocks |
|---|---|---|
| Q1 | Czech eligibility for Agentic Storefronts | launch geography |
| Q2 | Stripe processing in Czechia | unit economics |
| Q3 | Named maker | **the ship date** |

Q1 and Q2 move the numbers. Q3 moves the calendar.
