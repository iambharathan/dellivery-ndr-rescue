import { plain } from "./words";

/**
 * House and street in one line: "Flat 302, Shanti Apartments, MG Road".
 *
 * People send it in pieces, and correct single pieces: "Flat 302", then "MG Road", then "no, it is Flat 303". A flat
 * without a street finds nobody, and a corrected flat must not wipe out the street. So we have to know which piece is
 * which, in all four languages.
 */

const ROAD =
  "road|rd|street|st|lane|marg|nagar|colony|layout|enclave|extension|extn|vihar|salai|theru|puram" +
  "|रोड|सड़क|स्ट्रीट|नगर|विहार|कॉलोनी|मार्ग|தெரு|நகர்|சாலை|ரோடு|ஸ்ட்ரீட்|வீதி|காலனி";
export const STREET = `${ROAD}|society|residency|apartments?`;
const PLACE =
  `(?<![\\p{L}\\p{M}])(?:${STREET}|flat|house|h\\.?\\s?no|door|plot|building|bldg|towers?|block|wing|floor|sector|phase|gali|cross|villa` +
  `|heights|complex|estate|chowk|bhavan|nivas|फ्लैट|मकान|गली|सेक्टर|प्लॉट|अपार्टमेंट|மாடி|பிளாட்|கதவு)(?![\\p{L}\\p{M}])`;
export const PLACE_WORD = new RegExp(PLACE, "iu");
const PLACE_WORDS = new RegExp(PLACE, "giu");
const ROAD_WORD = new RegExp(`(?<![\\p{L}\\p{M}])(?:${ROAD}|sector|phase|gali|galli|cross|chowk|गली|सेक्टर|फेज|चौक)(?![\\p{L}\\p{M}])`, "iu");

// --- The door -------------------------------------------------------------------------------------

const list = (words: string) => new Set(plain(words).trim().split(" "));

/** What the number belongs to. "Flat 5" and "2nd floor" do not replace each other. */
const KINDS: [kind: string, words: Set<string>][] = [
  ["floor", list("floor flr manzil manjil mala maala maadi madi मंजिल मंजील माला तल्ला फ्लोर மாடி மாடில தளம் ஃப்ளோர் பிளோர்")],
  ["tower", list("tower block blk wing building bldg टावर टॉवर ब्लॉक विंग बिल्डिंग டவர் பிளாக் ப்ளாக் விங் கட்டிடம்")],
  ["flat", list("flat apartment apt room unit shop office फ्लैट फ्लेट रूम कमरा दुकान ऑफिस பிளாட் ஃப்ளாட் ப்ளாட் ஃபிளாட் ரூம் அறை கடை")],
  [
    "house",
    list(`house hno door dno plot villa bungalow quarter ghar makan makaan kothi veedu veetu veettu kadhavu kathavu
      घर मकान प्लॉट प्लाट कोठी बंगला क्वार्टर दरवाजा வீடு வீட்டு வீட்டின் மனை கதவு வில்லா`),
  ],
];
const WHICH_FLOOR = list(`
  ground first second third fourth fifth sixth seventh eighth ninth tenth top last upper lower basement
  pehli pehla doosri dusri doosra dusra teesri tisri teesra chauthi chautha paanchvi upar neeche niche
  ग्राउंड पहली पहला दूसरी दूसरा तीसरी तीसरा चौथी चौथा पांचवी पांचवीं ऊपर नीचे आखिरी
  முதல் முதலாவது இரண்டாவது ரெண்டாவது மூன்றாவது மூணாவது நான்காவது நாலாவது ஐந்தாவது அஞ்சாவது கீழ் மேல் தரை கடைசி`);
const BESIDE = list(`
  no nos num number nambar nr is its it the my our and at on in
  hai he ka ki ke par pe mein me aur mera mere meri hamara hamare humara humare wala wali dhan dhaan than en enga ennoda
  नंबर नम्बर नं न है का की के पर में और मेरा मेरे मेरी हमारा हमारे वाला वाली
  எண் நம்பர் நெம்பர் என் என்னோட எங்க எங்கள் மற்றும் ல தான் வது ஆவது`);
/** "Tower B", "ब्लॉक सी", "பி 204". */
const LETTER = list(`a b c d e f g h i j k l m n o p q r s t u v w x y z ए बी सी डी ई एफ जी एच आई जे के एल एम एन पी
  ஏ எ பி சி டி ஈ இ எஃப் ஜி எச் ஐ ஜே கே எல் எம் என்`);
/** "302", "12B", "A2", "3rd", "62बी", "2வது". But not "Sector21". */
const NUMBER = /^[\p{L}\p{M}]{0,2}\d{1,5}[\p{L}\p{M}]{0,4}$/u;

