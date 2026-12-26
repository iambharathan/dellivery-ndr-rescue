import { describe, expect, it } from "vitest";
import { isAnotherStreet } from "@/agent/address-line";
import { addressSoFar, carryOn } from "@/agent/decide";
import { PureChat } from "../support/pure-chat";

/**
 * What the customer has told us stays until the TMS has it: also when a person is called, when they get angry, or
 * when we talk about the payment in between. And a "yes" to a day is no "yes" to an address that is in doubt.
 *
 * These are the single cases. random-chats.test.ts plays thousands of chats against the same rules.
 */

const MOVED = "I have moved. Flat 5, MG Road, near City Mall, Bengaluru 560034";
const NEW_ADDRESS = { action: "address", line1: "Flat 5, MG Road", landmark: "City Mall", city: "Bengaluru", pincode: "560034" };
const MONDAY_EVENING = { action: "reattempt", date: "2026-12-28", slot: "evening" };
const TO_AN_UNSERVED_PINCODE = "I have moved. Flat 5, MG Road, near City Mall, Bengaluru 560001";

const start = (facts: ConstructorParameters<typeof PureChat>[0] = {}, language: ConstructorParameters<typeof PureChat>[1] = "en") => {
  const chat = new PureChat(facts, language);
  chat.pincodes = { "560001": "not_served" };
  return chat;
};
const isAskedFor = (chat: PureChat) => chat.last.state.question?.ask;

describe("a new address is not forgotten", () => {
  it.each([
    ["they ask for a person", "I want to talk to a person"],
    ["they get angry", "you idiots, bloody thieves"],
    ["they say that they have the parcel already", "I have received it"],
  ])("when %s, and later name a day", (_, message) => {
    const chat = start().say(MOVED).say(message).say("Monday evening");
    expect(chat.sent).toEqual([]);
    expect(chat.text).toContain("Flat 5, MG Road, near City Mall, Bengaluru 560034");
    expect(chat.say("yes").sent).toEqual([NEW_ADDRESS, MONDAY_EVENING]);
  });

  it("in Tamil neither", () => {
    const chat = start({}, "ta").say("பிளாட் 5, எம்ஜி ரோடு, சிட்டி மால் அருகில், சென்னை 600040").say("ஒரு நபரிடம் பேச வேண்டும்").say("திங்கள் மாலை").say("ஆம்");
    expect(chat.sent).toMatchObject([{ action: "address", line1: "பிளாட் 5, எம்ஜி ரோடு", pincode: "600040" }, MONDAY_EVENING]);
  });

  it("when we give up, because we understand nothing any more", () => {
    const chat = start().say("Flat 5, MG Road, Bengaluru").say("blargh foo").say("zzz qqq").say("xyzzy plugh");
    expect(chat.last.status).toBe("needs_human");
    expect(isAskedFor(chat.say("Monday evening"))).toBe("pincode");
    expect(chat.say("yes").sent).toEqual([]);
  });

  it("when they agree to pay online in between", () => {
    const chat = start().say("Flat 5, MG Road, Bengaluru").say("I have no cash").say("yes");
    expect(chat.sent).toEqual([{ action: "prepaid" }]);
    expect(chat.text).toContain("pay.dellivery.example");
    expect(isAskedFor(chat)).toBe("pincode");
  });

  it("when the parcel is booked already, and a person gives the chat back", () => {
    const chat = start().say("yes").say("Flat 5, MG Road, Bengaluru");
    expect(chat.last.status).toBe("open");
    chat.last = carryOn({ state: { ...chat.last.state, question: null }, facts: chat.facts, now: chat.now });
    expect(isAskedFor(chat)).toBe("pincode");
  });
});

