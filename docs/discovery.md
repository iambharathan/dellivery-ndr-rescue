# Discovery note: Dellivery NDR rescue pilot

For Ritu Malhotra, Head of Last-Mile Operations. 24 December 2026.
Based on the client brief, the kick-off call, 2,000 sample failed deliveries, 300 sample chats, and our own tests of the TMS sandbox.

## The problem

About 18% of cash-on-delivery parcels fail on the first attempt. A desk of 40 people phones those customers from a spreadsheet and reaches about 35%, usually after the courier has already marked the parcel for return. Each return costs the brand ₹150 to ₹200.

Most failures can be fixed. In the sample only 13% of customers refused the parcel. The other 87% were not reachable (38%), had an address problem (23%), asked for a later day (14%) or had no cash ready (12%). One short chat can solve these if it comes early enough. **Speed matters more than clever conversation.**

## Who it is for

| Who | What they need |
| --- | --- |
| Customer | The parcel, without a phone call, in English, Hindi, Hinglish or Tamil |
| NDR desk (Fatima) | See every chat, take over any of them, and handle only the cases that need a person |
| Ops head (Ritu) | How many parcels were rescued, how fast, and at what cost |
| TMS team (Karan) | A client that stays under 30 calls a minute and never books twice |
| Courier | One correct entry on the next run. A double booking gets them penalised |
| Brand, legal, finance | No promised discounts, no personal data in AI logs, STOP respected, a cost they can defend |

## Today, and in the pilot

**Today:** attempt fails → spreadsheet → phone call → no answer, or already marked for return → ₹150 to ₹200 lost.

**Pilot:** attempt fails → chat message within 30 minutes that fits the reason → customer picks a slot, fixes the address or pays online → agent reads it back → customer says yes → written to the TMS once → courier sees it. If there is no reply: one reminder, then the desk.

## How we will know it works

| Metric | How we count it | Today | In 4 weeks |
| --- | --- | --- | --- |
| RTO rate | Parcels returned ÷ failed deliveries, pilot brands | 31% | Below 24% |
| Re-attempt success | Parcels delivered ÷ re-attempts we booked | Not known | Above 70% |
| Time to resolve | Median, failed attempt to outcome confirmed in the TMS | Not known | Under 2 hours |
| First contact | Messaged within 30 minutes of the failed attempt | 35%, late | Everyone |
| Cost per rescue | AI and messaging cost ÷ parcels rescued | Not known | Under ₹10 |

**Must stay at zero:** double bookings, messages after STOP, promised refunds or discounts, phone numbers or addresses sent to the AI.

**"Rescued" means the TMS has confirmed a new delivery slot.** Our tests showed that a corrected address or a switch to prepaid books nothing by itself, so the agent always agrees on a slot too.

**Two cautions.** The 31% can hardly be a share of all parcels if only 18% fail at all, so we count it against failed deliveries. Reaching 24% then means 70 fewer returns per 1,000 failed deliveries, worth ₹10,500 to ₹14,000 in freight. And the sandbox never says whether a re-attempt was delivered, so RTO rate and re-attempt success can only be measured in the real pilot. Until then, "rescued" is the early sign.

**For finance:** at ₹10 per rescue, one avoided return pays for at least 15 rescues.

## Scope

**In:** all five failure reasons and four languages; new slot, corrected address with pincode check, switch to prepaid, return if the customer insists; one reminder; STOP; a screen to watch and take over chats; a full history of every parcel.

**Out:** real WhatsApp numbers, because Meta must approve the message templates first (the pilot uses a WhatsApp-style web chat, so the channel can be swapped later); refunds, discounts and free delivery, because nobody may promise them; courier routes, payments and prices, because the TMS and the brands own them.

## Risks

| Risk | What we do about it |
| --- | --- |
| The TMS does the work but its reply is lost, and trying again books twice | Save the change first, send it with a unique key, look at the parcel before sending again. Tested in the sandbox with over half the replies thrown away: 50 of 50 parcels booked exactly once |
| The TMS is slow or down | Try again with pauses, serve customers before background work, hand over to a person after 6 hours |
| The AI misunderstands, or is tricked | The AI only reads messages. Fixed rules decide, fixed texts reply, and nothing is written without a yes |
| Personal data reaches the AI company | Names, numbers and addresses are replaced with placeholders before anything is sent |
| Customers feel spammed | One message and one reminder. STOP works at once |

## Open questions

| Question | For | Until we hear back |
| --- | --- | --- |
| Is the 31% counted against failed deliveries? | Ritu | We assume yes |
| May we message at night? Half of the sample's attempts failed between 9 pm and 9 am | Legal | We follow the brief: 30 minutes, at any hour |
| Does STOP cover the person or one parcel? The TMS stops one parcel at a time | Legal | The person: no more messages to that number |
| 31% of customers have no language on file. How do we open? | Fatima | In the usual language of their postal region (right for 90% of the others), and we say that all four work |

## Week 1

RTO rate moves slowly, because a parcel needs days to be delivered or returned. So we first watch messages sent within 30 minutes, replies by language and reason, chats that end in a confirmed slot, cost per rescue, and mistakes the desk finds by reading 20 chats a day. We suggest leaving 1 in 10 failed deliveries with the desk as today. Without that comparison, nobody can tell the pilot from a good week.
