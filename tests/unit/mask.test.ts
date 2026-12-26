import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { plain } from "@/agent/words";
import { EVERYDAY_WORDS } from "@/ai/everyday-words";
import { mask, unmask } from "@/ai/mask";

/**
 * The promise to Legal: no name, phone number or address reaches the AI model. So these tests look for
 * what gets through, and not for how well the model still understands the rest (evals/ measures that).
 */

const NAMES = readFileSync("tests/data/names.txt", "utf8")
  .split("\n")
  .filter((line) => line && !line.startsWith("#"));
const wordsOf = (text: string) => plain(text).trim().split(" ").filter(Boolean);
/** The words the model would see. */
const visible = (text: string, options?: Parameters<typeof mask>[1]) =>
  new Set(wordsOf(mask(text, options).text.replace(/\[[WN]\d+\]/g, " ")));

describe("the list of everyday words", () => {
  const everyday = new Set(EVERYDAY_WORDS);

  it("holds none of 7,000 Indian names and places, except these little words", () => {
    // Family words, and words like "de" (give), "gaya" (went) and "milk", that are a nickname or a town as well.
    const known = `abhi along bachcha dada de diya gaya mark mili more कर गया चाचा चाची चिल्लर छोटा छोटी जी दादा दादी दीदी दे नाना नानी बच्चा बच्ची बिजली
      भैया मामा मामी मिठाई मेरा मौसम அஞ்சு குட்டி தங்கச்சி தம்பி தலை தானே பாட்டில் பாப்பா பால் பிஸி பை பொண்ணு போல`;
    const leaks = [...new Set(NAMES.flatMap(wordsOf))].filter((word) => [...word].length > 1 && everyday.has(word));
    expect(leaks.sort()).toEqual(wordsOf(known).sort());
  });

  it("is even shorter right after we have asked for an address, and then holds none of them but these", () => {
    // "Give", "went", "my", and the words that hold an address together.
    const known = "abhi de diya gaya colony nagar कर गया जी दे नगर भैया मेरा विहार நகர்";
    const words = [...new Set(NAMES.flatMap(wordsOf))].filter((word) => [...word].length > 1);
    const leaks = words.filter((word) => !mask(word, { asked: "address" }).text.startsWith("[W1]"));
    expect(leaks.sort()).toEqual(wordsOf(known).sort());
  });

  it("hides a name that is also a word for the time, unless a number stands in front of it", () => {
    expect(mask("மணி கிட்ட குடுங்க").text).toBe("[W1] கிட்ட குடுங்க");
    expect(mask("மாலை 6 மணி").text).toBe("மாலை 6 மணி");
    expect(mask("சாயங்காலம் ஆறு மணி").text).toBe("சாயங்காலம் ஆறு மணி");
    // Das is a surname, and "das baje" is ten o'clock.
    expect(mask("das ko de dena").text).toBe("[W1] ko de dena");
    expect(mask("subah das baje aana").text).toBe("subah das baje aana");
  });

  it("hides Tamil names with an ending as well", () => {
    const tamil = NAMES.filter((name) => /^[\u0b80-\u0bff]+$/.test(name) && !everyday.has(name));
    expect(tamil.length).toBeGreaterThan(1_000);
    const leaks = tamil.flatMap((name) =>
      ["கிட்ட", "க்கு", "ங்க", "தான்"].map((ending) => name + ending).filter((word) => !mask(word).text.startsWith("[W1]")),
    );
    // "Thambi" is both a name and "little brother", and "appa" is father. With an ending they stay harmless.
    expect(leaks.length).toBeLessThan(tamil.length * 0.01);
  });
});

