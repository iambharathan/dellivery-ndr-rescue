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
agent     Dhanyavaad, aapka address save ho gaya hai.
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

The text of a question is written from the same data that a "yes" will send. What the customer reads and what gets booked cannot differ. And half a yes is no yes: "yes, but in the evening", a yes with another date, or a yes next to a single word that nobody understood makes the agent ask again. Whoever then says yes a second time means it, and that counts, unless it contradicts the offer.

A yes-word alone is no yes either. "How do I confirm?" asks, "I will confirm" means later, and "please correct my address" is the opposite. [276 such sentences](../tests/unit/no-wrong-yes.test.ts) are tested on every change, and none may change anything in the TMS.

## The two readers

The rules know the words people use most, in four languages. They are free, instant and always give the same answer. In the 300 sample chats they needed help with 71 of 499 messages.

The AI model (OpenAI `gpt-6-luna`) reads the rest. How far do we trust it?

| | |
| --- | --- |
| STOP | Counts as soon as the rules hear it. The AI is not even asked, so nothing can overrule it |
| Sending a parcel back | Cannot be undone. Both readers must have heard it, and no word may have been hidden from the AI. Otherwise the agent asks again |
| Every other change | Is read back to the customer first, with the exact date or address |
| "Yes" to an address that we have read back | Not enough alone. Names and numbers are hidden from the AI, so it can hear a yes in "It's Brigade Road, not MG Road". What the rules have heard against the address stays, and the agent asks again when a number or a place word is left that nobody has read. [We test this](../tests/unit/address-pieces.test.ts) with an AI that says yes to everything |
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
- **What the AI loses is put back.** In "[W1] [N1], [W2] Tower" it cannot see that the [W1] is "Unit", and sometimes leaves it out. Our own rules read the same address. A part that was hidden from the AI and is missing in its answer [comes back](../src/ai/lost-pieces.ts). What it could see and left out stays out.
- **We checked the lists** against 6,872 names of people. In an ordinary sentence 51 of them pass, because they are everyday words too, like "abhi" (now) or "along". Next to an address it is 15.
- **Every call is saved:** the text exactly as it was sent, the answer and the cost, in the table `ai_calls`. So we can always show what has left our server.

## The rules, from top to bottom

The first rule that fits decides. Its name is also shown on the parcel's timeline, with the reader that understood the message.

1. customer said STOP
2. wrong number
3. parcel is going back
4. says they have paid
5. customer agreed
6. customer already has it
7. customer needs time
8. another time does not suit: "not on Monday", when we have offered tomorrow. Our question stays open
9. the time does not suit
10. insists on a pincode
11. customer wants something: a day, a new address, to pay online, a return
12. customer wants a person
13. there is no landmark
14. customer said no
15. discount or refund
16. abuse
17. question about the order
18. off topic
19. wants a change
20. small talk
21. not understood