describe("a day is not forgotten", () => {
  it("when they agree to pay online in between", () => {
    const chat = start().say("Monday evening").say("I have no cash").say("yes");
    expect(chat.text).toContain("Mon 28 Dec in the evening");
    expect(chat.say("yes").sent).toEqual([{ action: "prepaid" }, MONDAY_EVENING]);
  });

  it("when the TMS refuses the pincode that came with it", () => {
    const chat = start().say(MOVED).say("Monday evening");
    chat.nextOutcomes = [{ status: "rejected", code: "NOT_SERVICEABLE" }, { status: "rejected", code: "NOT_SERVICEABLE" }];
    expect(chat.say("yes").text).toContain("we do not deliver to pincode 560034");
    expect(chat.say("560038").text).toContain("Mon 28 Dec in the evening");
    expect(chat.say("yes").sent).toEqual([{ ...NEW_ADDRESS, pincode: "560038" }, MONDAY_EVENING]);
  });
});

describe("a pincode without deliveries, and they insist on it", () => {
  const insisting = () => start().say(TO_AN_UNSERVED_PINCODE).say("yes, 560001 is right");

  it("is for a person. Until then, nobody drives to the old address", () => {
    const chat = insisting();
    expect(chat.last.status).toBe("needs_human");
    expect(chat.say("Monday evening").last).toMatchObject({ status: "needs_human", reply: [{ say: "person_is_coming" }] });
    expect(chat.say("yes").sent).toEqual([]);
  });

  it("another pincode completes what they have told us, with the day that they had named", () => {
    const chat = insisting().say("Monday evening").say("ok then 560034").say("yes");
    expect(chat.sent).toEqual([NEW_ADDRESS, MONDAY_EVENING]);
  });

  it("also when they name the day while they insist", () => {
    const chat = start().say(TO_AN_UNSERVED_PINCODE).say("560001 is right, come on Monday evening").say("ok then 560034").say("yes");
    expect(chat.sent).toEqual([NEW_ADDRESS, MONDAY_EVENING]);
  });

  it("the old address is fine after all", () => {
    const chat = insisting().say("the old address is fine").say("Monday evening").say("yes");
    expect(chat.sent).toEqual([MONDAY_EVENING]);
  });

  it("the pincode on the parcel does not take its place, even for a flat in the same street", () => {
    const chat = start().say("Flat 5, 560001").say("Monday evening");
    expect(isAskedFor(chat)).toBe("pincode");
  });
});

