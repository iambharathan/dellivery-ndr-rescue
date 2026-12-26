/** Hinglish is Hindi typed in English letters. */
export const LANGUAGES = ["en", "hinglish", "hi", "ta"] as const;
export type Language = (typeof LANGUAGES)[number];

const words = (list: string) => new Set(list.trim().split(/\s+/));

/**
 * Words that give the language away. Left out on purpose:
 * - words used in all four: ok, yes, no, stop, please, thanks, address, pincode;
 * - words that mean something in both: "main", "to", "the", "do", "is", "me", "are", "par".
 */
const HINGLISH = words(`
  hai hain hoon hu hun ho tha thi thhe nahi nahin nhi nai haan haa han haanji hanji kal parso parson aaj abhi
  subah subha suba dopahar dopeher shaam sham raat ghar ka ki ke ko se pe mein mai maine mene mera meri mere
  mujhe mujhko hum hume humara hamara aap aapka aapko tum tumhara kya kyun kyu kaun kab kahan kaha kitna kitne
  kitni karo kar karna karni kardo karta karti karunga karungi karao dena dijiye dedo bhej bhejo bhejna bhejdo
  bheja aana aao aaya aayega jao jaana gaya gayi gaye lena lunga lungi loonga lelo chahiye chaiye chahie theek
  thik teek sahi galat wapas wapis vapas vapis paas samne saamne piche peeche band phir pehle pahle toh bhi aur
  yeh ye woh wo bhai bhaiya accha acha achha batao baje baad koi sab kuch rupaye paisa paise jeeta raha rahe
  rahi rahunga rahungi milega mila milegi mat bilkul zaroor jarur chalega pata somvar somwar mangalvar mangalwar
  budhvar budhwar guruvar guruwar shukravar shukrawar shanivar shaniwar ravivar raviwar itvar itwaar
  dhanyavaad dhanyawad shukriya kisi agle hafte tarikh bekaar bekar bakwas pagal tumhari tumhare sirf wala wali wale
`);
const ENGLISH = words(`
  i im ive my it its was this that want dont come deliver delivered can could you your will would have had not
  did didnt am be been for with when what how why who where which send we our us tomorrow morning afternoon
  evening today monday tuesday wednesday thursday friday saturday sunday wrong missing never ordered any after
  before home anymore return give pay need someone there of and
`);
/** Tamil typed in English letters. We understand it and answer in Tamil script. */
const TANGLISH = words(`
  naalai nalai naalaikku nalaikku naalaiku nalaiku kaalai kaalaila kaalaiyil maalai maalaila maalaiyil madhiyam
  mathiyam venum venam vendum vendam illa illai aama aamam seri enaku enakku vaanga vanga anuppunga pannunga
  panunga pannu irukku iruku eppo inaiku innaikku innaiku enna yaaru evlo evvalavu romba nandri vanakkam
  kidaikuma kidaikkuma kidaikum mudiyuma mudiyum mudiyadhu mudiyaadhu mudiyala irukken iruken iruppen irupaan
  irupanga varuven varuvanga varanum varala vandhuduchu vandhuruchu pannanum sollunga solren engaluku ungaluku
  podunga kodunga neram nerathula veetla veetula oorla adhukku idhu andha indha
`);

/**
 * The language to answer in, or null when the message does not tell.
 *
 * One native letter is enough: "पता गलत है। Flat 302, Shanti Apartments" is Hindi, although most of
 * its letters are English. And "STOP" or a bare pincode must not change the language of the chat.
 */
export function detectLanguage(text: string): Language | null {
  if (/\p{Script=Tamil}/u.test(text)) return "ta";
  if (/\p{Script=Devanagari}/u.test(text)) return "hi";
  const said = text.toLowerCase().replace(/['’]/g, "").replace(/\bthank (?:you|u)\b/g, "").match(/[a-z]+/g) ?? [];
  if (said.some((word) => TANGLISH.has(word))) return "ta";
  // Hinglish speakers mix in English all the time. English speakers never say "bhej do".
  if (said.some((word) => HINGLISH.has(word))) return "hinglish";
  if (said.some((word) => ENGLISH.has(word))) return "en";
  return null;
}

/** Telugu, Bengali, Urdu and so on: letters that none of our four languages uses. */
export function isOtherScript(text: string): boolean {
  return /(?![\p{Script=Latin}\p{Script=Devanagari}\p{Script=Tamil}])\p{L}/u.test(text);
}

const ON_FILE: Record<string, Language> = {
  en: "en",
  english: "en",
  hi: "hi",
  hindi: "hi",
  hinglish: "hinglish",
  "hi-latn": "hinglish",
  ta: "ta",
  tamil: "ta",
};

/**
 * The language of the first message, before the customer has written anything.
 *
 * Three parcels in ten have no language on file. For those we use the postal region, the first two
 * digits of the pincode. Checked against the parcels that do have a language: right for 1,224 of
 * 1,360 (90%). It misses only the Hindi speakers in Mumbai, and any reply corrects it.
 */
export function openingLanguage(onFile: string | null, pincode: string): Language {
  const known = ON_FILE[onFile?.trim().toLowerCase() ?? ""];
  if (known) return known;
  const region = Number(pincode.slice(0, 2));
  const within = (from: number, to: number) => region >= from && region <= to;
  if (within(60, 64)) return "ta"; // Tamil Nadu
  const hindiBelt =
    within(11, 13) || // Delhi, Haryana
    within(20, 28) || // Uttar Pradesh, Uttarakhand
    within(30, 34) || // Rajasthan
    within(45, 49) || // Madhya Pradesh, Chhattisgarh
    within(80, 85); // Bihar, Jharkhand
  return hindiBelt ? "hi" : "en";
}
