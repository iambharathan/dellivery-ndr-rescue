import { CITY_OR_STATE, cityNamed, isState } from "./cities";
import { findMeaning } from "./meaning";
import type { AddressParts } from "./reading";
import { SENTENCE_WORDS } from "./sentence-words";
import { asciiDigits, plain } from "./words";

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

/** What we asked for last. "Hanuman temple" is only a landmark if we asked for one. */
export type AddressQuestion = "address" | "house" | "landmark" | "pincode";

export function readAddress(
  text: string,
  asked: AddressQuestion | null = null,
): { address: AddressParts | null; rest: string } {
  const { pincode, body } = takePincode(withoutPhones(asciiDigits(text)), asked);
  const parts: AddressParts = { line1: null, landmark: null, city: null, pincode };
  const lines: string[] = [];
  const rest: string[] = [];

  for (const sentence of sentencesOf(body)) {
    if (!isAboutAPlace(sentence) && (asked === null || asked === "pincode")) {
      rest.push(sentence);
      continue;
    }
    for (const piece of piecesOf(sentence.replace(LABEL_WITH_A_DASH, "$1: "))) {
      if (piece === "" || piece === PIN) continue;
      if (namesNoPlace(piece) || THEIR_NAME.test(piece) || (TELLS_ABOUT_IT.test(piece) && !/\d/.test(piece))) {
        rest.push(piece);
        continue;
      }
      const found = takeLandmark(piece);
      if (found) parts.landmark ??= found.landmark;
      const place = withoutLeadIn(withoutLabel(found ? found.before : piece));
      if (place === "" || isState(place)) continue;
      const city = cityNamed(place);
      if (city) parts.city = city;
      else if (!looksLikeAPlace(place) || isASentence(place)) rest.push(found ? place : piece);
      else lines.push(place);
    }
  }
  // Only now, because many name it at the very end: "Flat 302, Shanti Apartments, Sector 21, SBI ATM ke paas".
  if (asked === "landmark" && !parts.landmark) {
    const landmark = landmarkAmong(lines);
    if (landmark.length > 0) parts.landmark = landmark.map((place) => place.match(BEFORE_IT)?.[2] ?? place).join(", ");
    const isStreet = (place: string) => !landmark.includes(place);
    lines.splice(0, lines.length, ...lines.filter(isStreet));
  }
  if (lines.length > 0) parts.line1 = lines.join(", ");
  const isEmpty = !parts.line1 && !parts.landmark && !parts.pincode;
  return isEmpty ? { address: null, rest: text } : { address: parts, rest: rest.join(". ") };
}

/** Only a house or flat number, without a street: "Flat 12B", "2nd floor", "45". */
export function isOnlyADoor(line1: string): boolean {
  return /^(?:(?:h(?:ouse)?|flat|door|plot|room|shop|d|f)\b\.?\s*)?(?:(?:no|number|num)\b\.?\s*(?:is\s+)?)?#?\w{0,4}[-/]?\w{0,4}(?:\s+floor)?$/iu.test(
    line1.trim(),
  );
}

