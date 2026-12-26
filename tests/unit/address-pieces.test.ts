import { describe, expect, it } from "vitest";
import { addPiece, doorAndStreet, hasHouseNumber, isOnlyADoor } from "@/agent/address-line";
import type { Language } from "@/agent/language";
import { read } from "@/agent/read";
import type { AddressPart } from "@/agent/state";
import { mask } from "@/ai/mask";
import { toReading } from "@/ai/prompt";
import { YES } from "../../evals/yes-or-not";
import { PureChat } from "../support/pure-chat";

/**
 * In a chat, few people write their whole address at once. They send "Flat 302", then "MG Road", and when we read it
 * back, "no, it is Flat 303". The courier must get all of it in one line, and the correction in the right place.
 */
type Answers = Partial<Record<AddressPart, string>>;
type Address = [line1: string, landmark: string | null, cityAndPincode: string];

const readBack = (chat: PureChat): Address | null => {
  const { question } = chat.last.state;
  const change = question?.ask === "yes_no" ? question.offer.find(({ action }) => action === "address") : null;
  return change?.action === "address" ? [change.line1, change.landmark, `${change.city} ${change.pincode}`] : null;
};

const addressChat = (courierRemark: string, language: Language) => new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark }, language);

// --- The address in pieces ------------------------------------------------------------------------

/** What they write first, what they answer when we ask for the rest, and what we read back. How the first run went: docs/accuracy.md. */
const PIECES: [courier: string, Language, first: string, Answers, Address][] = [
  ["Address not found", "en", "My house is on Church Street", { number: "it's 21", landmark: "Opposite the post office", pincode: "560038" }, ["21, Church Street", "the post office", "Bengaluru 560038"]],
  ["Address not found", "en", "flat 12", { street: "Palm Grove Heights, 5th Main", landmark: "behind the metro station", pincode: "it is 560038" }, ["flat 12, Palm Grove Heights, 5th Main", "the metro station", "Bengaluru 560038"]],
  ["Address not found", "en", "I stay in Green Valley Apartments, Sarjapur Road", { number: "C 504", landmark: "there's a Decathlon store next to it", pincode: "560034" }, ["C 504, Green Valley Apartments, Sarjapur Road", "Decathlon store", "Bengaluru 560034"]],
  ["Address not found", "en", "Its 4th floor", { street: "Prestige Towers, Residency Road", landmark: "no", pincode: "560034" }, ["4th floor, Prestige Towers, Residency Road", null, "Bengaluru 560034"]],
  ["Address not found", "en", "Rose Villa, Hill Road", { number: "no number, just the name", landmark: "St Andrews church", pincode: "400050" }, ["Rose Villa, Hill Road", "St Andrews church", "Mumbai 400050"]],
  ["Address not found", "en", "House number 7", { street: "7th cross, Malleshwaram", landmark: "Near Mantri Mall", pincode: "560038" }, ["House number 7, 7th cross, Malleshwaram", "Mantri Mall", "Bengaluru 560038"]],
  ["Address not found", "en", "Flat 2, Sea View", { landmark: "none", pincode: "400050" }, ["Flat 2, Sea View", null, "Mumbai 400050"]],
  ["Address not found", "hinglish", "ghar number 56", { street: "Lajpat Nagar part 2", landmark: "gurudwara ke samne", pincode: "110024" }, ["ghar number 56, Lajpat Nagar part 2", "gurudwara", "Delhi 110024"]],
  ["Address not found", "hinglish", "main Civil Road pe rehta hu", { number: "makan no. 8", landmark: "koi khaas nahi", pincode: "411021" }, ["makan no. 8, Civil Road", null, "Pune 411021"]],
  ["Address not found", "hinglish", "flat no 3B hai", { street: "Sai Krupa building, station road", landmark: "Axis bank ke upar", pincode: "411021 hai" }, ["flat no 3B, Sai Krupa building, station road", "Axis bank ke upar", "Pune 411021"]],
  ["Address not found", "hi", "मकान नंबर 18", { street: "सुभाष मार्ग", landmark: "शिव मंदिर के सामने", pincode: "226010" }, ["मकान नंबर 18, सुभाष मार्ग", "शिव मंदिर", "Lucknow 226010"]],
  ["Address not found", "hi", "मैं नेहरू नगर में रहता हूं", { number: "घर नंबर 23 है", landmark: "कुछ नहीं है", pincode: "302012" }, ["घर नंबर 23, नेहरू नगर", null, "Jaipur 302012"]],
  ["Address not found", "hi", "गुलमोहर अपार्टमेंट", { number: "फ्लैट 9", landmark: "बस स्टैंड", pincode: "411045" }, ["फ्लैट 9, गुलमोहर अपार्टमेंट", "बस स्टैंड", "Pune 411045"]],
  ["Address not found", "ta", "வீட்டு எண் 14", { street: "பாரதி தெரு, அடையாறு", landmark: "பேருந்து நிலையம் எதிரில்", pincode: "600020" }, ["வீட்டு எண் 14, பாரதி தெரு, அடையாறு", "பேருந்து நிலையம்", "Chennai 600020"]],
  ["Address not found", "ta", "கமலா நகர்", { number: "கதவு எண் 7", landmark: "எதுவும் இல்லை", pincode: "600040" }, ["கதவு எண் 7, கமலா நகர்", null, "Chennai 600040"]],
  ["Address not found", "ta", "enga veedu anna salai la irukku", { number: "door no 22", landmark: "spencer plaza pakkathula", pincode: "600020" }, ["door no 22, anna salai", "spencer plaza", "Chennai 600020"]],
  // The courier misses only one part. Nobody doubts the street on the parcel, "108, Civil Lines".
  ["Address incomplete, house number missing", "en", "It's flat 9C", { landmark: "Next to HDFC bank" }, ["flat 9C, 108, Civil Lines", "HDFC bank", "Mumbai 400013"]],
  ["Address incomplete, house number missing", "hinglish", "B wing, 1102", { landmark: "petrol pump" }, ["B wing, 1102, 108, Civil Lines", "petrol pump", "Mumbai 400013"]],
  ["Address incomplete, house number missing", "hi", "दूसरी मंजिल पर, मकान 5", { landmark: "राशन की दुकान" }, ["दूसरी मंजिल पर, मकान 5, 108, Civil Lines", "राशन की दुकान", "Mumbai 400013"]],
  ["Address incomplete, house number missing", "ta", "முதல் மாடி, எண் 3", { landmark: "ரேஷன் கடை" }, ["முதல் மாடி, எண் 3, 108, Civil Lines", "ரேஷன் கடை", "Mumbai 400013"]],
  ["Address incomplete, house number missing", "en", "Ganga Nivas", { number: "it has only a name", landmark: "ration shop" }, ["Ganga Nivas, 108, Civil Lines", "ration shop", "Mumbai 400013"]],
  ["Pincode mismatch", "en", "flat no is also missing, its 14A", { pincode: "400021", landmark: "no landmark" }, ["14A, 108, Civil Lines", null, "Mumbai 400021"]],
  ["Could not locate, landmark needed", "en", "SBI ATM, and the house is 14", {}, ["14, 108, Civil Lines", "SBI ATM", "Mumbai 400013"]],
  ["Phone switched off", "en", "please note my flat number is 77", { landmark: "no" }, ["77, 108, Civil Lines", null, "Mumbai 400013"]],
];