const wordsOf = (text: string) => plain(text).trim().split(" ");
const kindOfWord = (word: string) => KINDS.find(([, words]) => words.has(word))?.[0];

/** Only the door, without a street: "Flat 12B", "Tower B, 2nd floor", "मकान नंबर 45", "பிளாட் 302", "45". */
export function isOnlyADoor(line1: string): boolean {
  const words = wordsOf(line1);
  return (
    words.every((word) => kindOfWord(word) || BESIDE.has(word) || WHICH_FLOOR.has(word) || LETTER.has(word) || NUMBER.test(word)) &&
    words.some((word) => kindOfWord(word) || NUMBER.test(word))
  );
}

const OLD = list("old purana purani पुराना पुरानी பழைய pazhaya");
/** "Gate 2", "teesri manzil", "my old address": beside a yes, such a word may well change the address. */
export const isAboutAnAddress = (word: string): boolean =>
  /\d/.test(word) || kindOfWord(word) !== undefined || WHICH_FLOOR.has(word) || PLACE_WORD.test(word) || OLD.has(word);

/**
 * The door in "sorry, it is flat 16" or "sahi hai, bas flat 15", and the other words. It needs a word like "flat" beside
 * its number: the 5 in "come at 5" is no house.
 */
export function doorIn(text: string): { door: string; others: string } | null {
  const words = text.split(/\s+/);
  for (let length = words.length; length > 1; length--) {
    for (let from = 0; from + length <= words.length; from++) {
      const door = words.slice(from, from + length).join(" ");
      const isNamed = isOnlyADoor(door) && kindOf(door) !== "number" && (/\d/.test(door) || wordsOf(door).some((word) => WHICH_FLOOR.has(word)));
      if (isNamed) return { door, others: [...words.slice(0, from), ...words.slice(from + length)].join(" ") };
    }
  }
  return null;
}

/** Numbers that are no house: "Sector 21", "Road No. 12", "2nd Cross". */
const OTHER_NUMBERS = new RegExp(
  "(?<![\\p{L}\\p{M}])(?:(?:sector|sec|phase|block|stage|ward|lane|gali|cross|main|floor|सेक्टर|फेज|ब्लॉक|वार्ड|लेन|गली|मंजिल|செக்டர்|பிளாக்|வார்டு|சந்து|மாடி)" +
    "\\.?\\s*(?:(?:no|नंबर|எண்)\\.?\\s*)?|(?:road|street|रोड|தெரு|சாலை)\\s+(?:no|number|नंबर|எண்)\\.?\\s*)\\d+" +
    "|\\d+\\s?-?(?:st|nd|rd|th|वां|वीं|वी|री|வது)(?![\\p{L}\\p{M}])",
  "giu",
);

/** "45 MG Road", "B-17" and "Flat 302" have one. "MG Road" and "Sector 21" do not. */
export const hasHouseNumber = (line1: string): boolean => /\d/.test(line1.replace(OTHER_NUMBERS, ""));

/** "MG Road" and "Sector 21" are where the house is. "Shanti Apartments" and "Lakshmi Nilayam" are the house itself. */
export const namesARoad = (line1: string): boolean => ROAD_WORD.test(line1);

// --- Pieces ---------------------------------------------------------------------------------------

const partsOf = (line: string) => line.split(",").map((part) => part.trim()).filter(Boolean);

/** A plain "45" has no kind: it can be the flat or the house. */
const kindOf = (door: string) => wordsOf(door).map(kindOfWord).find(Boolean) ?? "number";
/** The "b 204" in "Flat No. B-204". */
const numberOf = (door: string) => wordsOf(door).filter((word) => !kindOfWord(word) && !BESIDE.has(word)).join(" ");
const isIn = (part: string, line: string) => line.toLowerCase().includes(part.toLowerCase());

const A_ROAD = /^(?:road|rd|street|st|marg|salai|theru|रोड|सड़क|स्ट्रीट|मार्ग|தெரு|சாலை|ரோடு|ஸ்ட்ரீட்|வீதி)$/;
const A_BUILDING = /^(?:apartments?|residency|heights|villa|nivas|bhavan|towers?|building|bldg|complex|अपार्टमेंट)$/;

/** "MG Road" and "Church Street" are both a road, "Shanti Residency" and "Shanti Apartments" both a building. */
function kindOfPlace(part: string): string | null {
  const word = part.match(PLACE_WORDS)?.at(-1)?.toLowerCase();
  if (!word) return null;
  return A_BUILDING.test(word) ? "building" : A_ROAD.test(word) ? "road" : word;
}

