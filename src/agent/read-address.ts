import { doorIn, isOnlyADoor, PLACE_WORD, STREET } from "./address-line";
import { CITY_OR_STATE, cityIn, cityNamed, isState } from "./cities";
import { findMeaning } from "./meaning";
import type { AddressParts, Reading } from "./reading";
import { SENTENCE_WORDS } from "./sentence-words";
import type { AddressPart } from "./state";
import { asciiDigits, pattern, plain } from "./words";

/**
 * Takes the address out of a message: house and street, landmark, city and pincode.
 *
 * This happens here, on our own server. The AI may help to sort an address, but it sees "[N1], [W1] Road"
 * in place of the words, see src/ai: addresses and phone numbers must not end up in anyone else's logs.
 * What is left of the message (`rest`) goes on to the next reader.
 *
 *   "Address galat hai. Flat 302, Shanti Apartments, SBI ATM ke paas, pincode 226010. Kal subah aana"
 *    -> line1 "Flat 302, Shanti Apartments", landmark "SBI ATM", pincode "226010",
 *       rest "Address galat hai. Kal subah aana"
 */

export function readAddress(
  text: string,
  /** What we asked for last. "Hanuman temple" is only a landmark if we asked for one. */
  asked: AddressPart | null = null,
): { address: AddressParts | null; rest: string } {
  const { pincode, body } = takePincode(withoutPhones(asciiDigits(text)), asked);
  const parts: AddressParts = { line1: null, landmark: null, city: null, pincode };
  const lines: string[] = [];
  const rest: string[] = [];

  for (const sentence of sentencesOf(body).map(inPieces)) {
    if (!isAboutAPlace(sentence) && (asked === null || asked === "pincode")) {
      rest.push(sentence);
      continue;
    }
    for (const piece of piecesOf(sentence.replace(YES_IN_FRONT, "$1, "))) {
      if (piece === "" || piece === PIN) continue;
      if (isRuledOut(piece)) {
        rest.push("no");
        continue;
      }
      if (namesNoPlace(piece) || THEIR_NAME.test(piece) || IS_FAR.test(piece) || (TELLS_ABOUT_IT.test(piece) && !/\d/.test(piece))) {
        rest.push(piece);
        continue;
      }
      const found = takeLandmark(piece);
      if (found) parts.landmark ??= found.landmark;
      const place = withoutLeadIn(withoutLabel(found ? found.before : piece));
      if (A_REMARK.test(piece) && place === "") rest.push(piece);
      if (place === "" || isState(place)) continue;
      const city = cityNamed(place);
      // "Sorry, flat 16", "sahi hai, bas flat 15": what we understand beside the door is no part of the address.
      const { door = "", others = "" } = doorIn(place) ?? {};
      if (city) parts.city = city;
      else if (door && others === "") lines.push(withoutLeadIn(door));
      else if (!looksLikeAPlace(place) || isASentence(place)) rest.push(found ? place : piece);
      else if (door && isSmallTalk(others)) {
        lines.push(withoutLeadIn(door));
        rest.push(others);
      } else lines.push(place);
    }
  }
  // "Oops 641012", "ek number reh gaya, 641012": we have asked only for the pincode, and nothing here looks like a street.
  if (asked === "pincode" && !lines.some((place) => hasANumber(place) || PLACE_WORD.test(place))) rest.push(...lines.splice(0));
  // Only now, because many name it at the very end: "Flat 302, Shanti Apartments, Sector 21, SBI ATM ke paas".
  if (asked === "landmark" && !parts.landmark) {
    const landmark = landmarkAmong(lines);
    if (landmark.length > 0) parts.landmark = landmark.map((place) => place.match(BEFORE_IT)?.[2] ?? place).join(", ");
    const isStreet = (place: string) => !landmark.includes(place);
    lines.splice(0, lines.length, ...lines.filter(isStreet));
  }
  if (lines.length > 0) parts.line1 = lines.join(", ");
  parts.city ??= cityIn(rest.join(". ")); // "I have moved to Bangalore, Flat 5, MG Road"
  const isEmpty = !parts.line1 && !parts.landmark && !parts.pincode;
  return isEmpty ? { address: null, rest: text } : { address: parts, rest: rest.join(". ") };
}

// --- Pincode --------------------------------------------------------------------------------------