describe("then deliver to the old address", () => {
  const OLD = "108, Civil Lines, Mumbai 400013";

  it.each([
    ["en", TO_AN_UNSERVED_PINCODE, "Then deliver to the old address", "yes"],
    ["hinglish", "Ghar badal gaya hai. Flat 5, MG Road, City Mall ke paas, Bengaluru 560001", "Toh purane address pe hi bhej do", "haan"],
    ["hi", "मैं शिफ्ट हो गया हूँ। फ्लैट 5, एमजी रोड, सिटी मॉल के पास, बेंगलुरु 560001", "तो पुराने पते पर ही भेज दीजिए", "हाँ"],
    ["ta", "வீடு மாறிட்டேன். பிளாட் 5, எம்ஜி ரோடு, சிட்டி மால் அருகில், பெங்களூர் 560001", "அப்போ பழைய முகவரிக்கே அனுப்புங்க", "ஆம்"],
  ] as const)("after a pincode without deliveries (%s): they see the old address with a day, and one yes is enough", (language, moved, back, yes) => {
    const chat = start({}, language).say(moved).say(back);
    expect(chat.sent).toEqual([]);
    expect(chat.text).toContain(OLD);
    expect(chat.say(yes).sent).toMatchObject([{ action: "reattempt" }]);
    expect(chat.last.status).toBe("resolved");
  });

  it.each([
    ["with a day of their own", [TO_AN_UNSERVED_PINCODE, "ok, deliver to the old address on Monday evening"]],
    ["when a person has been called already", [TO_AN_UNSERVED_PINCODE, "yes, 560001 is right", "ok then use the old address", "Monday evening"]],
    ["when they see the new one read back", [MOVED, "No, deliver to the old address", "Monday evening"]],
    ["when we ask for a landmark", ["Flat 5, MG Road, Bengaluru 560034", "No, deliver to the old address", "Monday evening"]],
    ["when we ask for the house number", ["MG Road, Bengaluru 560034", "purana address use karo", "Monday evening"]],
    ["when they repeat it", [TO_AN_UNSERVED_PINCODE, "to the old address please, deliver it to 108 Civil Lines, 400013", "Monday evening"]],
  ])("%s", (_, messages) => {
    const chat = messages.reduce((before, message) => before.say(message), start());
    expect(chat.sent).toEqual([]);
    expect(chat.text).toContain(OLD);
    expect(chat.say("yes").sent.at(-1)).toEqual(MONDAY_EVENING);
    expect(chat.facts.address).toMatchObject({ line1: "108, Civil Lines", pincode: "400013" });
  });

  it("they see it before a yes counts, also in answer to a plain question about the day", () => {
    const chat = start().say("yes, deliver to the old address");
    expect(chat.sent).toEqual([]);
    expect(chat.text).toContain(OLD);
    expect(chat.say("yes, the old address is fine").sent).toHaveLength(1);
  });

  it("also with an AI that hears a yes in everything", () => {
    const chat = start().say(TO_AN_UNSERVED_PINCODE);
    chat.secondReader = () => ({ language: null, says: ["yes"], day: null, slot: null, address: null, unread: [], isSure: true, hidden: [] });
    expect(chat.say("arre bhaiya chhodiye, purane address pe hi bhej do").sent).toEqual([]);
    expect(chat.text).toContain(OLD);
  });

  it("changes it back in the TMS, when the new one is there already", () => {
    const chat = start().say(MOVED).say("Monday evening").say("yes").say("sorry, please deliver to the old address");
    expect(chat.sent).toEqual([NEW_ADDRESS, MONDAY_EVENING]);
    expect(chat.text).toContain(OLD);
    expect(chat.say("yes").sent.at(-1)).toEqual({ action: "address", line1: "108, Civil Lines", landmark: null, city: "Mumbai", pincode: "400013" });
    expect(chat.last.status).toBe("resolved");
  });

  it("shows which address is booked, instead of a mere \"all set\"", () => {
    const chat = start().say("Monday evening").say("yes").say("deliver to the old address only");
    expect(chat.text).toContain("Mon 28 Dec in the evening");
    expect(chat.text).toContain(OLD);
  });

  it("but the old one with a new landmark is a correction, and is read back as one", () => {
    const chat = start().say(TO_AN_UNSERVED_PINCODE).say("deliver to the old address, near Ganesh Temple").say("yes");
    expect(chat.sent).toMatchObject([{ action: "address", line1: "108, Civil Lines", landmark: "Ganesh Temple", pincode: "400013" }]);
  });
});

describe('a "yes" to a day while the address is in doubt', () => {
  const NOT_FOUND = { reasonCode: "ADDRESS_ISSUE", courierRemark: "Address not found" };

  it("shows them the address first", () => {
    const chat = start(NOT_FOUND).say("I want to talk to a person").say("give me a discount");
    expect(chat.text).toContain("Do you want us to deliver it");
    expect(chat.say("yes").sent).toEqual([]);
    expect(chat.text).toContain("108, Civil Lines, Mumbai 400013");
    expect(chat.say("yes").sent).toHaveLength(1);
  });

  it("asks for the right one, when they have called it wrong", () => {
    const chat = start().say("the address is wrong").say("cancel it or come on Monday");
    expect(chat.say("yes").sent).toEqual([]);
    expect(isAskedFor(chat)).toBe("address");
    expect(chat.say(MOVED).text).toContain("Mon 28 Dec");
    expect(chat.say("yes").sent).toMatchObject([NEW_ADDRESS, { date: "2026-12-28" }]);
  });

  it("is enough when they say themselves that the address is right", () => {
    const chat = start(NOT_FOUND).say("I want to talk to a person").say("give me a discount");
    expect(chat.say("yes, the address is correct").sent).toHaveLength(1);
  });

  it("counts for the address too when they have just seen it. Later, only the day is asked about", () => {
    const chat = start(NOT_FOUND).say("tomorrow morning");
    expect(chat.text).toContain("108, Civil Lines, Mumbai 400013");
    expect(chat.say("yes").sent).toHaveLength(1);
    expect(chat.say("Monday evening is better").text).not.toContain("Civil Lines");
    expect(chat.say("yes").sent.at(-1)).toEqual(MONDAY_EVENING);
  });

  it("leaves it to a person when they call the address wrong and never send another one", () => {
    const chat = start().say("the address is wrong").say("tomorrow morning").say("tomorrow morning");
    expect(chat.last.status).toBe("needs_human");
    expect(chat.say("yes").sent).toEqual([]);
  });
});