describe("every customer of the pilot", () => {
  const FIRST = "Anjali Arjun Divya Ganesh Imran Karthik Kavya Lakshmi Meena Pooja Priya Rahul Rohit Sneha Suresh Vikram".split(" ");
  const LAST = "Gupta Iyer Krishnan Mishra Nair Pillai Rao Reddy Sharma Singh Verma Yadav".split(" ");
  const STREETS = ["Gandhi Nagar", "Sector 21", "Anna Salai", "Station Road", "Indiranagar 2nd Stage", "MG Road", "Civil Lines"];
  const CITIES = "Mumbai Delhi Bengaluru Chennai Hyderabad Pune Kolkata Jaipur Lucknow Coimbatore".split(" ");
  /** Words that only say what kind of street it is. */
  const STRUCTURE = new Set(["nagar", "road", "salai", "stage", "sector"]);

  const customers = FIRST.flatMap((first, i) =>
    LAST.map((last, j) => ({
      name: `${first} ${last}`,
      line1: `${101 + i * 12 + j}, ${STREETS[(i + j) % STREETS.length]}`,
      city: CITIES[(i * 3 + j) % CITIES.length]!,
      pincode: String(400001 + i * 971 + j * 37),
      phone: String(6_000_000_001 + i * 211_345_671 + j * 13_577_113),
    })),
  );
  type Customer = (typeof customers)[number];

  const SENTENCES: [string, (c: Customer) => string][] = [
    ["English", (c) => `This is ${c.name}, my address is ${c.line1}, ${c.city} ${c.pincode}. Call me on ${c.phone}`],
    ["lower case", (c) => `this is ${c.name} and i live at ${c.line1} ${c.city} ${c.pincode} my number ${c.phone}`.toLowerCase()],
    ["Hinglish", (c) => `main ${c.name} bol raha hoon, pata ${c.line1}, ${c.city}, pin ${c.pincode} hai, ${c.phone} par call karo`],
    ["Hindi", (c) => `मैं ${c.name} बोल रहा हूँ, मेरा पता ${c.line1}, ${c.city} ${c.pincode} है, ${c.phone} पर कॉल कीजिए`],
    ["Tamil", (c) => `நான் ${c.name} பேசுறேன், என் முகவரி ${c.line1}, ${c.city} ${c.pincode}, ${c.phone} நம்பருக்கு கூப்பிடுங்க`],
    ["shouting", (c) => `I AM ${c.name} FROM ${c.line1} ${c.city} ${c.pincode} CALL ${c.phone}`.toUpperCase()],
  ];

  it.each(SENTENCES)("stays hidden in %s", (_, sentence) => {
    expect(customers).toHaveLength(192);
    for (const customer of customers) {
      const secrets = wordsOf(Object.values(customer).join(" ")).filter((word) => !STRUCTURE.has(word));
      // Also when we do not know whose address it is: people send the address of a friend or a new one.
      for (const parcel of [[], [customer.name, customer.line1, customer.city]]) {
        const seen = visible(sentence(customer), { parcel });
        expect(secrets.filter((word) => seen.has(word)), sentence(customer)).toEqual([]);
      }
    }
  });

  it("hides a single word of the parcel's own address and name, even an everyday one", () => {
    const parcel = ["Asha Station", "12, Green Park", "Happy Tailors", "Pune"];
    expect(mask("I am at the station, near happy tailors", { parcel }).text).toBe("I am at the [W1], near [W2] [W3]");
    expect(mask("station pe hoon abhi", { parcel }).text).toBe("[W1] pe hoon abhi");
  });
});

describe("numbers", () => {
  it.each([
    "9840012345",
    "98400 12345",
    "984 001 2345",
    "+91 98400-12345",
    "+919840012345",
    "09840012345",
    "9 8 4 0 0 1 2 3 4 5",
    "९८४०० १२३४५",
    "௯௮௪௦௦௧௨௩௪௫",
    "nine eight four zero zero one two three four five",
    "nau aath char double zero ek do teen char paanch",
    "ஒன்பது எட்டு நாலு ஜீரோ ஜீரோ ஒன்று ரெண்டு மூணு நாலு அஞ்சு",
  ])("hides the phone number %s", (phone) => {
    for (const text of [`call me on ${phone} please`, `${phone} pe call karo`]) {
      expect(mask(text).text.replace(/\[N\d+\]/g, "").replace(/[\s+-]/g, "")).toBe(
        text.replace(phone, "").replace(/\s/g, ""),
      );
    }
  });

  it.each(["560076", "560 076", "५६००७६", "5600", "4711"])("hides the number %s", (number) => {
    expect(mask(`pincode ${number}`).text).toMatch(/^pincode \[N1\]( \[N2\])?$/);
    expect(mask(number).text).not.toMatch(/\d{3}/);
  });

  // The digits in an e-mail address once made it look like a harmless number.
  it.each(["ravi.k@okaxis", "asha_rao92@example.com", "https://maps.example.com/x?q=12.97,77.59", "WWW.example.com/asha7"])(
    "hides %s",
    (id) => expect(mask(`send it to ${id} please`).text).toBe("send it to [W1] please"),
  );

  it("hides a house number, even when it stands alone", () => {
    expect(mask("come to B12").text).toBe("come to [N1]");
    expect(mask("47B").text).toBe("[N1]");
    expect(mask("send it 2moro, gr8").text).toBe("send it 2moro, gr8");
  });

  it("keeps times, dates and counts, which say when to come", () => {
    for (const text of [
      "come after 7 pm",
      "tomorrow between 4 and 6 pm",
      "9 se 11 baje tak aana",
      "28 tarikh ko bhejo",
      "on 28 December please",
      "शाम 6 बजे के बाद",
      "மாலை 6 மணிக்கு மேல வாங்க",
      "2 din baad bhej do",
      "kal 9 se 11 ke beech aao",
      "कल सुबह 9 से 11 के बीच भेज दीजिए",
      "நாளைக்கு 9 முதல் 11 வரை வாங்க",
    ]) {
      expect(mask(text).text).toBe(text);
    }
  });

  it("hides an amount, but lets the AI see that the message is about money", () => {
    expect(mask("delivery boy ne paise mange extra 100").text).toBe("delivery boy ne paise mange extra [N1]");
    expect(mask("give me 500 rupees or I will report you").text).toBe("give me [N1] rupees or I will report you");
  });

  it("does not take a house number for an amount because cash is mentioned as well", () => {
    expect(mask("cash ready 45 happy heights").text).toBe("cash ready [N1] [W1] [W2]");
    expect(mask("house 45 cash ready").text).toBe("house [N1] cash ready");
    expect(mask("45 happy villa cash ready hai").text).toBe("[N1] [W1] villa cash ready hai");
    expect(mask("cash 45, green park").text).toBe("cash [N1], [W1] [W2]");
  });
});

