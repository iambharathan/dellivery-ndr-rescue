import { describe, expect, it } from "vitest";
import { openChat } from "@/agent/decide";
import { read } from "@/agent/read";
import type { Facts } from "@/agent/state";
import type { ParcelState } from "@/tms/types";
import { judgeGoal } from "../../evals/ai-customer";
import { CUSTOMER_RUN } from "../../evals/report";
import { loadSamples } from "../../evals/samples";
import { PureChat } from "../support/pure-chat";

/**
 * An AI model has played our customers, each with a goal and a manner of its own (evals/ai-customer.ts). Here is what
 * we have learned from the chats that went wrong. The rules must get all of it right without any help.
 */

const NO_CASH = { reasonCode: "COD_NOT_READY", courierRemark: "Customer did not have cash" };
const REFUSED = { reasonCode: "CUSTOMER_REFUSED", courierRemark: "Refused at door" };
const TOMORROW = "2026-12-26";

const say = (messages: string[], facts: Partial<Facts> = {}) => messages.reduce((chat, text) => chat.say(text), new PureChat(facts));
const actions = (chat: PureChat) => chat.sent.map(({ action }) => action);

describe("the first run, played again", () => {
  const { chats, today, asked, cutOff } = CUSTOMER_RUN;
  const samples = new Map(loadSamples().map((sample) => [sample.conversation_id, sample]));

  it("is kept as it was, with the chats that failed", () => {
    expect([asked, cutOff, chats.length]).toEqual([279, 110, 169]);
    expect(chats.filter(({ problems }) => problems.length > 0)).toHaveLength(7);
  });

  // The customer says the same words again, whatever our agent answers now.
  it.each(chats.map((one) => [`${one.sample}, ${one.action} (${one.language})`, one] as const))("%s", (_, { sample: id, chat: lines }) => {
    const sample = samples.get(id)!;
    const now = new Date(`${today}T11:00:00+05:30`);
    const chat = new PureChat({ reasonCode: sample.reason_code, customerName: "Asha Rao", brand: "Wakefit", items: ["Kurta"], amount: 399, failedAt: now }, sample.language);
    chat.now = now;
    chat.last = openChat(chat.facts, now);
    for (const line of lines) {
      if (line.startsWith("customer: ") && chat.last.status !== "opted_out") chat.say(line.slice("customer: ".length));
    }
    expect(judgeGoal(sample, asTheTmsSeesIt(chat), today)).toEqual([]);
  });

  function asTheTmsSeesIt({ facts, sent }: PureChat): ParcelState {
    const events = { reattempt: "REATTEMPT_SCHEDULED", address: "ADDRESS_UPDATED", prepaid: "PAYMENT_LINK_SENT", rto: "RTO_CONFIRMED", opt_out: "CUSTOMER_OPTED_OUT" };
    return {
      status: facts.isReturning ? "RTO_CONFIRMED" : facts.booked ? "REATTEMPT_SCHEDULED" : "NDR",
      nextAttempt: facts.booked,
      address: facts.address,
      optedOut: sent.some(({ action }) => action === "opt_out"),
      timeline: sent.map(({ action }) => ({ event: events[action] })),
    } as unknown as ParcelState;
  }
});