describe("an address that comes in pieces", () => {
  it.each(PIECES)("%s (%s): %s", (courierRemark, language, first, answers, address) => {
    const reasonCode = courierRemark === "Phone switched off" ? "CUSTOMER_NOT_REACHABLE" : "ADDRESS_ISSUE";
    const chat = new PureChat({ reasonCode, courierRemark }, language).say(first);
    for (let i = 0; i < 5 && readBack(chat) === null; i++) chat.say(answers[chat.last.state.question!.ask as AddressPart]!);
    expect(readBack(chat)).toEqual(address);
    expect(chat.sent).toEqual([]);
    const [line1, landmark] = address;
    expect(chat.say("yes").sent).toMatchObject([{ action: "address", line1, landmark }]);
  });

  it("asks for the number only once, and goes on when there is none", () => {
    const chat = addressChat("Address not found", "en").say("Rose Villa, Hill Road, near City Mall, 400050");
    expect(chat.last.state.question).toEqual({ ask: "number" });
    expect(readBack(chat.say("no"))).toEqual(["Rose Villa, Hill Road", "City Mall", "Mumbai 400050"]);
  });

  it("does not ask for a number when there is one that we cannot place", () => {
    for (const street of ["3rd Floor, Maple Heights, Link Road", "Gali no 3, Shastri Colony", "Sector 21, Vashi"]) {
      expect(readBack(addressChat("Address not found", "en").say(`${street}, near City Mall, 400050`)), street).not.toBeNull();
    }
  });

  it("asks for the street once when the parcel has one, and then takes that", () => {
    const chat = addressChat("Address not found", "en").say("Flat 5");
    expect(chat.last.state.question).toEqual({ ask: "street" });
    chat.say("400013").say("no landmark");
    expect(readBack(chat)).toEqual(["Flat 5, 108, Civil Lines", null, "Mumbai 400013"]);
  });

  it("never puts a new flat in front of an old street in another city", () => {
    const chat = addressChat("Pincode mismatch", "en").say("Flat 5, 560034");
    expect(chat.last.state.question).toEqual({ ask: "street" });
    expect(chat.say("no").last.state.question).toEqual({ ask: "street" });
    expect(readBack(chat.say("MG Road").say("no landmark"))).toEqual(["Flat 5, MG Road", null, "Bengaluru 560034"]);
  });
});

