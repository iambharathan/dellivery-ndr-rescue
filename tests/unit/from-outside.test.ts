import { describe, expect, it } from "vitest";
import { needsSecondReader } from "@/agent/combine";
import { read } from "@/agent/read";
import { gist } from "../../evals/reading";
import { PureChat } from "../support/pure-chat";

/**
 * We played 57 new customers against the live site, with nothing but the two test hooks. These are the sentences that
 * got a weak answer, and others of the same kind. The rules must read them alone: in most of them every single word is
 * known, so nobody would have asked the AI.
 */

const understand = (text: string) => gist(read(text));
const noCash = () => new PureChat({ reasonCode: "COD_NOT_READY" });

describe("a polite question with a 'not' in it is a wish", () => {
  it.each([
    ["Can't you come today evening?", "+0 evening"],
    ["Couldn't you come in the evening instead?", "evening"],
    ["Why can't you come today?", "+0"],
    ["Won't Monday work?", "mon"],
    ["Isn't Monday possible?", "mon"],
    ["Is Monday not possible?", "mon"],
    ["Aaj shaam ko nahi aa sakte kya?", "+0 evening"],
    ["Kya Monday ko nahi ho sakta?", "mon"],
    ["Monday nahi chalega kya?", "mon"],
    ["आज शाम को नहीं आ सकते क्या?", "+0 evening"],
    ["क्या सोमवार को नहीं हो सकता?", "mon"],
    ["இன்னைக்கு சாயங்காலம் வர முடியாதா?", "+0 evening"],
    ["திங்கட்கிழமை முடியாதா?", "mon"],
    ["Can't I just GPay it?", "pay_online"],
    ["UPI not possible?", "pay_online"],
    ["You don't accept UPI?", "pay_online"],
    ["Kya online payment nahi ho sakta?", "pay_online"],
    ["ஜிபே பண்ண முடியாதா?", "pay_online"],
    ["Can't you just cancel it?", "return"],
  ])("%s", (text, wish) => expect(understand(text)).toBe(wish));

  it.each([
    ["I can't do tomorrow", { date: "2026-12-26", slot: null }],
    ["Tomorrow is not possible", { date: "2026-12-26", slot: null }],
    ["kya karu kal nahi aa sakta", { date: "2026-12-26", slot: null }],
    ["kya yaar kal nahi chalega", { date: "2026-12-26", slot: null }],
    ["நாளைக்கு முடியாது", { date: "2026-12-26", slot: null }],
    ["I can't do mornings", { date: null, slot: "morning" }],
  ])("but this one is a real not: %s", (text, refused) => {
    expect(new PureChat().say(text).last.state.refused).toEqual([refused]);
  });

  it.each(["Can't you stop messaging me?", "Can you not message me again", "kya aap message band nahi kar sakte?"])("and this one is a STOP: %s", (text) => {
    expect(understand(text)).toBe("opt_out");
  });
});

describe("'yes, why not' is a yes, and 'why not' alone may be a question", () => {
  it.each(["Yes, why not", "Sure why not", "haan kyun nahi", "bilkul kyun nahi", "हाँ क्यों नहीं"])("%s", (text) => {
    expect(new PureChat().say(text).sent).toHaveLength(1);
  });
  it.each(["why not", "kyu nahi", "क्यों नहीं"])("%s", (text) => {
    expect(new PureChat().say(text).sent).toEqual([]);
  });
});

