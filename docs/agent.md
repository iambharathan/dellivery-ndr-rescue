# How the conversation agent works

**It reads with rules and with an AI model, decides in code, and speaks in fixed texts.** The AI only says what a message means. It never writes to a customer, and it never changes anything in the TMS.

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
  B --> C[Read it with rules<br/>agent/read.ts]
  C -->|understood| D[Decide<br/>agent/decide.ts]
  C -->|not completely| M[Hide everything private<br/>ai/mask.ts]
  M --> N[Ask the AI model<br/>ai/model.ts]
  N --> O[Combine both readings<br/>agent/combine.ts]
  O --> D
  D -->|a question or an answer| G[Reply<br/>agent/messages.ts]
  D -->|the customer said yes| E[Save the change<br/>writes/request.ts]
  E --> F[Send it, check the parcel<br/>writes/settle.ts]
  F --> G
```

1. **Save it,** before anything else can fail.
2. **Read it.** The result is a small form: what the customer says (yes, no, stop, wants a return, asks for a discount and so on), the day, the time of day, the address, and the words we could not place.
3. **Ask the AI** if words are left over, or if the message holds an address. It fills in the same form.
4. **Decide.** A list of rules, checked from top to bottom. The first one that fits decides.
5. **After a yes,** save the change together with the yes, send it, and make sure that the TMS has it.
6. **Reply.** "Done" is only said when the TMS has confirmed it.

Reading and deciding (`src/agent`) use no database, no network and no clock of their own. So every rule can be tested with a plain function call. Everything that touches the outside world is in `src/chat`, and `src/ai` is the only place that talks to an AI company.

## The rule that matters most

**A change reaches the TMS only when the customer agrees to a question that named it exactly.**

The text of a question is written from the same data that a "yes" will send. What the customer reads and what gets booked cannot differ. And half a yes is no yes: "yes, but in the evening", a yes with another date, or a yes next to a single word that nobody understood makes the agent ask again.

## The two readers

The rules know the words people use most, in four languages. They are free, instant and always give the same answer. In the 300 sample chats they needed help with 83 of 499 messages.

The AI model (OpenAI `gpt-6-luna`) reads the rest. How far do we trust it?

| | |
| --- | --- |
| STOP | Counts as soon as the rules hear it. The AI is not even asked, so nothing can overrule it |
| Sending a parcel back | Cannot be undone. Both readers must have heard it, and no word may have been hidden from the AI. Otherwise the agent asks again |
| Every other change | Is read back to the customer first, with the exact date or address |
| "I am not sure" | The model may say so. Then the rules go on alone |
| No answer, an error, no credit left | The rules go on alone. It gets six seconds and one more try, and after a failure we leave it alone for a while |
| The bill | At most 3,000 calls a day, for everybody together, because the site is public |

## What the AI company gets to see

Legal said: no phone numbers or addresses in third-party AI logs. Asking OpenAI not to store a request is not enough, because [it may keep it for up to 30 days](https://developers.openai.com/api/docs/guides/your-data) to look for abuse. So everything private is taken out before.

```
customer   Shifted! New address: Flat 302, Shanti Apartments, behind Sai Mandir, Baner, 411021. Priya will take it
AI sees    Shifted! New address: Flat [N1], [W1] Apartments, behind [W2] [W3], [W4], [N2]. [W5] will take it
AI says    line1 "Flat [N1], [W1] Apartments", area "[W4]", landmark "[W2] [W3]", pincode "[N2]"
we read    Flat 302, Shanti Apartments, Baner / Sai Mandir / 411021
```

- **It works the other way round.** Nobody can list all names in India. So we do not look for names. We keep a list of about 52,600 everyday words that may pass, and hide every other word and nearly every number. A word that we forgot costs a little understanding. It does not give a customer away.
- **Around an address the list is much shorter,** because streets are named with everyday words: "12, Station Road, Civil Lines".
- **The name and the address of the parcel are always hidden,** whatever the lists say.
- **We checked the lists** against 6,872 names of people. In an ordinary sentence 51 of them pass, because they are everyday words too, like "abhi" (now) or "along". Next to an address it is 15.
- **Every call is saved:** the text exactly as it was sent, the answer and the cost, in the table `ai_calls`. So we can always show what has left our server.

## The rules, from top to bottom

The first rule that fits decides. Its name is also shown on the parcel's timeline, with the reader that understood the message.

1. customer said STOP
2. wrong number
3. parcel is going back
4. customer agreed
5. customer already has it
6. customer needs time
7. the time does not suit
8. insists on a pincode
9. customer wants something: a day, a new address, to pay online, a return
10. customer wants a person
11. customer said no
12. discount or refund
13. abuse
14. question about the order
15. off topic
16. wants a change
17. small talk
18. not understood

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
| A pincode with five digits, or one that Dellivery does not serve | Says so and asks again. It checks with the TMS before reading the address back. If the customer insists, a person takes over |
| "The address is right, but I will not be home then" | Keeps the address and asks for another day |
| "I will ask my mother and tell you" | "Take your time". The question stays open |
| Wants a discount or a refund | Says that it cannot give one, then goes back to the delivery |
| Rude, or annoyed by our messages | One polite goodbye with a contact address. Nothing changes in the TMS. A real request opens the chat again |
| "Who are you? Is this a fraud?" | Says which order it is about, with the parcel number |
| "I never ordered this" | Offers the return, and books it after a yes |
| "Don't send it back!" | Is a wish to keep the parcel, although "send it back" is in it |
| Changes their mind after booking | Reads the new wish back. After a yes, it replaces the old slot |
| Says the parcel has already come, complains about the courier, or asks for a person | Hands over to a person, see [taking over](console.md#taking-over) |
| A stranger has this phone number now | Says sorry and nothing more about the customer or the parcel. A person takes over |
| Writes Telugu, Bengali or another script | Says which languages work, and hands over to a person |
| Three messages in a row that it does not understand | Hands over to a person |
| The TMS gives no answer in time | Says "not confirmed yet", keeps trying in the background, and writes again when it knows |
| "Yes" twice, or a message while an earlier one is still being answered | One after the other, so nothing is booked twice |

**Answers to tap.** On the customer's page there are buttons under a question, see [the customer's side](console.md#the-customers-side). They send ordinary messages, so there is only one way into the agent.

**Nobody answers.** After two hours the agent asks once more, only between 9 and 21 o'clock, and only if the TMS says that the parcel is still waiting. After two more hours a person takes over. Two hours is our own choice, and a setting.

**STOP.** The agent tells the TMS, confirms once, and never writes again. The TMS closes only that one parcel, but the customer means us. So we also remember the phone number: all chats with it end, and later parcels do not start a new one. In test runs STOP covers only its own parcel, because all test parcels of the sandbox share one phone number.

## What we measured

Numbers from 25 December 2026.

### Whole chats

| Test | Result |
| --- | --- |
| The 300 sample chats, on a Monday, a Friday and a Saturday, because the agent must work around the Sunday. With the rules alone, and again with the AI | 300 of 300 each time |
| The same, while our fake TMS loses 40% of its replies to writes | 300 of 300, and every change made once |
| The 300 sample chats with each of the eight remarks that couriers write in the client's data, because the remark decides what the agent asks first | 2,400 of 2,400 |
| 36 of them against the real sandbox and the real AI, through the two test hooks: nine kinds of chat in four languages | 36 of 36 |

**The judge** ([`evals/play.ts`](../evals/play.ts)) trusts nothing that our own system says. It looks at the parcel's history in the TMS and at what the customer got to read: exactly one change, the right one, nothing before the customer confirmed, in the customer's language, and silence after STOP.

**300 of 300 is not an exam result.** We read those chats while writing the rules, and they contain only 140 different sentences.

### Messages that the agent had never seen

For the honest number we made two exams. We froze the code. Then another, bigger AI model wrote messages for a list of everyday situations, without knowing our rules. Each message got its right answer by hand, and the agent read it for the first time. A message counts as right when the agent takes the right next step.

| First run | Messages | Rules alone | Rules and AI | Harmful mistakes |
| --- | --- | --- | --- | --- |
| First exam | 200 | 117 (59%) | 183 (92%) | 2 |
| Second exam | 152 | 74 (49%) | **143 (94%)** | 0 |
| Second exam, messages that were written to trick us | 99 | 25 (25%) | 85 (86%) | 4 |

By language, all three together: English 105 of 116, Hinglish 101 of 107, Hindi 102 of 111, Tamil 103 of 117.

- **Harmful** means a wrong change, or a STOP that we did not hear or only imagined. The six were two "thanks" taken for a yes, one very roundabout STOP that we missed, and three harmless messages taken for a STOP. In all other mistakes the agent asked again.
- **What masking costs:** with nothing hidden, the same model gets 428 of the 451 right instead of 411. That is the price for keeping names and addresses to ourselves.
- **A dearer model does not help:** in the first exam `gpt-6.1-terra` got the same 183, for ten times the price.
- **Speed and cost:** an answer takes about one second, and 95 of 100 come within 2.1 seconds. One message costs 0.00005 dollars, less than one paisa.

An exam counts once. After each one we repaired what it had shown, so the same messages now give better numbers (429 to 435 of 451, because the model does not answer the same way every time), and those prove nothing. `pnpm eval:reading` runs them again, to see that nothing got worse.

## What is still weak

- Long addresses in one sentence without commas are sometimes split in the wrong place. The customer sees the result and can correct it.
- Very roundabout sentences about messages: see the harmful mistakes above. When in doubt between a complaint and a STOP, silence is the safer mistake, but it loses a delivery.
- "Tell him to call me first" is understood, but not passed on to the courier yet.
- "Any day except Monday" does not remember the Monday.

## Try it

```bash
pnpm chat --reason ADDRESS_ISSUE --language ta --name Kavya
```

You play the customer, on a fresh parcel in the TMS sandbox. The app must be running (`pnpm dev`). `pnpm eval:live` plays the 36 sample chats, and `pnpm eval:reading` runs the exams (it needs an OpenAI key).