/** Stands where the pincode was. */
const PIN = "¶";
const PIN_WORD = "(?:\\b(?:pin\\s?code|pin|postal\\s?code|zip(?:\\s?code)?)|पिन\\s?कोड|पिन|பின்\\s?கோடு|பின்)";
const SMALL = "(?:\\s*(?:is|no|number|hai|है|:|-|=|\\.))*\\s*";
/** With the word "pincode" in front, any number is meant as one, also a wrong one like 41102. */
const NAMED_PIN = new RegExp(`${PIN_WORD}${SMALL}(\\d{3}[\\s-]\\d{3}|\\d{3,8})(?!\\d)`, "giu");
/** Most people write "Bangalore-560034". But "080-560034" is a phone number. */
const SIX_DIGITS = /(?<!\d[/–-]?)([1-9]\d{2}\s?\d{3})(?![\d/])/g;
/** "..., near SBI ATM, 40002", "Pune-41102": a number of this length alone, or after a city, is a mistyped pincode. */
const LONELY = new RegExp(
  `(?<=^|[,.;:\\n]\\s*|sorry,?\\s+|(?<![\\p{L}\\p{M}])(?:${CITY_OR_STATE})\\s*[–-]?\\s*)(\\d{5}|\\d{7})(?=\\s*(?:$|[,.;\\n]|hai|है))`,
  "giu",
);
const ANY_NUMBER = /(?<!\d)(\d{3}[\s-]\d{3}|\d{4,8})(?!\d)/g;
/** "400021 or 400022": we cannot choose for them, so we take neither and ask. */
const EITHER = /(?<!\d)[1-9]\d{2}\s?\d{3}[\s,]+(?:or|ya|या|அல்லது)[\s,]+[1-9]\d{2}\s?\d{3}(?!\d)/giu;
/** "Not 641011", "wrong 641011". But "I got it wrong 641012" names the right one. */
const NOT_THIS = /(?:not|(?<!\b(?:it|is|was)\s+)wrong)\s*$/i;
const NOT_THIS_AFTER = /^\s*(?:nahi|nahin|nhi|not(?!\s*\d)|galat|is wrong|नहीं|गलत|இல்லை|தவறு|தப்பு)/i;