/** Where in the line is the old part that this new one replaces? -1 if it is one more part. */
function placeOfTheOld(part: string, line: string[]): number {
  if (!isOnlyADoor(part)) {
    const kind = kindOfPlace(part);
    return line.findIndex((old) => !isOnlyADoor(old) && (isIn(old, part) || (kind !== null && kind === kindOfPlace(old))));
  }
  const kind = kindOf(part);
  const same = line.findIndex((old) => isOnlyADoor(old) && kindOf(old) === kind);
  if (same >= 0) return same;
  // "No, 6" and "the house number is 6" also correct a flat. But "Flat 6" can be a flat in "House 5".
  const isAnyNumber = (old: string) => (kind === "number" || kind === "house") && ["number", "house", "flat"].includes(kindOf(old));
  const hasThisNumber = (old: string) => numberOf(part) !== "" && numberOf(part) === numberOf(old);
  return line.findIndex((old) => isOnlyADoor(old) && (isAnyNumber(old) || hasThisNumber(old)));
}

/** "Flat 5" and "6" make "Flat 6". */
function corrected(old: string, part: string): string {
  if (!isOnlyADoor(part)) return part;
  if (numberOf(part) === numberOf(old)) return part.length > old.length ? part : old;
  if (kindOf(part) !== "number" || kindOf(old) === "number") return part;
  const itself = part.split(/\s+/).filter((word) => !BESIDE.has(plain(word).trim())); // the "6" in "6 number"
  return old.replace(/\S*\d\S*/, () => itself.join(" "));
}

/** "45 MG Road" and "B-204 2nd floor" are two parts. "2nd Cross" and "100 Feet Road" are one. */
function splitDoor(part: string): string[] {
  const words = part.split(/\s+/);
  for (let i = words.length - 1; i > 0; i--) {
    if (/^(?:feet|foot|ft|फीट|फुट|அடி)$/iu.test(words[i]!)) return [part];
    const [door, last] = [words.slice(0, i).join(" "), words[i - 1]!];
    const isTheEnd = /\d/.test(last) ? !/\d(?:st|nd|rd|th)$/i.test(last) : kindOfWord(plain(last).trim()) === "floor";
    if (isTheEnd && isOnlyADoor(door)) return [door, words.slice(i).join(" ")];
  }
  return [part];
}

const isWhole = (parts: string[]) => hasHouseNumber(parts.join(", ")) && !parts.every(isOnlyADoor);

/** The line that we know, with the piece that they have just sent: one more part of it, or the correction of one. */
export function addPiece(known: string, piece: string): string {
  const sent = partsOf(piece);
  if (isWhole(partsOf(known)) && isWhole(sent)) return piece;
  const line = partsOf(known).flatMap(splitDoor);
  let end = line.length;
  for (const part of sent) {
    if (!isOnlyADoor(part) && isIn(part, known)) continue;
    const old = placeOfTheOld(part, line);
    if (old >= 0) {
      line[old] = corrected(line[old]!, part);
    } else {
      // "Flat 5, House 14, 2nd floor, Rose Towers, MG Road": the flat first, then the other doors, the building and the street.
      const doors = line.filter(isOnlyADoor).length;
      const street = kindOfPlace(part) === "building" ? line.findIndex(namesARoad) : -1;
      const at = isOnlyADoor(part) ? (kindOf(part) === "flat" ? 0 : doors) : street >= 0 ? street : end;
      line.splice(at, 0, part);
      end = isOnlyADoor(part) ? doors + 1 : at + 1;
    }
  }
  return line.join(", ");
}

/** "Flat 9, Church Street" after "Flat 5, MG Road". But not after "Flat 5" alone, and "Flat 6, MG Road" is the same street. */
export function isAnotherStreet(known: string, line1: string): boolean {
  const streets = (line: string) => partsOf(line).flatMap(splitDoor).filter((part) => !isOnlyADoor(part));
  const [before, now] = [streets(known), streets(line1)];
  const isShared = before.some((part) => isIn(part, line1)) || now.some((part) => isIn(part, known));
  return before.length > 0 && now.length > 0 && !isShared;
}

/** The door that was missing, in front of the street on the parcel. */
export function doorAndStreet(door: string, onFile: string): string {
  const doors = partsOf(onFile).flatMap(splitDoor).filter(isOnlyADoor);
  // "House number is 108", and we have "108, Civil Lines" already.
  if (doors.some((old) => numberOf(old) === numberOf(door))) return onFile;
  // "Flat 303" replaces "Flat 302". But the "108" on the parcel can be the building, so nothing is lost there.
  const isCorrection = doors.some((old) => kindOf(old) === kindOf(door) && kindOf(old) !== "number");
  return isCorrection ? addPiece(onFile, door) : `${door}, ${onFile}`;
}