// --- Corrections ----------------------------------------------------------------------------------

const EN = "Flat 5, MG Road, near City Mall, Bengaluru 560034";
const HI = "फ्लैट 5, एमजी रोड, सिटी मॉल के पास, बेंगलुरु 560034";
const TA = "பிளாட் 5, காந்தி சாலை, சிட்டி மால் அருகில், சென்னை 600040";
const BUILDING = "Flat 5, Shanti Apartments, MG Road, near City Mall, Bengaluru 560034";
const BENGALURU = "Bengaluru 560034";
const CHENNAI = "Chennai 600040";

/** They have given the address on the left, and see it in our question. */
const CORRECTIONS: [Language, before: string, correction: string, Address][] = [
  // The number.
  ["en", EN, "No, it's Flat 6", ["Flat 6, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "Flat 6, not 5", ["Flat 6, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "flat number is 6", ["Flat 6, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "House number should be 6", ["Flat 6, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "wrong flat, it is 15B", ["Flat 15B, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "sorry flat 16", ["flat 16, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "Actually the flat number is 50, not 5", ["Flat 50, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "No. Flat no. 15", ["Flat no. 15, MG Road", "City Mall", BENGALURU]],
  ["en", EN, "Yes Flat 5A MG Road", ["Flat 5A MG Road", "City Mall", BENGALURU]],
  ["en", EN, "2nd floor", ["Flat 5, 2nd floor, MG Road", "City Mall", BENGALURU]],
  ["en", BUILDING, "3rd floor also", ["Flat 5, 3rd floor, Shanti Apartments, MG Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "nahi, flat 6 hai", ["flat 6, MG Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "flat number 6 hai, 5 nahi", ["flat number 6, MG Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "flat 5 nahi, 15 hai", ["Flat 15, MG Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "sahi hai bas flat 15 hai", ["flat 15, MG Road", "City Mall", BENGALURU]],
  ["hi", HI, "नहीं, फ्लैट 6 है", ["फ्लैट 6, एमजी रोड", "सिटी मॉल", BENGALURU]],
  ["hi", HI, "फ्लैट 5 नहीं, 15 है", ["फ्लैट 15, एमजी रोड", "सिटी मॉल", BENGALURU]],
  ["hi", HI, "सही है, बस फ्लैट 15 है", ["फ्लैट 15, एमजी रोड", "सिटी मॉल", BENGALURU]],
  ["ta", TA, "இல்லை, பிளாட் 6", ["பிளாட் 6, காந்தி சாலை", "சிட்டி மால்", CHENNAI]],
  ["ta", TA, "பிளாட் 5 இல்லை, 15", ["பிளாட் 15, காந்தி சாலை", "சிட்டி மால்", CHENNAI]],
  ["ta", TA, "சரி, ஆனா பிளாட் 15", ["பிளாட் 15, காந்தி சாலை", "சிட்டி மால்", CHENNAI]],
  ["ta", TA, "ellam seri, flat 8 mattum", ["flat 8, காந்தி சாலை", "சிட்டி மால்", CHENNAI]],
  ["ta", TA, "3வது மாடி", ["பிளாட் 5, 3வது மாடி, காந்தி சாலை", "சிட்டி மால்", CHENNAI]],
  // The street or the building.
  ["en", EN, "It's Brigade Road, not MG Road", ["Flat 5, Brigade Road", "City Mall", BENGALURU]],
  ["en", EN, "Brigade Road not MG Road", ["Flat 5, Brigade Road", "City Mall", BENGALURU]],
  ["en", EN, "Its Church Street and not MG Road", ["Flat 5, Church Street", "City Mall", BENGALURU]],
  ["en", EN, "Flat 6, Brigade Road", ["Flat 6, Brigade Road", "City Mall", BENGALURU]],
  ["en", EN, "it's MG Road 2nd cross", ["Flat 5, MG Road 2nd cross", "City Mall", BENGALURU]],
  ["en", EN, "Flat 5, Lake View Apartments, MG Road", ["Flat 5, Lake View Apartments, MG Road", "City Mall", BENGALURU]],
  ["en", BUILDING, "it's Shanti Residency, not Shanti Apartments", ["Flat 5, Shanti Residency, MG Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "MG Road nahi, Brigade Road hai", ["Flat 5, Brigade Road", "City Mall", BENGALURU]],
  ["hinglish", EN, "MG Road nahi hai, Church Street hai", ["Flat 5, Church Street", "City Mall", BENGALURU]],
  ["hi", HI, "एमजी रोड नहीं, ब्रिगेड रोड है", ["फ्लैट 5, ब्रिगेड रोड", "सिटी मॉल", BENGALURU]],
  ["hi", HI, "एमजी रोड नहीं, चर्च स्ट्रीट", ["फ्लैट 5, चर्च स्ट्रीट", "सिटी मॉल", BENGALURU]],
  ["ta", TA, "காந்தி சாலை இல்லை, அண்ணா சாலை", ["பிளாட் 5, அண்ணா சாலை", "சிட்டி மால்", CHENNAI]],
  ["ta", TA, "காந்தி சாலை இல்ல, நேரு தெரு", ["பிளாட் 5, நேரு தெரு", "சிட்டி மால்", CHENNAI]],
  // The pincode.
  ["en", EN, "No, pincode is 560038", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["en", EN, "pincode 560038 not 560034", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["en", EN, "Change pincode to 560038", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["en", EN, "pin is wrong. 560038", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["hinglish", EN, "pincode galat hai, 560038 hai", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["hinglish", EN, "pin code 560038 kar do", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
  ["hi", HI, "पिनकोड गलत है, 560038 है", ["फ्लैट 5, एमजी रोड", "सिटी मॉल", "Bengaluru 560038"]],
  ["ta", TA, "பின்கோடு தப்பு, 600020", ["பிளாட் 5, காந்தி சாலை", "சிட்டி மால்", "Chennai 600020"]],
  // The landmark.
  ["en", EN, "the landmark is SBI ATM, not City Mall", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["en", EN, "landmark is wrong, it is near SBI ATM", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["en", EN, "opposite to Forum Mall, not City Mall", ["Flat 5, MG Road", "Forum Mall", BENGALURU]],
  ["en", EN, "Pls write landmark as Apollo Pharmacy", ["Flat 5, MG Road", "Apollo Pharmacy", BENGALURU]],
  ["en", EN, "yes, and mention opposite SBI ATM", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["en", EN, "yes and SBI ATM is the landmark", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["en", EN, "Please include the landmark: City Hospital", ["Flat 5, MG Road", "City Hospital", BENGALURU]],
  ["en", EN, "there is a temple opposite", ["Flat 5, MG Road", "temple", BENGALURU]],
  ["en", EN, "remove the landmark", ["Flat 5, MG Road", null, BENGALURU]],
  ["hinglish", EN, "SBI ATM ke paas, City Mall nahi", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["hinglish", EN, "landmark bhi likh lo, SBI ATM", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["hinglish", EN, "landmark me Apollo Pharmacy likh dena", ["Flat 5, MG Road", "Apollo Pharmacy", BENGALURU]],
  ["hinglish", EN, "SBI ATM landmark hai", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
  ["hinglish", EN, "landmark hata do", ["Flat 5, MG Road", null, BENGALURU]],
  ["hinglish", EN, "City Mall to door hai, Ganesh Mandir ke paas hai", ["Flat 5, MG Road", "Ganesh Mandir", BENGALURU]],
  ["hi", HI, "नहीं, एसबीआई एटीएम के पास", ["फ्लैट 5, एमजी रोड", "एसबीआई एटीएम", BENGALURU]],
  ["hi", HI, "एसबीआई एटीएम के पास भी लिख दो", ["फ्लैट 5, एमजी रोड", "एसबीआई एटीएम", BENGALURU]],
  ["hi", HI, "लैंडमार्क हटा दो", ["फ्लैट 5, एमजी रोड", null, BENGALURU]],
  ["hi", HI, "लैंडमार्क गलत है, गणेश मंदिर है", ["फ्लैट 5, एमजी रोड", "गणेश मंदिर", BENGALURU]],
  ["ta", TA, "லேண்ட்மார்க் பேருந்து நிலையம்", ["பிளாட் 5, காந்தி சாலை", "பேருந்து நிலையம்", CHENNAI]],
  ["ta", TA, "எஸ்பிஐ ஏடிஎம் அருகில் என்று சேர்த்துக்கோங்க", ["பிளாட் 5, காந்தி சாலை", "எஸ்பிஐ ஏடிஎம்", CHENNAI]],
  ["ta", TA, "லேண்ட்மார்க் வேண்டாம்", ["பிளாட் 5, காந்தி சாலை", null, CHENNAI]],
  ["ta", TA, "லேண்ட்மார்க் தப்பு, பிள்ளையார் கோவில்", ["பிளாட் 5, காந்தி சாலை", "பிள்ளையார் கோவில்", CHENNAI]],
  ["ta", TA, "enga veetu pakkathula Apollo hospital irukku", ["பிளாட் 5, காந்தி சாலை", "Apollo hospital", CHENNAI]],
];

describe("one part of the address is wrong", () => {
  it.each(CORRECTIONS)("%s: %s + %s", (language, before, correction, address) => {
    const chat = addressChat("Address not found", language).say(before);
    expect(readBack(chat)).not.toBeNull();
    chat.say(correction);
    expect(chat.sent).toEqual([]); // A correction is no yes. They see the new address first.
    expect(readBack(chat)).toEqual(address);
  });

  // The rules cannot place these. So they ask again, and save nothing. On the live site the AI reads them.
  it.each(["5A not 5", "you wrote 5 but it is 15", "Tower C please add", "15 number hai, 5 nahi", "you forgot the landmark, SBI ATM", "MG Road is wrong", "yes, not MG Road"])(
    "asks again when it is not sure what they mean: %s",
    (text) => {
      const chat = addressChat("Address not found", "en").say(EN).say(text);
      expect(chat.sent).toEqual([]);
      expect(chat.last.status).toBe("open");
      expect(chat.last.state.question).not.toBeNull();
    },
  );

  it("corrects the address on the parcel, when we have shown it to them", () => {
    const chat = addressChat("Address not found", "en").say("come tomorrow evening");
    expect(chat.text).toContain("108, Civil Lines");
    chat.say("yes, but flat 7").say("no landmark");
    expect(readBack(chat)).toEqual(["flat 7, 108, Civil Lines", null, "Mumbai 400013"]);
    expect(chat.say("yes").sent).toMatchObject([
      { action: "address", line1: "flat 7, 108, Civil Lines" },
      { action: "reattempt", date: "2026-12-26", slot: "evening" },
    ]);
  });
});

// --- Something is wrong, but they do not say what is right ------------------------------------------

/** The question that must come next. Showing them the same address again helps nobody. */
const OBJECTIONS: [asks: AddressPart, Language, before: string, texts: string][] = [
  ["landmark", "en", EN, "landmark is wrong | the landmark is not correct | wrong, the landmark is wrong"],
  ["landmark", "hinglish", EN, "landmark galat hai | landmark thappu"],
  ["landmark", "hi", HI, "लैंडमार्क गलत है"],
  ["landmark", "ta", TA, "லேண்ட்மார்க் தப்பு"],
  ["pincode", "en", EN, "pincode is wrong | the pincode is incorrect"],
  ["pincode", "hinglish", EN, "pincode galat hai"],
  ["pincode", "hi", HI, "पिनकोड गलत है"],
  ["pincode", "ta", TA, "பின்கோடு தப்பு"],
  ["number", "en", EN, "flat number is wrong | house number is wrong | the door number is wrong"],
  ["number", "hinglish", EN, "flat number galat hai | ghar ka number galat hai"],
  ["number", "hi", HI, "फ्लैट नंबर गलत है | मकान नंबर गलत है"],
  ["number", "ta", TA, "பிளாட் நம்பர் தப்பு | வீட்டு எண் தப்பு"],
  ["address", "en", EN, "the address is wrong | wrong | no | the street is wrong | building name is wrong | landmark and pincode are wrong"],
  ["address", "hinglish", EN, "address galat hai | nahi | gali galat hai"],
  ["address", "hi", HI, "पता गलत है | गली गलत है"],
  ["address", "ta", TA, "அட்ரஸ் தப்பு | தெரு தப்பு"],
];
const each = (texts: string) => texts.split(/[|\n]/).map((text) => text.trim()).filter(Boolean);

describe("something is wrong with the address that we have read back", () => {
  it.each(OBJECTIONS.flatMap(([asks, language, before, texts]) => each(texts).map((text) => [text, asks, language, before] as const)))(
    "%s -> asks for the %s",
    (text, asks, language, before) => {
      const chat = addressChat("Address not found", language).say(before).say(text);
      expect(chat.sent).toEqual([]);
      expect(chat.last.state.question).toEqual({ ask: asks });
    },
  );

  it.each<[objection: string, answer: string, Address]>([
    ["landmark is wrong", "SBI ATM", ["Flat 5, MG Road", "SBI ATM", BENGALURU]],
    ["landmark is wrong", "no", ["Flat 5, MG Road", null, BENGALURU]],
    ["flat number is wrong", "6", ["Flat 6, MG Road", "City Mall", BENGALURU]],
    ["flat number is wrong", "6 number hai", ["Flat 6, MG Road", "City Mall", BENGALURU]],
    ["flat number is wrong", "Flat 6B", ["Flat 6B, MG Road", "City Mall", BENGALURU]],
    ["pincode is wrong", "560038", ["Flat 5, MG Road", "City Mall", "Bengaluru 560038"]],
    ["the address is wrong", "Flat 9, Hill Road, near Post Office, Mumbai 400050", ["Flat 9, Hill Road", "Post Office", "Mumbai 400050"]],
  ])("%s, then %s: the rest of the address stays", (objection, answer, address) => {
    const chat = addressChat("Address not found", "en").say(EN).say(objection).say(answer);
    expect(readBack(chat)).toEqual(address);
    expect(chat.say("yes").sent).toMatchObject([{ action: "address", line1: address[0], landmark: address[1] }]);
  });

  it("asks only for the pincode when that is all that is wrong with the address on the parcel", () => {
    const chat = addressChat("Address not found", "en").say("come tomorrow evening").say("pincode is wrong");
    expect(chat.last.state.question).toEqual({ ask: "pincode" });
    expect(readBack(chat.say("400021"))).toEqual(["108, Civil Lines", null, "Mumbai 400021"]);
    expect(chat.say("yes").sent).toMatchObject([{ action: "address" }, { action: "reattempt", date: "2026-12-26", slot: "evening" }]);
  });
});

// --- The worst AI -----------------------------------------------------------------------------------

/** Names and numbers are hidden from the AI, so it can hear a yes in "It's Brigade Road, not MG Road". This one always does. */
const yesMan = (text: string) =>
  toReading({ language: "english", says: ["yes", "address_ok"], day: null, date: null, slot: null, address: null, understood: true }, mask(text), text);

/** What the rules cannot read to the end, or not at all. */
const NO_PLAIN_YES = `
  yes and add gate 2 | That's my old address | yes, Tower C | Tower C please add | yes but its on the 3rd floor | Correct, only the flat should be 8 | you wrote 5 but it is 15 | 5A not 5
  You missed the wing. C wing | yes, not MG Road | Right. Landmark could also be Ganesh Temple | near Forum, not City | What? I never said City Mall | Great, but City Mall is far. Use Ganesh Temple
  ye to purana address hai | ji haan, teesri manzil pe | haan, par C wing bhi likho | 15 number hai, 5 nahi | sahi hai lekin 51 number | Sunrise Towers likhna bhool gaye
  ये तो पुराना पता है | हां, पर सी विंग भी लिखो | तीसरी मंजिल भी लिख दो | இது பழைய அட்ரஸ் | idhu pazhaya address | ஆமா, ஆனா சி பிளாக் சேருங்க`;

describe("an AI that says yes to everything", () => {
  const withYesMan = (language: Language, before: string) => {
    const chat = addressChat("Address not found", language).say(before);
    chat.secondReader = yesMan;
    return chat;
  };

  it("cannot save an address that the customer has just corrected, or called wrong", () => {
    const corrections = CORRECTIONS.map(([language, before, text]) => ({ language, before, text }));
    const objections = OBJECTIONS.flatMap(([, language, before, texts]) => each(texts).map((text) => ({ language, before, text })));
    const unclear = each(NO_PLAIN_YES).map((text) => ({ language: "en" as const, before: EN, text }));
    const harmful = [...corrections, ...objections, ...unclear].filter(({ language, before, text }) => withYesMan(language, before).say(text).sent.length > 0);
    expect(harmful).toEqual([]);
  });

  it("is still good for a yes in words that the rules do not know", () => {
    expect(withYesMan("en", EN).say("absolutely spot on boss").sent).toMatchObject([{ action: "address", line1: "Flat 5, MG Road" }]);
  });

  it("and no customer has to say yes twice because of it", () => {
    const BEFORE = { en: EN, hinglish: EN, hi: HI, ta: TA };
    const saves = (text: string, chat: PureChat) => chat.say(text).sent.length > 0;
    for (const language of ["en", "hinglish", "hi", "ta"] as const) {
      const byTheRules = YES[language].filter((text) => saves(text, addressChat("Address not found", language).say(BEFORE[language])));
      expect(byTheRules.length).toBeGreaterThan(YES[language].length * 0.9);
      expect(byTheRules.filter((text) => !saves(text, withYesMan(language, BEFORE[language])))).toEqual([]);
    }
  });
});

// --- Remarks --------------------------------------------------------------------------------------

/** What people say when they correct themselves. None of it is a street. */
const REMARKS: [Language, before: string, remarks: string][] = [
  ["en", "Plot 9, Lane 4, Shivaji Colony, near Government school, pincode 64101", "Sorry | oops | typo | my mistake | Oh sorry its | my bad | spelling mistake | extremely sorry | apologies | Pardon me | ah right | hmm | Got it wrong | missed a digit | forgot one digit | one second... | ok wait | Thanks for checking"],
  ["hinglish", "Plot 9, Lane 4, Shivaji Colony, Government school ke paas, pincode 64101", "maaf kijiye | maaf karna | galti ho gayi | galti se likh diya | arre sorry | oh ho | ek number reh gaya | ek digit chhoot gaya | achha achha | ruko | likhne me galti"],
  ["hi", "प्लॉट 9, लेन 4, शिवाजी कॉलोनी, सरकारी स्कूल के पास, पिनकोड 64101", "माफ़ कीजिए | माफ करना | गलती हो गई | सॉरी | क्षमा करें | अरे हां | एक अंक छूट गया | गलती से लिख दिया"],
  ["ta", "Plot 9, Lane 4, Shivaji Colony, Government school அருகில், பின்கோடு 64101", "மன்னிக்கவும் | சாரி | மன்னிச்சிடுங்க | தப்பா போட்டுட்டேன் | manichidunga | mannikkavum | thappa potuten | ஓ சரி"],
];
const remarks = REMARKS.flatMap(([language, before, texts]) => each(texts).map((remark) => [remark, language, before] as const));

/** Of "Oops, 641012" the AI sees "[W1], [N1]", and it can take the W1 for a street. This one always does. */
const guesser = (asked: AddressPart | null) => (text: string) => {
  const masked = mask(text, { asked });
  const line1 = masked.text.match(/\[W\d+\]/g)?.join(" ") ?? null;
  const pincode = [...masked.hidden].find(([, word]) => /^\d{6}$/.test(word))?.[0] ?? null;
  const address = { line1, area: null, landmark: null, city: null, pincode };
  return toReading({ language: "english", says: [], day: null, date: null, slot: null, address, understood: true }, masked, text);
};

describe("a remark beside the address", () => {
  it.each(remarks)("%s, 641012: is a pincode, and no street", (remark, language, before) => {
    for (const secondReader of [() => null, guesser("pincode")]) {
      for (const text of [`${remark}, 641012`, `${remark} 641012`]) {
        const chat = addressChat("Address not found", language).say(before);
        expect(chat.last.state.question).toEqual({ ask: "pincode" });
        const street = chat.last.state.draft.address;
        chat.secondReader = secondReader;
        expect(readBack(chat.say(text))).toEqual([street?.line1, street?.landmark, "Coimbatore 641012"]);
      }
    }
  });

  it.each(
    each(`Sorry | oops | typo | my mistake | Oh sorry | my bad | extremely sorry | apologies | Pardon me | ah right | hmm | maaf kijiye | galti ho gayi | galti se likh diya | arre sorry | oh ho
      माफ़ कीजिए | गलती हो गई | सॉरी | क्षमा करें | மன்னிக்கவும் | சாரி | தப்பா போட்டுட்டேன் | manichidunga | ஓ சரி`),
  )("%s, Flat 5, MG Road: is not in front of the street", (remark) => {
    for (const text of [`${remark}, Flat 5, MG Road, 560034`, `${remark}. Flat 5, MG Road, 560034`]) {
      expect(read(text, { asked: "address" }).address).toMatchObject({ line1: "Flat 5, MG Road", pincode: "560034" });
    }
  });

  it("but a place that we do not know stays in the address", () => {
    const line = (text: string) => read(text, { asked: "pincode" }).address?.line1;
    expect(line("Flat 12, Hiranandani Gardens, Powai, 400076")).toBe("Flat 12, Hiranandani Gardens, Powai");
    expect(line("சாரி தெரு 5, 600017")).toBe("சாரி தெரு 5");
    const chat = addressChat("Address not found", "en").say("Flat 5, MG Road, near City Mall, pincode 56003");
    chat.secondReader = guesser("pincode");
    expect(readBack(chat.say("Koramangala 560034"))).toEqual(["Flat 5, MG Road, Koramangala", "City Mall", BENGALURU]);
  });
});

// --- What is no address ---------------------------------------------------------------------------

/** They hold a word like "building", "landmark" or "there", and often a number too. */
const NO_ADDRESS = `
  security will be there | watchman is there | someone is always there | nobody there | is anyone there | hello there | the boy was behind | he was standing in front
  put it there | leave it right there | keep the parcel right there | send it there | give it to the guard there | the office is there | your guy was not there
  update landmark | change the landmark | which landmark | the landmark | landmark is wrong | need landmark | what is the landmark | I told you the landmark | I will send the landmark
  is that the landmark | this is not the landmark | it is the landmark | the courier knows the landmark | landmark not required | landmark kya hai | landmark galat hai | yahi landmark hai
  लैंडमार्क क्या है | लैंडमार्क गलत है | यही लैंडमार्क है | लैंडमार्क बदलो | லேண்ட்மார்க் என்ன | லேண்ட்மார்க் தப்பு | லேண்ட்மார்க் வேணுமா | இதுதான் லேண்ட்மார்க்
  likh lo | note karo | please add | add kar do | जोड़ दो | சேர்த்துக்கோங்க | எழுதுங்க | please note | flat me koi nahi hai | building me lift nahi hai | house is locked
  first floor pe aana | ground floor pe koi nahi hai | main niche hu | main ghar pe rehta hu | I am on the first floor | house number galat hai | wrong flat | गलत घर | தப்பான வீடு
  door will be open after 6 pm | building gate closes at 9 pm | flat will be locked till 5 pm | house is locked for 3 days | road is blocked for 2 days | gate 10 baje band ho jata hai
  door 5 minute me khulega | flat me 6 baje ke baad aana | building me 2 din se lift band hai | road 2 din se band hai | दरवाजा 5 मिनट में खुलेगा | मकान 2 दिन बंद है | रोड 2 दिन से बंद है
  தெரு 2 நாளா மூடியிருக்கு | மாடி கதவு 6 மணிக்கு மூடிடுவாங்க | call me 10 minutes before you reach the building | bring it to my house at 4 | come to the flat by 11 am
  ghar door hai 5 km | main 5 km door hu | office door hai yahan se 2 km | I am 5 km away from the house | घर से 10 किलोमीटर दूर हूं | my house is 200 meters from the main road`;

describe("no address at all", () => {
  it.each(each(NO_ADDRESS))("%s", (text) => {
    expect(read(text).address).toBeNull();
  });
});

// --- The line itself ------------------------------------------------------------------------------

describe("house and street in one line", () => {
  it.each(["Flat 12B", "45", "B-204", "Tower B, 2nd floor", "मकान नंबर 45", "दूसरी मंजिल", "பிளாட் 302", "கதவு எண் 12/3", "makan number 45"])("%s is only a door", (line) => {
    expect(isOnlyADoor(line)).toBe(true);
  });

  it.each(["MG Road", "45 MG Road", "Flat 5, Shanti Apartments", "Sector21", "No 5 Gate", "गांधी नगर", "காந்தி சாலை"])("%s is more than a door", (line) => {
    expect(isOnlyADoor(line)).toBe(false);
  });

  it("knows which number is the house", () => {
    for (const line of ["45 MG Road", "B-17, Saket", "Flat 302", "12, गली नंबर 4", "House 7, Sector 21"]) expect(hasHouseNumber(line), line).toBe(true);
    for (const line of ["MG Road", "Sector 21", "Road No. 12", "2nd Cross, Indiranagar", "गली नंबर 4", "3rd Floor, Maple Heights"]) expect(hasHouseNumber(line), line).toBe(false);
  });

  it.each([
    ["Flat 5", "MG Road", "Flat 5, MG Road"],
    ["MG Road", "Flat 5", "Flat 5, MG Road"],
    ["Shanti Apartments, MG Road", "Tower B, Flat 5", "Flat 5, Tower B, Shanti Apartments, MG Road"],
    ["45 MG Road", "46", "46, MG Road"],
    ["B-204 2nd floor, MG Road", "3rd floor", "B-204, 3rd floor, MG Road"],
    ["Flat 5, House 14, MG Road", "Flat 6", "Flat 6, House 14, MG Road"],
    ["Flat 5, Sector 21", "Sector 22", "Flat 5, Sector 22"],
    ["Flat 5, MG Road", "Flat 5, MG Road", "Flat 5, MG Road"],
    ["Flat 5, MG Road", "77, Link Road", "77, Link Road"],
  ])("%s + %s = %s", (known, piece, line) => {
    expect(addPiece(known, piece)).toBe(line);
  });

  it("puts the missing door in front of the street on the parcel, and never twice", () => {
    expect(doorAndStreet("Flat 5", "108, Civil Lines")).toBe("Flat 5, 108, Civil Lines");
    expect(doorAndStreet("House number 108", "108, Civil Lines")).toBe("108, Civil Lines");
    expect(doorAndStreet("Flat 303", "Flat 302, Civil Lines")).toBe("Flat 303, Civil Lines");
  });
});
