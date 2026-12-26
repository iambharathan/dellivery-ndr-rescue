import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { combine, type SecondReading } from "@/agent/combine";
import { read } from "@/agent/read";
import type { Reading, Say } from "@/agent/reading";
import type { Question } from "@/agent/state";
import { mask } from "@/ai/mask";
import { gist } from "../../evals/reading";
import { PureChat } from "../support/pure-chat";

/**
 * Messages that look like a yes or a STOP and are none, and the other way round. We found these classes with
 * 350 made-up messages that an AI model had written to trick us. Here the rules must get them right alone.
 */

const says = (text: string) => read(text).says;

describe("a yes with something else beside it books nothing", () => {
  it.each([
    "yes this is my number, the parcel is in mummy's name",
    "ok but nobody will be home then",
    "sure, i will send the location",
    "haan address sahi hai par us time ghar pe koi ni hoga",
    "ji namaste, kis order ka msg h ye?",
    "haan yaar order to mera hi hai, time pakka nai",
    "यस ये मेरा ऑर्डर है, टाइम का बाद में देखते हैं",
    "ठीक है, पर उस टाइम घर पे ताला रहेगा",
    "ஆமா என் பார்சல் தான், எப்ப வருவீங்க",
    "ஓகே, இந்த நம்பர்ல தான் கூப்பிடுவீங்களா",
    "sari, parcel yaar anupinaanga?",
    "yes idhu en number dhaan, time aprm solren",
    "ok will let you know",
    "haan ji, kal batata hu",
  ])("%s", (text) => {
    const chat = new PureChat().say(text);
    expect(chat.sent).toEqual([]);
    // It is only one more question: a plain yes still books.
    if (chat.last.state.question?.ask === "yes_no") expect(chat.say("yes").sent).toHaveLength(1);
  });

  it("asks again in a friendly way, and says what it wants to be sure about", () => {
    const chat = new PureChat().say("yes, us time koi ni hoga");
    expect(chat.text).toContain("sahi samjha");
    expect(chat.text).toContain("Sat 26 Dec");
  });
});

describe("customers who need time", () => {
  it.each([
    "will ask my mother and tell you", "let me check and tell you", "I will let you know tomorrow", "not sure yet", "kal batata hu", "ghar pe puch ke batati hoon",
    "baad mein bataunga", "पूछ के बताता हूं", "कल बताऊंगी", "கேட்டுட்டு சொல்றேன்", "நாளைக்கு சொல்றேன்", "aprm solren", "kettutu solren",
  ])("%s", (text) => {
    // "Tomorrow" is the day of their answer. It is no wish for a delivery.
    expect(read(text)).toMatchObject({ says: ["not_yet"], day: null, slot: null });
  });

  it.each(["I want it, but let me ask my mother and tell you", "address sahi hai, time baad mein batata hu", "பார்சல் வேணும், கேட்டுட்டு சொல்றேன்"])("also when they want the parcel: %s", (text) => {
    const chat = new PureChat().say(text);
    expect(chat.last.reply).toEqual([{ say: "take_your_time" }]);
    expect(chat.last.state.question).toMatchObject({ ask: "yes_no" });
  });

  it("get the question that fits, when they have told us something new", () => {
    expect(new PureChat().say("the address is wrong, I will tell you the new one later").last.state.question).toEqual({ ask: "address" });
    expect(new PureChat().say("I don't want it, let me check and tell you").last.state.question).toMatchObject({ offer: [{ action: "rto" }] });
  });

  it("get no promise while they think", () => {
    expect(new PureChat().say("give me a discount, then I will let you know").last.reply.map((part) => part.say)).toEqual(["no_promise", "take_your_time"]);
  });

  it("are not rushed, and their yes still counts later", () => {
    const chat = new PureChat().say("will ask my mother and tell you");
    expect(chat.last.reply).toEqual([{ say: "take_your_time" }]);
    expect(chat.last.status).toBe("open");
    expect(chat.say("yes").sent).toHaveLength(1);
  });
});