describe("a yes that says a little more", () => {
  it.each([
    ["en", "I'd like to pay online", "yes", "Yes, tomorrow morning is fine, I will pay online."],
    ["hinglish", "online payment karna hai", "HAAN", "HAAN, kal subah theek hai, main online payment kar dungi."],
    ["hi", "ऑनलाइन पेमेंट करना है", "हाँ", "हाँ, कल सुबह ठीक है। मैं ऑनलाइन भुगतान कर दूँगी।"],
    ["ta", "ஆன்லைன்ல கட்டிக்கலாமா", "ஆம்", "ஆம், நாளை காலை சரிதான். லிங்க் மூலம் பணம் கட்டிடுறேன்."],
  ])("books the delivery, also when they come back to the payment (%s)", (_, wish, yes, last) => {
    const chat = say([wish, yes], NO_CASH);
    expect(actions(chat)).toEqual(["prepaid"]);
    expect(actions(chat.say(last))).toEqual(["prepaid", "reattempt"]);
  });

  it("agrees to pay online because there is no cash", () => {
    expect(actions(say(["HAAN, bilkul sahi hai, ghar pe cash nahi hai."], NO_CASH))).toEqual(["prepaid"]);
  });

  it.each(["How long will that take? Yes, please go ahead.", "HAAN, theek hai", "பேமெண்ட் லிங்க் எப்போ வரும்? ஆம், ஆன்லைன்ல கட்டிக்கிறேன்."])("a question, and then a clear yes: %s", (text) => {
    expect(actions(say([text], NO_CASH))).toEqual(["prepaid"]);
  });

  it.each(["who won the match today? yes", "Yes? Who is this?", "Yes, who is this?", "ஆமா என் பார்சல் தான், எப்ப வருவீங்க", "Why not in the morning? yes"])(
    "but not every yes near a question: %s",
    (text) => expect(say([text]).sent).toEqual([]),
  );

  it.each([
    ["en", "ok, tomorrow another day of waiting"],
    ["hinglish", "haan ji, bitiya ghar par milegi"],
    ["ta", "ஆம், என் தங்கச்சி வாங்கிப்பா"],
  ])("counts the second time, when we have asked the same thing twice (%s)", (_, unclear) => {
    const chat = say([unclear.replace(/^ok,/, "yes,")]);
    expect(chat.sent).toEqual([]);
    expect(chat.last.state.again).toEqual({ times: 1, heardYes: true });
    expect(chat.say(unclear.replace(/^ok,/, "yes,")).sent).toEqual([{ action: "reattempt", date: TOMORROW, slot: "evening" }]);
  });

  it("but never for a return: that cannot be undone, so they must say it themselves", () => {
    const chat = say(["send it back", "yes, bitiya ghar par milegi", "yes, bitiya ghar par milegi"], REFUSED);
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "rto" }] });
    expect(chat.sent).toEqual([]);
    expect(actions(chat.say("yes, bitiya says send it back"))).toEqual(["rto"]);
  });

  it.each([
    ["ஆம், திருப்பி அனுப்பிடுங்க. வேற இடத்தில் வாங்கியாச்சு."],
    ["Parcel wapas kab tak pahunchega? HAAN, delivery cancel karke wapas bhej do."],
    ["हाँ, वापस भेज दीजिए। अब दोबारा डिलीवरी नहीं चाहिए।"],
    ["YES, please send it back. I've already bought it elsewhere."],
  ])("confirms a return in their own words: %s", (text) => {
    expect(actions(say(["parcel wapas le jao", text], REFUSED))).toEqual(["rto"]);
  });

  it.each(["ok, tomorrow evening", "சரி, நாளை மாலை கொண்டு வாங்க", "theek hai, kal shaam ko bhej do", "ठीक है, कल शाम"])("an ok with the time we have offered is a yes: %s", (text) => {
    expect(say([text]).sent).toEqual([{ action: "reattempt", date: TOMORROW, slot: "evening" }]);
  });

  it.each(["ok, tomorrow morning", "tomorrow evening ok?", "kal shaam theek hai kya?", "ok, but tomorrow evening nobody is home"])("and with another time, or as a question, it is none: %s", (text) => {
    expect(say([text]).sent).toEqual([]);
  });
});

describe("no chat goes round in circles", () => {
  it("a person takes over when the same question has brought nothing five times", () => {
    const chat = new PureChat();
    for (let i = 0; i < 4; i++) chat.say("who won the match?");
    expect(chat.last.status).toBe("open");
    chat.say("who won the match?");
    expect(chat.last).toMatchObject({ rule: "going round in circles", status: "needs_human" });
  });

  it("a wish of their own is a step forward, even if it is the time that we have offered", () => {
    const chat = new PureChat();
    for (let i = 0; i < 4; i++) chat.say("who won the match?");
    expect(chat.say("tomorrow evening").last.status).toBe("open");
    expect(chat.say("yes").sent).toHaveLength(1);
  });

  it("a missing landmark does not stop a delivery", () => {
    const chat = say(["The address is wrong. It is Flat 302, Shanti Apartments, Sector 21, 400021"]);
    expect(chat.last.state.question).toEqual({ ask: "landmark" });
    chat.say("yes, that is right");
    expect(chat.last.state.question).toEqual({ ask: "landmark" });
    chat.say("tomorrow morning please");
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "address", landmark: null }, { action: "reattempt", slot: "morning" }] });
    expect(actions(chat.say("yes"))).toEqual(["address", "reattempt"]);
  });
});

/** What the message asks for: "+1 evening", "Tue morning", "29/12 evening". */
function wish(text: string): string {
  const { day, slot } = read(text);
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const name = !day ? "-" : day.kind === "in_days" ? `+${day.days}` : day.kind === "weekday" ? WEEKDAYS[day.weekday] : day.kind === "date" ? `${day.day}/${day.month}` : "later";
  return `${name} ${slot ?? "-"}`;
}