/** "45 MG Road", "B-17" and "Flat 302" have one. "MG Road", "Sector 21" and "2nd Cross" do not. */
export function hasHouseNumber(line1: string): boolean {
  return /\d/.test(line1.replace(/\b(?:sector|sec|phase|block|stage|ward|lane|gali|cross|main|floor)\.?\s*(?:no\.?\s*)?\d+|\d+(?:st|nd|rd|th)\b/gi, ""));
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
const NOT_THIS = /(?:not|wrong)\s*$/i;
const NOT_THIS_AFTER = /^\s*(?:nahi|nahin|nhi|not|galat|is wrong|नहीं|गलत|இல்லை|தவறு|தப்பு)/i;

function takePincode(text: string, asked: AddressQuestion | null): { pincode: string | null; body: string } {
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
  /^(.*?)(?:^|\s)(?:near(?:\s+(?:to|by))?|nearby|opp(?:osite)?\.?(?:\s+to)?|behind|besides?|next\s+to|adjacent\s+to|in\s+front\s+of|(?:nearest\s+)?land\s?mark(?:\s+(?:is|hai|है))?|लैंडमार्क(?:\s+है)?|லேண்ட்மார்க்)[\s:.–-]+(.+)$/iu;
const AFTER_IT = [
  /^(.+?)\s+(?:ke|ki|k)\s+(?:paas|pas|pass|samne|saamne|aage|piche|peeche|pichhe|peechhe|bagal|side|najdeek|nazdeek|nazdik)\b(?:\s+(?:hi|hai|mein|me|wala|wali))*\s*(.*)$/iu,
  /^(.+?)\s+के\s+(?:पास|सामने|आगे|पीछे|बगल|नजदीक|नज़दीक)(?:\s+(?:ही|है|में))*\s*(.*)$/u,
  /^(.+?)\s*(?:அருகில்|அருகே|எதிரில்|எதிரே|பின்புறம்|பின்னால்|பக்கத்தில்|பக்கத்துல)\s*(.*)$/u,
  /^(?!.*(?:வர|மதிய|மாலை|காலை|சாயங்கால|மணி))(.+?)\s+(?:பின்னாடி|முன்னாடி|எதிர்ல|எதிரில|பக்கத்தில|கிட்ட)(?![\p{L}\p{M}])\s*(.*)$/u,
];
/** "There is an SBI ATM nearby", "paas mein SBI ATM hai", "பக்கத்துல Hanuman temple இருக்கு": nearby what? Their home. */
const NEARBY = [
  /^(?:there\s+is\s+|there['’]s\s+|we\s+have\s+)?(?:an?\s+|the\s+)?(.+?)\s+(?:is\s+)?(?:near\s?by|close\s?by|next\s+door|right\s+there|around\s+the\s+corner)$/iu,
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
const namesNoPlace = (piece: string) => !/\d/.test(piece) && NO_PLACE.test(piece);

/** We have asked "Which landmark is nearby? Reply NO if there is none", and they answer "nothing really". */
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

const MY_HOME = /^(?:my|our|the|mere|hamare|humare|मेरे|हमारे|என்|எங்கள்)?\s*(?:house|home|ghar|building|घर|வீட்டு|வீட்டுக்கு|வீடு)$/iu;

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
    return MY_HOME.test(clean(after)) ? named(before.replace(/^there\s+is\s+(?:an?\s+)?/i, "")) : named(after, before);
  }
  for (const words of AFTER_IT) {
    const [, place = "", more = ""] = piece.match(words) ?? [];
    if (!place) continue;
    if (MY_HOME.test(place.trim())) return more ? named(more) : null;
    // Without a comma the street runs into the landmark: "45 Shastri Nagar SBI bank ke samne".
    const [, street = "", rest = ""] = place.match(STREET_THEN_MORE) ?? [];
    return street ? named(rest, street) : named(place.replace(LEAD_IN, ""));
  }
  return null;
}

/** We have asked for a landmark, and they answer without a "near". Which of these places is it? */
function landmarkAmong(places: string[]): string[] {
  const hasNumber = (place: string) => /\d/.test(place);
  if (places.length === 1) return places.filter((place) => !isAboutAPlace(place) && !(hasNumber(place) && isOnlyADoor(place)));
  if (!places.some(hasNumber)) return places;
  // With a number in it, this is the whole address again. Then a landmark is what is no street and no building.
  return places.filter((place) => !hasNumber(place) && !PLACE_WORD.test(place)).slice(-1);
}

/** "Landmark is wrong" and "koi landmark nahi" name no landmark. */
function named(landmark: string, before = ""): { landmark: string; before: string } | null {
  return looksLikeAPlace(landmark) ? { landmark: clean(landmark), before: before.trim() } : null;
}

const clean = (name: string) => name.replace(/[\s.!?।]+$/u, "").replace(/\s+(?:hai|है|is|இருக்கு|இருக்குது|இருக்கிறது|உள்ளது)$/iu, "").trim();

// --- House and street -----------------------------------------------------------------------------

export const STREET =
  "road|rd|street|st|lane|marg|nagar|colony|layout|enclave|extension|extn|vihar|society|residency|apartments?|salai|theru|puram" +
  "|रोड|सड़क|नगर|विहार|कॉलोनी|मार्ग|தெரு|நகர்|சாலை|வீதி|காலனி";
const PLACE_WORD = new RegExp(
  `(?<![\\p{L}\\p{M}])(?:${STREET}|flat|house|h\\.?\\s?no|door|plot|building|bldg|tower|block|wing|floor|sector|phase|gali|cross|villa` +
    `|heights|complex|estate|chowk|bhavan|nivas|फ्लैट|मकान|गली|सेक्टर|प्लॉट|अपार्टमेंट|மாடி|பிளாட்|கதவு)(?![\\p{L}\\p{M}])`,
  "iu",
);

const STREET_THEN_MORE = new RegExp(
  `^(.*\\d.*(?:${STREET})(?:\\s+(?:sector|phase|block|stage|ward|lane|gali|cross)\\s+\\w+)?)\\s+(.+)$`,
  "iu",
);

/** A pincode, a landmark, or a place word with a number. "The address is wrong" has none of them. */
function isAboutAPlace(sentence: string): boolean {
  if (sentence.includes(PIN)) return true;
  if (piecesOf(sentence).some((piece) => takeLandmark(piece) !== null)) return true;
  return /\d/.test(sentence) && PLACE_WORD.test(sentence);
}

const THE_WORD_ADDRESS = "(?:address|adress|addres|addr|pata|पता|एड्रेस|முகவரி|அட்ரஸ்)(?![\\p{L}\\p{M}])";
/** "Address mein galti hai": a sentence about the address, and no part of it. */
const TELLS_ABOUT_IT = new RegExp(
  `(?<![\\p{L}\\p{M}])${THE_WORD_ADDRESS}\\s+(?:mein|me|mai|ka|ki|ke|ko|has|had|was|got|not|nahi|bhi|to|toh|thoda|में|का|की|के|को|भी|तो|नहीं|थोड़ा|கொஞ்சம்)(?![\\p{L}\\p{M}])`,
  "iu",
);
/** "Naya address likh lo: ...", "note down my address ...". */
const NOTE_IT =
  "likh\\s*(?:lo|lijiye|lena|do)|likho|likhiye|note\\s+(?:karo|kar\\s*lo|kijiye|kar\\s+lijiye|kar\\s+lena|down)|raha|as\\s+follows|लिख\\s+(?:लो|लीजिए)|लिखो|लिखिए|नोट\\s+(?:करो|कर\\s+लो|कीजिए|कर\\s+लीजिए)|रहा" +
  "|எழுதிக்கோங்க|எழுதிக்குங்க|குறிச்சுக்கோங்க|குறிச்சுக்குங்க|நோட்\\s+பண்ணுங்க|நோட்\\s+பண்ணிக்கோங்க|இதுதான்|இதோ";

/** "My correct address is ...", "It is ...", "Please deliver to ...": the way into an address. */
const LEAD_IN = new RegExp(
  [
    `^(?:[\\p{L}\\p{M}']+\\s+){0,4}?${THE_WORD_ADDRESS}(?:\\s*(?:is|hai|ye|yeh|है|यह|இது|${NOTE_IT}|:|-|=))*\\s*`,
    "^(?:actually\\s+)?(?:(?:it|this|that)\\s+(?:is|should\\s+be|must\\s+be)|its|it['’]s|yeh\\s+hai|ye\\s+hai|यह\\s+है|இது)\\s+",
    "^(?:the\\s+)?(?:correct|right|new|full)(?:\\s+one)?\\s*(?:is|:|-)\\s*",
    "^(?:my|our|the)\\s+(?:house|flat|door|plot|home)\\s+(?:(?:no|number)\\.?\\s*)?(?:is|:|-)\\s*(?=.*\\d)",
    "^(?:house|flat|door|plot)\\s+(?:no|number)\\.?\\s+is\\s+(?=.*\\d)",
    "^(?:(?:hum\\s+log|main|mai|hum|ham|हम\\s+लोग|मैं|हम|நான்|நாங்க|நாங்கள்)\\s+)(?=.*\\d)",
    "^(?:please\\s+)?(?:deliver|send|bring|come)\\s+(?:it\\s+)?(?:to|at)\\s+",
    "^(?:i|we|i['’]m|we['’]re)\\s+(?:now\\s+)?(?:(?:stay|live|am|are|reside|staying|living)\\s+)*(?:at|in|on)\\s+",
  ].join("|"),
  "iu",
);

/** "Address galat tha: Flat 302", "Deliver to my office instead: 5th Floor ...". But not "house no: 45". */
const UP_TO_THE_COLON = /^(?=[^:\d]*(?:address|adress|addr|pata|right|correct|sahi|write|note|likh|deliver|send|bhej|instead|new one|here|yahan|yaha|लिख|எழுதி|पता|एड्रेस|सही|भेज|यहां|यहाँ|முகவரி|அட்ரஸ்|சரியான|அனுப்பு|டெலிவரி|இங்க))(?![^:]*(?:house|flat|door|plot|no\.?|number|मकान|फ्लैट|नंबर)\s*:)[^:\d]{1,60}:\s*(?=\S)/iu;

/** "Now B-204", "ab B-204": they have moved. But "AB 12" is a block. */
const SINCE_THEY_MOVED = /^(?:[Nn]ow|[Cc]urrently|[Aa]b|[Aa]bhi|अब|अभी|இப்போ|இப்போது|இப்ப)\s+(?=\S)/u;

export function withoutLeadIn(piece: string): string {
  // "Send it to Sunrise Apartments: flat 12": there the place itself stands before the colon.
  let place = piece.replace(UP_TO_THE_COLON, (intro) => (PLACE_WORD.test(intro) ? intro : "")).replace(SINCE_THEY_MOVED, "");
  for (let i = 0; i < 2; i++) place = place.replace(LEAD_IN, "").replace(/^[\s:=–-]+/, "");
  return clean(place.replace(I_LIVE_THERE, ""));
}

/** "Hum log Plot 9, Shivaji Colony mein rehte hain", "... Extension-ல இருக்கோம்": the end of that sentence. */
const I_LIVE_THERE =
  /(?:\s+(?:mein|me|main|में|pe|par|पर))?\s+(?:reh\w*|rah\w*|रह[\p{L}\p{M}]*)(?:\s+(?:hai|hain|hu|hun|hoon|है|हैं|हूं|हूँ|हु))?$|[-\s]*(?:ல|லே|இல்|யில்)?\s+(?:இருக்கோம்|இருக்கேன்|இருக்கிறேன்|இருக்கிறோம்|வசிக்கிறேன்|வசிக்கிறோம்)$/iu;

/** Half of the words or more must be unknown to us: "Shanti Apartments" is a place, "my son will be there" is not. */
function looksLikeAPlace(piece: string): boolean {
  const text = piece.replaceAll("/", " "); // "12/3" is a house number here, not the 12th of March.
  const words = plain(text).trim().split(" ").filter(Boolean);
  return findMeaning(text).unread.length * 2 >= Math.max(1, words.length);
}

/** "Your boy knows the place", when we have asked for the address. With a number in it, it may still be one. */
function isASentence(piece: string): boolean {
  if (/\d/.test(piece)) return false;
  return ABOUT_PEOPLE.test(piece) || plain(piece).trim().split(" ").some((word) => SENTENCE_WORDS.has(word));
}

/** "My son lives nearby", "my house is locked". But "My Home Vihanga" is a building: that is the name of the builder. */
const ABOUT_PEOPLE = /^(?:i|he|she|we|they|you|our|my(?!\s+home\s+\p{L}))\s/iu;

// --- Text -----------------------------------------------------------------------------------------

/** "H.No. 12" and "Opp. City Mall" do not end a sentence. */
const SHORT_FORM = /(?:^|[\s,(.])(?:h|no|opp|nr|st|rd|dr|mr|mrs|smt|apt|bldg|blk|sec|fl|ph|ext|extn|d|s|v|t)$/i;

const piecesOf = (sentence: string) => sentence.split(/[,;\n()]+|\s[-–/]\s/).map((piece) => piece.trim());

function sentencesOf(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const { index, 0: mark } of text.matchAll(/[.!?।]+(?=\s|,|$)/g)) {
    if (mark === "." && SHORT_FORM.test(text.slice(start, index))) continue;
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