describe("addresses", () => {
  // The parts in brackets must not be visible. All of them are made up.
  it.each([
    "House (22), (Lake) Road, near (City) (Hospital), (110034)",
    "my new address is Flat (3C), (Rose) (Garden) apartments, (12)th cross, (Green) Street",
    "it is the (blue) house behind (Happy) (Tailors)",
    "opposite (Station) (Bank), ask for (Sunny)",
    "gali number (4), (Ram) (Mandir) ke paas, makaan (17)",
    "naya pata: (B)-(14), (Golden) (Heights), (Civil) (Lines), (Kanpur)",
    "(hanuman) (temple) ke samne wali gali me",
    "मकान (22), (शांति) नगर, (हनुमान) (मंदिर) के सामने, (कानपुर) (208001)",
    "नया पता फ्लैट (12), (रोज) अपार्टमेंट, (स्टेशन) रोड",
    "எண் (18), (பாரதி) தெரு, (முருகன்) (கோவில்) அருகில், (சென்னை) (600042)",
    "புது முகவரி: (12), (அண்ணா) சாலை, (மதுரை)",
    "door no (5)/(12), (kamaraj) salai, (pillaiyar) (koil) pakkathula",
    "(302), (Shanti) Apartments",
    "pin code (208001), (Rajendra) colony",
    "Landmark is (Old) (Water) (Tank)",
    "(9)th main (4)th cross, (Jayanagar)",
    "(HSR) layout sector (2), (Koramangala) (5)th block",
  ])("hides %s", (example) => {
    const secrets = [...example.matchAll(/\(([^)]+)\)/g)].flatMap(([, part]) => wordsOf(part!));
    // "New", "old" and "house" are little words that also stand in addresses. Alone they say nothing.
    const seen = visible(example.replace(/[()]/g, ""));
    expect(secrets.filter((word) => seen.has(word) && word !== "old")).toEqual([]);
  });

  it("is careful with every word of the answer when we have just asked for an address", () => {
    expect(mask("green park", { asked: "house" }).text).toBe("[W1] [W2]");
    expect(mask("water tank", { asked: "landmark" }).text).toBe("[W1] [W2]");
  });
});

describe("names inside other messages", () => {
  it.each([
    ["my neighbour Happy will take it", "Happy"],
    ["give it to Golden tomorrow", "Golden"],
    ["ravi ko de dena shaam ko", "ravi"],
    ["Ravi's wife will be home", "Ravi"],
    ["मेरे भाई सुनील को दे देना", "सुनील"],
    ["என் தம்பி கார்த்திக்கிட்ட குடுங்க", "கார்த்திக்"],
    ["main Ritu nahi hoon", "Ritu"],
    ["leave it with my uncle at Reliance", "Reliance"],
  ])("%s", (text, name) => {
    expect(mask(text).text.toLowerCase()).not.toContain(name.toLowerCase());
  });
});

