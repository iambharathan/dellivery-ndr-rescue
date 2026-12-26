import { describe, expect, it } from "vitest";
import { combine } from "@/agent/combine";
import { read } from "@/agent/read";
import { mask } from "@/ai/mask";
import { toReading } from "@/ai/prompt";

/** Mistakes that the first run of the exam has shown (see evals/exam-messages.ts), and others of the same kind. */

const says = (text: string) => read(text).says;

describe("politeness is no yes", () => {
  it.each([
    "Thanks ji 🙏", "Shukriya ji", "धन्यवाद जी", "Hello ji", "namaste ji", "sir ji", "Good evening ji", "ram ram ji", "sat sri akal ji",
    "haan ji boliye", "जी बोलिए", "yes tell me", "ஆமா சொல்லுங்க", "I am fine", "theek hai kya?", "yes?",
  ])("%s", (text) => expect(says(text)).not.toContain("yes"));

  it.each(["ji", "ji haan", "जी", "theek hai ji", "ok ji", "haan ji", "okay thanks"])("but %s is one", (text) => {
    expect(says(text)).toContain("yes");
  });
});

describe("a judgement about the address is no answer to our offer", () => {
  it.each(["address bilkul sahi hai", "address on the box is right", "पता बिल्कुल ठीक है", "அட்ரஸ் எல்லாம் சரிதான்", "No change", "எதுவும் மாத்த வேண்டாம்"])(
    "%s: it is right",
    (text) => expect(says(text)).toEqual(["address_ok"]),
  );
  it.each(["address sahi nahi hai", "the address is not right", "पता सही नहीं है", "அட்ரஸ் சரி இல்ல", "address sari illa"])("%s: it is wrong", (text) =>
    expect(says(text)).toEqual(["address_wrong"]),
  );
  it("and coins are not a change of plan", () => expect(says("mere paas change nahi hai")).toEqual(["no_cash"]));
});

describe("STOP without the AI", () => {
  it.each(["BAS KARO MSG BHEJNA", "band karo yaar ye roz ke message", "बंद करो ये मैसेज", "நிறுத்துங்க இந்த மெசேஜ்"])("%s", (text) =>
    expect(says(text)).toEqual(["opt_out"]),
  );
  it("but not: hold it, I will write to you", () => expect(says("abhi rok do whatsapp karunga baad me")).not.toContain("opt_out"));
});

describe("addresses that the AI has read", () => {
  it("may have Hindi digits", () => {
    const text = "मकान ५८, पिन ३०२०१७";
    const address = { line1: "मकान [N1]", area: null, landmark: null, city: null, pincode: "[N2]" };
    const answer = { language: "hindi" as const, says: [], day: null, date: null, slot: null, address, understood: true };
    expect(toReading(answer, mask(text, { asked: "address" }), text).address).toMatchObject({ line1: "मकान 58", pincode: "302017" });
  });

  it("are not lost when the AI sees only the complaint", () => {
    const rules = read("पता गलत लिखा है। मकान 22, लेक रोड, सिटी हॉस्पिटल के पास, पिनकोड 110034");
    const ai = { language: "hi" as const, says: ["address_wrong" as const], day: null, slot: null, address: null, unread: [], isSure: true, hasHiddenWords: false };
    expect(combine(rules, ai, null).address).toMatchObject({ line1: "मकान 22, लेक रोड", landmark: "सिटी हॉस्पिटल", pincode: "110034" });
  });
});
