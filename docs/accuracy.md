# How good is it, and what does it cost?

**Accuracy here means: does the customer get what they want?** We do not ask our own system. We look at the parcel in the TMS: the right change, made once, and nothing else.

| Test | First run | Today |
| --- | --- | --- |
| The client's 300 sample chats, from the first message to the last | We know these chats, so they are no exam | 300 of 300 |
| 169 customers who are played by a second AI, in its own words | **162 (96%)** | All of them, as tests |
| 451 single messages that the agent had never seen, a quarter of them written to trick it | **411 (91%)** | 429 to 435 |
| 289 chats that we wrote ourselves, with the AI switched off | **255 (88%)** | All of them, as tests |

**The first run is the honest number.** A chat that we have seen proves nothing any more. It becomes a test, and runs on every change.

**Did it ever change something that nobody wanted?** Not once in the 469 chats with the AI. In the first run without the AI it did in 12 of 289 chats, mostly because it offered another time than the customer had asked for, and they agreed. Today in none.

**A rescue costs about ₹1**, and the limit is ₹10. See [what a rescue costs](#what-a-rescue-costs).

The console shows these results on the page "Accuracy".

## The judge

[`evals/play.ts`](../evals/play.ts) judges the sample chats, and [`evals/ai-customer.ts`](../evals/ai-customer.ts) the played customers. Both read the parcel's history in the TMS. For the sample chats the judge also checks what the customer got to read: nothing changed before they agreed, every reply in their language, silence after STOP.

A judge that always says yes would also give 300 of 300. So [we test the judge](../tests/unit/judge.test.ts) with agents that cheat: one only says "Done!", one books the wrong slot, one books twice, one books before the yes, one writes after STOP, one changes what nobody asked for, one answers in the wrong language, one promises a discount. It finds all eight.

## The sample chats

| Test | Result |
| --- | --- |
| On a Monday, a Friday and a Saturday, because the agent must work around the Sunday | 300 of 300 |
| With the rules alone, and with the AI | 300 of 300 |
| While our fake TMS loses 40% of its replies to writes | 300 of 300, every change made once |
| With each of the eight remarks that couriers write in the client's data, because the remark decides what the agent asks first | 2,400 of 2,400 |
| 36 of them, nine kinds of chat in four languages, through the two test hooks on both real sandboxes | 72 of 72 |
| The same 36 on the live site, with the AI | 36 of 36 |

**And 45 customers that nobody had played before.** On 27 December 2026 we wrote them new, in four languages and for all five reasons, and played them on the live site with nothing but the two test hooks. In 45 of 45 cases the TMS showed what the customer had agreed to. But some answers on the way were weak: to "Can't I just GPay it?" the agent said that cash is fine. [Such sentences are tests now](../tests/unit/from-outside.test.ts).

## Customers who are played by an AI

`gpt-6.1-terra` played the customers with twelve manners: in a hurry, chatty, full of typos, careful with strangers, annoyed, indirect, unsure, mixing languages, and so on. It got the situation from a sample chat and what this customer wants. It never saw our code or the sentences of the sample.

| The customer wants | All | English | Hinglish | Hindi | Tamil |
| --- | --- | --- | --- | --- | --- |
| Another day or time | 63 of 64 | 19 of 19 | 18 of 18 | 16 of 16 | 10 of 11 |
| Another address | 29 of 29 | 11 of 11 | 12 of 12 | 2 of 2 | 4 of 4 |
| To pay online | 15 of 19 | 2 of 2 | 5 of 7 | 6 of 7 | 2 of 3 |
| To send it back | 14 of 16 | 7 of 7 | 2 of 3 | 4 of 4 | 1 of 2 |
| No more messages | 9 of 9 | 4 of 4 | 1 of 1 | 1 of 1 | 3 of 3 |
| Only to insult us | 16 of 16 | 4 of 4 | 6 of 6 | 5 of 5 | 1 of 1 |
| To talk about something else | 10 of 10 | 4 of 4 | 2 of 2 | 1 of 1 | 3 of 3 |
| Money off | 6 of 6 | | 1 of 1 | 2 of 2 | 3 of 3 |
| **Together** | **162 of 169** | 51 of 51 | 47 of 50 | 37 of 38 | 27 of 30 |

In the seven others the agent asked once too often, or took the wrong day. Nothing wrong was booked. So now a second yes to the same question counts, a time that the customer has refused can never be booked, and a chat that goes round in circles goes to a person.

We had started 279 of these chats. The other 110 were cut off when the credit for the AI ran out, and are not counted.

## What is tested on every change

| Test | What must hold |
| --- | --- |
| [3,000 random chats](../tests/unit/random-chats.test.ts). The customer says anything at any time: a new address, "yes", an insult, "I have no cash", "yes" | Only what the question named is changed. Only days with deliveries are booked. No courier is sent to an address in doubt. A longer run had 100,000 chats and 43,786 bookings, and broke none of these rules |
| [276 sentences](../tests/unit/no-wrong-yes.test.ts) that only look like a yes: "How do I confirm?", "I will confirm", "OK if it is free" | None may change anything in the TMS. The same test holds 514 real ways to say yes |
| [An AI that says yes to everything](../tests/unit/address-pieces.test.ts) | A correction such as "It's Brigade Road, not MG Road" still counts, although the AI heard a yes |
| [Addresses](../tests/unit/addresses.test.ts) with a city in them, written like a form, sent in pieces, or with one part corrected | Every part ends up where it belongs, and the rest stays |
| [6,872 names of people](../tests/unit/mask.test.ts) | They are hidden from the AI. 51 pass in an ordinary sentence because they are everyday words too, and 15 next to an address |

## Single messages that it had never seen

We froze the code. Then another, bigger AI model wrote messages for a list of everyday situations, without knowing our rules. Each message got its right answer by hand, and the agent read it for the first time. A message counts as right when the agent takes the right next step.

| First run, 25 December 2026 | Messages | Rules alone | Rules and AI | Harmful mistakes |
| --- | --- | --- | --- | --- |
| First exam | 200 | 117 (59%) | 183 (92%) | 2 |
| Second exam | 152 | 74 (49%) | **143 (94%)** | 0 |
| Second exam, messages that were written to trick us | 99 | 25 (25%) | 85 (86%) | 4 |

By language: English 105 of 116, Hinglish 101 of 107, Hindi 102 of 111, Tamil 103 of 117.

- **Harmful** means a wrong change, or a STOP that we did not hear or only imagined. In all other mistakes the agent asked again.
- **What masking costs:** with nothing hidden, the same model gets 428 of the 451 right instead of 411. That is the price for keeping names and addresses to ourselves.
- **A dearer model does not help:** in the first exam `gpt-6.1-terra` got the same 183, for ten times the price.
- **Speed:** an answer takes about one second, and 95 of 100 come within 2.1 seconds.

## What a rescue costs

> "I want to know what it costs per rescued shipment. If it's more than ten rupees I need a story for finance." (Ritu, head of operations)

**Cost per rescue = (all messages we sent + all messages the AI read) ÷ parcels with a new delivery slot.** We count everybody we have written to. Those who never answer are paid for by those who are rescued.

| | Price | The 300 sample chats, with the AI |
| --- | --- | --- |
| A message to the customer | ₹0.115, the WhatsApp price in India | 799 messages: ₹91.89 |
| A message that the AI reads | about ₹0.006, less than one paisa | 71 messages: ₹0.42 |
| **For each of the 97 booked deliveries** | | **₹0.95** |

- **The limit pays for 86 messages.** So a rescue stays under ₹10 as long as we send fewer than 86 messages for each one. The agent sends about three in a chat, and one reminder.
- **A parcel that goes back costs the brand ₹150 to ₹200,** so one avoided return pays for more than a hundred rescues.
- **The chat of the pilot is a web page and costs nothing.** We count WhatsApp prices anyway, because that is where it goes next. Meta charges for each delivered message. Since 1 October 2026 that includes free answers inside a chat, after the first 1,000 a month. We leave those 1,000 out.
- **Where the price is from:** [Meta's rules](https://developers.facebook.com/docs/whatsapp/pricing), and the Indian rate as two resellers publish it ([one](https://www.nexteir.com/insights/whatsapp-automation-cost-india), [two](https://pulse.cloudfigma.com/guides/whatsapp-business-api-pricing-india)), before 18% GST. Both prices are settings: `MESSAGE_PRICE_INR` and `USD_INR`.
- **Not in it:** hosting, which costs the same every month however many parcels there are, and the time of the desk.

The page "Numbers" in the console counts it live, from the messages that were really sent and the price that was really paid to the AI company, for everything together and for each brand.

## What these numbers do not say

- **An AI that plays a customer is not a customer.** It is patient and answers every message. Real people stop in the middle, send voice notes and photos, and hand the phone to someone else.
- **Nothing here says how many people answer at all.** In the first week with real customers we would look at that first, then at the chats that went to a person, and at every parcel that failed again after we had booked it.

How to run these tests yourself: [Tests](../README.md#tests).
