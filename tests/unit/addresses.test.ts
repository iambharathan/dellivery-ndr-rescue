import { describe, expect, it } from "vitest";
import { read } from "@/agent/read";
import { PureChat } from "../support/pure-chat";

/**
 * How people in India write an address: "MG Road, Bangalore-560034", "Baner Road Pune, Maharashtra 411045".
 * The 300 sample chats never name a city, so for a long time nobody noticed that we asked for the pincode again.
 *
 * What the customer writes, and the street, landmark, pincode and city that must reach the TMS.
 */
type Case = [text: string, line1: string, landmark: string | null, pincode: string, city: string];

/** Before the fix, 8 of these 33 were right. */
const FIRST: Case[] = [
  ["Flat 302, Lake View Apartments, MG Road, Bangalore-560034", "Flat 302, Lake View Apartments, MG Road", null, "560034", "Bengaluru"],
  ["My address is 45, 2nd Cross, Indiranagar, Bengaluru - 560038, near Metro station", "45, 2nd Cross, Indiranagar", "Metro station", "560038", "Bengaluru"],
  ["B-204, Krishna Residency, Andheri East, Mumbai-400069", "B-204, Krishna Residency, Andheri East", null, "400069", "Mumbai"],
  ["Plot 17, Road No 12, Banjara Hills, Hyderabad, Telangana 500034", "Plot 17, Road No 12, Banjara Hills", null, "500034", "Hyderabad"],
  ["House no 8, Gomti Nagar, Lucknow, UP - 226010", "House no 8, Gomti Nagar", null, "226010", "Lucknow"],
  ["12/4 Lake View Road, Adyar, Chennai - 600020, Tamil Nadu", "12/4 Lake View Road, Adyar", null, "600020", "Chennai"],
  ["C-17, Saket, New Delhi-110017", "C-17, Saket", null, "110017", "Delhi"],
  ["Flat 5, Sunrise Apartments, Baner Road, Pune, Maharashtra, India 411045", "Flat 5, Sunrise Apartments, Baner Road", null, "411045", "Pune"],
  ["221, Boring Road, Patna, Bihar-800010", "221, Boring Road", null, "800010", "Patna"],
  ["Shop 4, MI Road, Jaipur, Rajasthan 302010", "Shop 4, MI Road", null, "302010", "Jaipur"],
  ["No 7, RS Puram, Coimbatore 641012", "No 7, RS Puram", null, "641012", "Coimbatore"],
  ["Flat 9, Andheri West, Mumbai 400058", "Flat 9, Andheri West", null, "400058", "Mumbai"],
  ["Flat 4B, Sunrise Apartments, Baner Road Pune 411045", "Flat 4B, Sunrise Apartments, Baner Road", null, "411045", "Pune"],
  ["House 12, Vashi, Navi Mumbai - 400070", "House 12, Vashi, Navi Mumbai", null, "400070", "Mumbai"],
  ["12 Chandni Chowk, Old Delhi 110010", "12 Chandni Chowk, Old Delhi", null, "110010", "Delhi"],
  ["Correct address: Door no 14, Church Street, Ashok Nagar, Bangalore, Karnataka. Pin: 560025. Near Corporation Bank.", "Door no 14, Church Street, Ashok Nagar", "Corporation Bank", "560025", "Bengaluru"],
  ["The address is wrong, it should be Flat 11, Palm Grove, Koramangala 5th Block, Bangalore 560095", "Flat 11, Palm Grove, Koramangala 5th Block", null, "560095", "Bengaluru"],
  ["#23, 1st Main, HSR Layout, Bengaluru, Karnataka 560099", "#23, 1st Main, HSR Layout", null, "560099", "Bengaluru"],
  ["Flat 6 Rose Villa, Koramangala Bangalore 560034", "Flat 6 Rose Villa, Koramangala", null, "560034", "Bengaluru"],
  ["Address: 3rd Floor, Maple Heights, Link Road, Mumbai:400050 (next to Apollo Pharmacy)", "3rd Floor, Maple Heights, Link Road", "Apollo Pharmacy", "400050", "Mumbai"],
  ["Pata galat hai, sahi pata: 45, Gandhi Nagar, Shiv mandir ke paas, Lucknow-226010", "45, Gandhi Nagar", "Shiv mandir", "226010", "Lucknow"],
  ["Mera address hai Flat 8B, Silver Heights, Baner Road, Pune-411045, D-Mart ke saamne", "Flat 8B, Silver Heights, Baner Road", "D-Mart", "411045", "Pune"],
  ["House number 12, Gali no 3, Shastri Colony, Delhi 110032, pani ki tanki ke paas", "House number 12, Gali no 3, Shastri Colony", "pani ki tanki", "110032", "Delhi"],
  ["naya address likh lo: 56, Subhash Marg, Jaipur, Rajasthan - 302010, post office ke peeche", "56, Subhash Marg", "post office", "302010", "Jaipur"],
  ["Makan no 45 Gandhi Nagar Lucknow 226010", "Makan no 45 Gandhi Nagar", null, "226010", "Lucknow"],
  ["मकान 45, गांधी नगर, लखनऊ-226010, शिव मंदिर के पास", "मकान 45, गांधी नगर", "शिव मंदिर", "226010", "Lucknow"],
  ["फ्लैट 8, सिल्वर हाइट्स, बाणेर रोड, पुणे, महाराष्ट्र - 411045", "फ्लैट 8, सिल्वर हाइट्स, बाणेर रोड", null, "411045", "Pune"],
  ["सही पता: मकान नंबर 56, सुभाष मार्ग, जयपुर, राजस्थान 302010", "मकान नंबर 56, सुभाष मार्ग", null, "302010", "Jaipur"],
  ["12, गली नंबर 4, करोल बाग, नई दिल्ली-110015", "12, गली नंबर 4, करोल बाग", null, "110015", "Delhi"],
  ["வீடு 45, காந்தி நகர், சென்னை-600020, முருகன் கோவில் அருகில்", "வீடு 45, காந்தி நகர்", "முருகன் கோவில்", "600020", "Chennai"],
  ["பிளாட் 8, அண்ணா சாலை, சென்னை, தமிழ்நாடு - 600012", "பிளாட் 8, அண்ணா சாலை", null, "600012", "Chennai"],
  ["12, லேக் வியூ ரோடு, கோவை 641012", "12, லேக் வியூ ரோடு", null, "641012", "Coimbatore"],
  ["எண் 7, நேரு தெரு, கோயம்புத்தூர்-641012", "எண் 7, நேரு தெரு", null, "641012", "Coimbatore"],
];