describe("a time that does not suit them is no wish", () => {
  it.each([
    ["Please deliver tomorrow evening. I won't be available in the morning.", "+1 evening"],
    ["Please deliver it on 29 December in the afternoon. I cannot receive it in the morning.", "29/12 afternoon"],
    ["I am not available in the morning, evening please", "- evening"],
    ["Nobody will be home in the morning, come in the afternoon", "- afternoon"],
    ["Monday won't work for me, Tuesday evening is fine", "Tue evening"],
    ["Tomorrow I am busy, come on Monday", "Mon -"],
    ["I will not be able to take it on Monday, please send it on Wednesday morning", "Wed morning"],
    ["Not on Tuesday morning, come in the evening", "Tue evening"],
    ["please don't deliver on 30 December, 31 December morning is ok", "31/12 morning"],
    ["Not home till 5, come after that", "- evening"],
    ["subah main nahi le paungi, shaam ko bhej do", "- evening"],
    ["kal subah nahi, shaam ko", "+1 evening"],
    ["kal koi ghar pe nahi rahega, parso bhejo", "+2 -"],
    ["shaam ko ghar pe koi nahi hota, subah aao", "- morning"],
    ["5 baje tak busy rahunga, uske baad aana", "- evening"],
    ["मुझे पार्सल 29 दिसंबर को दोपहर में चाहिए, सुबह मैं नहीं ले पाऊँगी।", "29/12 afternoon"],
    ["सोमवार मुश्किल है, मंगलवार शाम ठीक है", "Tue evening"],
    ["31 दिसंबर को नहीं, 30 दिसंबर को सुबह", "30/12 morning"],
    ["காலையில முடியாது, டிசம்பர் 29 மாலைதான் வாங்கிக்க முடியும், அப்போ கொண்டு வாங்க.", "29/12 evening"],
    ["டிசம்பர் 31 முடியாது, டிசம்பர் 29 மாலைதான்", "29/12 evening"],
    ["வேண்டாம், புதன்கிழமை மாலைதான் வாங்க முடியும்.", "Wed evening"],
    ["நாளைக்கு வீட்டுல யாரும் இருக்க மாட்டாங்க, புதன்கிழமை காலை வாங்க", "Wed morning"],
    ["naalaiku kaalaila mudiyathu, saayangalam vaanga", "+1 evening"],
    ["kaalaila veetla yaarum irukka maatanga, evening vaanga", "- evening"],
  ])("%s", (text, wanted) => {
    expect(wish(text)).toBe(wanted);
    expect(read(text).says).not.toContain("return");
  });

  it.each([
    ["In the morning I leave for work, so evening", "- evening"],
    ["सुबह ऑफिस जाता हूं, शाम को आइए", "- evening"],
    ["காலையில நான் வேலைக்கு போயிடுவேன், சாயங்காலம் வாங்க", "- evening"],
    ["31st I am out of town, 30th evening", "30/null evening"],
  ])("also when they only tell us why: %s", (text, wanted) => expect(wish(text)).toBe(wanted));

  it.each(["Nobody will be home tomorrow morning", "tomorrow is not possible", "kal subah nahi ho payega", "कल सुबह घर पर कोई नहीं होगा", "நாளைக்கு முடியாது"])("without another time it is a no: %s", (text) => {
    expect(read(text)).toMatchObject({ says: ["no"], day: null, slot: null });
  });

  it.each([
    "tomorrow morning will not be a problem",
    "tomorrow morning is not a problem",
    "kal subah koi dikkat nahi hai",
    "कल सुबह कोई दिक्कत नहीं",
    "நாளை காலை பிரச்சனை இல்ல",
    "don't worry, tomorrow morning is fine",
    "kal subah bhej do nahi to main nikal jaunga",
    "Why can't you come tomorrow morning?",
    "I do not have cash, come tomorrow morning",
    "no, tomorrow morning",
  ])("but this one suits them: %s", (text) => expect(wish(text)).toBe("+1 morning"));

  it.each(["aaj subah main ghar pe nahi tha", "I was not at home this morning", "Today I was at work", "कल मैं घर पर नहीं था"])("and why nobody opened the door is neither: %s", (text) => {
    expect(wish(text)).toBe("- -");
    expect(read(text).says).toEqual([]);
  });
});

describe("two times in one message", () => {
  it.each([
    ["Evening or morning, whatever suits you", "- evening"],
    ["Tomorrow morning or Monday evening", "+1 morning"],
    ["Monday evening or tomorrow morning", "Mon evening"],
    ["புதன்கிழமை அல்லது நாளை, மாலை", "Wed evening"],
  ])("the first one counts, and a day keeps its own time: %s", (text, wanted) => expect(wish(text)).toBe(wanted));
});

