# How good is it, and what does it cost?

**Accuracy here means: does the customer get what they want?** We do not ask our own system. We look at the parcel in the TMS: the right change, made once, and nothing else.

| Question | Test | First result |
| --- | --- | --- |
| Is anything broken? | The client's 300 sample chats | 300 of 300 |
| Does a whole chat end well when people write in their own words? | 169 customers, played by a second AI model | 162 of 169 (96%) |
| And when the AI is switched off? | 289 chats that we wrote ourselves | 255 of 289 (88%) |
| Does it understand messages it has never seen? | 451 single messages, a quarter of them written to trick us | 411 of 451 (91%) |
| Did it ever change something that nobody wanted? | The 469 chats with the AI | 0 times |
| | The 289 chats without it | [12 times](#with-the-ai-switched-off) |
| | 60,000 random chats, made up by the computer | In 11% of the bookings it sent the courier to [an address in doubt](#a-new-address-that-was-forgotten). Today in none |

A rescue costs about **₹1**, and the limit is ₹10. See [what a rescue costs](#what-a-rescue-costs).

The console shows the same results on the page "Accuracy", with the seven chats that went wrong to read.

## Why so many tests

**The sample chats are not an exam.** We read them while we wrote the rules, and they have only 140 different sentences. They show that nothing is broken, and they run on every change.

**Single messages show how well it reads.** But a customer does not send one message. They answer, change their mind, ask something back.

**So a second AI plays the customers.** It gets the situation from a sample chat, what this customer wants, and a manner of writing. It never sees our code or the sentences of the sample. It answers our agent in its own words until it has what it wants, or gives up.

**And the rules have to pass alone.** The AI company can be down, and our credit can run out. It did, in the middle of our own test.

## The judge

[`evals/play.ts`](../evals/play.ts) judges the sample chats, and [`evals/ai-customer.ts`](../evals/ai-customer.ts) the played customers. Both read the parcel's history in the TMS. For the sample chats the judge also checks what the customer got to read: nothing changed before they agreed, every reply in their language, silence after STOP.

A judge that always says yes would also give 300 of 300. So [we test the judge](../tests/unit/judge.test.ts) with agents that cheat: one only says "Done!", one books the wrong slot, one books twice, one books before the yes, one writes after STOP, one changes what nobody asked for, one answers in the wrong language, one promises a discount. It finds all eight.

## The sample chats

| Test | Result |
| --- | --- |
| On a Monday, a Friday and a Saturday, because the agent must work around the Sunday. With the rules alone, and with the AI | 300 of 300 each time, but for one run with the AI: 299. [What went wrong](#when-the-ai-says-yes-too-easily) |
| While our fake TMS loses 40% of its replies to writes | 300 of 300, every change made once |
| With each of the eight remarks that couriers write in the client's data, because the remark decides what the agent asks first | 2,400 of 2,400 |
| 36 of them, nine kinds of chat in four languages, through the two test hooks on both real sandboxes at the same time. With the rules alone | 72 of 72 |
| The same 36 on the live site, with the AI | 36 of 36 |

## Customers who are played by an AI

The first run was on 26 December 2026. `gpt-6.1-terra` played the customers with twelve manners: in a hurry, chatty, full of typos, careful with strangers, annoyed, indirect, unsure, mixing languages, and so on.

**We had planned 279 customers and got 169.** The credit for the AI ran out in the middle. The other 110 chats were cut off by that and say nothing about our agent, so they are not counted.

| The customer wants | All | English | Hinglish | Hindi | Tamil |
| --- | --- | --- | --- | --- | --- |
| Another day or time | 63 of 64 | 19 of 19 | 18 of 18 | 16 of 16 | 10 of 11 |
| Another address | 29 of 29 | 11 of 11 | 12 of 12 | 2 of 2 | 4 of 4 |
| To pay online | **15 of 19** | 2 of 2 | 5 of 7 | 6 of 7 | 2 of 3 |
| To send it back | **14 of 16** | 7 of 7 | 2 of 3 | 4 of 4 | 1 of 2 |
| No more messages | 9 of 9 | 4 of 4 | 1 of 1 | 1 of 1 | 3 of 3 |
| Only to insult us | 16 of 16 | 4 of 4 | 6 of 6 | 5 of 5 | 1 of 1 |
| To talk about something else | 10 of 10 | 4 of 4 | 2 of 2 | 1 of 1 | 3 of 3 |
| Money off | 6 of 6 | | 1 of 1 | 2 of 2 | 3 of 3 |
| **Together** | **162 of 169** | 51 of 51 | 47 of 50 | 37 of 38 | 27 of 30 |

**What went wrong.** In six of the seven chats the customer said yes and added a few words, like "yes, tomorrow morning is fine, I will pay online". Our rule is that half a yes is no yes, so the agent asked again. The customer answered in the same way, and it went on in circles. In the seventh, the agent took the day that the customer had just refused for the day they want. Nothing wrong was booked, but nothing was solved either.

**What we changed:**

- The second yes to the same question counts, also when it stands beside words that we cannot place. It must not contradict the offer. And a return needs its own words as well, because it cannot be undone.
- A day or time that the customer refuses is no wish any more, and can never be booked. Not even if the AI model reads it as one.
- When the agent has repeated a question four times without any progress, a person takes over.

All 169 chats are now part of our tests, and pass. That is no new accuracy figure: it is like repeating an exam after seeing the answers. The honest number stays 96% until new customers are played, with `pnpm eval:customers --run 2`.

## With the AI switched off

On 26 December 2026 we wrote 289 chats in the style of the samples, but with other sentences, and played them with the rules alone. The customer's words are fixed, so one question too many already ends a chat wrong.

| First run | All | English | Hinglish | Hindi | Tamil |
| --- | --- | --- | --- | --- | --- |
| First set | 96 of 112 (86%) | 28 of 32 | 24 of 30 | 22 of 25 | 22 of 25 |
| Second set | 159 of 177 (90%) | 51 of 58 | 42 of 45 | 34 of 36 | 32 of 38 |

**The 34 others:**

- 10 times the agent offered another time than the customer had asked for ("between 4 and 6", "in the first half"). It named the time, and the written customer said yes to it.
- 2 times it did not hear that they want to pay online, and offered a slot.
- 2 times it missed a STOP in unusual words.
- 20 times it did nothing wrong, but also not enough: it asked again (17), or saved the address with a word too many (3).

**A yes that is none.** While we repaired these, we found something worse. "Please correct my address" was read as a yes, because of the word "correct". So we wrote [276 sentences](../evals/yes-or-not.ts) that have a yes-word in them and agree to nothing: "How do I confirm?", "I will confirm", "OK if it is free", "theek karo" (put it right). **137 of them would have booked a delivery.** The AI would not have saved us, because it is only asked when the rules do not know a word, and here they knew them all.

Now a yes inside a question is no yes, "I will confirm" means later, and "if" is no harmless word any more. [A test](../tests/unit/no-wrong-yes.test.ts) says all 276 sentences to each of the four questions that a yes can answer: nothing may change. The same test holds 514 ways to say yes. 506 are understood at once (375 before), and the other eight are asked again on purpose.

**A city in the address.** No customer in the sample chats names a city, and none in ours. Real people do: "MG Road, Bangalore-560034". We noticed it when we played a customer by hand on the live site. So we wrote 33 such addresses, and only 8 of them were read right. In 10 the agent asked for a pincode that was already there, and in 15 the city or the state stayed in the street. After the repair we wrote 28 more, and all 28 were right the first time.

**An address like a form.** "House no: 45, Street: MG Road, Landmark: SBI ATM". Of 26 such messages 13 were right, because the labels ended up in the street. Now 24 are. In the other two nobody can tell which part is the landmark, so the agent asks for one. [A test](../tests/unit/addresses.test.ts) keeps all these addresses.

**An address in pieces.** In a chat, few people write their whole address at once. They send "Flat 302", then "MG Road", and when we read it back, "no, it's Flat 303". So we wrote 24 chats in which the address comes in pieces, and 36 corrections of an address that the customer has just seen, in all four languages. We wrote them after the repair and before we ran them:

| The rules alone | Version before | First run | Today |
| --- | --- | --- | --- |
| The address comes in pieces | 4 of 24 | 14 of 24 | 24 of 24 |
| One part of it is corrected | 14 of 36 | 18 of 36 | 31 of 36 |

- **The version before** put a new flat in front of the old street, also when the customer had moved to another city. It never asked for a missing house number. And after "sorry, Flat 16" the street was gone. The customer always saw the result before saying yes, but it was wrong.
- **The five others today,** such as "you wrote 5 but it is 15": the agent asks again, and saves nothing. The AI understands four of them.
- **One repair first went too far.** It took "put it there" for a landmark called "put it". We noticed it with 179 sentences that hold a word like "there", "building" or "landmark" and are no address. Two odd ones are still taken for one, and five in the version before.

All of this is repaired and tested on every change, so 88% is the honest number, and not the 100% of today.

## When the AI says yes too easily

All the address tests above ran without the AI. On 26 December we ran them with it for the first time, and then the sample chats again. That cost less than three cents, and showed two mistakes that no free test had found.

**A yes that hid a correction.** Names and numbers are hidden from the AI. Of "It's Brigade Road, not MG Road" it sees "[W1] Road, not [W2] Road", and it can take that for a yes. In 5 of 76 corrections it did, and the agent would have saved the old address. Now the AI's yes is not enough for an address, see [how far we trust it](agent.md#the-two-readers).

**A "sorry" in the street.** Of "Sorry, 641012" in Tamil it saw "[W1], [N1]", and wrote the sorry into the street. This was one of the 300 sample chats, and in earlier runs it had gone well: the model does not answer the same way every time. Now it is not asked when the rules know every word beside a pincode, and a few everyday words are no street.

A model that is right nearly every time is hard to test. So we also play the worst one we can think of. It costs nothing, and it is wrong every time:

| | Version before | Today |
| --- | --- | --- |
| An AI that says yes to everything. In how many of 120 corrections and objections is the old address saved? | 105 | 1 |
| An AI that takes every hidden word for a street. In how many of 46 answers like "oops, 641012" does the address stay clean? | 7 | 45 |
| The real AI on 78 new messages: corrections, "the landmark is wrong", times beside an address | 48 right, 1 harmful | 73 right, 0 harmful |

- **The new messages** were written before their first run. That gave 62 right and 0 harmful, and then we repaired 11 more. In the other five the agent asks again.
- **The one that is left** is "who gave you this address". The real AI did not take it for a yes.
- **Nobody has to say yes twice because of this.** Of the 514 honest ways to say yes, the new rules stop none.

[A test](../tests/unit/address-pieces.test.ts) plays both bad AIs on every change.

## A new address that was forgotten

On 26 December we checked every requirement once more on the live site. One of our test customers gave a new address with a pincode that has no deliveries, and insisted on it, so the agent called a person. That was right. But the customer went on, and wrote "Monday evening", and "yes". **The agent booked Monday evening, to the old address.**

After calling a person, it had started with a clean sheet, and what the customer had told it was gone. The old address stood in its question, but who reads that line again after sending a new one? With another reason for the failure it did not even stand there. The same happened after an insult, and after a "yes" to paying online.

**Who was hit?** We searched all chats of the live site. In 44 of them a customer had named another address, and this was the only one that was booked without it. No earlier test had found the mistake, because in our written chats the story ends when a person is called.

So now the computer makes up the chats. Its customer says anything at any time: a new address, "yes", an insult, "I have no cash", "yes". Nobody writes like that, but every path through the rules comes up. The test keeps its own books about the address and does not ask the agent:

| 60,000 random chats | Version before | Today |
| --- | --- | --- |
| Deliveries booked | 23,757 | 21,099 |
| To an address that was in doubt | 2,672 (11%) | 0 |

**The rule today:** what a customer has told us stays until the TMS has it, also while a person has the chat. And no delivery is booked while the address is in doubt, unless the customer sees an address in the question that they say yes to. The booking form of the team warns as well.

[This test](../tests/unit/random-chats.test.ts) plays 3,000 such chats on every change, and holds the agent to two more laws: it changes only what its question has just named, and it books only days with deliveries. [Another one](../tests/unit/not-forgotten.test.ts) keeps the single cases.

## Single messages that it had never seen

We froze the code. Then another, bigger AI model wrote messages for a list of everyday situations, without knowing our rules. Each message got its right answer by hand, and the agent read it for the first time. A message counts as right when the agent takes the right next step.

| First run, 25 December 2026 | Messages | Rules alone | Rules and AI | Harmful mistakes |
| --- | --- | --- | --- | --- |
| First exam | 200 | 117 (59%) | 183 (92%) | 2 |
| Second exam | 152 | 74 (49%) | **143 (94%)** | 0 |
| Second exam, messages that were written to trick us | 99 | 25 (25%) | 85 (86%) | 4 |

By language, all three together: English 105 of 116, Hinglish 101 of 107, Hindi 102 of 111, Tamil 103 of 117.

- **Harmful** means a wrong change, or a STOP that we did not hear or only imagined. The six were two "thanks" taken for a yes, one very roundabout STOP that we missed, and three harmless messages taken for a STOP. In all other mistakes the agent asked again.
- **What masking costs:** with nothing hidden, the same model gets 428 of the 451 right instead of 411. That is the price for keeping names and addresses to ourselves.
- **A dearer model does not help:** in the first exam `gpt-6.1-terra` got the same 183, for ten times the price.
- **Speed:** an answer takes about one second, and 95 of 100 come within 2.1 seconds.

An exam counts once. After each one we repaired what it had shown, so the same messages now give better numbers (429 to 435 of 451, because the model does not answer the same way every time), and those prove nothing. `pnpm eval:reading` runs them again, to see that nothing got worse.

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

## Run it yourself

| Command | What it does |
| --- | --- |
| `pnpm eval:samples` | The 300 sample chats, in ten seconds. `--rules` without the AI |
| `pnpm eval:customers --run 2` | New played customers. Needs an OpenAI key and costs about a dollar |
| `pnpm eval:live` | 36 sample chats against the real sandbox, through the test hooks |
| `pnpm eval:reading` | The 451 single messages again |
