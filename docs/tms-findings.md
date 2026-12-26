# What the TMS sandbox really does

The docs page of the TMS is short, so we tested it. This is what we measured on 24 December 2026, and what the code does about each point. On 26 December the assignment named a second sandbox, and the tests with ✔ passed there as well.

The findings marked ✔ are also written as tests in [`tests/contract`](../tests/contract/tms-contract.test.ts). `pnpm test` runs them against our fake TMS and `pnpm test:live` runs the same ones against the real sandbox. If the sandbox changes, `pnpm test:live` fails and tells us where.

## Sending the same change twice

| What we saw | What we do |
| --- | --- |
| ✔ The same `Idempotency-Key` again: done once, and the first reply comes back with the header `idempotent-replay: true` | Every write has a key. The client cannot send one without it |
| ✔ An old key with **different content**: the TMS says 200 OK, returns the first result, and changes nothing | The key contains a fingerprint of the content. We also check that the reply shows what we asked for |
| ✔ Keys are shared by the whole account: used on another parcel, the TMS answers for the first parcel and does nothing | The key starts with the AWB and the action |
| ✔ A refused request (422) is not remembered under its key | A corrected change can be sent safely |
| ✔ A new key means a new booking, even for the same day and slot | A new key is only made for a new confirmation from the customer |

## When it fails

| What we saw | What we do |
| --- | --- |
| About 8% of reads return a 500 (18 of 226). None of our 132 writes did | Reads are tried again, with growing pauses |
| One write got no reply at all: a repeat of a booking that was already made. We gave up after 30 seconds | We wait 5 seconds. Then we look at the parcel, and only send again if the change is not there |
| Normal replies take 0.1 to 0.2 seconds. The slowest took 3.1 | 5 seconds is enough for every reply that is still coming |
| All 96 new bookings got their reply. The assignment says that the TMS in its tests sometimes loses one | Our fake TMS fails on purpose in seven ways. In four of them it does the work and we do not hear about it |
| On 26 December, from 3 PM on, every change got a 500, for two hours. Reading still worked | After ten tries we stop, about 40 seconds. The customer reads "not confirmed yet", the background job goes on, and every page of the console has a red line |

**What these two hours did to the live site.** In our own test chats, customers had agreed to eight changes that the TMS could not save. The live site sent them 145 times. At 5:02 PM the sandbox could save again, and at 5:05 PM all eight were confirmed, without any help from us. Then we asked the TMS: it has done each of them exactly once.

The two hours also showed us two weak points, both repaired that afternoon:

- Our test hook kept trying for four minutes, and five open changes used up all 30 calls of every minute, so everybody else had to wait too. Now we stop after ten tries.
- In the background, the first change in the line used up all calls of a round. One parcel that always fails would have held up all the others. Now a change gets one try in a round, and one that got no turn keeps its place in the line.

## The rate limit

| What we saw | What we do |
| --- | --- |
| 30 calls per **clock minute**, not per any 60 seconds. All 23 refusals in one test pointed to the same second, the start of the next minute | We count per clock minute, in the database, because several servers share one key |
| Calls that end in a 500 count too | We count every call we send |
| `Retry-After` was up to 57 seconds | One call may take 90 seconds in total, so it can sit out a full minute |

Reading the feed may use only 20 of the 30 calls, so there is always room for a customer who is waiting.

## The feed of failed deliveries

| What we saw | What we do |
| --- | --- |
| ✔ At most 50 per page, whatever you ask for | We ask for 50 |
| ✔ A solved parcel leaves the list, and everything behind it moves up one place. New ones join at the end | We read from the last page to the first. A parcel can then be seen twice, which is harmless, but never missed |
| ✔ One parcel can be found with `?awb=` | Starting one conversation takes one call, not 40 |

Loading all 1,970 open parcels took 110 seconds and stored each one once. A second run took one call and added nothing.

## Delivery rules

| What we saw | What we do |
| --- | --- |
| ✔ Sundays give `SUNDAY`, other dates outside today to three days ahead give `BAD_DATE` | The agent only offers dates the TMS accepts, and explains why another one is not possible |
| "Today, evening" is still accepted at 23:19 | The agent does not offer a slot that is already over |
| ✔ A new address or a switch to prepaid books nothing. The parcel stays an open failed delivery | The agent agrees on a slot as well. Only then does a parcel count as rescued |
| ✔ Pincodes: only 6 digits are valid, and real ones such as 560001 are not served | The agent asks the pincode endpoint before it confirms an address. It remembers the answer for a day |
| ✔ A parcel marked for return keeps its old booking, and the TMS accepts a new one | We ignore the old booking and refuse a new one |
| ✔ Opt-out is per parcel. A booking made earlier stays. Every later change gives `OPTED_OUT` | Changes to one parcel go out in the order they were agreed, so an opt-out never overtakes a booking |

## Only in the sandbox

**When it cannot save.** On 26 December 2026, around 3 PM, the sandbox answered every new change with 500, however often we tried: bookings, and new test parcels too. Reading still worked, and so did its checks (a Sunday was refused as always), and an old booking sent again with its old key got its old answer. So it could no longer save. Our agent promises nothing in such an hour, and finishes the job later. But the console said nothing about it, because half of our calls were answered. Now it raises an alarm for changes alone.

**There are two of them.** At the end of those two hours the sandbox did not answer at all, and the assignment named a new address. Then the first sandbox came back, with all its data. So now there are two, and each knows only its own keys: to a key from the other one it says 401. A test run brings a key, but no address. So the first time we see a key we ask both sandboxes, and save which one knows it.

New test parcels (`POST /v1/sandbox/ndr`) all get the same phone number, address and courier remark, whatever the reason. If STOP blocked the phone number in test runs, one customer saying STOP would silence every other test. So in a test run STOP covers that parcel only. For our own customers it covers the phone number.

## Not tested

The webhook. Karan said it drops events, so we read the feed anyway.

## Questions for Karan

1. Does the courier app still show the old slot on a parcel that is marked for return?
2. Should the TMS refuse a slot today that is already over?
3. How long does the TMS remember an idempotency key? We assume at least 6 hours, which is how long we keep trying.
