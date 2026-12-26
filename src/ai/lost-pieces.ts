import { hasHouseNumber, isAboutAnAddress, isOnlyADoor, namesARoad, STREET } from "@/agent/address-line";
import { cityNamed } from "@/agent/cities";
import { readAddress } from "@/agent/read-address";
import type { AddressParts } from "@/agent/reading";
import { pattern, plain } from "@/agent/words";
import type { Masked } from "./mask";

/**
 * Puts back what the AI has lost of an address.
 *
 * The AI sorts a long sentence better than our rules do. But names and numbers are hidden from it: of "Unit 9, Anna
 * Nagar 2nd Avenue" it sees "[W1] [N1], [W2] Nagar [N2] [W3]", and may answer "[N1], [W2] Nagar". The rules read the
 * words themselves, and seldom lose one. So we go through the pieces that the rules have found:
 *
 * - What the AI has seen and left out stays out: "You can use this" in front of "Flat 77".
 * - What it could not see, and has put nowhere, comes back: the "Unit", and the "2nd Avenue".
 *
 * A courier needs every piece. And the customer reads the address in our question, and can still correct it.
 */
export function withNothingLost(address: AddressParts, message: string, { hidden, asked }: Masked): AddressParts {
  const byRules = readAddress(message, asked).address;
  const hasFoundNothing = !address.line1 && !address.landmark && !address.pincode;
  if (!byRules || hasFoundNothing) return address;
  const unseen = new Set([...hidden.values()].flatMap(wordsOf));
  const used = new Set(wordsOf(Object.values(address).join(" ")));
  const isLost = (word: string) => !used.has(word) && !cityNamed(word) && (unseen.has(word) || isAboutAnAddress(word) || namesARoad(word));

  /** The piece without the words at both ends that the AI has left out on purpose. Null if such a word is in the middle. */
  const nameIn = (piece: string, known: Set<string>): string | null => {
    const words = piece.split(/\s+/);
    const isOfTheName = (word: string) => wordsOf(word).every((one) => known.has(one) || isLost(one));
    const name = words.slice(words.findIndex(isOfTheName), words.findLastIndex(isOfTheName) + 1);
    return name.length > 0 && name.every((word) => isOfTheName(word) || JOINS.has(plain(word).trim())) ? name.join(" ") : null;
  };
  /** The AI has only a part of this name: "9" of "Unit 9", "पानी टंकी" of "पानी की टंकी". */
  const isTorn = (name: string, known: Set<string>) =>
    wordsOf(name).some((word) => known.has(word)) && wordsOf(name).some((word) => !known.has(word) && (unseen.has(word) || JOINS.has(word)));

  const inTheLine = new Set(wordsOf(address.line1));
  /** The AI has nothing of this piece, and it is no other house and no name of a person. */
  const isForgotten = (piece: string, isFirst: boolean): boolean => {
    const words = wordsOf(piece);
    if (!words.some(isLost) || words.some((word) => unseen.has(word) && !isLost(word)) || plain(message).search(RULED_OUT) >= 0) return false;
    // "I was at 45 Lake Road, now 12 Church Street" are two houses. "Tower 4, Flat 9" is one.
    const isOfThisHouse = isOnlyADoor(piece) && !words.some((word) => !/\d/.test(word) && inTheLine.has(word));
    if (hasHouseNumber(piece) && hasHouseNumber(address.line1 ?? "") && !isOfThisHouse) return false;
    // "Ramesh Kumar, Flat 5, ...": the AI leaves out the names of people, and is mostly right.
    return !isFirst || words.some(isAboutAnAddress) || /^[cs]\/o\s/i.test(piece);
  };

  let line = partsOf(address.line1);
  let end = 0;
  for (const piece of partsOf(byRules.line1)) {
    const name = nameIn(piece, inTheLine);
    const at = line.findIndex((part) => (name && isIn(part, name)) || isIn(piece, part));
    if (at >= 0) {
      if (name && isTorn(name, inTheLine)) line = [...line.slice(0, at), name, ...line.slice(at).filter((part) => !isIn(part, name))];
      end = at + 1;
    } else if (name === piece && isForgotten(piece, end === 0)) {
      line.splice(end++, 0, piece);
    }
  }

  const ofTheLandmark = new Set(wordsOf(address.landmark));
  const landmark = byRules.landmark && nameIn(byRules.landmark, ofTheLandmark);
  const isBetter = landmark && (address.landmark ? isTorn(landmark, ofTheLandmark) : landmark === byRules.landmark);
  return { ...address, line1: line.join(", ") || null, landmark: isBetter ? landmark : address.landmark };
}

/** They hold a name together: "पानी की टंकी", "SBI ke upar wala flat". */
const JOINS = new Set(plain("ka ke ki wala wali no number का के की वाला वाली नंबर எண் நம்பர்").trim().split(" "));

const wordsOf = (text: string | null) => plain(text ?? "").split(" ").filter(Boolean);
const partsOf = (line: string | null) => (line ?? "").split(", ").filter(Boolean);
const isIn = (part: string, whole: string) => ` ${wordsOf(whole).join(" ")} `.includes(` ${wordsOf(part).join(" ")} `);

/**
 * The streets and areas that the AI has forgotten in a sentence without commas, where the rules find no pieces:
 * "[W3] विहार" is in the message, and nowhere in its answer. It may also have left it out on purpose: if the message
 * says what is wrong or old, or if the street stands in another sentence, as in "MG Road is my office. Home is 12
 * Church Street".
 */
export function forgottenStreets(masked: string, given: Record<string, string | null | undefined>): string[] {
  const placeholders = (text: string) => text.match(/\[W\d+\]/g) ?? [];
  const used = new Set<string>(placeholders(Object.values(given).join(" ")));
  const isUsed = (text: string) => placeholders(text).some((one) => used.has(one));
  if (plain(masked).search(RULED_OUT) >= 0) return [];
  const streets = masked.split(/[.!?।]\s/).filter(isUsed).flatMap((sentence) => sentence.match(NAMED_STREET) ?? []);
  return streets.filter((street) => !isUsed(street));
}

/** "[W3] विहार", "[W1] वाली गली". */
const NAMED_STREET = new RegExp(
  `(?:\\[W\\d+\\]\\s+)+(?:(?:wali|wala|ki|ka|वाली|वाला|की|का)\\s+)?(?:${STREET}|gali|galli|mohalla|गली|मोहल्ला)(?![\\p{L}\\p{M}])`,
  "giu",
);
/** "12 Rose Road, not Lily Road", "I was at 45 Lake Road, now 12 Church Street". */
const RULED_OUT = pattern(`not, no more, wrong, old, earlier, previous, instead, from, was, were, nahi, nahin, nhi, galat, purana, purani, pehle, tha, thi,
  नहीं, नही, गलत, पुराना, पुरानी, पहले, था, थी, இல்ல*, தப்பு*, தவறு*, பழைய, முன்னாடி, இருந்தே*, இருந்தோம்*, illa*, thappu*, pazhaya, irundhen, irunthen`);
