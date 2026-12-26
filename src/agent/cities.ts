/**
 * The ten cities the TMS delivers to, by the first three digits of the pincode. Taken from the 2,000
 * parcels of the pilot. The pincode check of the TMS says whether we deliver, but not to which city.
 */
const CITY_OF: Record<string, string> = {
  "110": "Delhi",
  "226": "Lucknow",
  "302": "Jaipur",
  "400": "Mumbai",
  "411": "Pune",
  "500": "Hyderabad",
  "560": "Bengaluru",
  "600": "Chennai",
  "641": "Coimbatore",
  "800": "Patna",
};

const NAMES: Record<string, string> = {
  Bengaluru: "bengaluru, bangalore, बेंगलुरु, बैंगलोर, பெங்களூரு, பெங்களூர்",
  Chennai: "chennai, madras, चेन्नई, சென்னை",
  Coimbatore: "coimbatore, kovai, कोयंबटूर, கோயம்புத்தூர், கோவை",
  Delhi: "delhi, new delhi, दिल्ली, नई दिल्ली, டெல்லி",
  Hyderabad: "hyderabad, हैदराबाद, ஹைதராபாத்",
  Jaipur: "jaipur, जयपुर, ஜெய்ப்பூர்",
  Lucknow: "lucknow, लखनऊ, லக்னோ",
  Mumbai: "mumbai, bombay, मुंबई, மும்பை",
  Patna: "patna, पटना, பாட்னா",
  Pune: "pune, poona, पुणे, புனே",
};
const BY_NAME = new Map(Object.entries(NAMES).flatMap(([city, all]) => all.split(", ").map((name) => [name, city])));

/** The states of these cities. The TMS has no field for them, and with a pincode nobody needs them. */
const STATES = [
  "karnataka|ka|tamil\\s?nadu|tn|maharashtra|mh|telangana|andhra pradesh|ap|rajasthan|uttar pradesh|up|u\\.p\\.?|bihar|india",
  "कर्नाटक|तमिल\\s?नाडु|महाराष्ट्र|तेलंगाना|राजस्थान|उत्तर प्रदेश|यूपी|बिहार|भारत",
  "கர்நாடகா?|தமிழ்\\s?நாடு|மகாராஷ்டிரா|மகாராஷ்ட்ரா|தெலங்கானா|ராஜஸ்தான்|உத்தர(?:ப்)? பிரதேசம்|பீகார்|இந்தியா",
].join("|");
const STATE_AT_THE_END = new RegExp(`(?:^|\\s+)(?:${STATES})$`, "iu");

/** Any name of a city or a state, as a part of a pattern. */
export const CITY_OR_STATE = [...BY_NAME.keys(), STATES].join("|");

export function cityOfPincode(pincode: string): string | null {
  return CITY_OF[pincode.slice(0, 3)] ?? null;
}

/** The city, when the text is nothing but a city: "Lucknow", "Lucknow UP". */
export function cityNamed(text: string): string | null {
  return BY_NAME.get(text.trim().replace(STATE_AT_THE_END, "").toLowerCase()) ?? null;
}

const ANY_CITY = new RegExp(`(?<![\\p{L}\\p{M}])(?:${[...BY_NAME.keys()].join("|")})(?![\\p{L}\\p{M}])`, "giu");

/** The city in a sentence, and if there are more, the last one: "I have moved from Pune to Bangalore". */
export function cityIn(sentence: string): string | null {
  return cityNamed(sentence.match(ANY_CITY)?.at(-1) ?? "");
}

export function isState(text: string): boolean {
  return text.trim().replace(STATE_AT_THE_END, "") === "";
}

/** "Baner Road Pune", in Pune: "Baner Road". But "Navi Mumbai" and "Old Delhi" are names of their own. */
export function withoutCity(line1: string, city: string): string {
  const names = NAMES[city]?.replaceAll(", ", "|");
  if (!names) return line1;
  const itsOwnName = "(?<!(?:^|[\\s,])(?:navi|old|purani|north|south|central|नवी|पुरानी|நவி|பழைய))";
  return line1.replace(new RegExp(`(?<=[^\\s,])${itsOwnName}\\s+(?:${names})(?:\\s+(?:${STATES}))?$`, "iu"), "");
}