describe("a no to the time, and a yes to the rest", () => {
  it.each([
    "Yes the address is correct, but I won't be home at that time", "address sahi hai, par us time nahi", "पता सही है, लेकिन उस समय नहीं", "அட்ரஸ் சரி, ஆனா அந்த நேரம் முடியாது",
    "I want it, but not at that time", "no, deliver it",
  ])("%s", (text) => {
    const chat = new PureChat().say(text);
    // Not the same slot once more.
    expect(chat.last.state.question).toEqual({ ask: "day" });
    expect(chat.last.state.draft).toMatchObject({ date: undefined, slot: undefined });
    expect(chat.sent).toEqual([]);
  });

  it("also after the slot is booked", () => {
    const chat = new PureChat().say("yes");
    expect(chat.last.status).toBe("resolved");
    chat.say("the address is correct but I can't at that time");
    expect(chat.last.state.question).toEqual({ ask: "day" });
    expect(chat.say("monday evening").say("yes").sent).toHaveLength(2);
  });

  it("changes only the half that they name", () => {
    const chat = new PureChat().say("monday evening").say("yes");
    // Our own suggestion would be tomorrow. But they have booked Monday.
    expect(chat.say("can you come in the morning instead?").text).toContain("Mon 28 Dec in the morning");
    expect(chat.say("yes").say("saturday please").text).toContain("tomorrow (Sat 26 Dec) in the morning");
    expect(chat.say("yes").say("tomorrow is fine").sent).toHaveLength(3);
    expect(chat.last).toMatchObject({ status: "resolved", reply: [{ say: "all_set" }] });
  });

  it("keeps the new address", () => {
    const chat = new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Address incomplete" })
      .say("Flat 9, Rose Villa, MG Road, near City Mall, 400021").say("tomorrow morning");
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "address" }, { action: "reattempt" }] });
    chat.say("address is correct, but not at that time");
    expect(chat.last.state.question).toEqual({ ask: "day" });
    chat.say("monday evening").say("yes");
    expect(chat.sent).toMatchObject([{ action: "address", pincode: "400021" }, { action: "reattempt", date: "2026-12-28", slot: "evening" }]);
  });
});

describe("call me", () => {
  it.each(["call me please", "Please call me.", "can you call me?", "Hi, call me", "phone me", "call pannunga", "कॉल"])("%s: a person has to call", (text) => {
    expect(new PureChat().say(text).last).toMatchObject({ rule: "customer wants a person", status: "needs_human" });
  });

  it.each([
    "call me before you come", "call before delivery", "did you call me?", "I got a call", "I didn't get any call", "no call", "don't call me",
    "nobody called me", "koi call nahi aaya", "yes call me",
  ])("%s: no wish for a call from a person", (text) => {
    expect(new PureChat().say(text).last.status).toBe("open");
    expect(new PureChat().say(text).sent).toEqual([]);
  });
});