function takePincode(text: string, asked: AddressPart | null): { pincode: string | null; body: string } {
  text = text.replace(EITHER, " ");
  const patterns = [NAMED_PIN, SIX_DIGITS, LONELY, ...(asked === "pincode" ? [ANY_NUMBER] : [])];
  for (const numbers of patterns) {
    const wanted = [...text.matchAll(numbers)].filter(
      ({ 0: all, index }) => !NOT_THIS.test(text.slice(0, index)) && !NOT_THIS_AFTER.test(text.slice(index + all.length)),
    );
    // "It was 110015, now 110016": the last one counts.
    const last = wanted.at(-1);
    if (!last) continue;
    const before = text.slice(0, last.index).replace(/(?:[\s:=#/–-]|\s(?:and|aur|और|மற்றும்)(?=\s))+$/iu, "");
    const body = `${before}, ${PIN} , ${text.slice(last.index + last[0].length)}`;
    return { pincode: last[1]!.replace(/\D/g, ""), body };
  }
  return { pincode: null, body: text };
}

// --- Landmark -------------------------------------------------------------------------------------

const BEFORE_IT =
  /^(.*?)(?:^|\s)(?:near(?:\s+(?:to|by))?|nearby|opp(?:osite)?\.?(?:\s+to)?|behind|besides?|next\s+to|adjacent\s+to|in\s+front\s+of|(?:nearest\s+)?land\s?mark(?:\s+(?:is|as|should\s+be|hai|mein|me|है|में))?|लैंडमार्क(?:\s+(?:है|में))?|லேண்ட்மார்க்)[\s:.–-]+(?!(?:hai|है)$)(.+)$/iu;
const AFTER_IT = [
  /^(.+?)\s+(?:ke|ki|k)\s+(?:paas|pas|pass|samne|saamne|aage|piche|peeche|pichhe|peechhe|bagal|side|najdeek|nazdeek|nazdik)\b(?:\s+(?:hi|hai|mein|me|wala|wali))*\s*(.*)$/iu,
  /^(.+?)\s+के\s+(?:पास|सामने|आगे|पीछे|बगल|नजदीक|नज़दीक)(?:\s+(?:ही|है|में))*\s*(.*)$/u,
  /^(.+?)\s*(?:அருகில்|அருகே|எதிரில்|எதிரே|பின்புறம்|பின்னால்|பக்கத்தில்|பக்கத்துல)\s*(.*)$/u,
  /^(.+?)\s+(?:pakkathula|pakathula|pakkathil|edhirla|ethirla|edhiril|ethiril|arugil)(?:\s+(?:irukku|iruku|dhan|than))*\s*(.*)$/iu,
  /^(?!.*(?:வர|மதிய|மாலை|காலை|சாயங்கால|மணி))(.+?)\s+(?:பின்னாடி|முன்னாடி|எதிர்ல|எதிரில|பக்கத்தில|கிட்ட)(?![\p{L}\p{M}])\s*(.*)$/u,
  // "பிள்ளையார் கோவில் பக்கம்". But "இந்த பக்கம்" is only "around here".
  /^(?!.*(?:வர|மதிய|மாலை|காலை|சாயங்கால|மணி|இந்த|அந்த|எந்த|எங்க|நம்ம))(.+?)\s+பக்கம்()$/u,
];
/** "There is an SBI ATM nearby", "paas mein SBI ATM hai", "பக்கத்துல Hanuman temple இருக்கு": nearby what? Their home. */
const NEARBY = [
  /^(?:there\s+is\s+|there['’]s\s+|we\s+have\s+)?(?:an?\s+|the\s+)?(.+?)\s+(?:(?:is\s+)?(?:near\s?by|close\s?by|next\s+door|around\s+the\s+corner)|is\s+right\s+(?:there|below|downstairs|outside|opposite|behind))$/iu,
  // Only after "there is": "the boy was behind" and "leave it right there" name no landmark.
  /^(?:there\s+is|there['’]s|we\s+have)\s+(?:an?\s+|the\s+)?(.+?)\s+(?:right\s+there|(?:(?:right|just)\s+)?(?:opposite|behind|below|downstairs|in\s+front|across\s+the\s+(?:road|street)))$/iu,
  /^(?:(?:mere|hamare|humare|yahan|yaha|bilkul|ekdum|aas)\s+)*(?:paas|pas|pass|bagal|side|samne|saamne|piche|peeche|najdeek|nazdeek)\s+(?:(?:mein|me|main|hi|ek)\s+)*(.+?)\s+(?:hai|h|padta\s+hai|bhi\s+hai)$/iu,
  /^(?:ek\s+)?(.+?)\s+(?:hai|h)\s+(?:(?:mere|hamare|humare|ghar|ke|yahan|yaha|bilkul|ekdum|aas)\s+)*(?:paas|pas|pass|bagal|side|samne|saamne|piche|peeche|najdeek|nazdeek)(?:\s+(?:mein|me|main|hi))*$/iu,
  /^(?:(?:मेरे|हमारे|यहां|यहाँ|बिल्कुल|आस)\s+)*(?:पास|बगल|सामने|पीछे|नजदीक|नज़दीक)\s+(?:(?:में|ही|एक)\s+)*(.+?)\s+(?:है|पड़ता\s+है|भी\s+है)$/u,
  /^(?:एक\s+)?(.+?)\s+है\s+(?:(?:मेरे|हमारे|घर|के|यहां|यहाँ|बिल्कुल|आस)\s+)*(?:पास|बगल|सामने|पीछे|नजदीक|नज़दीक)(?:\s+(?:में|ही))*$/u,
  /^(?:பக்கத்துலயே|பக்கத்துல|பக்கத்தில்|பக்கத்திலேயே|அருகில்|அருகிலேயே|அருகே|எதிரில்|எதிரே|எதிர்ல|பின்னாடி|பின்னால்)\s+(?:ஒரு\s+)?(.+?)(?:\s+(?:இருக்கு|இருக்குது|இருக்கிறது|உள்ளது))?$/u,
  /^(?:ஒரு\s+)?(.+?)\s+(?:இருக்கு|இருக்குது|இருக்கிறது|உள்ளது)\s+(?:(?:எங்க|என்|வீட்டு|வீட்டுக்கு)\s+)*(?:பக்கத்துலயே|பக்கத்துல|பக்கத்தில்|அருகில்|அருகே|எதிரில்|எதிரே|எதிர்ல|பின்னாடி|பின்னால்)$/u,
];
/** "Paas mein kuch nahi hai" names nothing. */
const NOTHING = /(?<![\p{L}\p{M}])(?:no|not|nothing|none|nobody|nahi|nahin|nhi|kuch|koi|नहीं|कुछ|कोई|இல்ல|இல்லை|எதுவும்|யாரும்|illa|edhuvum)(?![\p{L}\p{M}])/iu;
/**
 * "There is no landmark near my house", "nothing nearby", "ghar ke paas kuch nahi hai", "பக்கத்துல எதுவும் இல்ல".
 * In English the "no" comes first, in Hindi and Tamil it comes last. But "No 5 Gate", "Nai Sarak" and "no, near SBI ATM" name a place.
 */
const NO_PLACE = new RegExp(
  "^(?:(?:there|here|we|i|is|are|have|has|really|actually|sorry|sir|madam|told|you|said|already|that|as|but)\\s+)*(?:there|is|are|do|does|have|has)?\\s*" +
    "(?:not|nothing|none|(?<=[a-z])n['’]?t|no(?!\\.?\\s*\\d|\\s+(?:near|opp|opposite|behind|besides?|next|in|it|its|my|we|i)\\b))\\b" +
    "|(?<![\\p{L}\\p{M}])(?:nahi|nahin|nahii|nhi|nai|illa|illai|नहीं|नही|இல்ல|இல்லை|இல்லங்க|இல்லீங்க|கிடையாது)(?:\\s+(?:hai|hain|h|he|ji|yaar|bhai|sir|madam|है|हैं|जी|சார்|மேடம்))*[\\s.]*$",
  "iu",
);
const LANDMARK = "(?:land\\s?mark|लैंडमार्क|லேண்ட்மார்க்)";
/** "Remove the landmark", "landmark hata do", "லேண்ட்மார்க் வேண்டாம்". */
const WITHOUT_IT = new RegExp(
  `(?:remove|delete|drop|without)\\s+(?:(?:the|that|this)\\s+)?${LANDMARK}` +
    `|${LANDMARK}\\s+(?:(?:ko|को)\\s+)?(?:hata|nikal|remove|delete|हटा|निकाल|எடுத்|நீக்|வேண்டாம்|வேணாம்|vendam|venam)`,
  "iu",
);
const namesNoPlace = (piece: string) => !/\d/.test(piece) && (NO_PLACE.test(piece) || WITHOUT_IT.test(piece));

/** We have asked "Which landmark is nearby? Reply NO if there is none", or for the house number, and they answer "none". */
export function saysThereIsNone(text: string): boolean {
  return sentencesOf(text).some((sentence) => piecesOf(sentence).some(namesNoPlace));
}

/** People answer like a form: "House no: 45, Street: MG Road, City - Pune". Only a number needs its label: "Lane: 4". */
const LABEL =
  "(?:street|road|lane|area|locality|colony|society|building|apartment|city|town|state|district|address(?:\\s+line)?\\s*\\d?" +
  "|gali|sadak|mohalla|ilaka|shahar|sheher|सड़क|गली|मोहल्ला|इलाका|कॉलोनी|बिल्डिंग|शहर|राज्य|தெரு|சாலை|பகுதி|கட்டிடம்|ஊர்|நகரம்|மாநிலம்)" +
  "(?:\\s+(?:name|ka\\s+naam|का\\s+नाम|பெயர்)(?=[\\s:=–-]))?";
const LABEL_IN_FRONT = new RegExp(
  `^(?:(?:and|aur|और)\\s+)?(?:(?:the|my)\\s+)?${LABEL}(?:\\s*[:=]|\\s+(?:is(?:\\s+called)?|hai|है)\\s|(?<=(?:name|naam|नाम|பெயர்)\\s*)\\s)(?!\\s*\\d+\\w?$)\\s*`,
  "iu",
);
const LABEL_WITH_A_DASH = new RegExp(
  `(?<![\\p{L}\\p{M}])(${LABEL}|land\\s?mark|name|(?:house|flat|door|plot)(?:\\s+(?:no|number))?\\.?)\\s*[–-]\\s+`,
  "giu",
);
const THEIR_NAME = /^(?:(?:my|customer|full|mera)\s+)?(?:name|naam|नाम|பெயர்)\s*(?:[:=]|\s(?:is|hai|है)\s)/iu;
export const withoutLabel = (piece: string) => piece.replace(LABEL_IN_FRONT, "").trim();

/** "SBI ATM is the landmark", "SBI ATM landmark hai". But "remove the landmark" names none. */
const IS_THE_LANDMARK = new RegExp(
  "^(?:(?:yes|ok|haan|हां|हाँ|ஆமா|and|aur|और)\\s+)*(.+?)\\s+" +
    `(?:(?:is|will\\s+be|hi|dhan|ही|தான்)\\s+(?:(?:the|my|our|nearest)\\s+)*${LANDMARK}(?:\\s+(?:hai|है))?|${LANDMARK}\\s+(?:hai|है))$`,
  "iu",
);

const MY_HOME = /^(?:my|our|the|mere|hamare|humare|enga|en|मेरे|हमारे|என்|எங்கள்)?\s*(?:house|home|ghar|building|veetu|veettu|veetukku|घर|வீட்டு|வீட்டுக்கு|வீடு)$|^(?:it|me|us|here|mine)$/iu;

function takeLandmark(piece: string): { landmark: string; before: string } | null {
  if (namesNoPlace(piece)) return null;
  for (const words of NEARBY) {
    const [, place = ""] = piece.match(words) ?? [];
    if (place) return NOTHING.test(place) || ABOUT_PEOPLE.test(place) ? null : named(place);
  }
  const [, street = "", itself = ""] = piece.match(BEFORE_IT) ?? [];
  const before = street.replace(/\s+(?:and|aur|और)(?:\s+(?:the|my))?$/iu, "");
  const after = itself.match(BEFORE_IT)?.[2] ?? itself; // "Landmark: opposite DAV School"
  if (after) {
    // "There is an SBI ATM near my house": the landmark comes first.
    return MY_HOME.test(clean(after)) ? named(before.replace(/^there(?:\s+is|['’]s)\s+(?:an?\s+)?/i, "").replace(/\s+(?:right|just)$/i, "")) : named(after, before);
  }
  for (const words of AFTER_IT) {
    const [, place = "", more = ""] = piece.match(words) ?? [];
    if (!place) continue;
    if (MY_HOME.test(place.trim())) return more ? named(more) : null;
    // Without a comma the street runs into the landmark: "45 Shastri Nagar SBI bank ke samne".
    const [, street = "", rest = ""] = place.match(STREET_THEN_MORE) ?? [];
    return street ? named(rest, street) : named(place.replace(LEAD_IN, ""));
  }
  const [, place = ""] = piece.match(IS_THE_LANDMARK) ?? [];
  return place && !isASentence(place) ? named(place) : null;
}

/** We have asked for a landmark, and they answer without a "near". Which of these places is it? */
function landmarkAmong(places: string[]): string[] {
  const hasNumber = (place: string) => /\d/.test(place);
  if (places.length === 1) return places.filter((place) => !isAboutAPlace(place) && !(hasNumber(place) && isOnlyADoor(place)));
  if (!places.some(hasNumber)) return places;
  // With a number in it, this is the whole address again. Then a landmark is what is no street and no building.
  return places.filter((place) => !hasNumber(place) && !PLACE_WORD.test(place)).slice(-1);
}

/** "Landmark is wrong", "landmark thappu", "koi landmark nahi" and "லேண்ட்மார்க் என்ன" name no landmark. */
function named(landmark: string, before = ""): { landmark: string; before: string } | null {
  const isAName = looksLikeAPlace(landmark) && !wordsOf(landmark).every((word) => SENTENCE_WORDS.has(word) || saysItIsWrong(word));
  return isAName ? { landmark: clean(landmark), before: before.trim() } : null;
}

const clean = (name: string) =>
  name
    .replace(/[\s.!?।]+$/u, "")
    .replace(NOTE_IT_AT_THE_END, "")
    .replace(/\s+(?:hai|है|is|irukku|iruku|இருக்கு|இருக்குது|இருக்கிறது|உள்ளது)$|(?<=\d\S*)\s+(?:dhan|dhaan|தான்)$/iu, "")
    .trim();

// --- What is wrong ----------------------------------------------------------------------------------

const WRONG = pattern(`wrong, incorrect, not correct, not right, mistake*, old, galat*, purana, purani, thappu*, thavaru*, pazhaya,
  गलत*, गलती, पुराना, पुरानी, தப்பு*, தவறு*, தவறான*, பழைய`);
const PARTS: ["number" | "street" | "landmark" | "pincode", RegExp][] = [
  ["number", pattern("flat*, house no*, house number*, door*, number*, no, makan*, plot*, फ्लैट*, मकान*, नंबर*, பிளாட்*, எண்*, நம்பர்*, கதவு*")],
  ["street", pattern("street*, road*, lane*, building*, apartment*, society*, gali*, गली*, रोड*, सड़क*, बिल्डिंग*, சாலை*, தெரு*, ரோடு*, கட்டிடம்*")],
  ["landmark", pattern("landmark*, land mark*, लैंडमार्क*, லேண்ட்மார்க்*")],
  ["pincode", pattern("pin, pincode*, pin code*, postal code*, zip*, city*, पिन*, पिनकोड*, शहर*, பின்*, பின்கோடு*, ஊர்*")],
];

/** "The pincode is wrong", "landmark galat hai". For two parts, for the street or for "the address is wrong", it is all of it. */
export function wrongPartIn(text: string): Reading["wrong"] {
  const words = plain(text);
  if (words.search(WRONG) < 0) return undefined;
  const [part = null, another] = PARTS.filter(([, names]) => words.search(names) >= 0).map(([name]) => name);
  return part === null || part === "street" || another ? "address" : part;
}
const saysItIsWrong = (word: string) => ` ${word} `.search(WRONG) >= 0;

// --- House and street -----------------------------------------------------------------------------

const STREET_THEN_MORE = new RegExp(
  `^(.*\\d.*(?:${STREET})(?:\\s+(?:sector|phase|block|stage|ward|lane|gali|cross)\\s+\\w+)?)\\s+(.+)$`,
  "iu",
);

/** A pincode, a landmark, or a place word with a number. "The address is wrong" has none of them. */
function isAboutAPlace(sentence: string): boolean {
  if (sentence.includes(PIN)) return true;
  const pieces = piecesOf(sentence);
  if (pieces.some((piece) => takeLandmark(piece) !== null)) return true;
  // "It is Brigade Road, not MG Road": a street in place of another one.
  if (pieces.some(isRuledOut) && pieces.some((piece) => !isRuledOut(piece) && hasAName(piece))) return true;
  return hasANumber(sentence) && PLACE_WORD.test(sentence);
}

/** "The gate closes at 9 pm", "door 5 minute me khulega", "bring it to my house at 4": these numbers belong to no house. */
const A_TIME = new RegExp(
  "(?<![\\d/-])\\d{1,2}(?:[:.]\\d{2})?\\s*(?:am|pm|baje|bje|o['’]?clock|mins?|minutes?|hours?|hrs?|ghante|ghanta|days?|din|weeks?|hafte|hafta" +
    "|बजे|मिनट|घंटे|घंटा|दिन|हफ्ते|மணி(?:க்கு(?:ள்ள|ள்)?)?|நிமிஷம்|நிமிஷத்துல|நிமிடம்|நிமிடத்தில்|நாள்|நாளா|நாளில்)(?![\\p{L}\\p{M}])|(?<=\\sat\\s)\\d{1,2}$",
  "giu",
);
const hasANumber = (text: string) => /\d/.test(text.replace(A_TIME, ""));

/** "Ghar door hai 5 km", "City Mall is far": in Hindi "door" means far, and nobody lives at "5 km". */
const IS_FAR = new RegExp(
  "(?<![\\p{L}\\p{M}])(?:(?:door|dur|दूर)\\s+(?:hai|h|hu|hun|hoon|है|हूं|हूँ|हु)|far\\s+(?:away|from)|(?:is|too|very|quite)\\s+far" +
    "|\\d+\\s*(?:kms?|kilomet(?:er|re)s?|met(?:er|re)s?(?!\\s+(?:road|rd))|किमी|किलोमीटर|मीटर|கிமீ|கிலோமீட்டர்|மீட்டர்))(?![\\p{L}\\p{M}])",
  "iu",
);
/** "Yes Flat 5 MG Road": the yes is no part of the address. */
const YES_IN_FRONT = new RegExp(
  `^((?:(?:yes|yeah|yep|haan|haa|ji|ok|okay|हां|हाँ|जी|ஆமா|ஆம்|சரி|aama|seri)\\s+)+)(?=.*\\d)(?=.*${PLACE_WORD.source})`,
  "iu",
);

const THE_WORD_ADDRESS = "(?:address|adress|addres|addr|pata|पता|एड्रेस|முகவரி|அட்ரஸ்)(?![\\p{L}\\p{M}])";
/** "Address mein galti hai", "पता बदल गया है", "அட்ரஸ் மாறிடுச்சு": a sentence about the address, and no part of it. */
const TELLS_ABOUT_IT = new RegExp(
  `(?<![\\p{L}\\p{M}])${THE_WORD_ADDRESS}\\s+(?:மா(?:றி|த்தி|ற்றி)|(?:mein|me|mai|ka|ki|ke|ko|has|had|was|got|not|nahi|bhi|to|toh|thoda|badal|change|changed|में|का|की|के|को|भी|तो|नहीं|थोड़ा|बदल|चेंज|கொஞ்சம்)(?![\\p{L}\\p{M}]))`,
  "iu",
);
/** "Naya address likh lo: ...", "note down my address ...", "landmark SBI ATM add kar do". */
const NOTE_IT =
  "(?:likh|daal|dal|jod)\\s*(?:lo|lijiye|lena|do|dijiye|dena)|likho|likhiye|(?:note|add|mention)\\s+(?:karo|kar\\s*(?:lo|do)|kijiye|kar\\s+(?:lijiye|dijiye|lena|dena)|down|pannunga|pannikonga)" +
  "|raha|as\\s+follows|(?:लिख|डाल|जोड़|जोड़|नोट\\s+कर|ऐड\\s+कर|एड\\s+कर)\\s+(?:लो|लीजिए|लेना|दो|दीजिए|देना)|लिखो|लिखिए|(?:नोट|ऐड|एड)\\s+(?:करो|कीजिए)|रहा" +
  "|(?:எழுதி|குறிச்சு|குறித்து|சேர்த்து)க்?(?:கோங்க|குங்க|கொள்ளுங்கள்)|(?:நோட்|ஆட்)\\s+(?:பண்ணுங்க|பண்ணிக்கோங்க)|எழுதுங்க|எழுதுங்கள்|சேருங்க|சேருங்கள்|இதுதான்|இதோ";
const NOTE_IT_AT_THE_END = new RegExp(`(?:\\s+(?:bhi|nu|भी|என்று|னு))?\\s+(?:${NOTE_IT})$`, "iu");
/** "Landmark bhi likh lo, SBI ATM" and "landmark galat hai, SBI ATM hai" are like "landmark: SBI ATM". */
const LANDMARK_NOTE_IT = new RegExp(
  `(land\\s?mark|लैंडमार्क|லேண்ட்மார்க்)\\s+(?:(?:(?:bhi|भी|also)\\s+)?(?:${NOTE_IT})(?=[\\s,:–-]+\\S)` +
    "|(?:(?:is\\s+)?wrong|galat(?:\\s+hai)?|गलत(?:\\s+है)?|தப்பு|தவறு)(?=\\s*[,:–-]+\\s*\\S))[\\s,:–-]*",
  "giu",
);

/** "Change my address to ...", "address has changed to ...", "address badal ke ... kar do". */
const CHANGED_TO = "(?:(?:has|have)\\s+)?(?:been\\s+)?changed\\s+to|to|(?:badal|change\\s+kar)\\s*(?:ke|kar)|(?:बदल|चेंज\\s+कर)\\s*(?:के|कर)";
/** "My correct address is ...", "It is ...", "Please deliver to ...": the way into an address. */
const LEAD_IN = new RegExp(
  [
    `^(?:[\\p{L}\\p{M}']+\\s+){0,4}?${THE_WORD_ADDRESS}(?:\\s*(?:is|hai|ye|yeh|है|यह|இது|${NOTE_IT}|${CHANGED_TO}|:|-|=))*\\s*`,
    "^(?:i|we)(?:['’]ve)?\\s+(?:(?:have|had|just|recently|now)\\s+)*(?:moved|shifted|relocated)\\s+to\\s+",
    "^(?:actually\\s+)?(?:(?:it|this|that)\\s+(?:is|should\\s+be|must\\s+be)|its|it['’]s|yeh\\s+hai|ye\\s+hai|यह\\s+है|இது)\\s+",
    "^(?:mera|meri|mere|hamara|hamare|humara|मेरा|मेरी|मेरे|हमारा|हमारे|என்|என்னோட|எங்க|எங்கள்)\\s+(?=.*\\d)",
    "^(?:and|aur|और|மற்றும்)\\s+",
    "^(?:enga|en|எங்க|என்)\\s+(?:veedu|veetu|வீடு)\\s+",
    "^(?:(?:the|my|our)\\s+)?(?:correct|right|new|full)(?:\\s+(?:one|house|home|flat|place|office))?\\s*(?:is(?:\\s+at)?|:|-)\\s*",
    "^(?:my|our)\\s+(?:house|flat|home|place|office|building)\\s+is\\s+(?:at|in|on)\\s+",
    "^(?:my|our|the)\\s+(?:house|flat|door|plot|home)\\s+(?:(?:no|number)\\.?\\s*)?(?:is|should\\s+be|:|-)\\s*(?=.*\\d)",
    "^(?:house|flat|door|plot)\\s+(?:no|number)\\.?\\s+(?:is|should\\s+be)\\s+(?=.*\\d)",
    "^(?:(?:hum\\s+log|main|mai|hum|ham|हम\\s+लोग|मैं|हम|நான்|நாங்க|நாங்கள்)\\s+)(?=.*\\d)",
    "^(?:please\\s+)?(?:deliver|send|bring|come)\\s+(?:it\\s+)?(?:to|at)\\s+",
    "^(?:i|we|i['’]m|we['’]re)\\s+(?:now\\s+)?(?:(?:stay|live|am|are|reside|staying|living)\\s+)*(?:at|in|on)\\s+",
  ].join("|"),
  "iu",
);

/** "Flat 6, not 5", "flat number 6 hai, 5 nahi", "Brigade Road, not MG Road": what it is not. */
const RULED_OUT = /^(?:(?:and|aur|और)\s+)?not\s+(.+)$|^(.+?)\s+(?:nahi|nahin|nhi|illa|illai|नहीं|नही|இல்ல|இல்லை)(?:\s+(?:hai|है))?$/iu;
const SPACE_BEFORE_A_NOT = new RegExp(
  `\\s+(?=(?:and\\s+)?not\\s+(?:\\S+\\s+){0,2}(?:\\S*\\d|(?:${STREET})(?:\\s*$|[,.])))|(?<=\\s(?:hai|है))\\s+(?=\\S*\\d\\S*\\s+(?:nahi|nahin|nhi|नहीं|नही)(?:\\s|$))`,
  "giu",
);

function isRuledOut(piece: string): boolean {
  const [, after, before] = piece.match(RULED_OUT) ?? [];
  const place = after ?? before ?? "";
  if (/\d/.test(place)) return isOnlyADoor(place) || /^\d{6}$/.test(place) || PLACE_WORD.test(place);
  return hasAName(place);
}

/** "MG Road" has one, "the road" and "road pe" have none. "Anna" is also the word for a brother, and so no unknown one. */
function hasAName(place: string): boolean {
  if (!PLACE_WORD.test(place)) return false;
  const isAName = (word: string) => !PLACE_WORD.test(word) && !SENTENCE_WORDS.has(word);
  return /^(?:anna|அண்ணா)\s/iu.test(place) || findMeaning(place).unread.some(isAName);
}

/** "Oops, Flat 5", "arre sorry 12 MG Road": what people say before they correct themselves. But "சாரி தெரு" is Chari Street. */
const A_REMARK = new RegExp(
  "^(?:(?:o+h+(?:\\s+ho)?|oo+ps+|a+h+(?:\\s+right)?|h+m+|arr?ey|arre|(?:(?:very|so|extremely)\\s+)?sorry|extremely|my\\s+(?:bad|mistake|apologies)|apologies|pardon(?:\\s+me)?|(?:(?:typing|spelling)\\s+mistake|typo)" +
    "|maaf(?:\\s+(?:kijiye|karna|karen|karein))?|galti(?:\\s+(?:ho\\s+ga?yi|se\\s+likh\\s+(?:diya|gaya)))?|ach+h?a+|अरे|ओह|सॉरी|अच्छा|माफ\u093c?(?:\\s+(?:कीजिए|करना|करें))?|क्षमा(?:\\s+करें)?|गलती(?:\\s+(?:हो\\s+गई|से\\s+लिख\\s+(?:दिया|गया)))?" +
    "|ஓ(?:\\s+சரி)?|அய்யோ|மன்னிக்கவும்|மன்னிச்சிடுங்க|சாரி(?!\\s+(?:தெரு|சாலை|ரோடு|நகர்|காலனி))|தப்பா\\s+(?:போட்டுட்டேன்|சொல்லிட்டேன்)|mann?ichidunga|mann?ikk?avum)(?:[\\s,.!:–-]+|$))+(?=$|.*\\d)",
  "iu",
);

/** "Address galat tha: Flat 302", "Deliver to my office instead: 5th Floor ...". But not "house no: 45". */
const UP_TO_THE_COLON = /^(?=[^:\d]*(?:address|adress|addr|pata|right|correct|sahi|write|note|likh|deliver|send|bhej|instead|new one|here|yahan|yaha|लिख|எழுதி|पता|एड्रेस|सही|भेज|यहां|यहाँ|முகவரி|அட்ரஸ்|சரியான|அனுப்பு|டெலிவரி|இங்க|new\s+(?:house|home|flat|place)|nay[ae]\s+ghar|नय[ाे]\s+घर|नए\s+घर|புது|புதிய))(?![^:]*(?:house|flat|door|plot|no\.?|number|मकान|फ्लैट|नंबर)\s*:)[^:\d]{1,60}:\s*(?=\S)/iu;

/** "Now B-204", "ab B-204": they have moved. But "AB 12" is a block. */
const SINCE_THEY_MOVED = /^(?:[Nn]ow|[Cc]urrently|[Aa]b|[Aa]bhi|अब|अभी|இப்போ|இப்போது|இப்ப)\s+(?=\S)/u;

export function withoutLeadIn(piece: string): string {
  // "Send it to Sunrise Apartments: flat 12": there the place itself stands before the colon.
  let place = piece.replace(A_REMARK, "").replace(UP_TO_THE_COLON, (intro) => (PLACE_WORD.test(intro) ? intro : "")).replace(SINCE_THEY_MOVED, "");
  for (let i = 0; i < 2; i++) place = place.replace(LEAD_IN, "").replace(/^[\s:=–-]+/, "");
  // "Main MG Road pe rehta hu": here "main" is "I", and not a part of the street.
  if (I_LIVE_THERE.test(place)) place = place.replace(I_LIVE_THERE, "").replace(/^(?:main|mai|hum|ham|मैं|हम)\s+/iu, "");
  return clean(place);
}

/** "Hum log Plot 9, Shivaji Colony mein rehte hain", "... mein shift ho gaye hain", "... Extension-ல இருக்கோம்": the end of that sentence. */
const I_LIVE_THERE =
  /(?:\s+(?:mein|me|main|में|pe|par|पर|पे))?\s+(?:shift|शिफ्ट)\s+(?:ho|हो|kar|कर)(?:\s+[\p{L}\p{M}]+){0,3}$|\s+(?:kar\s+(?:do|dijiye|dena)|कर\s+(?:दो|दीजिए|देना))$|(?:க்கு)?\s+(?:மாறி|ஷிப்ட்|ஷிஃப்ட்)[\p{L}\p{M}]*(?:\s+[\p{L}\p{M}]+)?$|(?:\s+(?:mein|me|main|में|pe|par|पर))?\s+(?:reh\w*|rah\w*|रह[\p{L}\p{M}]*)(?:\s+(?:hai|hain|hu|hun|hoon|है|हैं|हूं|हूँ|हु))?$|[-\s]*(?:ல|லே|இல்|யில்)?\s+(?:இருக்கோம்|இருக்கேன்|இருக்கிறேன்|இருக்கிறோம்|வசிக்கிறேன்|வசிக்கிறோம்)$|\s+(?:la|le|il)\s+iru\w+$/iu;

/** "Sorry", "sahi hai, bas": no name of a street among them. "Bas" is no sentence word, because of the bas stand. */
const isSmallTalk = (words: string) => findMeaning(words).unread.every((word) => SENTENCE_WORDS.has(word) || /^(?:bas|sirf|only|just|mattum|बस|सिर्फ)$/.test(word));

/** Half of the words or more must be unknown to us: "Shanti Apartments" is a place, "my son will be there" is not. */
function looksLikeAPlace(piece: string): boolean {
  const text = piece.replaceAll("/", " "); // "12/3" is a house number here, not the 12th of March.
  return findMeaning(text).unread.length * 2 >= Math.max(1, wordsOf(text).length);
}

/** "Your boy knows the place", when we have asked for the address. With a number in it, it may still be one. */
function isASentence(piece: string): boolean {
  if (hasANumber(piece)) return false;
  return ABOUT_PEOPLE.test(piece) || wordsOf(piece).some((word) => SENTENCE_WORDS.has(word));
}

/** "My son lives nearby", "my house is locked". But "My Home Vihanga" is a building: that is the name of the builder. */
const ABOUT_PEOPLE = /^(?:i|he|she|we|they|you|our|my(?!\s+home\s+\p{L}))\s/iu;

// --- Text -----------------------------------------------------------------------------------------

/** "H.No. 12" and "Opp. City Mall" do not end a sentence. */
const SHORT_FORM = /(?:^|[\s,(.])(?:h|no|opp|nr|st|rd|dr|mr|mrs|smt|apt|bldg|blk|sec|fl|ph|ext|extn|d|s|v|t)$/i;

const wordsOf = (text: string) => plain(text).split(" ").filter(Boolean);
/** A comma before "not MG Road", and a colon after "Lane" in "Lane - 4". */
const inPieces = (sentence: string) => sentence.replace(SPACE_BEFORE_A_NOT, ", ").replace(LABEL_WITH_A_DASH, "$1: ").replace(LANDMARK_NOTE_IT, "$1: ");
const piecesOf = (sentence: string) => sentence.split(/[,;\n()]+|\s[-–/]\s/).map((piece) => piece.trim());

function sentencesOf(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const { index, 0: mark } of text.matchAll(/[.!?।]+(?=\s|,|$)/g)) {
    const before = text.slice(start, index);
    // But the "no" in "No. Flat 15" is a no, and not a number.
    const isANo = /^\s*no$/i.test(before) && !/^\.\s*\S*\d/.test(text.slice(index));
    if (mark === "." && SHORT_FORM.test(before) && !isANo) continue;
    sentences.push(text.slice(start, index));
    start = index + mark.length;
  }
  sentences.push(text.slice(start));
  return sentences.map((s) => s.trim()).filter((s) => /[\p{L}\p{N}¶]/u.test(s));
}

/** A phone number, with the words in front of it: "call me on 98400 12345", "Mob. no: 9840012345". */
const PHONE = new RegExp(
  "(?:(?<![\\p{L}\\p{M}\\p{N}])(?:(?:my|mera|please|pls|and|aur|or|alternate|other)\\s+)*" +
    "(?:(?:call|phone|ph|mobile|mob|cell|contact|whatsapp|number|no|फोन|फ़ोन|मोबाइल|नंबर|போன்|மொபைல்|நம்பர்)[\\s.:#=-]+)+" +
    "(?:(?:me|us|on|at|is|hai|है|to)[\\s.:-]+)*)?" +
    "(?<!\\d)(?:\\+?91[\\s-]?|0)?[6-9]\\d{4}[\\s-]?\\d{5}(?!\\d)",
  "giu",
);

function withoutPhones(text: string): string {
  return text.replace(PHONE, " ");
}
