import { SENTENCE_WORDS } from "@/agent/sentence-words";
import type { AddressPart } from "@/agent/state";
import { asciiDigits, MEANINGS, pattern, plain } from "@/agent/words";
import { EVERYDAY_WORDS } from "./everyday-words";
import { isKnownForm } from "./word-forms";

/**
 * Hides everything private in a message before an AI model sees it.
 *
 * It does not search for names and addresses: nobody can list them all. It works the other way round.
 * Only words from a list of everyday words may leave our server, and every other word becomes [W1],
 * [W2], and every number [N1], [N2]. So a word we forgot costs a little understanding, but it never
 * gives a customer away.
 *
 *   "Ravi is at work, come after 7"        -> "[W1] is at work, come after 7"
 *   "Flat 3C, 14 Amaltas Lane near SBI"    -> "Flat [N1], [N2] [W1] Lane near [W2]"
 *
 * Addresses can be made of everyday words only: "12, Station Road, Civil Lines". So as soon as a
 * message may hold an address, only the short list below counts.
 */
export interface Masked {
  /** What the AI gets to see. */
  text: string;
  /** What each placeholder stands for. It never leaves our server. */
  hidden: Map<string, string>;
  /** The part of the address that we had asked for. */
  asked: AddressPart | null;
}

export function mask(
  message: string,
  {
    asked = null,
    parcel = [],
  }: {
    /** We have just asked for this part of the address. */
    asked?: AddressPart | null;
    /** Name, street, landmark and city of this parcel. Hidden even where they are everyday words. */
    parcel?: string[];
  } = {},
): Masked {
  const text = asciiDigits(message.normalize("NFKC").replace(INVISIBLE, ""));
  const tokens = tokensOf(text);
  const ownWords = new Set(parcel.flatMap((part) => plain(part).trim().split(" ")).filter((word) => !SHORT.has(word)));
  const allowed = asked || mayHoldAnAddress(tokens) ? SHORT : EVERYDAY;
  const isSafe = (token: Token, before: Token | undefined, after: Token | undefined) => {
    if (token.number) return isSafeNumber(token, allowed === SHORT);
    // Mani and Rupa are names. After a number they are "o'clock" and "rupees". Das is one too, and "das baje" is ten o'clock.
    if (token.word === "மணி") return before?.number === "time" || NUMBER_WORDS.has(before?.word ?? "");
    if (token.word === "ரூபா") return Boolean(before?.number);
    // "बस" is "enough". But the "बस" in "बस स्टैंड" is a bus, and belongs to the landmark.
    if (BUS.has(token.word) && BUS_STOP.has(after?.word ?? "")) return false;
    if (NUMBER_WORDS.has(token.word) && AFTER_A_TIME.has(after?.word ?? "")) return true;
    if (ownWords.has(token.word) || (token.looksLikeAName && !SHORT.has(token.word))) return false;
    return allowed.has(token.word) || isKnownForm(token.word, allowed) || ` ${token.word} `.search(INSULT) >= 0;
  };

  const hidden = new Map<string, string>();
  const names = new Map<string, string>();
  let masked = "";
  let end = 0;
  for (const [i, token] of tokens.entries()) {
    masked += text.slice(end, token.start);
    end = token.start + token.text.length;
    if (isSafe(token, tokens[i - 1], tokens[i + 1])) {
      masked += token.text;
      continue;
    }
    // The same word gets the same placeholder again.
    let name = names.get(token.word);
    if (!name) {
      const kind = token.number ? "N" : "W";
      name = `[${kind}${[...names.values()].filter((other) => other[1] === kind).length + 1}]`;
      names.set(token.word, name);
      hidden.set(name, token.text);
    }
    masked += name;
  }
  return { text: masked + text.slice(end), hidden, asked };
}

/** Puts the customer's own words back. Null when the AI has made up a placeholder. */
export function unmask(answer: string, { hidden }: Masked): string | null {
  let isKnown = true;
  const text = answer.replace(/\[[A-Z]+\d*\]/g, (name) => {
    const original = hidden.get(name);
    if (original === undefined) isKnown = false;
    return original ?? "";
  });
  return isKnown ? text : null;
}