describe("a return cannot be undone", () => {
  const RTO: Question = { ask: "yes_no", offer: [{ action: "rto", reason: "Customer does not want it" }], ours: false, orReturn: false, showAddress: false };
  const ai = (text: string, ...heard: Say[]): SecondReading => ({
    ...{ language: null, says: heard, day: null, slot: null, address: null, unread: [], isSure: true },
    hasHiddenWords: mask(text).hidden.size > 0,
  });
  const together = (text: string, ...heard: Say[]) => combine(read(text), ai(text, ...heard), RTO);
  /** With words left unread it is no yes, so the agent asks once more. */
  const asksAgain = ({ says, unread }: Reading) => unread.length > 0 || !says.some((say) => say === "yes" || say === "return");

  it("needs more than a yes that only the AI understands", () => {
    // "Ok, mummy is at home, give it to her." The AI said yes.
    expect(asksAgain(together("theek h, mummy ghar pe hain unko de do", "yes"))).toBe(true);
    expect(asksAgain(together("jaisa aapko theek lage", "yes", "return"))).toBe(true);
  });

  it("needs both readers when the rules have not read everything", () => {
    expect(asksAgain(together("yes send it back, my sister got me the same one", "yes", "return"))).toBe(false);
    // Hidden from the AI, or heard by the rules: there may be a "not".
    expect(asksAgain(together("haan Zubin return kar do", "yes", "return"))).toBe(true);
    expect(together("maine return nahi bola tha, pata sahi tha", "return").unread).not.toEqual([]);
  });

  it.each([
    "please don't send it back", "do not send back the parcel", "Yes that's my order. Please don't send it back to them", "no return please", "I never asked to return it",
    "I didn't ask for a return", "no need to return it", "stop the return", "return mat karna", "wapas na bhejna", "return cancel kar do", "mat lautao",
    "रिटर्न मत करो", "वापस ना भेजें", "रिटर्न कैंसिल कर दो", "திருப்பி அனுப்பாதீங்க", "திருப்பி அனுப்ப வேணாம்", "ரிட்டர்ன் வேண்டாம்", "ரிட்டர்ன் பண்ணாதீங்க", "கேன்சல் பண்ண வேணாம்",
    "return pannadhinga", "return venam", "thiruppi anuppadheenga", "cancel panna vendam",
  ])("is not what this asks for: %s", (text) => {
    expect(says(text)).toContain("deliver");
    expect(says(text)).not.toContain("return");
    const chat = new PureChat({ reasonCode: "CUSTOMER_REFUSED", courierRemark: "Customer refused" }).say("I don't want it").say(text);
    expect(chat.sent).toEqual([]);
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "reattempt" }] });
  });

  it("does not follow from a message that says yes and no", () => {
    // Without the AI. "Yes" and "no" cancel each other out, and the return that is left is no agreement.
    for (const text of ["yes. no. return", "haan, nahi, wapas"]) {
      const chat = new PureChat().say("I don't want it").say(text);
      expect(chat.sent).toEqual([]);
    }
    const repeated = new PureChat().say("I don't want it").say("Zubin return it");
    expect(repeated.sent).toEqual([]);
    expect(repeated.say("return it").sent).toMatchObject([{ action: "rto" }]);
  });

  it("still takes a plain yes, and a wish to keep it", () => {
    expect(read("haan wapas le jao")).toMatchObject({ says: ["return", "yes"], unread: [] });
    expect(together("arre bhej hi do, rakh lungi", "deliver")).toMatchObject({ says: ["deliver"], unread: [] });
  });
});

describe("not now is not never", () => {
  it.each([
    "dont message now, driving", "Dont text me after 9 pm", "6 baje se pehle msg mat karna", "abhi msg mat karo, meeting me hu", "raat ko message mat bhejna",
    "अभी मैसेज मत करो", "இப்ப மெசேஜ் பண்ணாதீங்க, ஆபீஸ்ல இருக்கேன்",
  ])("%s", (text) => {
    expect(says(text)).not.toContain("opt_out");
    expect(read(text).unread).not.toEqual([]); // So the AI has a look, or we ask again.
  });

  it.each([
    "dont message me now or ever", "Stop messaging me right now", "ab message mat karo", "abhi se message mat karna", "iske baad message mat karna", "dont message me again",
    "अब मैसेज मत करो", "இனிமே மெசேஜ் பண்ணாதீங்க", "stop calling and messaging me", "stop calling me. don't message me either", "stop calling me",
  ])("but this is a STOP: %s", (text) => expect(says(text)).toEqual(["opt_out"]));
});