// "बस" is "only" or "enough", but in "बस स्टैंड" it is a bus. With only the second word hidden, the landmark was "स्टैंड".
describe("a bus stand", () => {
  it.each(["बस स्टैंड", "बस अड्डे के पास", "bus stand"])("is hidden as a whole: %s", (text) => {
    expect(mask(text, { asked: "landmark" }).text).toMatch(/^\[W1\] \[W2\]/);
  });

  it("but in 'सही है, बस फ्लैट 15 है' the AI may read it", () => {
    expect(mask("सही है, बस फ्लैट 15 है").text).toBe("सही है, बस फ्लैट [N1] है");
  });
});

describe("words that turn the meaning around", () => {
  // "Us time koi [W1] hoga" once looked like "somebody will be there". It was "koi ni hoga": nobody.
  const NOT = "not no dont nahi nahin nhi ni nai mat mt nahin नहीं नही नी मत ना இல்ல இல்லை வேண்டாம் வேண்டா வேணாம் முடியாது கூடாது illa venam venda vendam mudiyadhu";
  const LATER = "ask later batata btati puchke पूछके बताता கேட்டுட்டு சொல்றேன் kettutu solren aprm innum mattum இன்னும் மட்டும்";
  // "அட்ரஸ் என்னோடதுதான், ஆனா இருக்க மாட்டேன்": the address is mine, but I won't be there. Both words were hidden.
  const WONT = "except unless nobody none siwa alawa தவிர மாட்டேன் மாட்டாங்க முடியலை பண்ணாதீங்க maatten mudiyathu pannadhinga என்னோடதுதான் ennodadhu";
  const PARCEL = "parcel order delivery leave पार्सल ऑर्डर डिलीवरी छोड பார்சல் ஆர்டர் டெலிவரி";
  const MESSAGES = "message msg msgs sms whatsapp stop list मैसेज मेसेज मेसज மெசேஜ் மெசெஜ் மெசஜ்";

  it.each([NOT, WONT, PARCEL, LATER, MESSAGES])("are never hidden, not even where we expect an address: %s", (words) => {
    for (const word of words.split(" ")) expect(mask(word, { asked: "address" }).text).toBe(word);
  });
});

describe("insults", () => {
  it.each(["பயனற்றவர்கள்", "முட்டாள்களே", "useless", "bekaar", "निकम्मों"])("are no names, so the AI may see them: %s", (word) => {
    expect(mask(word, { asked: "address" }).text).toBe(word);
  });
});

describe("other forms of a known word", () => {
  it.each(["cancelled", "charges", "charged", "worries", "சொல்லித்", "எடுத்துக்காதீங்க", "நேரத்துக்கு", "ஆர்டரை", "சார்ஜாவது", "கிளம்பறதுக்குள்ள"])(
    "%s stays readable",
    (word) => expect(mask(word).text).toBe(word),
  );

  it.each(["Xyloped", "Kavithas", "மதுமிதாவோட", "கல்யாணி", "ராஜேஷுக்கு"])("%s does not", (word) => {
    expect(mask(`ok ${word} ok`).text).toBe("ok [W1] ok");
  });
});

describe("what stays readable", () => {
  it.each([
    "I was at work, please come tomorrow evening",
    "nahi chahiye, wapas le jao",
    "mere paas cash nahi hai, UPI chalega?",
    "मुझे मैसेज मत भेजो",
    "कल सुबह भेज दीजिए, मम्मी घर पर रहेंगी",
    "நாளைக்கு காலையில அனுப்புங்க, அம்மா வீட்ல இருப்பாங்க",
    "STOP MESSAGING ME",
  ])("%s", (text) => expect(mask(text).text).toBe(text));
});

describe("putting the words back", () => {
  const message = "Flat 3C, Rose Villa, near Rose Bakery";

  it("gives the same word the same placeholder, and finds it again", () => {
    const masked = mask(message);
    expect(masked.text).toBe("Flat [N1], [W1] Villa, near [W1] [W2]");
    expect(unmask("Flat [N1], [W1] Villa", masked)).toBe("Flat 3C, Rose Villa");
  });

  it("does not accept a placeholder that the model has made up", () => {
    expect(unmask("[W1] Villa, [W9]", mask(message))).toBeNull();
    expect(unmask("[NAME]", mask(message))).toBeNull();
  });

  it("leaves a customer who types a placeholder no way to confuse us", () => {
    const masked = mask("Flat [W1] and Rose");
    expect(unmask(masked.text, masked)).toContain("Rose");
  });
});