/** Written after the fix, and all right the first time. */
const SECOND: Case[] = [
  ["Please update my address. Flat no. 1201, Tower B, Prestige Shantiniketan, Whitefield Main Road, Bengaluru-560048. Landmark: ITPL gate", "Flat no. 1201, Tower B, Prestige Shantiniketan, Whitefield Main Road", "ITPL gate", "560048", "Bengaluru"],
  ["34, Bangalore Palace Road, Vasanth Nagar, Bangalore 560052", "34, Bangalore Palace Road, Vasanth Nagar", null, "560052", "Bengaluru"],
  ["H.No. 6-3-1090, Raj Bhavan Road, Somajiguda, Hyderabad-500082, Telangana", "H.No. 6-3-1090, Raj Bhavan Road, Somajiguda", null, "500082", "Hyderabad"],
  ["Flat 5, Jaipur House, MI Road, Jaipur - 302019", "Flat 5, Jaipur House, MI Road", null, "302019", "Jaipur"],
  ["DELIVER TO 77, LINK ROAD, MALAD WEST, MUMBAI-400064", "77, LINK ROAD, MALAD WEST", null, "400064", "Mumbai"],
  ["8/12 Rajendra Place, New Delhi, Delhi 110018, near Metro Pillar 180", "8/12 Rajendra Place", "Metro Pillar 180", "110018", "Delhi"],
  ["B-9, Janakpuri West Delhi 110058", "B-9, Janakpuri West", null, "110058", "Delhi"],
  ["Plot 45 Sector 12 Vashi Navi Mumbai 400073", "Plot 45 Sector 12 Vashi Navi Mumbai", null, "400073", "Mumbai"],
  ["my address: 19, Hazratganj, opposite Bank of India, Lucknow, Uttar Pradesh - 226011", "19, Hazratganj", "Bank of India", "226011", "Lucknow"],
  ["22, Kankarbagh Colony, near Karnataka Bank, Patna - 800020", "22, Kankarbagh Colony", "Karnataka Bank", "800020", "Patna"],
  ["Flat 2C, Madras House, T Nagar, Chennai 600017", "Flat 2C, Madras House, T Nagar", null, "600017", "Chennai"],
  ["16, Avinashi Road, Peelamedu, Coimbatore-641014", "16, Avinashi Road, Peelamedu", null, "641014", "Coimbatore"],
  ["Shop 12, Laxmi Road, Pune-411030, Maharashtra, India.", "Shop 12, Laxmi Road", null, "411030", "Pune"],
  ["Address galat hai bhai. 14/B, Aliganj, Lucknow UP 226024, hanuman mandir ke samne", "14/B, Aliganj", "hanuman mandir", "226024", "Lucknow"],
  ["Sahi address: Flat 101, Om Sai Apartments, Kothrud, Pune 411038. Vanaz metro ke paas", "Flat 101, Om Sai Apartments, Kothrud", "Vanaz metro", "411038", "Pune"],
  ["B 44, Vaishali Nagar, Jaipur-302021, Rajasthan, Reliance Fresh ke bagal mein", "B 44, Vaishali Nagar", "Reliance Fresh", "302021", "Jaipur"],
  ["ghar ka number 7, Lal Bagh Road, Patna Bihar 800014", "ghar ka number 7, Lal Bagh Road", null, "800014", "Patna"],
  ["पता: 23, अशोक नगर, पटना - 800020, बिहार, पोस्ट ऑफिस के पास", "23, अशोक नगर", "पोस्ट ऑफिस", "800020", "Patna"],
  ["फ्लैट 5, साई अपार्टमेंट, अंधेरी पूर्व, मुंबई-400069", "फ्लैट 5, साई अपार्टमेंट, अंधेरी पूर्व", null, "400069", "Mumbai"],
  ["मकान नंबर 9, सिविल लाइंस, जयपुर 302016", "मकान नंबर 9, सिविल लाइंस", null, "302016", "Jaipur"],
  ["கதவு எண் 14, பாரதியார் தெரு, சென்னை - 600033, பேருந்து நிலையம் அருகில்", "கதவு எண் 14, பாரதியார் தெரு", "பேருந்து நிலையம்", "600033", "Chennai"],
  ["எண் 3, ரேஸ் கோர்ஸ் சாலை, கோயம்புத்தூர், தமிழ்நாடு 641018", "எண் 3, ரேஸ் கோர்ஸ் சாலை", null, "641018", "Coimbatore"],
  ["Door no 3, Gandhi Street, Adyar Chennai-600020 near bus stand", "Door no 3, Gandhi Street, Adyar", "bus stand", "600020", "Chennai"],
  ["It's 9, Lavelle Road, Bangalore, KA, 560025", "9, Lavelle Road", null, "560025", "Bengaluru"],
  ["Flat 12, Hiranandani Gardens, Powai, Mumbai, MH 400076", "Flat 12, Hiranandani Gardens, Powai", null, "400076", "Mumbai"],
  ["Villa 3, Palm Meadows, Bengaluru/560066", "Villa 3, Palm Meadows", null, "560066", "Bengaluru"],
  ["my new address is 5 Park Street, Indiranagar-560038", "5 Park Street, Indiranagar", null, "560038", "Bengaluru"],
  ["560038 Bengaluru, 100 Feet Road, house 14", "100 Feet Road, house 14", null, "560038", "Bengaluru"],
];