Two checks come after every rule. **Does the brand allow it?** A brand can keep address changes, online payment or returns for a person, see [the console](../ARCHITECTURE.md#the-console-and-the-customers-page). What it does not allow is never sent, even if the customer has just said yes to it. **Are we going round in circles?** When the agent has repeated the same question four times without any progress, a person takes over.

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
| "Then deliver to the old address" | Forgets the new address and shows the old one again, together with a day. One yes confirms both. If the new one is in the TMS already, it is changed back |
| "Not in the morning, tomorrow evening please" | The refused time is no wish. It can never be booked, even if the AI reads it as one |
| "Can't you come today?", "I can't do UPI" | Not every "not" is a no. The first is a wish for today, and the second means cash. [One file](../src/agent/nots.ts) settles this before any other rule looks |
| "Tomorrow evening. No, make it Monday" | The last word counts |
| "Not tomorrow", and two messages later "in the evening" | Remembers it: offers Monday evening. A refused time comes back only when the customer names it, or when no other is left |
| "The address is right, but I will not be home then" | Keeps the address and asks for another day |
| "Flat 302", and nothing else | Asks for what is still missing, one thing at a time: the street, the pincode, a landmark. If the courier missed only the house number, it keeps the street on the parcel |
| "No, it's Flat 303", when they see the address | Changes only the flat, and shows the address again |
| "The landmark is wrong" | Asks only for the landmark, and keeps the rest. When the street or two parts are wrong, it asks for the whole address |
| "Sorry, my mistake, 560034" | Takes the pincode. The words beside it never end up in the street |
| A street in another city | Needs its own pincode, and its own landmark. The city always follows the pincode, so the two can never contradict each other |
| "I have moved", and then they ask for a person, get angry, or talk about the payment | Keeps the new address until the TMS has it. Until then it books nothing to the old one. [3,000 random chats](../tests/unit/random-chats.test.ts) check this on every change |
| "There is no landmark here" | Goes on without one, and does not ask for it again |
| "I will ask my mother and tell you" | "Take your time". The question stays open |
| Wants a discount or a refund | Says that it cannot give one, then goes back to the delivery |
| Rude, or annoyed by our messages | One polite goodbye with a contact address. Nothing changes in the TMS. A real request opens the chat again |
| "Who are you? Is this a fraud?" | Says which order it is about, with the parcel number |
| "I have already paid" | For us it is cash on delivery, so a person looks it up. After our own payment link it is no surprise, and the chat goes on |
| "I never ordered this" | Offers the return, and books it after a yes |
| "I refused it by mistake" | Wants the parcel. "I ordered it by mistake" does not |
| "Don't send it back!" | Is a wish to keep the parcel, although "send it back" is in it |
| Changes their mind after booking | Reads the new wish back. After a yes, it replaces the old slot |
| Says the parcel has already come, complains about the courier, or asks for a person | Hands over to a person, see [the console](../ARCHITECTURE.md#the-console-and-the-customers-page) |
| A stranger has this phone number now | Says sorry and nothing more about the customer or the parcel. A person takes over |
| Writes Telugu, Bengali or another script | Says which languages work, and hands over to a person |
| Three messages in a row that it does not understand | Hands over to a person |
| The TMS gives no answer in time | Says "not confirmed yet", keeps trying in the background, and writes again when it knows |
| "Yes" twice, or a message while an earlier one is still being answered | One after the other, so nothing is booked twice |

**Answers to tap.** On the customer's page there are buttons under a question. They send ordinary messages, so there is only one way into the agent.

**Nobody answers.** After two hours the agent asks once more, only between 9 and 21 o'clock, and only if the TMS says that the parcel is still waiting. After two more hours a person takes over, who can let the agent call. Two hours is our own choice, and a setting.

**STOP.** The agent tells the TMS, confirms once, and never writes again. The TMS closes only that one parcel, but the customer means us. So we also remember the phone number: all chats with it end, and later parcels do not start a new one. In test runs STOP covers only its own parcel, because all test parcels of the sandbox share one phone number.

## How well does it work?

| | First run |
| --- | --- |
| The client's 300 sample chats, judged by what the TMS shows | 300 of 300 |
| 169 whole chats with customers who are played by a second AI, each with their own wish and manner | 162 (96%) |
| A change in the TMS that nobody wanted, in all these chats | 0 |
| 451 single messages that it had never seen, a quarter of them written to trick it | 411 (91%) |
| 289 chats of our own, with the AI switched off | 255 (88%) |

How we test and what a rescue costs: [How good is it, and what does it cost?](accuracy.md)

## Known limits

- Long addresses in one sentence without commas are sometimes split in the wrong place. The customer sees the result before anything is saved, and can correct it.
- A STOP in very roundabout words can be missed, and a complaint about our messages can be taken for a STOP. In doubt the agent is silent, because that is the safer mistake.
- "Tell him to call me first" is understood, but not passed on to the courier yet.

To try it, open the [start page of the live site](https://dellivery-rescue.vercel.app) and be the customer.