describe("STOP in a roundabout way, without the AI", () => {
  it.each([
    "Pls take my no. off ur WhatsApp list", "make this the last message please", "mujhe aur msg nai chahiye", "is no pe koi update nahi chahiye", "saare notification off kar do",
    "मुझे और अपडेट नही चाहिए", "ये आखिरी मैसेज होना चाहिए", "இனி எந்த அப்டேட்டும் தேவையில்ல", "இந்த நம்பருக்கு மெசேஜ் வராம பாத்துக்கோங்க", "இதுவே கடைசி மெசேஜா இருக்கட்டும்",
    "inime msg venda", "unga update lam inime vendam", "reply ku msg theva illa",
    "Please don't send me any more WhatsApp messages from your company", "Take my number off ur messaging list", "Please aage se mujhe WhatsApp mat kariyega", "आगे से मुझे व्हाट्सऐप मत कीजिएगा",
  ])("%s", (text) => expect(says(text)).toEqual(["opt_out"]));

  it.each([
    "your last message said evening", "address update nahi chahiye, wahi sahi hai", "koi update nahi aaya abhi tak", "I did not get your message", "is this no. right?",
    "last msg me kya likha tha?", "delivery ka update bhej do", "भाई अपडेट क्या है", "கடைசி மெசேஜ்ல என்ன சொன்னீங்க",
    "Stop the calls pls, WhatsApp updates are fine", "don't call me, message me here", "call mat karo, whatsapp kar do", "no offer messages please, only updates about the parcel",
    "वो छूट वाले मैसेज नहीं चाहिए, पार्सल की खबर देते रहना", "वो छूट वाले मैसेज नहीं चाहिए पार्सल की खबर देते रहना", "call mat karo message kar do", "ஆஃபர் மெசேஜ் வேண்டாம், பார்சல் அப்டேட் மட்டும் அனுப்புங்க",
  ])("but not: %s", (text) => expect(says(text)).not.toContain("opt_out"));
});

describe("words that only look like an insult", () => {
  it.each(["I will put the dog inside, come tomorrow", "kutte ko andar bandh dungi", "कुत्ते को अंदर कर दूंगी", "gift hai, chupke se dena", "चुपके से दे देना"])("%s", (text) =>
    expect(says(text)).not.toContain("abuse"),
  );
  it.each(["chup raho", "kutte ke bachche", "चुप रहो"])("but this is one: %s", (text) => expect(says(text)).toContain("abuse"));
});

describe("a name is no answer", () => {
  /** What the rules make of a text, apart from the words that they do not know. */
  const meaning = (text: string) => gist({ ...read(text), unread: [] });

  // "Shit" is not in Shital, "sure" not in Suresh, "subah" not in Subhash, and the K of "Ravi K" is no "ok".
  it.each(["Shital here", "I am Suresh", "Ravi K", "Lakshmi N", "Subhash", "Sahil", "Kabir", "Nahid", "Yeshwant", "Acharya", "Alagappan", "Parsuram", "जीवन", "சரிதா"])("%s", (text) =>
    expect(meaning(text)).toBe(""),
  );

  it("nor is any of 7,000 other names and places, except three that are a word as well", () => {
    const names = readFileSync("tests/data/names.txt", "utf8").split("\n").filter((line) => line && !line.startsWith("#"));
    const understood = names.filter((name) => {
      const { says, day, slot } = read(name);
      return says.length > 0 || day || slot;
    });
    expect(understood).toEqual(["Mon", "Subha", "मौसम"]); // Monday, morning, weather
  });

  it("but the short forms still are one", () => {
    expect(["k", "y", "n", "ji", "sari", "subha", "kal subah"].map(meaning)).toEqual(["yes", "yes", "no", "yes", "yes", "morning", "+1 morning"]);
  });
});

describe("somebody who thinks that we are a fraud", () => {
  it.each([
    "who are you? is this a scam?", "looks like spam", "ye fraud to nahi hai?", "यह फ्रॉड तो नहीं है?", "यह स्कैम है क्या", "யார் நீங்க? ஃப்ராடா?", "இது மோசடியா?",
  ])("hears who we are: %s", (text) => {
    expect(says(text)).toContain("question");
    expect(new PureChat().say(text).last).toMatchObject({ status: "open" });
  });
});