// --- Reading the text -----------------------------------------------------------------------------

interface Token {
  text: string;
  start: number;
  /** In plain form, see words.ts. */
  word: string;
  number: "time" | "amount" | "phone" | "long" | "other" | null;
  /** A capital letter in the middle of a sentence: "call Happy". */
  looksLikeAName: boolean;
}

const INVISIBLE = /[\u00ad\u200b-\u200f\u2060\ufeff]/g;
/** E-mail addresses, UPI ids and links are one piece. So is a word with an apostrophe. */
const TOKEN = /\S*(?:@|:\/\/|www\.)\S*|[\p{L}\p{M}\p{N}]+(?:['’‘`´][\p{L}\p{M}]+)*/giu;
const IS_ID = /@|:\/\/|www\./i;

function tokensOf(text: string): Token[] {
  const found = [...text.matchAll(TOKEN)];
  const words = found.map(({ 0: piece }) => (IS_ID.test(piece) ? piece : plain(piece).trim()));
  const isShouting = found.filter(({ 0: piece }) => /^\p{Lu}/u.test(piece)).length * 2 > found.length;
  const spelled = spelledOutNumbers(words);
  const amounts = [...text.matchAll(AMOUNT)];
  const kindOf = (piece: string, at: number, i: number): Token["number"] => {
    if (spelled.has(i)) return "phone";
    // An e-mail address with a digit in it is no number. As a word, it is on no list, and so it is hidden.
    if (!/\p{N}/u.test(piece) || IS_ID.test(piece)) return null;
    const isAmount = /^\d+$/.test(piece) && amounts.some(({ index, 0: all }) => at >= index && at < index + all.length);
    return isAmount ? "amount" : kindOfNumber(words, i);
  };
  return found.map(({ 0: piece, index }, i) => {
    const before = text.slice(0, index).trimEnd();
    const startsSentence = before === "" || /[.!?।:\n]$/.test(before);
    return {
      text: piece,
      start: index,
      word: words[i]!,
      number: kindOf(piece, index, i),
      looksLikeAName: !isShouting && !startsSentence && /^\p{Lu}\p{Ll}/u.test(piece),
    };
  });
}

// --- Numbers --------------------------------------------------------------------------------------

const list = (words: string) => new Set(words.trim().split(/\s+/));

const MONTHS = `jan january feb february mar march apr april may jun june jul july aug august sep sept september oct october
  nov november dec december जनवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर ஜனவரி பிப்ரவரி மார்ச் ஏப்ரல் மே
  ஜூன் ஜூலை ஆகஸ்ட் செப்டம்பர் அக்டோபர் நவம்பர் டிசம்பர்`;
/** After a number, these say that it is a time, a date, an amount or a count, and not a house. */
const AFTER_A_TIME = list(`${MONTHS} am pm baje bje baj oclock hour hours hr hrs min mins minute minutes day days week weeks month months
  time times ghanta ghante din hafte mahine baar bar tarikh tareekh tarik rs rupees rupee rupaye rupay rupaiya rupiya rooba roobai ruba
  बजे घंटा घंटे मिनट दिन हफ्ते महीने बार तारीख तारिख रुपये रुपए रुपया மணி மணிக்கு மணிநேரம் நாள் நாளில் நாட்கள் வாரம் தேதி தடவை தடவ முறை ரூபாய் ரூபா`);
const BEFORE_A_TIME = list("after before till until by around between rs inr");
const JOINS_TWO_TIMES = list("to and or se ya aur से या और முதல்");
const TIME_PHRASE = /^(?:ke (?:baad|bad|pehle|pahle|beech|bich)|se (?:pehle|pahle)|tak|के (?:बाद|पहले|बीच)|से पहले|तक|வரை|க்கு மேல[்]?)(?: |$)/u;
const ENDING = /^\d{1,2}(am|pm|baje|bje|hrs?|ko|tak|se|st|nd|rd|th|बजे|को|तक|से|ம்|ஆம்|க்கு|க்குள்ள|மணி|மணிக்கு)$/u;
/** Words that only look like a house number. */
const SHORT_FORMS = list("2moro 2mrw 2mro 2day 2nite gr8 b4 l8 l8r w8 m8 4u u2 2u");
/**
 * Beside a word for money, a number is an amount: "paise mange extra 100", "500 ka change nahi hai". Only
 * directly beside it: in "cash ready. 45 Happy Heights" the number is a house.
 */
const MONEY = `rupees?|rupaye|rupay|rupaya|rupaiya|rupiya|rupya|rupe|rooba|roobai|ruba|rubai|kaasu|kasu|panam|paise|paisa|cash|change|charges?|extra|discount|off|refund|cashback|price|amount|bill|fees?` +
  `|रुपये|रुपए|रुपया|पैसे|पैसा|कैश|नकद|चेंज|छूट|डिस्काउंट|एक्स्ट्रा|ரூபாய்|ரூபா|காசு|பணம்|கேஷ்|சில்லறை|தள்ளுபடி|எக்ஸ்ட்ரா`;
const BETWEEN = "(?:(?:ka|ke|ki|ko|is|was|of|का|के|की|को)\\s+)?";
const AMOUNT = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}])(?:(?:₹|(?:rs|inr)\\b)[\\s.]*\\d[\\d,]*|(?:${MONEY})\\s+${BETWEEN}\\d{2,5}|\\d{2,5}\\s+${BETWEEN}(?:${MONEY}))(?![\\p{L}\\p{M}\\p{N}])`,
  "giu",
);
const FLOOR_OR_STREET = list(`floor cross main block street road stage phase sector lane avenue gali galli ward manzil
  मंजिल गली क्रॉस मेन ब्लॉक सेक्टर மாடி தெரு கிராஸ் மெயின் பிளாக்`);

function kindOfNumber(words: string[], i: number): Token["number"] {
  const word = words[i]!;
  const [before = "", after = ""] = [words[i - 1], words[i + 1]];
  const digits = word.replace(/\D/g, "");
  if (/^\d+$/.test(word)) {
    // "98400 12345", or a phone number typed digit by digit.
    let [first, last] = [i, i];
    while (/^\d+$/.test(words[first - 1] ?? "")) first--;
    while (/^\d+$/.test(words[last + 1] ?? "")) last++;
    const run = words.slice(first, last + 1);
    const total = run.join("").length;
    if (total >= 10 && total <= 12 && !run.some((part) => part.length === 6)) return "phone";
    if (run.length > 3) return "long";
  }
  if (digits.length > 2) return "long";
  const ending = word.match(ENDING)?.[1];
  if (ending) return FLOOR_OR_STREET.has(after) ? "other" : "time";
  if (!/^\d+$/.test(word)) return SHORT_FORMS.has(word) ? "time" : "long"; // 47B
  const isTime = (at: number): boolean =>
    AFTER_A_TIME.has(words[at + 1] ?? "") ||
    BEFORE_A_TIME.has(words[at - 1] ?? "") ||
    TIME_PHRASE.test(words.slice(at + 1, at + 3).join(" ")) ||
    (JOINS_TWO_TIMES.has(words[at + 1] ?? "") && /^\d{1,2}$/.test(words[at + 2] ?? "") && isTime(at + 2));
  const isSecondTime = JOINS_TWO_TIMES.has(before) && BEFORE_A_TIME.has(words[i - 3] ?? "");
  return isTime(i) || isSecondTime ? "time" : "other";
}

const DIGIT_WORDS = list(`zero one two three four five six seven eight nine double triple
  shunya jeero ek do teen tin char chaar paanch panch pach che chhe chah chhah saat sat aath ath nau no
  शून्य जीरो एक दो तीन चार पांच छह छ छे सात आठ नौ डबल ட்ரிபிள் டபுள் பூஜ்யம் ஜீரோ ஒன்று ஒண்ணு ரெண்டு இரண்டு மூன்று மூணு நான்கு நாலு ஐந்து அஞ்சு ஆறு
  ஏழு எட்டு ஒன்பது ஒம்பது onnu rendu moonu naalu anju aaru ezhu ettu ombodhu ombathu`);

const NUMBER_WORDS = new Set([...DIGIT_WORDS, ...list("das dus gyarah gyara barah bara दस ग्यारह बारह பத்து பதினொரு பதினொன்று பன்னிரண்டு பன்னெண்டு pathu padhu pannendu ten eleven twelve")]);

/** "Nine eight four double zero ...": six or more digits in a row, in words, are a phone number or a pincode. */
function spelledOutNumbers(words: string[]): Set<number> {
  const found = new Set<number>();
  let start = 0;
  for (let i = 0; i <= words.length; i++) {
    if (i < words.length && (DIGIT_WORDS.has(words[i]!) || /^\d$/.test(words[i]!))) continue;
    if (i - start >= 6) for (let at = start; at < i; at++) found.add(at);
    start = i + 1;
  }
  return found;
}

function isSafeNumber({ number }: Token, mayBeAnAddress: boolean): boolean {
  return number === "time" || (number === "other" && !mayBeAnAddress);
}

// --- Addresses ------------------------------------------------------------------------------------

/** One of these is enough to be careful with the whole message. */
const PLACE = list(`road rd street lane marg nagar colony layout enclave extension extn vihar society residency apartment apartments
  sector landmark near nearby opposite opp behind beside besides pin pincode address gali galli chowk mohalla saamne samne peeche piche bagal
  रोड सडक नगर कॉलोनी मार्ग गली सेक्टर विहार चौक मोहल्ला अपार्टमेंट सोसाइटी लैंडमार्क सामने पीछे बगल नजदीक पिन पिनकोड एड्रेस
  தெரு தெருவில் சாலை ரோடு நகர் காலனி அபார்ட்மெண்ட் முகவரி அட்ரஸ் பின்கோடு லேண்ட்மார்க் அருகில் அருகே எதிரில் எதிர்ல எதிரே பின்புறம்
  பக்கத்தில் பக்கத்துல பக்கத்துலதான் theru salai pakkathula ethirla`);
const BUS = list("bas बस");
const BUS_STOP = list("stand adda depot स्टैंड स्टैण्ड स्टॉप अड्डा अड्डे डिपो");
/** These need a number: "my house is locked" is no address, "house 12" is. */
const DOOR = list(`flat house home door plot room floor block wing tower building bldg shop office villa makaan makan ghar manzil pata no number
  फ्लैट मकान घर प्लॉट कमरा मंजिल ब्लॉक बिल्डिंग टावर दुकान ऑफिस दफ्तर पता नंबर नम्बर வீடு வீட்டு கதவு எண் நம்பர் மாடி பிளாட் பிளாக் ஆபீஸ் ஆபிஸ்`);

function mayHoldAnAddress(tokens: Token[]): boolean {
  if (tokens.some(({ word }) => PLACE.has(word))) return true;
  const has = (...kinds: Token["number"][]) => tokens.some(({ number }) => number && kinds.includes(number));
  // "Flat 12 cash ready": next to a house word, even an amount may be a house.
  if (has("other", "long", "amount") && tokens.some(({ word }) => DOOR.has(word))) return true;
  return has("long") || (has("other") && tokens.some(({ word, number }) => !number && !SHORT.has(word)));
}

/**
 * Little words that turn a meaning around: "I WON'T be home", "any day EXCEPT Monday", "it is MINE". When one of
 * them is hidden, "the address is mine, but I won't be there" looks like "the address is [W1], I [W2] be there",
 * and the AI reads the opposite. So they stay readable everywhere. ("She'll" does not: without the ' it is a petrol pump.)
 */
const TURNS_IT_AROUND = list(`
  none neither nor unless except hes shes whos id youre youll weve theyre theyll itll thatll
  pr sirf siwa siwaye chhod chhodke alawa agar tabhi सिर्फ सिवा सिवाय छोडकर छोडके अलावा अगर तभी
  இல்லே மாட்டேன் மாட்டோம் மாட்டாங்க மாட்டார் மாட்டாரு மாட்டா மாட்டீங்க முடியலை இல்லாம இல்லாமல் ஆகாது பண்ணாதீங்க ஒன்னும் கிடையாது தவிர பதிலா இருந்தா
  என்னோட என்னோடது என்னோடதுதான் எங்களோடது உங்களோடது
  ille maaten maatten matten maattom maataanga maattanga mattanga maattaru mudiyathu mudiyaadhu mudila mudiyalai varadhu varadheenga varadhinga
  pannadheenga pannadhinga pannathinga anuppadheenga anupadhinga yaarum onnum onum ethuvum irukkadhu irukka kidaiyadhu kedaiyadhu aanaa thavira badhila bathila
  ennoda ennodadhu ennodathu engaloda ungaloda`);

/** What every chat here is about, the same words in each language: "[W1] गली में पार्सल छोड़ देना" says enough, "[W1] गली में [W2] [W3] देना" does not. */
const DELIVERY_WORDS = list(`
  item product drop dropped dropping leave hand handover pickup collect guard security busy available outside inform phone contact mobile name map rider driver
  parsal parsel samaan dabba chhod chod chhodna chodna rakh rakhwa rakhwana pakda thama baahar jagah wahin
  पार्सल ऑर्डर पैकेट सामान डिलीवरी डिलिवरी कूरियर कोरियर छोड छोडना रख रखवा रखवाना पकडा थमा गार्ड जगह वहीं यहीं नाम फोन कॉल राइडर ड्राइवर नए नये
  பார்சல் ஆர்டர் பாக்கெட் டெலிவரி கொரியர் கூரியர் விடுங்க வைங்க வெச்சிடுங்க கொடுத்துடுங்க குடுத்துடுங்க செக்யூரிட்டி வாட்ச்மேன் வெளியே வெளிய உள்ளே பேர் பேரு பெயர்
  போன் கால் டிரைவர் வேற வேறு
  anupunga vidunga vainga vechidunga veliya ulla per peru pazhaya`);

/**
 * The short list: little words, wishes, days, and the words that hold an address together, so that the
 * AI can still sort it. Nothing in here is part of a name.
 */
const SHORT = new Set([...SENTENCE_WORDS, ...TURNS_IT_AROUND, ...DELIVERY_WORDS, ...list(`
  a an the and or but if so then i im ive ill me my mine we us our you your u ur he she him her his they them their it its this that these
  those there here is are am was were be been will would can could cant should shall do does did dont didnt have has had not no yes yeah ok okay
  please pls plz kindly thanks thank sorry sir madam maam bro hi hello hey to of in on at for from with by as into up down now again also only
  just same still already never any some all one who what which when where why how
  want need send sent deliver delivered delivery come coming came bring give take took get got pick receive received return cancel call message
  stop order parcel package courier try trying reach reached find found know tell wait waiting pay paid cash online upi link card money whatsapp gpay phonepe paytm
  address adress addr correct right wrong incorrect incomplete proper exact full actual actually new old previous different changed change update
  updated use note write written wrote typed mistake shifted moved live living stay staying location instead
  home house flat door plot room apartment apartments apt society building bldg block wing tower floor ground number no num road rd street st lane
  cross main marg nagar colony layout extension extn phase sector stage ward enclave vihar residency villa chowk near nearby nearest opposite opp
  behind beside besides next front side adjacent inside between above below left landmark pin pincode code zip postal
  first second third fourth fifth last after before
  morning noon afternoon evening night today tomorrow tmrw tonight day days week date time monday tuesday wednesday thursday friday saturday
  sunday am pm oclock ${MONTHS}

  hai hain h ho hu hun hoon tha thi ka ki ke ko se pe par mein me mai maine mera meri mere mujhe hum hume hamara hamare humare aap aapka aapko
  tum ye yeh yahan yaha yahin wo woh wahan wahi bhi hi to toh aur ya lekin ab abhi phir fir jaldi kya kyu kyun kab kahan kaun koi kuch sab bas
  nahi nahin nhi nai na mat haan haa han ji theek thik sahi galat accha acha
  bhejo bhej bhejna bhejdo bhejiye dena de dedo dijiye diya di lena le lo liya aana aao aa aaye aaya gaya gayi lana lao karo kar karna kardo kijiye kiya
  likho likh likhna likha likhi likhiye likhwa note badal badlo hata hatao rehta rehti rehte raha rahe rahi chahiye chaiye batao
  naya nayi purana purani pata makaan makan ghar gali galli mohalla manzil sadak paas pas saamne samne peeche piche bagal upar niche neeche andar
  bahar pehli dusri doosri tisri teesri tesri chauthi wala wali wale
  kal parso parson aaj subah dopahar shaam sham raat baje bje tareekh tarikh din baad pehle tak beech bich bhai bhaiya
  jo jis jisme jiske jiski jahan jahaan जो जिस जिसमें जिसके जिसकी जहां

  है हैं हूं हू हो था थी थे का की के को से पे पर में मे मैं मैंने मेरा मेरी मेरे मुझे हम हमें हमारा हमारे आप आपका आपको तुम ये यह यही यहां वो वह वही वहां भी ही तो और या लेकिन अब
  अभी फिर जल्दी क्या क्यों कब कहां कौन कोई कुछ सब बस नहीं नही ना मत हां जी ठीक सही गलत अच्छा भेजो भेज भेजना भेजिए देना दो दे दीजिए लेना ले लो आना आओ आइए आया लाना
  लाओ करो कर करना कीजिए किया दिया दी गया गई लिख लिखो लिखिए लिखना लिखा लिखी लिखवा नोट बदल बदलो हटा हटाओ रहता रहती रहते रहा रहे चाहिए बताओ नया नई पुराना पुरानी पता एड्रेस मकान घर फ्लैट गली मोहल्ला
  मंजिल सडक रोड नगर कॉलोनी सेक्टर ब्लॉक टावर बिल्डिंग अपार्टमेंट सोसाइटी विहार मार्ग चौक प्लॉट कमरा नंबर नम्बर पास सामने पीछे बगल ऊपर नीचे अंदर बाहर नजदीक पहली दूसरी तीसरी
  चौथी वाला वाली वाले लैंडमार्क पिन पिनकोड कोड कल परसों आज सुबह दोपहर शाम रात बजे तारीख दिन बाद पहले तक बीच सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार प्लीज कृपया
  सर भाई भैया धन्यवाद

  நான் என் எனக்கு எங்க எங்கள் நீங்க நீங்கள் உங்க உங்கள் இது இந்த அது அந்த இங்க இங்கே அங்க அங்கே இதுதான் அதுதான் தான் மட்டும் ஒரு மற்றும் இப்ப இப்போ இப்போது இனி மறுபடி
  திரும்ப இல்லை இல்ல வேண்டாம் வேணாம் வேண்டும் வேணும் சரி சரியான சரியா தப்பு தப்பா தவறு தவறான தவறாக உள்ளது மாறிடுச்சு மாறிட்டேன் மாத்திட்டேன் மாறிவிட்டது ஆமா ஆமாம் ஆம் அனுப்புங்க அனுப்புங்கள் அனுப்பு அனுப்பவும் வாங்க வாருங்கள் கொண்டு வந்து குடுங்க
  கொடுங்க போடுங்க மாத்துங்க மாற்றவும் மாற்றுங்கள் எழுதுங்க இருக்கு இருக்கேன் இருக்கிறேன் புது புதிய பழைய முகவரி அட்ரஸ் வீடு வீட்டு வீட்டுக்கு வீட்ல கதவு எண் நம்பர் இல்லம் தெரு தெருவில்
  சாலை ரோடு நகர் காலனி மாடி பிளாட் அபார்ட்மெண்ட் பிளாக் அருகில் அருகே எதிரில் எதிர்ல எதிரே பின்னாடி பின்புறம் முன்னாடி பக்கத்தில் பக்கத்துல பக்கத்துலதான் லேண்ட்மார்க் பின் பின்கோடு கோடு
  நாளை நாளைக்கு இன்று இன்னைக்கு காலை காலையில காலையில் மதியம் மாலை மாலையில் சாயங்காலம் மணி மணிக்கு தேதி திங்கள் செவ்வாய் புதன் வியாழன் வெள்ளி சனி ஞாயிறு ப்ளீஸ் சார் நன்றி
  naan en enakku idhu indha adhu andha inga anga illa illai venam vendam venum vendum seri sari thappu anuppunga vaanga kudunga pudhu veedu
  veetla theru salai pakkathula ethirla munnadi pinnadi naalaikku innaikku kaalaila maalaila

  office shop box minute minutes hour hours week weeks month months updates returning waive naam jao isme yhi skte tumhare
  ready slot slots list off last final band bandh confirm bell gate sat aakhri akhri kadaisi number
  tdy tmr tmro tomo tmrow aftn aftrnoon evng eve mrng mrning morng nite tonite nxt frm smth sth smthng abt bcoz bcz coz recd prob prblm rply hv hvnt havnt wont wasnt isnt wat wud cud shud
  ni kb kl jb tb tk ek yrr yr mko mje muje mjhe mko apko apki apka apke pta ptaa hja hjao hogya hogyi gya gyi aega aaega aayga milega mlega krdena krdiya krunga krungi dedo dedena dedunga lelo lelunga
  bhejdo bhejdena bhejunga sbko kuchh bhyya bhaiyya thk tk thik acchha achchha
  innum mattum dhaan dhan thaan than nga ku la lam laam um oda nu edhum edhuvum yarum yarukum aprm inime inimel ini iniku innaiku nalaiku vara varum varatum varattum varala
  anupuren anupren anuppunga sonna sonnadhu solla sollala solli sollidren sollitu vechudren vechikren vekren vekkren vaangikren vangikren vaangipanga vaanguvanga iruken irukken irukkom irukanga irukaanga vandhudunga
  ऑफिस दफ्तर दुकान बॉक्स डिब्बा डिब्बे नगद गल्ती व्हाट्सऐप व्हाट्सएप व्हाट्सप पेमेंट यूपीआई ऑनलाइन एक्स्ट्रा
  रेडी स्लॉट लिस्ट आखिरी आखरी टाइम बंद ऑफ अपडेट कैश घंटी गेट न बिना उसी वक्त
  ஆபீஸ் ஆபிஸ் ஆபீஸுக்கு அலுவலகம் கடை கடைல பாக்ஸ் பேமென்ட் பேமெண்ட் பேமண்ட் வாட்ஸ்அப் வாட்சப் எக்ஸ்ட்ரா கார்டு கார்ட்ல கேஷ் யுபிஐ ஜிபே
  ஆன்லைன் ஆன்லைன்ல முதல் வரைக்கும் வேணாலும் மணிக்குள் எடுக்காம
  ரெடி ஸ்லாட் ஸ்லாட்ட லிஸ்ட் கடைசி டைம் ஆஃப் ஆப் அப்டேட் வாட்ஸப் பெல் கேட் இன்னும் எப்ப எப்போ நேத்து நேரம் குட் மார்னிங் நைட்`)]);

const EVERYDAY = new Set([...EVERYDAY_WORDS, ...SHORT]);
/** "Oops" is one, "Koramangala" is none. */
export const isEveryday = (word: string): boolean => EVERYDAY.has(word) || isKnownForm(word, EVERYDAY);

/** Nobody is called "useless". With that word hidden, "you are useless, don't bother me" looks like a STOP to the AI. */
const INSULT = pattern(MEANINGS.filter(([say]) => say === "abuse").map(([, words]) => words).join(","));