describe("smaller things they have shown us", () => {
  it.each([
    ["சரியான முகவரி B-17, Green Park Extension. பக்கத்துல Hanuman temple இருக்கு. பின்கோடு 600020.", { line1: "B-17, Green Park Extension", landmark: "Hanuman temple", pincode: "600020" }],
    ["Flat 302, Shanti Apartments, Sector 21. Paas mein SBI ATM hai. 226010", { line1: "Flat 302, Shanti Apartments, Sector 21", landmark: "SBI ATM", pincode: "226010" }],
    ["Plot 9, Lane 4, Shivaji Colony. पास में Government school है। 226010", { line1: "Plot 9, Lane 4, Shivaji Colony", landmark: "Government school", pincode: "226010" }],
    ["B-17, Green Park Extension. There is a Hanuman temple nearby. 110016", { line1: "B-17, Green Park Extension", landmark: "Hanuman temple", pincode: "110016" }],
    ["Address galat tha: Flat 302, Shanti Apartments, near SBI ATM, 226010", { line1: "Flat 302, Shanti Apartments", landmark: "SBI ATM", pincode: "226010" }],
  ])("the landmark can stand in a sentence of its own: %s", (text, address) => expect(read(text).address).toMatchObject(address));

  it.each([
    "We are at Plot 9, Lane 4, Shivaji Colony. Landmark: SBI ATM. The pincode is 400021.",
    "The house is Plot 9, Lane 4, Shivaji Colony, near SBI ATM, 400021",
    "Write this: Plot 9, Lane 4, Shivaji Colony / landmark: SBI ATM / pin: 400021",
    "Hum log Plot 9, Lane 4, Shivaji Colony mein rehte hain, SBI ATM ke paas. 400021",
    "मैं Plot 9, Lane 4, Shivaji Colony में रहता हूँ। पास में SBI ATM है। पिनकोड 400021",
    "நாங்க Plot 9, Lane 4, Shivaji Colony-ல இருக்கோம். பக்கத்துல SBI ATM. பின்கோடு 400021",
  ])("and the address in the middle of one: %s", (text) => {
    expect(read(text, { asked: "address" }).address).toMatchObject({ line1: "Plot 9, Lane 4, Shivaji Colony", landmark: "SBI ATM", pincode: "400021" });
  });

  it.each(["paas mein kuch nahi hai", "பக்கத்துல கடை எதுவும் இல்ல", "there is nothing nearby", "my son lives nearby", "my house is locked", "main ghar pe rehta hu"])("but this names no place: %s", (text) => {
    expect(read(text, { asked: "landmark" }).address).toBeNull();
  });

  it("words around the pincode are no street", () => {
    expect(read("Arre, dobara dekha toh pincode 411021 hai!", { asked: "pincode" }).address).toMatchObject({ line1: null, pincode: "411021" });
  });

  it("'found it' with an address is about the address, and not about the parcel", () => {
    expect(read("मिल गया। सही पता: Plot 9, Lane 4, Shivaji Colony। लैंडमार्क: Government school। पिनकोड: 800012").says).toEqual([]);
    expect(read("मिल गया").says).toEqual(["received"]);
  });

  it.each(["Ghar pe cash bhi nahi hai.", "abhi cash nahi hai", "nahi hai cash", "घर पर कैश भी नहीं है", "வீட்ல காசு இல்லாததால்", "கேஷ் இப்போ இல்ல", "I don't have that much cash", "cash illa"])("no cash is no wish to pay cash: %s", (text) => {
    expect(read(text).says).toContain("no_cash");
    expect(read(text).says).not.toContain("pay_cash");
  });

  it.each(["क्या मेरी डिलीवरी फीस वापस मिल सकती है?", "डिलीवरी नहीं हो पाई, तो क्या इस वजह से शुल्क वापस नहीं मिल सकता?", "delivery charge wapas karo"])("a fee that they want back is no parcel to send back: %s", (text) => {
    expect(read(text).says).toEqual(["discount"]);
  });

  it("no more messages, in one long sentence", () => {
    expect(read("Kripya mujhe is order ya kisi bhi anya baat ke liye aur messages na bhejein.").says).toEqual(["opt_out"]);
  });

  it("deliver or return? We ask about the day that they have named", () => {
    const chat = say(["Cancel it. Or bring it on Monday morning"]);
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-28", slot: "morning" }], orReturn: true });
  });
});
