# How the conversation agent works

**It reads with rules, decides in code, and speaks in fixed texts.** No AI writes to a customer or to the TMS.

In the next phase an AI model will help to read the messages that the rules cannot. It will fill in the same form as the rules do. Deciding and speaking stay as described here.

## An example

```
agent     Namaste Rohit, main Dellivery ka assistant hoon, aapke Wakefit order ke baare mein (Pillow, ₹399).
          Delivery nahi ho paayi, kyunki pincode 400013 aapke address se match nahi karta.
          Sahi pincode kya hai? 6 digit ka hota hai.
          Message band karne ke liye STOP likhiye.
customer  Pincode 41102 hai
agent     41102 sahi pincode nahi hai. Sahi pincode kya hai? 6 digit ka hota hai.
customer  Sorry, 411021
agent     Ek baar check kar lijiye:
          📍 Address: 108, Civil Lines, Pune 411021
          Kya ye sahi hai? Pakka karne ke liye HAAN likhiye.
customer  haan                                                              → TMS: new address
agent     Dhanyavaad, aapka naya address save ho gaya hai.
          Kya hum kal (Sat 26 Dec) subah delivery kar dein? HAAN likhiye, ya apna din aur time bataiye.
customer  shaam ko bhejna
agent     Ek baar check kar lijiye:
          📅 Delivery: kal (Sat 26 Dec) shaam
          Kya ye sahi hai? Pakka karne ke liye HAAN likhiye.
customer  haan                                                              → TMS: re-attempt, 26 Dec, evening
agent     Ho gaya! Aapka Pillow kal (Sat 26 Dec) shaam aa jayega. Kripya ₹399 cash ready rakhiye.
```

## What happens with one message

```mermaid
flowchart LR
  A[Customer writes] --> B[Save it]
  B --> C[Read it<br/>agent/read.ts]
  C --> D[Decide<br/>agent/decide.ts]
  D -->|a question or an answer| G[Reply<br/>agent/messages.ts]
  D -->|the customer said yes| E[Save the change<br/>writes/request.ts]
  E --> F[Send it, check the parcel<br/>writes/settle.ts]
  F --> G
```

1. **Save it,** before anything else can fail.
2. **Read it.** The result is a small form: what the customer says (yes, no, stop, wants a return, asks for a discount and so on), the day, the time of day, the address, and the words we could not place.
3. **Decide.** A list of rules, checked from top to bottom. The first one that fits decides. STOP is at the top.
4. **After a yes,** save the change together with the yes, send it, and make sure that the TMS has it.
5. **Reply.** "Done" is only said when the TMS has confirmed it.

Reading and deciding (`src/agent`) use no database, no network and no clock of their own. So every rule can be tested with a plain function call. Everything that touches the outside world is in `src/chat`.

## The rule that matters most

**A change reaches the TMS only when the customer agrees to a question that named it exactly.**

The text of a question is written from the same data that a "yes" will send. What the customer reads and what gets booked cannot differ. And half a yes is no yes: "yes, but in the evening", a yes with another date, or a yes next to several words we do not know makes the agent ask again.

## The first message

It says who writes, about which order, what went wrong and how to stop. It ends with one question that fits the reason:

| Why the delivery failed | First question |
| --- | --- |
| Not reachable | Tomorrow at another time of day than the failed attempt? |
| Asked for a later day | Tomorrow morning, or which day and time? |
| Address: pincode, house number or landmark | Only the missing part |
| Cash not ready | Pay online instead? |
| Refused, or "not ordered" | Deliver it tomorrow, or send it back? |

It is written in the language the TMS has on file. If there is none, the agent uses the usual language of the postal region, which is right for 90% of the customers whose language we do know, and adds that all four work. After that it answers in the language the customer writes, Hindi and Tamil in their own script.

## Cases that are easy to get wrong

| Case | What the agent does |
| --- | --- |
| Only the address or the payment was fixed | Agrees on a slot as well. The TMS books nothing by itself |
| A Sunday, a time that is over, more than three days ahead | Says why not, and offers the nearest slot that works |
| A pincode with five digits, or one that Dellivery does not serve | Says so and asks again. It checks with the TMS before reading the address back |
| Wants a discount or a refund | Says that it cannot give one, then goes back to the delivery |
| Rude | One polite goodbye with a contact address. Nothing changes in the TMS. A real request opens the chat again |
| "I never ordered this" | Offers the return, and books it after a yes |
| Changes their mind after booking | Reads the new wish back. After a yes, it replaces the old slot |
| Says the parcel has already come, or asks for a person | Hands over to a person |
| Three messages in a row that it does not understand | Hands over to a person |
| STOP | Tells the TMS, confirms once, and never writes again |
| The TMS gives no answer in time | Says "not confirmed yet", keeps trying in the background, and writes again when it knows |
| "Yes" twice, or a message while an earlier one is still being answered | One after the other, so nothing is booked twice |

## What we measured

Numbers from 25 December 2026.

| Test | Result |
| --- | --- |
| The 300 sample chats from start to end, on a Monday, a Friday and a Saturday, because the agent must work around the Sunday | 300 of 300 each time |
| The same, while our fake TMS loses 40% of its replies to writes | 300 of 300, and every change made once |
| 36 of them against the real sandbox, through the two test hooks: nine kinds of chat in four languages | 36 of 36 |
| 155 messages we wrote ourselves before the rules | 140 at the first try. All of them after improving the rules |
| 85 harder messages, written after that | **63 at the first try (74%).** All of them after improving the rules |

**The judge** ([`evals/play.ts`](../evals/play.ts)) trusts nothing that our own system says. It looks at the parcel's history in the TMS and at what the customer got to read: exactly one change, the right one, nothing before the customer confirmed, in the customer's language, and silence after STOP.

**300 of 300 is not an exam result.** We read those chats while writing the rules, and they contain only 140 different sentences. The honest number is the 74%: messages the rules had never seen. None of the 22 misses would have booked something wrong, because the agent reads every wish back first. But the customer would have had to say it again. That gap is the reason to add an AI model.

## What is still weak

- Long sentences and unusual spelling: see the 74% above.
- Customers who do not answer get no reminder yet. That comes with the next phase.
- STOP covers the parcel, because that is what the TMS offers. Before we write to customers on our own, it has to cover the phone number.

## Try it

```bash
pnpm chat --reason ADDRESS_ISSUE --language ta --name Kavya
```

You play the customer, on a fresh parcel in the TMS sandbox. The app must be running (`pnpm dev`). `pnpm eval:live` plays the 36 sample chats.
