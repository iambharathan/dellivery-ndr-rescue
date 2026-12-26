# The console and the customer's chat

The desk works together with the agent. People see every conversation while it happens, step in where a person helps, and give the chat back.

## What the team sees

**The list** has every conversation in one of five tabs: needs a person, with a person, with the agent, solved, ended. Under "Needs a person", whoever has waited longest comes first, and a red number in the menu counts them from every page. There are filters for reason, language, brand and source, and a search for the AWB, the name or the last digits of the phone number.

**A conversation** shows the chat on the left and what a person can do on the right. Under each message of the customer stands what the agent understood, and which rule decided. The agent's Hindi and Tamil messages can be shown with their English version. That is no translation: every text of the agent exists in all four languages, filled in with the same data.

**The full timeline** of a parcel has everything: the failed attempt, each message, each call to the TMS with its reply or its silence, and every click of the team.

**The numbers** are explained [below](#how-we-count). **Accuracy** shows how often the agent gets it right in our tests, with the chats that went wrong, see [the accuracy report](accuracy.md). **Brands** has the [settings per brand](#settings-per-brand). **Health** says [whether everything is running](#is-everything-running).

## Taking over

Either the agent writes or a person does, never both.

| | What happens |
| --- | --- |
| Take over | The agent finishes the answer it has begun, then it is silent. Its open question is off the table, so a "yes" now answers the person |
| While a person has the chat | The agent reads along. It shows what the customer wants, suggests an answer in their language, and fills the day or the address into the forms. The booking form says where the courier will go, and warns when the customer has given another address. STOP works as always |
| Write | In your own words, or with ready-made sentences in the customer's language. If it sounds like a discount or a refund, the console asks again before it sends it |
| Change something | Book a slot, correct the address, switch to online payment, send it back, stop all messages. Each goes the same way as a customer's "yes": saved first, sent with a key, checked in the TMS. A double click books once. The customer gets the confirmation in their own language |
| Give it back | The console shows beforehand what the agent will write next |
| Close it with a note | For everything that was solved in another way, for example on the phone |
| Go home without a word | After an hour (ten minutes if it is solved) the chat goes back to the agent. If the customer still waits for an answer, it goes to "Needs a person" |

**When the TMS never answers.** After six hours without a clear answer nobody knows whether a change was made. The chat then shows a red box with two buttons, and both look at the parcel in the TMS first. "Check and try again" sends the change only if it is not there. "Give up on it" frees the parcel only if the TMS shows that it is not there.

**Test runs are protected.** Chats that come in over the test hooks can be watched live, but nobody can step in before the run has been quiet for a minute.

## The agent can call

Some people do not read chats. When a customer does not answer, the team can let the agent call them, with one click under the chat. It rings on the customer's page, like a call on WhatsApp. Then the agent says who it is, asks its question, and names the keys that answer it:

> "Hello Priya, this is an automatic call from Dellivery, about your boAt order. Shall we deliver it tomorrow, Saturday 26 December, in the evening? For yes, press 1. For another time, press 2. To talk to a person, press 9. To get no more messages, press 7."

- **It is the same chat, read aloud.** A key sends the words of a button as an ordinary message. So the rules, the exactly-once writes and the timeline work as always, and a call can do nothing that the chat cannot. A test plays every call with up to three answers, for every kind of failure and in all four languages.
- **A person starts it, once per chat,** between 9 and 21 o'clock. The head of operations said: "One reminder. Then it comes to my team. We don't spam." Before it rings, we look into the TMS, because the parcel may be settled already.
- **Keys, not speech.** To understand a voice we would have to send it to another company. And a word that is heard wrongly is a wrong delivery. A key is always clear.
- **Nobody can press an address.** If the agent needs one, it asks for it in the chat and says goodbye.
- **The voice comes from the customer's device.** We use only voices that are installed there. The others send each sentence, with the name and the address in it, to the maker of the browser. If there is none for the language, the words on the screen are enough.
- **STOP is always one of the keys.** The agent confirms it, says goodbye, and never comes back.
- **Taking over ends the call.** From then on a person writes in the chat.

**What it is not:** a phone line. It rings only while the customer's page is open. For a real one we need a phone company such as Exotel or Twilio. It would ask our server what to say and which keys there are, and both come from the same code as today. Its price would then be part of the cost per rescue.

To hear it, choose "Let the agent call you" while you are [the customer](#the-customers-side).

## Settings per brand

Each brand has its own idea of how somebody should write in its name. The page "Brands" shows them with an example that changes while you choose.

| Setting | Choices | What it does |
| --- | --- | --- |
| Tone | Friendly, formal, casual | Changes the greeting, the reminder and the good news, in all four languages. Questions stay the same for everybody, because a "yes" depends on them |
| What the agent may do without a person | Correct the address, switch to online payment, send the parcel back | If it may not, it still collects everything, for example the whole new address. Then a person decides, with the form already filled in. For online payment it says that this order can only be paid in cash |
| Languages it writes | At least one of the four | It still reads all four, and answers in the nearest language that is allowed |

- **Two things no brand can switch off:** a new delivery slot, because that is what the agent is for, and STOP.
- **No free text.** A brand that could write its own sentences could also write a promise, and nobody may promise money.
- **It counts at once,** from the next message on, also in chats that have begun. If a brand no longer allows something that we have just offered, a "yes" to it goes to a person.
- **Test runs over the hooks always use the standard settings.** Every reviewer can log in to this console, and nobody should be able to break a test from there.
- Beside each parcel, the console shows what is different from the standard. The page says who changed it last, and has a button back to the standard.

## The customer's side

The page looks like WhatsApp. A real WhatsApp number needs message templates that Meta has approved, so the pilot uses this page. The agent does not know which channel it speaks through.

- **The link is the login.** It carries the parcel and our signature, so nobody can turn it into the link of another parcel. The page shows the chat and nothing else: no address, no phone number, no names of our staff.
- **Answers to tap.** Under a question there are buttons: yes, another time, or the days and times that can be booked. A tap sends an ordinary message, so it can do nothing that typing cannot. A test plays every button for every day of a year.
- **Sent twice, read once.** Each message gets an id on the phone. If the network loses our answer and the phone sends the "yes" again, we know it already. It does not agree to the next question by accident.
- **Not too many.** Thirty messages in ten minutes for one parcel.

**Be the customer.** The start page makes a fresh parcel in the TMS sandbox whose delivery has just failed. The visitor answers the agent on the phone, sees the timeline beside it, and can let the agent call.

## Is everything running?

The site works alone for weeks, so it has to say when a part of it stops. A red line then stands on every page of the console, and it comes by itself on pages that are open:

| When | The red line says |
| --- | --- |
| The background job has not run for 5 minutes | Nobody new is contacted, and nobody is reminded |
| The TMS has not answered the last 10 calls | We go on trying, and customers read "not confirmed yet" |
| The TMS answers questions, but our last 10 attempts to change something have failed | The same. This happened to the sandbox on 26 December 2026 |
| The TMS no longer accepts our key | We cannot see new failed deliveries or change anything |
| A change has waited for the TMS for 30 minutes | How many there are |

If the AI does not answer, there is only a note on the page "Health", because the agent can work without it. The page also counts the last 24 hours: how often the job ran and what it did, how many calls the TMS answered, and how many lost replies we found on the parcel.

**For machines:** `/api/health` answers with the code 503 when the database is gone or the background job has stopped. An uptime service can watch it and call somebody. We have not connected one yet.

## Live, and still cheap

An open page asks every four seconds for one short text, its pulse: the number of the last event and the time of the last change. Only when that is different, the page loads again. It stops in a hidden tab, and ten minutes after the last touch or movement.

We could have pushed the news to the browser instead. That needs one more service or a server that never sleeps, and a desk does not notice four seconds.

## How we count

The numbers come from what the TMS has confirmed, not from what a chat says about itself. They are on the page together with these definitions.

| Number | Definition |
| --- | --- |
| Contacted | Failed deliveries whose customer got a message from us. One failure counts once, however often its chat was started |
| Resolved | The TMS has confirmed a new delivery slot or a return, because of this chat |
| Rescued % | The TMS has confirmed a new delivery slot, as a share of everybody contacted. If the customer changes their mind and sends the parcel back, it is not rescued |
| Time to resolve | Median, from the failed attempt to the confirmation by the TMS |
| First contact | Median, from the failed attempt to our first message, and the share within 30 minutes |
| By the agent alone | Resolved without anybody from the team in the chat |
| Cost per rescue | What all our messages and all readings of the AI have cost, divided by the rescued parcels. Those who never answer are counted in. See [what a rescue costs](accuracy.md#what-a-rescue-costs) |

**When does the clock start?** With the failed attempt. Two cases are different. If the attempt failed before the agent was connected to that TMS account, the clock starts with the connection. In test runs over the hooks it starts with our first message, because testers pick old failures.

A new address or a switch to online payment alone is **not** counted as resolved. The TMS books nothing by itself, so nobody would come.

## Who answers in the live console?

No real customers. The parcels come from the TMS sandbox, and nobody lives there. So there are three kinds of chats, and the console says for each one which it is: test runs over the hooks, visitors who play the customer, and the feed of our own sandbox account.

For the feed, `pnpm customers` lets the sample customers of the client's pilot pack answer: each chat gets one with the same reason and language. Only their words come from the pack. What the agent makes of them and what the TMS then confirms is real, and a line in the timeline says that a script answers for this customer.

## What is not there

- **Roles.** Everybody who can log in can do everything. The timeline says who did what.
- **A sound or a message** when a customer needs a person. There is the red number in the menu.
- **Notes for the courier.** The agent understands "call me first", but does not pass it on yet.