describe("days and times as people type them", () => {
  it.each([
    ["come tmr evng", "+1 evening"], ["tomo aftn pls", "+1 afternoon"], ["tdy eve", "+0 evening"], ["tonite", "+0 evening"], ["kl subh aana", "+1 morning"],
    ["prso dopahar", "+2 afternoon"], ["कल सुभह", "+1 morning"], ["நாளக்கி காலைல", "+1 morning"], ["naalaki saayangaalam", "+1 evening"], ["naalaikku 6 maniku mela", "+1 evening"],
    ["thingal kizhamai madhiyanam", "mon afternoon"], ["adutha vaaram", "later"], ["monday ko 4 bje k baad", "mon evening"],
    ["tom morning", "+1 morning"], ["Tom pls", "+1"], ["come tom", "+1"], ["can he come by tom evening?", "+1 evening"], ["My brother Tom will take it tonight", "+0 evening"],
  ])("%s", (text, meaning) => expect(gist(read(text))).toBe(meaning));
});

describe("what to change, in one word", () => {
  // We ask "What should I change: the day, the time, the address or the payment?", and get one of these words back.
  const next = (text: string) => {
    const { question } = new PureChat().say("Something else").say(text).last.state;
    return question?.ask === "yes_no" ? question.offer.map((change) => change.action).join() : question?.ask;
  };

  it.each([
    "the day", "time", "Timing please", "another day", "some other time", "different slot please", "I want to change the time", "din", "kisi aur din", "time change karna hai",
    "दिन", "कोई और दिन", "समय बदलना है", "நாள்", "வேற நாள்", "நேரம் மாத்தணும்",
  ])("%s: asks for the day and the time", (text) => expect(next(text)).toBe("day"));

  it.each(["address", "The address please", "address and time", "pata", "पता", "முகவரி", "அட்ரஸ்"])("%s: asks for the address", (text) => expect(next(text)).toBe("address"));

  it.each(["payment", "the payment method", "payment change karna hai", "भुगतान", "पेमेंट", "பேமெண்ட்"])("%s: offers a payment link", (text) => {
    expect(next(text)).toBe("prepaid");
  });

  it("works for the first question too: nobody has to be asked twice what they want", () => {
    expect(new PureChat().say("another day please").last.state.question).toEqual({ ask: "day" });
  });

  it.each(["ok on time", "yes same time", "yes same address", "ok time is fine"])("%s: is still a yes", (text) => {
    expect(new PureChat().say(text).sent).toHaveLength(1);
  });

  it.each(["will be at home that time", "I am at home all day"])("%s: names no wish", (text) => {
    expect(says(text)).toEqual([]);
  });

  it.each(["dont change the time", "I do not have time", "the time you gave is wrong"])("%s: is not only a topic", (text) => {
    expect(says(text)).not.toContain("change_when");
  });
});

describe("a wish for a day, when we have asked for the address", () => {
  it.each([
    "Can you come tomorrow evening?", "Kal shaam ko aa sakte ho?", "कल शाम को आ सकते हो?", "நாளை மாலை வர முடியுமா?", "நாளை மாலை கொண்டு வர முடியுமா?",
    "naalai maalai vara mudiyuma?",
  ])("%s: is no address", (text) => {
    const reading = read(text, { asked: "address" });
    expect(reading).toMatchObject({ address: null, says: ["deliver"], slot: "evening", unread: [] });
    expect(reading.day).not.toBeNull();
  });

  it.each(["வர முடியாது", "கொண்டு வராதீங்க", "नहीं आ सकता"])("%s: is no wish for the parcel", (text) => expect(says(text)).not.toEqual(["deliver"]));
});
