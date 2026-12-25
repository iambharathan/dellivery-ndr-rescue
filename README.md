# Dellivery NDR Rescue

When a cash-on-delivery parcel cannot be delivered, someone has to reach the customer before it is sent back. This app does that over chat, in English, Hinglish, Hindi and Tamil: it agrees on a new slot, a corrected address or a switch to prepaid, and writes the result back to the delivery system (the TMS) **exactly once**, even when the TMS loses its reply.

Built for the India AI Open, Round 2, Forward Deployed Engineer track. **Work in progress:** phase 1 of 6 is done, see the status below.

- [Discovery note](docs/discovery.md): users, today's process, success metrics, scope and risks, on two pages
- [What the TMS sandbox really does](docs/tms-findings.md): what we measured, and how the code deals with it

## Feature status

| | Feature | Status |
| --- | --- | --- |
| M1 | Discovery note | Done |
| M2 | TMS client: retries, rate limit, pagination, writes that never happen twice | Done |
| M3 | Conversation agent in four languages | Not started |
| M4 | Write-back and timeline per parcel | The engine is done. The agent will use it |
| M5 | Ops console with human takeover and metrics | Not started |
| M6 | Safety: masking, no promises, STOP | Log masking is done. The rest comes with the agent |
| G1, G2 | Accuracy report and cost per rescue, settings per brand | Not started |

## Run it on your machine

You need Node 22.12 or newer, [pnpm](https://pnpm.io/installation) 10 and Docker.

```bash
pnpm install
cp .env.example .env.local     # then fill in the two blanks, as described in the file
pnpm db:up                     # starts Postgres on port 5439
pnpm db:migrate                # creates the tables
pnpm dev                       # http://localhost:3000
```

`pnpm tms:sync` then loads the open failed deliveries from the sandbox. The first run takes about two minutes, because the TMS allows 30 calls a minute.

**Test logins:** none yet. They will be listed here when the ops console is ready.

## Tests

| Command | What it does |
| --- | --- |
| `pnpm check` | Lint, types and all tests. Needs only the database |
| `pnpm test` | All tests, against a fake TMS that fails on purpose |
| `pnpm test:live` | Checks that the real sandbox still behaves like our fake one |
| `pnpm tms:soak 20` | Books 20 parcels in the real sandbox, then asks the sandbox how many bookings it has. `LOSE=0.5` throws away half of its replies |
| `CHAOS_SEEDS=30 pnpm test chaos` | 30 random disasters: lost replies, hangs, rate limits, dying servers, double confirmations |

## How one "yes" becomes one booking

1. **Save first.** The booking is saved in our database together with the customer's yes. The database refuses a second open booking for the same parcel.
2. **Then send it,** with a key that names this exact booking. The TMS ignores a key it has already seen.
3. **No clear answer is not a failure.** The TMS may have done it. So we look at the parcel first, and send again, with the same key, only if the booking is not there.
4. **Never give up silently.** If time runs out or a server dies, the saved booking is picked up again later. After six hours a person is asked to look.

The code is in [`src/writes`](src/writes), and [`tests/integration/chaos.test.ts`](tests/integration/chaos.test.ts) tries to break it. Measured on 24 December 2026:

| | Parcels | Booked exactly once |
| --- | --- | --- |
| Fake TMS, 30 random disasters, 262 dying servers, 598 lost replies | 1,200 | 1,200 |
| Real sandbox, 30 of its replies thrown away | 50 | 50 |
| For comparison: the same kinds of failure, but a client that simply tries again | 40 | 23 |

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/tms` | The only code that talks to the TMS: client, rate limit, reply shapes |
| `src/writes` | Saving a change and settling it exactly once |
| `src/ingest` | Reading the feed of failed deliveries |
| `src/db` | Tables. The SQL is in `drizzle` |
| `src/lib` | Settings, encryption, masked logs, Indian dates |
| `fake-tms` | A stand-in for the TMS that can lose replies, hang and refuse |
| `scripts` | Migrate, sync and soak test |

## AI usage log

| Date | Tool | What it did | What I decided |
| --- | --- | --- | --- |
| 21 Dec 2026 | Claude Fable 5.2 | A first architecture draft and build plan | Used it as input, not as the final plan |
| 24 Dec 2026 | Claude Code (Opus 5.6) | Reviewed that draft, tested the sandbox, wrote the phase 1 code, tests and documents | TypeScript, Next.js and OpenAI; the plan in six phases; the start of phase 1 |

No AI model runs inside the product yet.
