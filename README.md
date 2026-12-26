# Dellivery NDR Rescue

When a cash-on-delivery parcel cannot be delivered, someone has to reach the customer before it is sent back. This app does that over chat, in English, Hinglish, Hindi and Tamil: it agrees on a new slot, a corrected address or a switch to prepaid, and writes the result back to the delivery system (the TMS) **exactly once**, even when the TMS loses its reply.

Built for the India AI Open, Round 2, Forward Deployed Engineer track.

- [Discovery note](docs/discovery.md): users, today's process, success metrics, scope and risks, on two pages
- [Architecture](ARCHITECTURE.md): the parts, the data model, what we measured on the TMS, the console, what happens when something breaks, and the trade-offs
- [How the conversation agent works](docs/agent.md): an example chat, the rules, and what the AI gets to see
- [How good is it, and what does it cost?](docs/accuracy.md): the tests, their results, and rupees per rescued parcel

## Live site and test login

- **Site:** https://dellivery-rescue.vercel.app. On the start page you can be the customer: choose what went wrong and a language, and answer the agent on a phone, with the timeline beside it. "Let the agent call you" makes that phone ring
- **Console:** [log in](https://dellivery-rescue.vercel.app/login) with the username `reviewer` and the password `tKAjguKqlRkZ`
- **Test hooks:** switched on, see [below](#the-test-hooks)
- **Health:** https://dellivery-rescue.vercel.app/api/health says whether the background job runs, and which commit is live. The console has a page "Health" with more

## Feature status

| | Feature | Status | See it on the live site |
| --- | --- | --- | --- |
| M1 | Discovery note | Done | [docs/discovery.md](docs/discovery.md) |
| M2 | TMS client: retries, rate limit, pagination, writes that never happen twice | Done | Console, "Health": calls, limits, and the lost replies that we found |
| M3 | Conversation agent in four languages: rules first, an AI model for what they cannot read, one reminder when nobody answers | Done | "Be the customer" on the start page, no login needed |
| M4 | Write-back and timeline per parcel | Done | "What happens behind it", beside that chat. In the console, "Full timeline" in every conversation |
| M5 | Ops console: live list with filters, conversations, human takeover, numbers, an alarm when something stops | Done | Console, "Conversations" and "Numbers". "Take over" in a conversation |
| M6 | Safety: names, phone numbers and addresses are hidden from the AI and from the logs, no promises about money, STOP for the whole phone number | Done | Ask for a discount, or write STOP. In the console, "What the AI saw" under a message |
| G1 | Accuracy report and cost per rescue, [both explained here](docs/accuracy.md) | Done | Console, "Accuracy" and "Numbers" |
| G2 | [Settings per brand](ARCHITECTURE.md#the-console-and-the-customers-page): tone, what the agent may change alone, languages | Done | Console, "Brands", with a preview |
| Bonus | [A voice call](ARCHITECTURE.md#the-console-and-the-customers-page) for customers who do not answer. It rings on the customer's web page, not yet on a phone line | Done | "Let the agent call you", beside the chat |
| Bonus | Pincode check with the TMS, replies in Hindi and Tamil script | Done | Send an address with 560001: the TMS does not deliver there |
| | The two test hooks under `/api/eval` | Done | [How to call them](#the-test-hooks) |

## Run it on your machine

You need Node 24, [pnpm](https://pnpm.io/installation) 10 and Docker.

```bash
pnpm install
cp .env.example .env.local     # then fill in the blanks, as described in the file
pnpm db:up                     # starts Postgres on port 5439
pnpm db:migrate                # creates the tables
pnpm dev                       # http://localhost:3000
```

Everything also works without an OpenAI key. The agent then reads with its own rules only, and asks again more often.

`pnpm ops:user yourname` makes a login for the console and prints its password. On the start page you can play the customer, on a fresh parcel in the TMS sandbox.

`pnpm tms:sync` loads the open failed deliveries of your sandbox account. The first run takes about two minutes, because the TMS allows 30 calls a minute. On the live site a background job does this every minute, and the agent writes to everybody who is new.

## The test hooks

They are on when `EVAL_HOOKS_ENABLED=true`, as on the live site. They need no login, because the caller brings their own TMS key and can only reach what belongs to it.

```bash
curl -X POST http://localhost:3000/api/eval/conversations \
  -H 'content-type: application/json' -d '{"awb":"<awb>","tms_api_key":"<key>"}'
# {"conversation_id":"...","messages":[{"text":"Hi Asha, this is the Dellivery assistant, ..."}]}

curl -X POST http://localhost:3000/api/eval/conversations/<conversation_id>/messages \
  -H 'content-type: application/json' -d '{"text":"Tomorrow evening please"}'
# {"messages":[{"text":"Please check: ..."}]}
```

The second one answers only when the write to the TMS is finished. In our last test on the live site, half of the answers came within about 0.1 seconds. Two things can make it longer:

- **The 30 TMS calls of this minute are used up.** Your test uses the same key as our app. A chat needs about five calls, and about two of them are ours. So after six or seven quick chats, the TMS lets both of us wait for the next minute. Please allow at least 90 seconds, or bring a new key after every few chats.
- **The TMS gives no clear answer**, ten times in a row. After about 40 seconds the agent says "not confirmed yet" and goes on in the background.

The hook itself gives up after four minutes.

## Tests

| Command | What it does |
| --- | --- |
| `pnpm check` | Lint, types and all tests. Needs only the database |
| `pnpm test` | All tests, against a fake TMS that fails on purpose |
| `pnpm test:live` | Checks that the real sandbox still behaves like our fake one |
| `pnpm tms:soak 20` | Books 20 parcels in the real sandbox, then asks the sandbox how many bookings it has. `LOSE=0.5` throws away half of its replies |
| `CHAOS_SEEDS=30 pnpm test chaos` | 30 random disasters: lost replies, hangs, rate limits, dying servers, double confirmations |
| `pnpm eval:samples` | Plays the client's 300 sample chats from the first message to the last. The judge looks only at what the TMS shows afterwards. With `--rules` it needs no OpenAI key and takes a few seconds |
| `pnpm eval:customers --run 2` | The same, but a second AI plays the customers in its own words and with its own manners. Needs an OpenAI key and costs about a dollar |
| `pnpm eval:live` | Plays 36 sample chats over the test hooks against the real sandbox, and lets the sandbox judge. `--app https://...` tests a live site |
| `pnpm eval:reading` | Lets the rules and the AI read 451 made-up messages, and counts the right and the harmful ones. Needs an OpenAI key and costs about 2 cents |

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

On 26 December the real sandbox could save nothing for two hours. The live site had eight changes open and sent them 145 times. When the sandbox was back, it had done each of them exactly once.

## Put it online

It runs on the free plans of [Supabase](https://supabase.com) (Postgres) and [Vercel](https://vercel.com).

1. **Database.** Create a Supabase project in the Mumbai region. Under "Connect", copy the address of the **transaction pooler** and put your password into it. Do not build the address by hand: a region has several poolers, and only one knows your project.
2. **App.** Import this repository in Vercel and set the variables from `.env.example`, with that address as `DATABASE_URL`. The build creates the tables, and [`vercel.json`](vercel.json) puts the servers next to the database.
3. **Background job.** Put the same variables into `.env.live` on your machine and run `pnpm live:schedule https://your-app.vercel.app`. The database then calls the app once a minute: to finish writes that are still waiting, to write to the customers of new failed deliveries, and to remind those who have not answered. The script also checks that the first call works.
4. **Login.** `pnpm live:user yourname` makes a login for the live console.
5. **Check it.** `pnpm eval:live --app https://your-app.vercel.app`

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/agent` | The brain: reading a message, deciding, the texts, and how they sound on the phone. No database and no network |
| `src/ai` | Hides everything private, asks the AI model, and puts the customer's own words back |
| `src/chat` | One customer message from start to end, what the team can do in a chat, the voice call, the test hooks, STOP, the reminder, the background job |
| `src/ops` | What the console shows: list, filters, timeline, numbers, cost, settings per brand, login |
| `src/app` | The pages and web routes: console, the customer's phone, the start page |
| `src/tms` | The only code that talks to the TMS: client, rate limit, reply shapes |
| `src/writes` | Saving a change and settling it exactly once |
| `src/ingest` | Reading the feed of failed deliveries |
| `src/db` | Tables. The SQL is in `drizzle` |
| `src/lib` | Settings, encryption, masked logs, Indian dates |
| `fake-tms` | A stand-in for the TMS that can lose replies, hang and refuse |
| `evals` | The 300 sample chats, customers played by an AI, our own test messages, the judge, and the results |
| `tests` | Unit tests of the brain, integration tests with a real Postgres and the fake TMS, and contract tests that also run against the real sandbox |
| `scripts` | Migrate, sync, soak test, logins, and the background job's schedule |

## AI usage log

| Date | Tool | What it did | What I decided |
| --- | --- | --- | --- |
| 21 Dec 2026 | Claude Fable 5.2 | A first architecture draft and build plan | Used it as input, not as the final plan |
| 24 Dec 2026 | Claude Code (Opus 5.6) | Reviewed that draft, tested the sandbox, wrote the phase 1 code, tests and documents | TypeScript, Next.js and OpenAI; the plan in six phases; the start of phase 1 |
| 25 Dec 2026 | Claude Code (Opus 5.6) | Wrote the phase 2 code, tests and documents: agent, test hooks, timeline. Created the Supabase and Vercel projects through their connectors, launched the site and tested it | The start of phase 2, and to go live before phase 3. I made the commits and pushes, and pasted the passwords and secrets myself |
| 25 Dec 2026 | Claude Code (Opus 5.6) | Wrote the phase 3 code, tests and documents: AI reader, masking, reminder, STOP by phone number, limit on wrong passwords. Labelled the messages of both exams | OpenAI as the AI company, with my own key, and the start of phase 3 |
| 25 and 26 Dec 2026 | Claude Code (Opus 5.6) | Wrote the phase 4 code, tests and documents: console, takeover, numbers, the customer's phone page | The start of phase 4, and to go on without me overnight |
| 26 Dec 2026 | Claude Code (Opus 5.6) | Wrote the phase 5 and 6 code, tests and documents: accuracy report, cost per rescue, settings per brand, health page, ARCHITECTURE.md. Wrote 289 chats and 790 short sentences to test the agent without the AI, and improved what they showed | To carry out the rest of the plan overnight. OpenAI credit is only for the product and for tests that need it, and not for writing test data |
| 26 Dec 2026 | Claude Code (Opus 5.6) | Wrote the voice call: what the agent says, the phone page, the button in the console, tests and documents | The plan with this bonus at the end, after everything that is mandatory |
| 26 and 27 Dec 2026 | Claude Code (Opus 5.6) | Measured the live site while the TMS sandbox was down, and checked every requirement there. Improved the retries, how the app finds the right sandbox for a key, and how an address is read, kept and corrected. Wrote a test that plays thousands of random chats. Played 57 new customers on the live site, and improved the weak answers | I pushed the first repair during the outage, and found the new address on the competition page. Everything is checked against the assignment once more before I submit |
| 25 and 26 Dec 2026 | OpenAI models, called by scripts of Claude Code | `gpt-6-luna` and `gpt-6.1-terra` listed everyday words, wrote made-up chats to collect more of them, and checked the list for names. It says which words may pass the masking. `gpt-6.2-sol` wrote the messages of the exams. `gpt-6.1-terra` played the customers of whole chats. No customer data was used | |

**Inside the product,** OpenAI's `gpt-6-luna` reads the messages that our own rules cannot. It sees no names, phone numbers or addresses, it writes nothing to customers, and it cannot change anything in the TMS. See [the two readers](docs/agent.md#the-two-readers).