describe("another place", () => {
  it("takes nothing over from the one before, not even the landmark", () => {
    const chat = start().say(MOVED).say("sorry, 108, Civil Lines, Mumbai 400013");
    expect(isAskedFor(chat)).toBe("landmark");
    expect(chat.say("no").text).toContain("108, Civil Lines, Mumbai 400013");
    expect(chat.text).not.toContain("City Mall");
  });

  it("also after a pincode without deliveries", () => {
    const chat = start().say(TO_AN_UNSERVED_PINCODE).say("Church Street 560034");
    expect(isAskedFor(chat)).toBe("number");
    expect(chat.say("Flat 12").say("SBI ATM").text).toContain("Flat 12, Church Street, near SBI ATM, Bengaluru 560034");
  });

  it("but the same street with the right pincode is the same place", () => {
    expect(start().say(MOVED).say("sorry, MG Road, 560038").text).toContain("Flat 5, MG Road, near City Mall, Bengaluru 560038");
    expect(start().say(MOVED).say("Flat 6, MG Road 560038").text).toContain("Flat 6, MG Road, near City Mall, Bengaluru 560038");
    // Piece by piece: they had only told us the flat.
    expect(start().say("Flat 5, 560001").say("MG Road, 560034").say("no").text).toContain("Flat 5, MG Road, Bengaluru 560034");
  });

  it.each([
    ["Flat 5, MG Road", "Flat 9, Church Street", true],
    ["Flat 5, MG Road", "Church Street", true],
    ["Flat 5, MG Road", "Flat 6, MG Road", false],
    ["Flat 5, Rose Towers, MG Road", "MG Road", false],
    ["Flat 5", "MG Road", false],
    ["Flat 5, MG Road", "Flat 6", false],
  ])("%s → %s", (known, line1, expected) => expect(isAnotherStreet(known, line1)).toBe(expected));
});

describe("the address form of the ops team", () => {
  const form = (chat: PureChat) => addressSoFar(chat.last.state, chat.facts);

  it("has the address on the parcel, as long as the customer has not given another one", () => {
    expect(form(start())).toEqual({ line1: "108, Civil Lines", landmark: null, city: "Mumbai", pincode: "400013" });
  });

  it("has what the customer has written, and no pincode when we still need the right one", () => {
    const chat = start().say(TO_AN_UNSERVED_PINCODE).say("yes, 560001 is right");
    expect(form(chat)).toEqual({ line1: "Flat 5, MG Road", landmark: "City Mall", city: "Bengaluru", pincode: "" });
  });

  it("has a new flat together with the street that stays", () => {
    const chat = start({ reasonCode: "ADDRESS_ISSUE", courierRemark: "House number missing" }).say("Flat 5").say("I want to talk to a person");
    expect(form(chat)).toMatchObject({ line1: "Flat 5, 108, Civil Lines", city: "Mumbai", pincode: "400013" });
  });
});

describe("a day that is over", () => {
  it.each(["24 December morning", "24 December", "30 November", "24 दिसंबर को भेज दो", "டிசம்பர் 24 காலை"])("is not a year away: %s", (text) => {
    const { last } = start().say(text);
    expect(last.reply[0]).toEqual({ say: "slot_over" });
    expect(last.state.question).toMatchObject({ ask: "yes_no", ours: true });
  });

  it.each(["2 January", "1 June", "5th"])("but this one is still to come: %s", (text) => {
    expect(start().say(text).last.reply[0]).toEqual({ say: "too_far" });
  });
});