describe("not this way to pay", () => {
  it.each([
    "I can't do UPI", "I never pay online", "I don't do UPI", "My GPay doesn't work", "UPI is not working", "I can't pay by card", "I don't want to pay by UPI",
    "I will not pay online or by card, cash only", "I didn't pay online, it is COD", "UPI nahi hai mere paas", "main UPI use nahi karta", "मेरे पास यूपीआई नहीं है", "ऑनलाइन पेमेंट नहीं करूंगा",
    "என்கிட்ட ஜிபே இல்ல", "யுபிஐ வேண்டாம்", "ஆன்லைன்ல பண்ண முடியாது", "I don't trust links", "no link please", "link mat bhejo",
  ])("means cash: %s", (text) => {
    expect(understand(text)).toBe("pay_cash");
    expect(noCash().say(text).last.state.draft.prepaid).toBeUndefined();
  });

  it.each(["I never have cash", "I never carry cash", "Main cash rakhta hi nahi", "मैं कैश कभी नहीं रखता", "நான் காசு வச்சுக்கறதே இல்ல", "I don't have money today", "aaj mere paas cash nahi hai", "இன்னைக்கு கேஷ் இல்ல"])(
    "means no cash, so we offer the link: %s",
    (text) => expect(noCash().say(text).last.state.question).toMatchObject({ offer: [{ action: "prepaid" }] }),
  );

  it.each([
    "Can't I just GPay it? I never keep cash at home", "Not cash on delivery, I want to pay online", "upi hai cash nahi", "cash nahi upi se karunga", "कैश नहीं है ऑनलाइन कर दूं?", "கேஷ் இல்ல ஜிபே பண்ணலாமா",
    "I don't have GPay but PhonePe is ok",
  ])("the way that they do name counts: %s", (text) => expect(read(text).says).toContain("pay_online"));

  it.each([
    ["I don't have cash today, tomorrow I will", "+1"],
    ["No cash today, come tomorrow", "+1"],
    ["no cash today evening, tomorrow morning", "+1 morning"],
    ["aaj cash nahi hai kal ho jayega", "+1"],
    ["cash nahi hai kal aana", "+1"],
    ["आज कैश नहीं है कल आ जाओ", "+1"],
    ["இன்னைக்கு கையில காசு இல்ல, நாளைக்கு வாங்க", "+1"],
  ])("'no cash today' is also 'not today': %s", (text, day) => expect(understand(text)).toBe(`no_cash ${day}`));

  it("'I won't have the cash till Monday': then we come on Monday", () => {
    const { question } = noCash().say("I won't have the cash till Monday").last.state;
    expect(question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-28" }] });
  });
});

describe("'I have already paid'", () => {
  const PAID = [
    "I already paid online", "I have already paid", "payment done", "main pay kar chuka hu", "payment ho gaya", "मैंने पेमेंट कर दिया है", "நான் ஏற்கனவே பணம் கட்டிட்டேன்", "It is a prepaid order",
  ];
  it.each(PAID)("is for a person, because for us it is cash on delivery: %s", (text) => {
    const chat = noCash().say(text);
    expect([chat.last.status, chat.sent]).toEqual(["needs_human", []]);
  });

  it("also when it begins with a yes, which is no yes to our payment link", () => {
    expect(noCash().say("yes, I have already paid").sent).toEqual([]);
  });

  it.each(PAID)("but after our payment link we just go on: %s", (text) => {
    const chat = noCash().say("yes").say(text);
    expect([chat.last.status, chat.last.state.question?.ask]).toEqual(["open", "yes_no"]);
    expect(chat.say("yes").sent.map(({ action }) => action)).toEqual(["prepaid", "reattempt"]);
  });

  it.each(["I have not paid yet", "I haven't paid", "I will pay online", "online kar dunga"])("and this is something else: %s", (text) => {
    expect(read(text).says).not.toContain("has_paid");
  });
});

describe("the last word counts when they change their mind", () => {
  it.each([
    ["Tomorrow evening, no, make it Monday", "no mon"],
    ["Tomorrow... actually Monday is better", "mon"],
    ["Come tomorrow, sorry I meant Monday", "mon"],
    ["Tomorrow, no, Monday", "no mon"],
    ["Tomorrow morning, actually evening", "+1 evening"],
    ["Monday morning. Wait, no, evening.", "no mon evening"],
    ["kal shaam ko, nahi nahi, Monday ko", "no mon"],
    ["kal subah, matlab parso subah", "+2 morning"],
    ["कल शाम को, नहीं नहीं, सोमवार को", "no mon"],
    ["நாளைக்கு காலை, இல்ல இல்ல, மாலை", "no +1 evening"],
    ["Why Monday? I want it tomorrow", "question +1"],
    ["Not at home today or tomorrow, come Monday", "mon"],
    ["Actually tomorrow evening works", "+1 evening"],
  ])("%s", (text, wish) => expect(understand(text)).toBe(wish));

  it("and we ask about that day", () => {
    const { question } = new PureChat().say("Tomorrow evening. Actually, make it Monday").last.state;
    expect(question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-28" }] });
  });
});

describe("refused by mistake, or ordered by mistake", () => {
  it.each([
    "I refused it by mistake, please send again", "By mistake I cancelled it", "My mother refused it, please come again", "I never said I don't want it!", "galti se cancel ho gaya, mujhe chahiye",
    "mummy ne galti se mana kar diya", "गलती से मना कर दिया था, भेज दीजिए", "நான் வேண்டாம்னு சொல்லல",
  ])("they want it: %s", (text) => {
    const { question } = new PureChat({ reasonCode: "CUSTOMER_REFUSED" }).say(text).last.state;
    expect(question).toMatchObject({ offer: [{ action: "reattempt" }] });
  });

  it.each(["I ordered it by mistake", "My son ordered this by mistake, cancel it", "galti se order ho gaya", "गलती से ऑर्डर हो गया", "My husband refused it. Please send it back."])("they do not: %s", (text) => {
    const { question } = new PureChat({ reasonCode: "CUSTOMER_REFUSED" }).say(text).last.state;
    expect(question).toMatchObject({ offer: [{ action: "rto" }] });
  });
});

describe("has it arrived?", () => {
  it.each(["It was delivered yesterday", "It has already been delivered", "My order got delivered", "deliver ho gaya hai", "डिलीवरी हो गई है"])("yes: %s", (text) => {
    expect(understand(text)).toBe("received");
  });
  it.each(["I have not got the parcel", "I haven't got my order", "abhi tak parcel nahi aaya", "அது இன்னும் வரல"])("no: %s", (text) => {
    expect(read(text).says).toContain("question");
    expect(read(text).says).not.toContain("received");
  });
});

describe("other days", () => {
  it.each([
    ["deliver after new year", "later"],
    ["new year ke baad bhejo", "later"],
    ["नए साल के बाद भेजिए", "later"],
    ["புத்தாண்டுக்கு அப்புறம் அனுப்புங்க", "later"],
    ["in January", "later"],
    ["month end", "later"],
    ["on new year's day", "1/1"],
    ["only on weekends", "sat"],
    ["Tomorrow anytime after 5", "+1 evening"],
  ])("%s", (text, day) => expect(understand(text)).toBe(day));
});

describe("a yes in other words", () => {
  it.each(["Alright, tomorrow evening is fine", "Sounds good, tomorrow evening", "Cool, tomorrow evening", "Alright, see you tomorrow evening"])("%s", (text) => {
    expect(new PureChat().say(text).sent).toEqual([{ action: "reattempt", date: "2026-12-26", slot: "evening" }]);
  });
  it.each(["Alright, but on Monday", "Alright, what time tomorrow?", "alright who are you"])("but not: %s", (text) => {
    expect(new PureChat().say(text).sent).toEqual([]);
  });

  it("'thank you' does not switch a Hinglish chat to English", () => {
    expect(new PureChat({}, "hinglish").say("thank you").language).toBe("hinglish");
    expect(read("haan bhej do, thank you").language).toBe("hinglish");
  });
});

describe("a person, in other words", () => {
  it.each(["kisi insaan se baat ho sakti hai?", "kya kisi insaan se baat nahi ho sakti?", "किसी इंसान से बात हो सकती है?", "ஒரு ஆளோட பேச முடியுமா?", "ஒரு ஆளோட பேச முடியாதா?"])("%s", (text) => {
    expect(new PureChat().say(text).last.status).toBe("needs_human");
  });
});

describe("'I have moved' is no part of the new address", () => {
  const ENGLISH = "22 Gandhi Road / Shiv temple / 411021";
  const HINDI = "22 गांधी रोड / शिव मंदिर / 411021";
  const TAMIL = "22 காந்தி ரோடு / சிவன் கோவில் / 600020";
  it.each([
    ["My address has changed to 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["Please change my address to 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["I moved to 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["We have shifted to 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["New house: 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["My new house is 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["address badal ke 22 Gandhi Road kar do, near Shiv temple, Pune 411021", ENGLISH],
    ["पता बदल गया है, नया पता है 22 गांधी रोड, शिव मंदिर के पास, पुणे 411021", HINDI],
    ["हम 22 गांधी रोड पर शिफ्ट हो गए हैं, शिव मंदिर के पास, पुणे 411021", HINDI],
    ["அட்ரஸ் மாறிடுச்சு, புது அட்ரஸ் 22 காந்தி ரோடு, சிவன் கோவில் பக்கத்துல, சென்னை 600020", TAMIL],
    ["முகவரி மாறிவிட்டது, 22 காந்தி ரோடு, சிவன் கோவில் பக்கம், சென்னை 600020", TAMIL],
    ["நாங்க 22 காந்தி ரோடுக்கு மாறிட்டோம், சிவன் கோவில் அருகில், சென்னை 600020", TAMIL],
    ["We've shifted. It's 22 Gandhi Road, Pune 411021. There's a Shiv temple right below.", ENGLISH],
    ["I've moved. 22 Gandhi Road, Pune 411021. The Shiv temple is right behind", ENGLISH],
    ["22 Gandhi Road, Pune 411021. There's a Shiv temple right next to it", ENGLISH],
    ["arre pata adhura tha. 22 Gandhi Road, Shiv temple ke saamne, 411021", ENGLISH],
    ["The address was incomplete. 22 Gandhi Road, near Shiv temple, Pune 411021", ENGLISH],
    ["पता अधूरा था। 22 गांधी रोड, शिव मंदिर के पास, पुणे 411021", HINDI],
  ])("%s", (text, address) => {
    const { line1, landmark, pincode } = read(text).address!;
    expect([line1, landmark, pincode].join(" / ")).toBe(address);
  });

  it.each(["My address has not changed", "address change nahi hua hai", "पता नहीं बदला है", "முகவரி மாறல"])("and this one stays where it is: %s", (text) => {
    expect(understand(text)).toBe("address_ok");
  });

  it("'this side' names no landmark", () => {
    expect(read("பழைய தையல் மெஷின் வாங்குற கடை இந்த பக்கம் எங்க இருக்கு தெரியுமா").address).toBeNull();
  });
});

describe("none of these needs the AI", () => {
  it.each(["Can't I pay by card?", "I can't do UPI", "Yes, why not", "I have already paid", "It was delivered yesterday", "I refused it by mistake", "deliver after new year"])("%s", (text) => {
    expect(needsSecondReader(read(text), text)).toBe(false);
  });
});
