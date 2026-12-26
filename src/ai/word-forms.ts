/**
 * "Damaged" is as safe as "damage", and "சொன்னதுக்கு" as safe as "சொன்ன".
 *
 * No list holds every form of a word, least of all in Tamil, where one word can carry a whole phrase:
 * "கிளம்பறதுக்குள்ள" is "before I leave". So a word also counts as known when we know another form of it.
 * It is never the other way round: a word we know nothing about stays hidden, whatever its ending.
 */
export function isKnownForm(word: string, known: ReadonlySet<string>): boolean {
  if (NAMES_THAT_LOOK_LIKE_FORMS.has(word)) return false;
  if (/^[a-z]+$/.test(word)) return englishBases(word).some((base) => base.length >= 4 && known.has(base));
  if (/^[\u0b80-\u0bff]+$/.test(word)) return isTamilForm(word, known) || isTamilForm(word.replace(JOINING_LETTER, ""), known);
  return false;
}

/** Found by trying 12,000 names and places. "கல்யாணி" is a name, and "கல்யாண" is a wedding. */
const NAMES_THAT_LOOK_LIKE_FORMS = new Set("கல்யாணி கவுண்டர் குட்டிப்பா குட்டிமா சந்தா சம்பத் சிம்மு திருத்தணி பிந்தியா பில்லி பில்லு பூட்டியா செட்டி பார்கவா லிங்கப்பா".split(" "));

// --- English --------------------------------------------------------------------------------------

function englishBases(word: string): string[] {
  const [, stem = "", ending = ""] = word.match(/^([a-z]+?)(ies|ied|es|s|ed|ing|ly)$/) ?? [];
  if (!ending) return [];
  if (ending === "ies" || ending === "ied") return [`${stem}y`];
  // "charg(es)" -> charge, "cancell(ed)" -> cancel
  const single = /([b-df-hj-np-tv-z])\1$/.test(stem) ? [stem.slice(0, -1)] : [];
  return [stem, `${stem}e`, ...single];
}

// --- Tamil ----------------------------------------------------------------------------------------

/** "அந்தச்", "சொல்லித்": the first letter of the next word is doubled and joins the end of this one. */
const JOINING_LETTER = /(?<=[^\u0bcd])[கசதப]\u0bcd$/u;

/**
 * How long the known part of a Tamil word must be, in characters (about two for a syllable). Shorter ones are the
 * beginning of too many names: with 4 instead of 5 and 6, a third more forms are found, but four times as many names.
 */
const SHORTEST_WORD = 5;
const SHORTEST_BEGINNING = 6;

const list = (endings: string) => endings.trim().split(/\s+/);

/** Endings that take each other's place on the same beginning: "பண்ண|றேன்", "பண்ண|றாங்க", "பண்ண|றதுக்கு". */
const FAMILIES: string[][] = [
  // I do, they do, what one does, before doing ...
  list(`ற றேன் றேனே றேன்னு றோம் றீங்க றீங்களா றாங்க றாங்களா றாங்கன்னு றார் றாரு றாரா றான் றா றது றதை றதே றதும் றதுல றதுக்கு றதுக்கே றதுக்குள்ள றதுக்காக றதுனால
    றதால றதில்ல றதில்லை றப்ப றப்போ றப்பவே றவங்க றவர் றவரு றியா கிறேன் கிறோம் கிறீங்க கிறாங்க கிறார் கிறது கிறதுக்கு`),
  // I did, they did, after doing ...
  ...["ட்ட", "ச்ச", "ந்த", "ன்ன", "ண்ண", "ன", "த்த", "ட", "ஞ்ச"].map((past) =>
    ["", ...list(`ேன் ேனே ேன்னு ோம் ீங்க ீங்களா ாங்க ாங்களா ாங்கன்னு ார் ாரு ாரா ான் ா து தை தே தும் துல துக்கு துக்கே துக்கும் துக்கப்புறம் துனால தால துதான் ப்ப ப்போ ப்பவே வங்க வர் வரு
      ியா ே ு ுட்டு ுட்டேன் ுட்டோம் ுட்டாங்க ுட்டீங்க ுட்டீங்களா ுட்டார் ுட்டாரு ுட்டான் ுட்டா ுடுங்க ுடுச்சு ுடுச்சா ுடுறேன் ுடறேன் ுடலாம் ுருச்சு ுச்சு ுச்சா ுக்கோங்க ுக்கிறேன் ுக்கறேன் ுக்கலாம்
      ுருக்கு ுருக்கேன் ுருக்காங்க ிருக்கு ிருக்கா ிருக்கேன் ிருக்கீங்க ிருக்காங்க ிருக்கார் ிருந்தேன் ிருந்தா ிருந்தாங்க ிருந்துச்சு ிட்டு ிட்டேன் ிட்டாங்க ிட்டீங்க ிடுங்க ிடுச்சு ிடலாம்`)].map((ending) => past + ending),
  ),
  // I will, they will ...
  ...["வ", "ப்ப"].map((future) => list("ேன் ேனே ோம் ோமா ீங்க ீங்களா ாங்க ாங்களா ார் ாரு ாரா ான் ா ியா").map((ending) => future + ending)),
  // do!, don't!, having done, without doing, one may, one must ...
  ["", ...list(`ு ுங்க ுங்களா ுங்களேன் ுங்கள் ுங்கப்பா ுங்கம்மா ுங்கண்ணா ும் ுமா ுமே ுது ுதா ுதே ுதுன்னு ுச்சு ுச்சா ுவேன் ுவோம் ுவாங்க ுவீங்களா ுறேன் ுறாங்க ுறீங்க ுறது
    ி ிட்டு ிட்டேன் ிட்டோம் ிட்டாங்க ிட்டீங்க ிட்டீங்களா ிட்டார் ிட்டாரு ிட்டான் ிட்டா ிடுங்க ிடுங்கள் ிடுச்சு ிடுச்சா ிடுறேன் ிடறேன் ிடலாம் ிடலாமா ிடுவேன் ிடுவாங்க ிடணும் ிடாதீங்க
    ிருக்கு ிருக்கா ிருக்கேன் ிருக்கோம் ிருக்கீங்க ிருக்காங்க ிருக்கார் ிருக்காரு ிருந்தேன் ிருந்தா ிருந்தாங்க ிக்கோங்க ிக்கிறேன் ிக்கறேன் ிக்கிறோம் ிக்கலாம் ிக்குவேன் ிக்கிட்டு ியா ியாச்சு
    ாதீங்க ாதீங்கப்பா ாதே ாத ாதவங்க ாம ாமலே ாமல் ாது ாதுங்க ாதா ாட்டா ாட்டி ாட்டியும்
    ணும் ணுமா ணும்னா ணும்னு ணுமே லாம் லாமா லாமே லாம்னு ல லை லையே லையா லயா லயே லன்னா லனா லீங்க லீங்களா ட்டும் ட்டுமா வே வேண்டாம் வேணாம் மாட்டேன் மாட்டாங்க மாட்டீங்களா`)],
];