/** Like a form, or over several lines. 13 of these 24 were right the first time. */
const FORMS: Case[] = [
  ["Flat 302\nLake View Apartments\nMG Road\nBangalore 560034", "Flat 302, Lake View Apartments, MG Road", null, "560034", "Bengaluru"],
  ["Flat 302,\nLake View Apartments,\nMG Road,\nBangalore - 560034\nKarnataka", "Flat 302, Lake View Apartments, MG Road", null, "560034", "Bengaluru"],
  ["House number 45, MG Road. Landmark: near SBI ATM. Pincode: 560034.", "House number 45, MG Road", "SBI ATM", "560034", "Bengaluru"],
  ["House number: 45, Street: MG Road, Landmark: SBI ATM, Pincode: 560034", "House number: 45, MG Road", "SBI ATM", "560034", "Bengaluru"],
  ["House no: 45\nStreet: MG Road\nLandmark: SBI ATM\nCity: Bangalore\nPincode: 560034", "House no: 45, MG Road", "SBI ATM", "560034", "Bengaluru"],
  ["Flat no - 302, Building - Lake View Apartments, Area - Koramangala, Landmark - Forum Mall, Pin - 560034", "Flat no: 302, Lake View Apartments, Koramangala", "Forum Mall", "560034", "Bengaluru"],
  ["House 45, Gandhi Nagar. Landmark is Shiv Mandir. Pin code is 226010", "House 45, Gandhi Nagar", "Shiv Mandir", "226010", "Lucknow"],
  ["Sure, it's 45 Gandhi Nagar, landmark Shiv Mandir, pincode 226010", "45 Gandhi Nagar", "Shiv Mandir", "226010", "Lucknow"],
  ["Ok. House number is 45, street is Gandhi Marg, landmark is Shiv Mandir and pincode is 226010.", "45, Gandhi Marg", "Shiv Mandir", "226010", "Lucknow"],
  ["The full address is:\n12B, Rose Apartments\n4th Cross, Indiranagar\nNear Metro Station\nBengaluru 560038", "12B, Rose Apartments, 4th Cross, Indiranagar", "Metro Station", "560038", "Bengaluru"],
  ["Name: Pooja Gupta, Address: 12B, Rose Apartments, 4th Cross, Indiranagar, Bengaluru, Pincode: 560038", "12B, Rose Apartments, 4th Cross, Indiranagar", null, "560038", "Bengaluru"],
  ["45, Gandhi Road (near City Hospital), Pune 411021", "45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["House 45 and the landmark is City Hospital, pincode 411021, Gandhi Road, Pune", "House 45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["Ghar number 45, Gandhi Road, landmark City Hospital, pincode 411021", "Ghar number 45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["Ghar ka number: 45, gali: Gandhi Road, landmark: City Hospital, pincode: 411021", "Ghar ka number: 45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["Address ye hai:\nMakan 45, Gandhi Road\nCity Hospital ke paas\nPune 411021", "Makan 45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["Makan number 45, Gandhi Road hai. Landmark City Hospital hai. Pincode 411021 hai.", "Makan number 45, Gandhi Road", "City Hospital", "411021", "Pune"],
  ["मकान नंबर: 45, सड़क: गांधी रोड, लैंडमार्क: सिटी अस्पताल, पिनकोड: 411021", "मकान नंबर: 45, गांधी रोड", "सिटी अस्पताल", "411021", "Pune"],
  ["मकान 45, गांधी रोड\nसिटी अस्पताल के पास\nपुणे 411021", "मकान 45, गांधी रोड", "सिटी अस्पताल", "411021", "Pune"],
  ["मकान नंबर 45, गांधी रोड है। लैंडमार्क सिटी अस्पताल है। पिनकोड 411021 है।", "मकान नंबर 45, गांधी रोड", "सिटी अस्पताल", "411021", "Pune"],
  ["வீட்டு எண்: 45, தெரு: காந்தி சாலை, லேண்ட்மார்க்: சிட்டி மருத்துவமனை, பின்கோடு: 600020", "வீட்டு எண்: 45, காந்தி சாலை", "சிட்டி மருத்துவமனை", "600020", "Chennai"],
  ["வீடு 45, காந்தி சாலை\nசிட்டி மருத்துவமனை அருகில்\nசென்னை 600020", "வீடு 45, காந்தி சாலை", "சிட்டி மருத்துவமனை", "600020", "Chennai"],
  ["வீட்டு எண் 45, காந்தி சாலை. லேண்ட்மார்க் சிட்டி மருத்துவமனை. பின்கோடு 600020.", "வீட்டு எண் 45, காந்தி சாலை", "சிட்டி மருத்துவமனை", "600020", "Chennai"],
  ["Address: Flat 7, Green Park\nLandmark: opposite DAV School\nPIN: 110016\nPhone: 9876543210", "Flat 7, Green Park", "DAV School", "110016", "Delhi"],
];

function addressChat(): PureChat {
  return new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Address not found" });
}

describe("an address with a city in it", () => {
  it.each([...FIRST, ...SECOND, ...FORMS])("%s", (text, line1, landmark, pincode, city) => {
    const chat = addressChat().say(text);
    if (landmark === null) {
      expect(chat.last.state.question).toEqual({ ask: "landmark" });
      chat.say("no landmark");
    }
    expect(chat.say("yes").sent).toEqual([{ action: "address", line1, landmark, city, pincode }]);
  });

  it.each([
    "560034",
    "Bangalore-560034",
    "BANGALORE-560034",
    "560034-Bangalore",
    "Bangalore, Karnataka - 560034",
    "it's Bangalore 560034",
    "Karnataka 560034",
    "pin-560034",
    "560-034",
    "बेंगलुरु-560034",
    "பெங்களூரு - 560034",
  ])("does not change the street when we have asked for the pincode only: %s", (text) => {
    const street = "Flat 302, Lake View Apartments, MG Road";
    const chat = addressChat().say(street).say("no landmark");
    expect(chat.last.state.question).toEqual({ ask: "pincode" });
    expect(chat.say(text).say("yes").sent).toMatchObject([{ line1: street, city: "Bengaluru", pincode: "560034" }]);
  });

  it.each(["Flat 5, Baner Road, Pune-41102", "Flat 5, Baner Road, Pune 41102", "Flat 5, Baner Road, Pune, Maharashtra - 4110211"])(
    "notices that a digit is missing, or one too many: %s",
    (text) => {
      const chat = addressChat().say(text);
      expect(chat.last.reply[0]).toMatchObject({ say: "bad_pincode" });
      expect(chat.last.state.question).toEqual({ ask: "pincode" });
      chat.say("411021").say("no landmark");
      expect(chat.say("yes").sent).toMatchObject([{ line1: "Flat 5, Baner Road", city: "Pune", pincode: "411021" }]);
    },
  );

  it("does not take the number of a landline for a pincode", () => {
    expect(read("call the shop on 080-560034").address).toBeNull();
    expect(read("Flat 12, Rose Apartments, phone 044-600034").address?.pincode ?? null).toBeNull();
  });

  it("takes the city of the pincode when the two do not fit, and the customer sees it before saying yes", () => {
    const chat = addressChat().say("Flat 302, MG Road, Bengaluru 411021").say("no landmark");
    expect(chat.text).toContain("Flat 302, MG Road, Pune 411021");
  });
});

describe("a street in another city", () => {
  // The parcel is on its way to Mumbai, and the courier misses only one part of the address.
  const onlyMisses = (part: string) => new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark: `Address incomplete, ${part} missing` });

  it.each(["house number", "landmark"])("needs its own pincode, also when only the %s was missing", (part) => {
    for (const text of ["Flat 5, MG Road, Bengaluru", "Flat 5, MG Road, Bangalore, Karnataka", "I have moved to Bangalore, Flat 5, MG Road"]) {
      const chat = onlyMisses(part).say(text);
      expect(chat.last.state.question, text).toEqual({ ask: "pincode" });
      chat.say("560034").say("no landmark");
      expect(chat.say("yes").sent, text).toEqual([
        { action: "address", line1: "Flat 5, MG Road", landmark: null, city: "Bengaluru", pincode: "560034" },
      ]);
    }
  });

  it.each(["house number", "landmark"])("in the same city we do not ask for it, when only the %s was missing", (part) => {
    const chat = onlyMisses(part).say("Flat 5, MG Road, Mumbai").say("no landmark");
    expect(chat.say("yes").sent).toMatchObject([{ line1: "Flat 5, MG Road", city: "Mumbai", pincode: "400013" }]);
  });

  it("never writes a city that does not belong to the pincode", () => {
    const chat = onlyMisses("landmark").say("SBI ATM. We are going to Delhi for two days");
    expect(chat.text).not.toContain("Delhi 400013");
  });
});

describe("when we have asked for the address", () => {
  it.each([
    "the building is locked",
    "my area is flooded",
    "the lane is narrow",
    "the street is blocked",
    "society is not allowing",
    "Street name and house number are missing",
    "gali band hai",
    "society ka gate band tha",
    "Bilkul, jo slot bola hai wahi rakh lo",
    "गली बंद है",
    "सड़क खराब है",
  ])("does not take a sentence for a street: %s", (text) => {
    expect(read(text, { asked: "address", names: [] }).address).toBeNull();
  });

  it("does not hear a no in 'the address is wrong'", () => {
    const { says, address } = read("The address is wrong. It is Flat 302, Shanti Apartments, near SBI ATM, pincode 560038", {
      asked: "address",
      names: [],
    });
    expect(says).toEqual([]);
    expect(address).toEqual({ line1: "Flat 302, Shanti Apartments", landmark: "SBI ATM", city: null, pincode: "560038" });
  });

  it("keeps the word in front of a bare number, and leaves the customer's name out of the street", () => {
    const { address, unread } = read("Name: Pooja Gupta, House no: 12, Lane - 4, Area - Koregaon Park", { asked: "address", names: [] });
    expect(address?.line1).toBe("House no: 12, Lane: 4, Koregaon Park");
    expect(unread).toEqual(["name", "pooja", "gupta"]);
  });
});