/** Endings of things and people: "to the", "of the", "even", "at least". They are put on, or take the place of the last letters. */
const ADDED = list(`ல லே லேயே லயே லதான் லயும் லேர்ந்து லிருந்து லேருந்து ங்க ங்கள் ங்களுக்கு ங்களை க்கு க்கே க்கும் க்குள்ள க்குள்ளயே க்குதான் க்குத்தான் க்காக கிட்ட கிட்டயும் கிட்டேருந்து கூட ஓட
  னா ன்னா னு ன்னு ன்னும் ன்னே ன்னுதான் தான் தானே தானா யா யே யும் யை யையும் யோட யால யாவது யான வா வே வும் வை வையும் வோட வாவது வுக்கு வுல மா டா டி ப்பா ம்மா ண்ணா க்கா ங்கப்பா ங்கம்மா ங்கண்ணா ங்களே`);
const REPLACED: [ending: string, instead: string][] = [
  // நேரம் -> நேரத்துல, நேரத்தை
  ...list("த்தை த்தையும் த்தையே த்த த்துல த்துலயும் த்துலயே த்துலதான் த்தில் த்திலும் த்துலேர்ந்து த்துலிருந்து த்துக்கு த்துக்கும் த்துக்கே த்துக்குள்ள த்துக்காக த்தோட த்தால த்தாலே த்தான் த்துக்கப்புறம்").map(
    (ending): [string, string] => [ending, "ம்"],
  ),
  // ஆர்டர் -> ஆர்டரை, சார்ஜ் -> சார்ஜாவது
  ...list("ை ையும் ையே ும் ுக்கு ுக்கும் ுக்கே ுக்குள்ள ுக்காக ுக்குதான் ுல ுலயும் ுலயே ில் ிலும் ா ாவது ான ாக ாம் ாதான் ே ேதான் ோட ோடு ால ாலே ுங்க ுகள் ுன்னு ுனா").map((ending): [string, string] => [
    ending,
    "்",
  ]),
  // சொன்னது -> சொன்னதை, தெரியுது -> தெரியுதே
  ...list("தை தையும் தும் தே தா தாம் தான் தெல்லாம் தோட தால துல துலயும் துக்கு துக்கும் துக்கே துனால துங்க துன்னு").map((ending): [string, string] => [ending, "து"]),
];

function isTamilForm(word: string, known: ReadonlySet<string>): boolean {
  const isKnown = (base: string) => base.length >= SHORTEST_WORD && known.has(base);
  // நம்பர் -> "நம்பர குடுங்க"
  if (isKnown(word) || isKnown(`${word}்`)) return true;
  /** The word without this ending. Empty when it ends in another way. */
  const without = (ending: string) => (word.endsWith(ending) ? word.slice(0, word.length - ending.length) : "");
  if (ADDED.some((ending) => isKnown(without(ending)))) return true;
  if (REPLACED.some(([ending, instead]) => without(ending) && isKnown(without(ending) + instead))) return true;
  return FAMILIES.some((family) =>
    family.some((ending) => {
      const beginning = without(ending);
      return beginning.length >= SHORTEST_BEGINNING && family.some((other) => known.has(beginning + other));
    }),
  );
}
