import { env } from "@/lib/env";
import { SLOTS, type WriteIntent } from "@/tms/types";
import { dayInWords, slotInWords, slotName } from "./dates-in-words";
import { LANGUAGES, type Language } from "./language";
import { daysToOffer, slotsToOffer, type DeliverySlot, type RefusedTime } from "./slots";
import type { Facts, Question } from "./state";
import { IN_TONE } from "./tones";

/**
 * Everything the agent can say. The code picks the messages (see decide.ts), and only these texts
 * reach the customer. No AI writes them, so the agent cannot promise a refund or invent a date.
 */

/** One piece of a reply. It holds data, not text, so it also works as a trace of the decision. */
export type Part =
  | { say: Exclude<TextKey, "bad_pincode" | "not_served" | "waiting_for_tms"> }
  | { say: "bad_pincode" | "not_served"; pincode: string }
  | { say: "done" | "waiting_for_tms"; changes: WriteIntent[] }
  | { say: "question"; question: Question };

/** The words that fill the gaps in the texts, already in the customer's language. */
interface Words {
  name: string;
  brand: string;
  item: string;
  amount: string;
  awb: string;
  /** The pincode on file, or the one the customer typed. */
  pincode: string;
  when: string;
  /** What we can offer: the days, and the times of day. */
  days: string;
  times: string;
  lastDay: string;
  lines: string;
  link: string;
  contact: string;
  /** The ones that the customer may write in. */
  languages: string;
}
export type Texts = Record<Language, (w: Words) => string>;

const TEXTS = {
  // --- The first message: who we are, what happened, and how to stop ------------------------------
  hello: {
    en: (w) => `Hi ${w.name}, this is the Dellivery assistant, about your ${w.brand} order (${w.item}, ${w.amount}).`,
    hinglish: (w) => `Namaste ${w.name}, main Dellivery ka assistant hoon, aapke ${w.brand} order ke baare mein (${w.item}, ${w.amount}).`,
    hi: (w) => `नमस्ते ${w.name}, यह Dellivery असिस्टेंट है, आपके ${w.brand} ऑर्डर के बारे में (${w.item}, ${w.amount})।`,
    ta: (w) => `வணக்கம் ${w.name}, இது Dellivery உதவியாளர், உங்கள் ${w.brand} ஆர்டர் பற்றி (${w.item}, ${w.amount}).`,
  },
  not_reachable: {
    en: () => "Our courier came, but could not reach you.",
    hinglish: () => "Hamara courier aaya tha, par aapse sampark nahi ho paya.",
    hi: () => "हमारा कूरियर आया था, पर आपसे संपर्क नहीं हो पाया।",
    ta: () => "எங்கள் கூரியர் வந்தார், ஆனால் உங்களைத் தொடர்பு கொள்ள முடியவில்லை.",
  },
  later: {
    en: () => "You asked our courier to come at another time.",
    hinglish: () => "Aapne courier ko baad mein aane ke liye kaha tha.",
    hi: () => "आपने कूरियर को बाद में आने के लिए कहा था।",
    ta: () => "கூரியரை வேறு நேரத்தில் வரச் சொல்லியிருந்தீர்கள்.",
  },
  address_problem: {
    en: () => "Our courier could not find your address.",
    hinglish: () => "Hamare courier ko aapka address nahi mila.",
    hi: () => "हमारे कूरियर को आपका पता नहीं मिला।",
    ta: () => "எங்கள் கூரியரால் உங்கள் முகவரியைக் கண்டுபிடிக்க முடியவில்லை.",
  },
  house_missing: {
    en: () => "We could not deliver it, because the house number is missing in your address.",
    hinglish: () => "Delivery nahi ho paayi, kyunki address mein ghar ka number nahi hai.",
    hi: () => "डिलीवरी नहीं हो पाई, क्योंकि पते में घर का नंबर नहीं है।",
    ta: () => "முகவரியில் வீட்டு எண் இல்லாததால் டெலிவரி செய்ய முடியவில்லை.",
  },
  landmark_missing: {
    en: () => "Our courier could not find your place without a landmark.",
    hinglish: () => "Landmark ke bina hamare courier ko aapki jagah nahi mili.",
    hi: () => "लैंडमार्क के बिना हमारे कूरियर को आपकी जगह नहीं मिली।",
    ta: () => "அடையாள இடம் (landmark) இல்லாததால் எங்கள் கூரியரால் உங்கள் இடத்தைக் கண்டுபிடிக்க முடியவில்லை.",
  },
  pincode_mismatch: {
    en: (w) => `We could not deliver it, because the pincode ${w.pincode} does not match your address.`,
    hinglish: (w) => `Delivery nahi ho paayi, kyunki pincode ${w.pincode} aapke address se match nahi karta.`,
    hi: (w) => `डिलीवरी नहीं हो पाई, क्योंकि पिनकोड ${w.pincode} आपके पते से मेल नहीं खाता।`,
    ta: (w) => `பின்கோடு ${w.pincode} உங்கள் முகவரியுடன் பொருந்தாததால் டெலிவரி செய்ய முடியவில்லை.`,
  },
  refused: {
    en: () => "The parcel was not accepted at the door.",
    hinglish: () => "Delivery ke time parcel nahi liya gaya.",
    hi: () => "डिलीवरी के समय पार्सल नहीं लिया गया।",
    ta: () => "டெலிவரியின்போது பார்சல் பெற்றுக்கொள்ளப்படவில்லை.",
  },
  not_ordered: {
    en: () => "Our courier was told that you did not order it.",
    hinglish: () => "Courier ko bataya gaya ki aapne ye order nahi kiya.",
    hi: () => "कूरियर को बताया गया कि आपने यह ऑर्डर नहीं किया।",
    ta: () => "நீங்கள் இதை ஆர்டர் செய்யவில்லை என்று எங்கள் கூரியரிடம் சொல்லப்பட்டது.",
  },
  no_cash: {
    en: () => "The cash was not ready when our courier came.",
    hinglish: () => "Jab courier aaya, tab cash ready nahi tha.",
    hi: () => "जब कूरियर आया, तब नकद तैयार नहीं था।",
    ta: () => "எங்கள் கூரியர் வந்தபோது பணம் தயாராக இல்லை.",
  },
  not_delivered: {
    en: () => "Our courier could not deliver it.",
    hinglish: () => "Delivery nahi ho paayi.",
    hi: () => "डिलीवरी नहीं हो पाई।",
    ta: () => "டெலிவரி செய்ய முடியவில்லை.",
  },
  how_to_stop: {
    en: () => "Reply STOP to get no more messages.",
    hinglish: () => "Message band karne ke liye STOP likhiye.",
    hi: () => "मैसेज बंद करने के लिए STOP लिखिए।",
    ta: () => "மெசேஜ் வேண்டாம் என்றால் STOP என்று எழுதுங்கள்.",
  },
  /** Only when we had to guess the language. */
  any_language: {
    en: (w) => `You can write in ${w.languages}.`,
    hinglish: (w) => `Aap ${w.languages} mein likh sakte hain.`,
    hi: (w) => `आप ${w.languages} में लिख सकते हैं।`,
    ta: (w) => `நீங்கள் ${w.languages} எழுதலாம்.`,
  },

  // --- Questions. Every one of them can be answered in one word or one line -----------------------
  offer_slot: {
    en: (w) => `Shall we deliver it ${w.when}? Reply YES, or tell me the day and time that suits you.`,
    hinglish: (w) => `Kya hum ${w.when} delivery kar dein? HAAN likhiye, ya apna din aur time bataiye.`,
    hi: (w) => `क्या हम ${w.when} डिलीवरी कर दें? हाँ लिखिए, या अपना दिन और समय बताइए।`,
    ta: (w) => `${w.when} டெலிவரி செய்யலாமா? ஆம் என்று எழுதுங்கள், அல்லது உங்களுக்கு வசதியான நாளையும் நேரத்தையும் சொல்லுங்கள்.`,
  },
  offer_slot_or_return: {
    en: (w) => `Do you want us to deliver it ${w.when}? Reply YES to get it, or NO to send it back.`,
    hinglish: (w) => `Kya hum ${w.when} delivery kar dein? Parcel chahiye to HAAN likhiye, wapas bhejna hai to NAHI.`,
    hi: (w) => `क्या हम ${w.when} डिलीवरी कर दें? पार्सल चाहिए तो हाँ लिखिए, वापस भेजना है तो नहीं।`,
    ta: (w) => `${w.when} டெலிவரி செய்யலாமா? பார்சல் வேண்டும் என்றால் ஆம், திருப்பி அனுப்ப வேண்டும் என்றால் இல்லை என்று எழுதுங்கள்.`,
  },
  offer_prepaid: {
    en: () => "Would you like to pay online instead? Reply YES to get a payment link, or NO to pay in cash.",
    hinglish: () => "Kya aap online payment karna chahenge? Payment link ke liye HAAN likhiye, cash dena hai to NAHI.",
    hi: () => "क्या आप ऑनलाइन भुगतान करना चाहेंगे? पेमेंट लिंक के लिए हाँ लिखिए, नकद देना है तो नहीं।",
    ta: () => "ஆன்லைனில் பணம் செலுத்த விரும்புகிறீர்களா? பேமெண்ட் லிங்க் வேண்டும் என்றால் ஆம், பணமாகத் தர வேண்டும் என்றால் இல்லை என்று எழுதுங்கள்.",
  },
  confirm: {
    en: (w) => `Please check:\n${w.lines}\nIs this correct? Reply YES to confirm.`,
    hinglish: (w) => `Ek baar check kar lijiye:\n${w.lines}\nKya ye sahi hai? Pakka karne ke liye HAAN likhiye.`,
    hi: (w) => `कृपया एक बार देख लीजिए:\n${w.lines}\nक्या यह सही है? पक्का करने के लिए हाँ लिखिए।`,
    ta: (w) => `ஒருமுறை சரிபாருங்கள்:\n${w.lines}\nஇது சரியா? உறுதி செய்ய ஆம் என்று எழுதுங்கள்.`,
  },
  confirm_return: {
    en: (w) => `Shall we cancel the delivery and send the parcel back to ${w.brand}? Reply YES to confirm.`,
    hinglish: (w) => `Kya hum delivery cancel karke parcel ${w.brand} ko wapas bhej dein? Pakka karne ke liye HAAN likhiye.`,
    hi: (w) => `क्या हम डिलीवरी रद्द करके पार्सल ${w.brand} को वापस भेज दें? पक्का करने के लिए हाँ लिखिए।`,
    ta: (w) => `டெலிவரியை ரத்து செய்து, பார்சலை ${w.brand} நிறுவனத்துக்குத் திருப்பி அனுப்பலாமா? உறுதி செய்ய ஆம் என்று எழுதுங்கள்.`,
  },
  ask_address: {
    en: () => "Please send me the full address: house number and street, a landmark nearby, and the 6-digit pincode.",
    hinglish: () => "Kripya poora address bhejiye: ghar ka number aur gali ya road, paas ka landmark, aur 6 digit ka pincode.",
    hi: () => "कृपया पूरा पता भेजिए: घर का नंबर और गली या रोड, पास का लैंडमार्क, और 6 अंकों का पिनकोड।",
    ta: () => "முழு முகவரியை அனுப்புங்கள்: வீட்டு எண், தெரு, அருகிலுள்ள அடையாள இடம், 6 இலக்க பின்கோடு.",
  },
  ask_house: {
    en: () => "What is your house or flat number, and the building or street?",
    hinglish: () => "Aapka ghar ya flat number kya hai, aur building ya gali ka naam?",
    hi: () => "आपका घर या फ़्लैट नंबर क्या है, और बिल्डिंग या गली का नाम?",
    ta: () => "உங்கள் வீட்டு எண் அல்லது பிளாட் எண் என்ன? கட்டிடம் அல்லது தெருவின் பெயரையும் சொல்லுங்கள்.",
  },
  ask_number: {
    en: () => "What is your house or flat number there? Reply NO if there is none.",
    hinglish: () => "Wahan aapka ghar ya flat number kya hai? Koi number nahi hai to NAHI likhiye.",
    hi: () => "वहाँ आपका घर या फ़्लैट नंबर क्या है? कोई नंबर नहीं है तो नहीं लिखिए।",
    ta: () => "அங்கே உங்கள் வீட்டு எண் அல்லது பிளாட் எண் என்ன? எண் எதுவும் இல்லை என்றால் இல்லை என்று எழுதுங்கள்.",
  },
  ask_street: {
    en: () => "What is the name of your building or street?",
    hinglish: () => "Aapki building ya gali ka naam kya hai?",
    hi: () => "आपकी बिल्डिंग या गली का नाम क्या है?",
    ta: () => "உங்கள் கட்டிடம் அல்லது தெருவின் பெயர் என்ன?",
  },
  ask_landmark: {
    en: () => "Which landmark is nearby, for example a shop, a school or a temple? Reply NO if there is none.",
    hinglish: () => "Paas mein kaunsa landmark hai, jaise dukaan, school ya mandir? Koi nahi hai to NAHI likhiye.",
    hi: () => "पास में कौन सा लैंडमार्क है, जैसे दुकान, स्कूल या मंदिर? कोई नहीं है तो नहीं लिखिए।",
    ta: () => "அருகில் என்ன அடையாள இடம் உள்ளது, உதாரணமாக கடை, பள்ளி அல்லது கோவில்? எதுவும் இல்லை என்றால் இல்லை என்று எழுதுங்கள்.",
  },
  ask_pincode: {
    en: () => "What is the correct 6-digit pincode?",
    hinglish: () => "Sahi pincode kya hai? 6 digit ka hota hai.",
    hi: () => "सही पिनकोड क्या है? यह 6 अंकों का होता है।",
    ta: () => "சரியான பின்கோடு என்ன? அது 6 இலக்கங்கள் கொண்டது.",
  },
  ask_day: {
    en: (w) => `Which day and time suit you? We can come ${w.days}, in the ${w.times}.`,
    hinglish: (w) => `Aapko kaunsa din aur time theek rahega? Hum ${w.days} aa sakte hain: ${w.times}.`,
    hi: (w) => `आपको कौन सा दिन और समय ठीक रहेगा? हम ${w.days} आ सकते हैं: ${w.times}।`,
    ta: (w) => `எந்த நாள், எந்த நேரம் உங்களுக்கு வசதி? நாங்கள் ${w.days} வரலாம்: ${w.times}.`,
  },
  ask_change: {
    en: () => "What should I change: the day, the time, the address or the payment?",
    hinglish: () => "Kya badalna hai: din, time, address ya payment?",
    hi: () => "क्या बदलना है: दिन, समय, पता या भुगतान?",
    ta: () => "எதை மாற்ற வேண்டும்: நாள், நேரம், முகவரி அல்லது பணம் செலுத்தும் முறை?",
  },

  // --- Why something is not possible --------------------------------------------------------------
  no_sunday: {
    en: () => "We do not deliver on Sundays.",
    hinglish: () => "Sunday ko delivery nahi hoti.",
    hi: () => "रविवार को डिलीवरी नहीं होती।",
    ta: () => "ஞாயிற்றுக்கிழமை டெலிவரி இல்லை.",
  },
  too_far: {
    en: (w) => `We can keep the parcel only until ${w.lastDay}.`,
    hinglish: (w) => `Hum parcel sirf ${w.lastDay} tak rakh sakte hain.`,
    hi: (w) => `हम पार्सल सिर्फ़ ${w.lastDay} तक रख सकते हैं।`,
    ta: (w) => `பார்சலை ${w.lastDay} வரை மட்டுமே எங்களால் வைத்திருக்க முடியும்.`,
  },
  slot_over: {
    en: () => "That time is already over.",
    hinglish: () => "Wo time nikal chuka hai.",
    hi: () => "वह समय निकल चुका है।",
    ta: () => "அந்த நேரம் ஏற்கனவே முடிந்துவிட்டது.",
  },
  bad_pincode: {
    en: (w) => `${w.pincode} is not a valid pincode.`,
    hinglish: (w) => `${w.pincode} sahi pincode nahi hai.`,
    hi: (w) => `${w.pincode} सही पिनकोड नहीं है।`,
    ta: (w) => `${w.pincode} சரியான பின்கோடு இல்லை.`,
  },
  not_served: {
    en: (w) => `Sorry, we do not deliver to pincode ${w.pincode}.`,
    hinglish: (w) => `Maaf kijiye, pincode ${w.pincode} par hamari delivery nahi hoti.`,
    hi: (w) => `माफ़ कीजिए, पिनकोड ${w.pincode} पर हमारी डिलीवरी नहीं होती।`,
    ta: (w) => `மன்னிக்கவும், பின்கோடு ${w.pincode} பகுதிக்கு எங்கள் டெலிவரி இல்லை.`,
  },
  no_promise: {
    en: () => "I cannot give discounts or refunds.",
    hinglish: () => "Discount ya refund dena mere haath mein nahi hai.",
    hi: () => "छूट या रिफ़ंड देना मेरे हाथ में नहीं है।",
    ta: () => "தள்ளுபடி அல்லது பணத்தைத் திருப்பித் தருவது என்னால் முடியாது.",
  },
  returning_already: {
    en: (w) => `This parcel is already on its way back to ${w.brand}, so we cannot deliver it any more. For help, write to ${w.contact}.`,
    hinglish: (w) => `Ye parcel ${w.brand} ko wapas ja raha hai, isliye ab delivery nahi ho sakti. Madad ke liye ${w.contact} par likhiye.`,
    hi: (w) => `यह पार्सल ${w.brand} को वापस जा रहा है, इसलिए अब डिलीवरी नहीं हो सकती। मदद के लिए ${w.contact} पर लिखिए।`,
    ta: (w) => `இந்த பார்சல் ${w.brand} நிறுவனத்துக்குத் திரும்பிச் செல்கிறது, எனவே இனி டெலிவரி செய்ய முடியாது. உதவிக்கு ${w.contact} என்ற முகவரிக்கு எழுதுங்கள்.`,
  },

  // --- Done, or not yet ---------------------------------------------------------------------------
  booked: {
    en: (w) => `Done! Your ${w.item} will come ${w.when}.`,
    hinglish: (w) => `Ho gaya! Aapka ${w.item} ${w.when} aa jayega.`,
    hi: (w) => `हो गया! आपका ${w.item} ${w.when} आ जाएगा।`,
    ta: (w) => `முடிந்தது! உங்கள் ${w.item} ${w.when} வந்து சேரும்.`,
  },
  keep_cash_ready: {
    en: (w) => `Please keep ${w.amount} in cash ready.`,
    hinglish: (w) => `Kripya ${w.amount} cash ready rakhiye.`,
    hi: (w) => `कृपया ${w.amount} नकद तैयार रखिए।`,
    ta: (w) => `${w.amount} பணத்தைத் தயாராக வைத்திருங்கள்.`,
  },
  address_saved: {
    en: () => "Thank you, your new address is saved.",
    hinglish: () => "Dhanyavaad, aapka naya address save ho gaya hai.",
    hi: () => "धन्यवाद, आपका नया पता सेव हो गया है।",
    ta: () => "நன்றி, உங்கள் புதிய முகவரி பதிவு செய்யப்பட்டது.",
  },
  pay_here: {
    en: (w) => `You can pay ${w.amount} online here: ${w.link}`,
    hinglish: (w) => `Aap ${w.amount} yahan online pay kar sakte hain: ${w.link}`,
    hi: (w) => `आप ${w.amount} का ऑनलाइन भुगतान यहाँ कर सकते हैं: ${w.link}`,
    ta: (w) => `${w.amount} தொகையை இங்கே ஆன்லைனில் செலுத்தலாம்: ${w.link}`,
  },
  /** The TMS has switched to online payment, but its reply held no link. */
  link_will_come: {
    en: () => "Your order is now set to online payment. You will get the payment link shortly.",
    hinglish: () => "Aapka order ab online payment par hai. Payment link thodi der mein mil jayega.",
    hi: () => "आपका ऑर्डर अब ऑनलाइन भुगतान पर है। पेमेंट लिंक थोड़ी देर में मिल जाएगा।",
    ta: () => "உங்கள் ஆர்டர் இப்போது ஆன்லைன் கட்டணத்துக்கு மாற்றப்பட்டது. பேமெண்ட் லிங்க் விரைவில் வரும்.",
  },
  returned: {
    en: (w) => `Done. The delivery is cancelled and the parcel goes back to ${w.brand}. You do not need to do anything.`,
    hinglish: (w) => `Ho gaya. Delivery cancel hai aur parcel ${w.brand} ko wapas jayega. Aapko kuch nahi karna hai.`,
    hi: (w) => `हो गया। डिलीवरी रद्द है और पार्सल ${w.brand} को वापस जाएगा। आपको कुछ नहीं करना है।`,
    ta: (w) => `முடிந்தது. டெலிவரி ரத்து செய்யப்பட்டது, பார்சல் ${w.brand} நிறுவனத்துக்குத் திரும்பிச் செல்லும். நீங்கள் எதுவும் செய்ய வேண்டாம்.`,
  },
  waiting_for_tms: {
    en: (w) => `I have passed this on, but our system has not confirmed it yet:\n${w.lines}\nI will write to you as soon as it does. You do not need to do anything.`,
    hinglish: (w) => `Maine ye request bhej di hai, par system se confirmation abhi nahi aaya:\n${w.lines}\nConfirm hote hi aapko message milega. Aapko kuch nahi karna hai.`,
    hi: (w) => `आपका अनुरोध भेज दिया गया है, पर सिस्टम से पुष्टि अभी नहीं आई:\n${w.lines}\nपुष्टि होते ही आपको मैसेज मिलेगा। आपको कुछ नहीं करना है।`,
    ta: (w) => `உங்கள் கோரிக்கையை அனுப்பிவிட்டேன், ஆனால் எங்கள் சிஸ்டம் இன்னும் உறுதி செய்யவில்லை:\n${w.lines}\nஉறுதியானதும் உங்களுக்கு மெசேஜ் வரும். நீங்கள் எதுவும் செய்ய வேண்டாம்.`,
  },
  could_not_do_it: {
    en: () => "Sorry, I could not do this in our system. A person from our team will look at it and write to you here.",
    hinglish: () => "Maaf kijiye, ye system mein nahi ho paya. Hamari team se koi ise dekhega aur aapko yahin likhega.",
    hi: () => "माफ़ कीजिए, यह सिस्टम में नहीं हो पाया। हमारी टीम से कोई इसे देखेगा और आपको यहीं लिखेगा।",
    ta: () => "மன்னிக்கவும், எங்கள் சிஸ்டமில் இதைச் செய்ய முடியவில்லை. எங்கள் குழுவில் ஒருவர் இதைப் பார்த்து உங்களுக்கு இங்கேயே எழுதுவார்.",
  },
  all_set: {
    en: (w) => `All set. Your parcel will come ${w.when}.`,
    hinglish: (w) => `Sab set hai. Aapka parcel ${w.when} aa jayega.`,
    hi: (w) => `सब तय है। आपका पार्सल ${w.when} आ जाएगा।`,
    ta: (w) => `எல்லாம் தயார். உங்கள் பார்சல் ${w.when} வந்து சேரும்.`,
  },

  // --- Everything else ----------------------------------------------------------------------------
  cash_is_fine: {
    en: () => "No problem, you can pay in cash.",
    hinglish: () => "Koi baat nahi, aap cash de sakte hain.",
    hi: () => "कोई बात नहीं, आप नकद दे सकते हैं।",
    ta: () => "பரவாயில்லை, நீங்கள் பணமாகவே தரலாம்.",
  },
  /** For brands that do not want online payment. */
  only_cash: {
    en: () => "This order can only be paid in cash.",
    hinglish: () => "Is order ka payment sirf cash mein ho sakta hai.",
    hi: () => "इस ऑर्डर का भुगतान सिर्फ़ नकद में हो सकता है।",
    ta: () => "இந்த ஆர்டருக்குப் பணமாக மட்டுமே செலுத்த முடியும்.",
  },
  need_address: {
    en: () => "To bring it to you, our courier first needs the right address.",
    hinglish: () => "Parcel laane ke liye courier ko pehle sahi address chahiye.",
    hi: () => "पार्सल लाने के लिए कूरियर को पहले सही पता चाहिए।",
    ta: () => "பார்சலைக் கொண்டு வர, எங்கள் கூரியருக்கு முதலில் சரியான முகவரி தேவை.",
  },
  about_order: {
    en: (w) => `This is about your ${w.brand} order: ${w.item}, ${w.amount}, parcel number ${w.awb}.`,
    hinglish: (w) => `Ye aapke ${w.brand} order ke baare mein hai: ${w.item}, ${w.amount}, parcel number ${w.awb}.`,
    hi: (w) => `यह आपके ${w.brand} ऑर्डर के बारे में है: ${w.item}, ${w.amount}, पार्सल नंबर ${w.awb}।`,
    ta: (w) => `இது உங்கள் ${w.brand} ஆர்டர் பற்றியது: ${w.item}, ${w.amount}, பார்சல் எண் ${w.awb}.`,
  },
  take_your_time: {
    en: () => "Sure, take your time. Just write to me here when you know.",
    hinglish: () => "Theek hai, aaram se. Jab pata chale, yahin likh dijiye.",
    hi: () => "ठीक है, आराम से। जब पता चले, यहीं लिख दीजिए।",
    ta: () => "சரி, அவசரம் இல்லை. முடிவு செய்ததும் இங்கேயே எழுதுங்கள்.",
  },
  to_be_sure: {
    en: () => "I want to be sure that I got you right.",
    hinglish: () => "Main pakka kar lena chahta hoon ki maine sahi samjha.",
    hi: () => "मैं पक्का कर लेना चाहता हूँ कि मैंने सही समझा।",
    ta: () => "நான் சரியாகப் புரிந்துகொண்டேனா என்று உறுதி செய்ய விரும்புகிறேன்.",
  },
  only_this_parcel: {
    en: () => "I can only help with this delivery.",
    hinglish: () => "Yahan sirf is delivery mein madad mil sakti hai.",
    hi: () => "यहाँ सिर्फ़ इस डिलीवरी में मदद मिल सकती है।",
    ta: () => "இந்த டெலிவரி தொடர்பாக மட்டுமே என்னால் உதவ முடியும்.",
  },
  not_understood: {
    en: () => "Sorry, I did not understand that.",
    hinglish: () => "Maaf kijiye, aapki baat samajh nahi aayi.",
    hi: () => "माफ़ कीजिए, आपकी बात समझ नहीं आई।",
    ta: () => "மன்னிக்கவும், எனக்குப் புரியவில்லை.",
  },
  ask_a_person: {
    en: (w) => `I have asked a person from our team to help you. They will write to you here. You can also reach us at ${w.contact}.`,
    hinglish: (w) => `Maine hamari team ko bata diya hai. Koi aapko yahin likhega. Aap ${w.contact} par bhi likh sakte hain.`,
    hi: (w) => `हमारी टीम को बता दिया गया है। कोई आपको यहीं लिखेगा। आप ${w.contact} पर भी लिख सकते हैं।`,
    ta: (w) => `எங்கள் குழுவிடம் சொல்லிவிட்டேன். ஒருவர் உங்களுக்கு இங்கேயே எழுதுவார். ${w.contact} என்ற முகவரிக்கும் நீங்கள் எழுதலாம்.`,
  },
  /** For changes that the brand does not leave to the agent. */
  team_decides: {
    en: () => "Okay, I have passed this on to our team. They decide about it and will write to you here.",
    hinglish: () => "Theek hai, maine ye hamari team ko bhej diya hai. Iska faisla team karegi, aur aapko yahin likhegi.",
    hi: () => "ठीक है, यह हमारी टीम को भेज दिया गया है। इसका फ़ैसला टीम करेगी, और आपको यहीं लिखेगी।",
    ta: () => "சரி, இதை எங்கள் குழுவிடம் தெரிவித்துவிட்டேன். இதை அவர்கள் முடிவு செய்து, உங்களுக்கு இங்கேயே எழுதுவார்கள்.",
  },
  only_these_languages: {
    en: () => "Sorry, I can only read English, Hindi and Tamil.",
    hinglish: () => "Maaf kijiye, main sirf English, Hindi aur Tamil padh sakta hoon.",
    hi: () => "माफ़ कीजिए, मैं सिर्फ़ अंग्रेज़ी, हिंदी और तमिल पढ़ सकता हूँ।",
    ta: () => "மன்னிக்கவும், என்னால் ஆங்கிலம், ஹிந்தி, தமிழ் மட்டுமே படிக்க முடியும்.",
  },
  sorry_wrong_number: {
    en: () => "Sorry for the trouble. I will tell our team that this is the wrong number, and I will not send anything more about this order.",
    hinglish: () => "Takleef ke liye maaf kijiye. Main team ko bata deta hoon ki yeh number galat hai, aur is order ke baare mein aur kuch nahi bhejunga.",
    hi: () => "तकलीफ़ के लिए माफ़ कीजिए। मैं टीम को बता देता हूँ कि यह नंबर गलत है, और इस ऑर्डर के बारे में और कुछ नहीं भेजूँगा।",
    ta: () => "சிரமத்திற்கு மன்னிக்கவும். இது தவறான எண் என்று எங்கள் குழுவிடம் சொல்கிறேன். இந்த ஆர்டர் பற்றி இனி எதுவும் அனுப்ப மாட்டேன்.",
  },
  reminder: {
    en: (w) => `Hi ${w.name}, just a short reminder about your ${w.brand} parcel. This is the only one we will send.`,
    hinglish: (w) => `Namaste ${w.name}, aapke ${w.brand} parcel ke baare mein ek chhota sa reminder. Iske baad hum dobara yaad nahi dilayenge.`,
    hi: (w) => `नमस्ते ${w.name}, आपके ${w.brand} पार्सल के बारे में एक छोटा सा रिमाइंडर। इसके बाद हम दोबारा याद नहीं दिलाएँगे।`,
    ta: (w) => `வணக்கம் ${w.name}, உங்கள் ${w.brand} பார்சல் பற்றி ஒரு சிறிய நினைவூட்டல். இதற்குப் பிறகு மீண்டும் நினைவூட்ட மாட்டோம்.`,
  },
  // --- On the phone, see aloud.ts -----------------------------------------------------------------
  call_hello: {
    en: (w) => `Hello ${w.name}, this is an automatic call from Dellivery, about your ${w.brand} order.`,
    hinglish: (w) => `Namaste ${w.name}, ye Dellivery ka automatic call hai, aapke ${w.brand} order ke baare mein.`,
    hi: (w) => `नमस्ते ${w.name}, यह Dellivery का ऑटोमैटिक कॉल है, आपके ${w.brand} ऑर्डर के बारे में।`,
    ta: (w) => `வணக்கம் ${w.name}, இது Dellivery நிறுவனத்தின் தானியங்கி அழைப்பு, உங்கள் ${w.brand} ஆர்டர் பற்றி.`,
  },
  write_it_here: {
    en: () => "Please write the answer in our chat.",
    hinglish: () => "Kripya iska jawab hamari chat mein likh dijiye.",
    hi: () => "कृपया इसका जवाब हमारी चैट में लिख दीजिए।",
    ta: () => "இதற்கான பதிலை நம் சாட்டில் எழுதுங்கள்.",
  },
  goodbye: {
    en: () => "Thank you, and goodbye.",
    hinglish: () => "Dhanyavaad, namaste.",
    hi: () => "धन्यवाद, नमस्ते।",
    ta: () => "நன்றி, வணக்கம்.",
  },

  person_is_coming: {
    en: () => "Thank you. A person from our team will write to you here soon.",
    hinglish: () => "Dhanyavaad. Hamari team se koi jaldi hi aapko yahin likhega.",
    hi: () => "धन्यवाद। हमारी टीम से कोई जल्दी ही आपको यहीं लिखेगा।",
    ta: () => "நன்றி. எங்கள் குழுவில் ஒருவர் விரைவில் உங்களுக்கு இங்கேயே எழுதுவார்.",
  },
  goodbye_after_abuse: {
    en: (w) => `I am sorry for the trouble. I will not write any more about this. If you need help, please write to ${w.contact}.`,
    hinglish: (w) => `Aapko jo pareshani hui, uske liye maafi. Ab is baare mein aur message nahi aayega. Madad chahiye to ${w.contact} par likhiye.`,
    hi: (w) => `आपको जो परेशानी हुई, उसके लिए माफ़ी। अब इस बारे में और मैसेज नहीं आएगा। मदद चाहिए तो ${w.contact} पर लिखिए।`,
    ta: (w) => `உங்களுக்கு ஏற்பட்ட சிரமத்துக்கு மன்னிக்கவும். இதைப் பற்றி இனி எழுத மாட்டேன். உதவி தேவைப்பட்டால் ${w.contact} என்ற முகவரிக்கு எழுதுங்கள்.`,
  },
  opted_out: {
    en: () => "Okay. We will not send you any more messages.",
    hinglish: () => "Theek hai. Ab hum aapko koi message nahi bhejenge.",
    hi: () => "ठीक है। अब हम आपको कोई मैसेज नहीं भेजेंगे।",
    ta: () => "சரி. இனி உங்களுக்கு எந்த மெசேஜும் அனுப்ப மாட்டோம்.",
  },
} satisfies Record<string, Texts>;

export type TextKey = keyof typeof TEXTS;
export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[];

/** The lines of a read-back: one for each change, so the customer sees exactly what "yes" does. */
const LINES: Record<"slot" | "address" | "prepaid", Texts> = {
  slot: {
    en: (w) => `📅 Delivery: ${w.when}`,
    hinglish: (w) => `📅 Delivery: ${w.when}`,
    hi: (w) => `📅 डिलीवरी: ${w.when}`,
    ta: (w) => `📅 டெலிவரி: ${w.when}`,
  },
  address: {
    en: (w) => `📍 Address: ${w.lines}`,
    hinglish: (w) => `📍 Address: ${w.lines}`,
    hi: (w) => `📍 पता: ${w.lines}`,
    ta: (w) => `📍 முகவரி: ${w.lines}`,
  },
  prepaid: {
    en: (w) => `💳 Payment: ${w.amount} online, with a payment link`,
    hinglish: (w) => `💳 Payment: ${w.amount} online, payment link se`,
    hi: (w) => `💳 भुगतान: ${w.amount} ऑनलाइन, पेमेंट लिंक से`,
    ta: (w) => `💳 கட்டணம்: ${w.amount} ஆன்லைனில், பேமெண்ட் லிங்க் மூலம்`,
  },
};

const NEAR_LANDMARK: Record<Language, (landmark: string) => string> = {
  en: (landmark) => `near ${landmark}`,
  hinglish: (landmark) => `${landmark} ke paas`,
  hi: (landmark) => `${landmark} के पास`,
  ta: (landmark) => `${landmark} அருகில்`,
};

export interface Voice {
  language: Language;
  facts: Facts;
  now: Date;
}

/** Writes a reply. Statements go together in one paragraph, and the question stands on its own. */
export function write(parts: Part[], voice: Voice): string {
  const paragraphs: string[][] = [[]];
  for (const part of parts) {
    const alone = part.say === "question" || part.say === "how_to_stop" || part.say === "any_language";
    const isFooter = part.say === "how_to_stop" && parts.some((p) => p.say === "any_language");
    if (alone && !isFooter) paragraphs.push([]);
    paragraphs.at(-1)!.push(...sentences(part, voice));
  }
  return paragraphs
    .map((sentencesOfOne) => sentencesOfOne.join(" "))
    .filter(Boolean)
    .join("\n\n");
}

/** One text, in the tone of the brand. */
function textOf(key: TextKey, voice: Voice, extra: Partial<Words> = {}): string {
  const { language, facts } = voice;
  const texts = IN_TONE[facts.policy.tone][key] ?? TEXTS[key];
  return texts[language]({ ...wordsFor(voice), ...extra });
}

function sentences(part: Part, voice: Voice): string[] {
  const { language, facts } = voice;
  const text = (key: TextKey, extra?: Partial<Words>) => textOf(key, voice, extra);

  switch (part.say) {
    case "question":
      return [ask(part.question, voice)];
    case "bad_pincode":
    case "not_served":
      return [text(part.say, { pincode: part.pincode })];
    case "waiting_for_tms":
      return [text("waiting_for_tms", { lines: linesOf(part.changes, voice) })];
    case "done":
      return part.changes.flatMap((change) => {
        switch (change.action) {
          case "address":
            return [text("address_saved")];
          case "prepaid":
            return [text(facts.paymentLink ? "pay_here" : "link_will_come")];
          case "reattempt":
            return [
              text("booked", { when: slotInWords(change, language, voice.now) }),
              ...(facts.isCod ? [text("keep_cash_ready")] : []),
            ];
          case "rto":
            return [text("returned")];
          case "opt_out":
            return [text("opted_out")];
        }
      });
    default:
      return [text(part.say)];
  }
}

/** The text of a question comes from the same data as the changes that "yes" makes. */
function ask(question: Question, voice: Voice): string {
  const text = (key: TextKey, extra?: Partial<Words>) => textOf(key, voice, extra);
  if (question.ask === "day") return text("ask_day", timesFor(voice, question.without));
  if (question.ask !== "yes_no") return text(`ask_${question.ask}`);

  const [first, ...others] = question.offer;
  if (first?.action === "rto") return text("confirm_return");
  if (question.ours && others.length === 0 && !question.showAddress) {
    if (first?.action === "prepaid") return text("offer_prepaid");
    if (first?.action === "reattempt") {
      const when = slotInWords(first, voice.language, voice.now);
      return text(question.orReturn ? "offer_slot_or_return" : "offer_slot", { when });
    }
  }
  const onFile: WriteIntent = { action: "address", ...voice.facts.address };
  return text("confirm", { lines: linesOf(question.showAddress ? [...question.offer, onFile] : question.offer, voice) });
}

function linesOf(changes: WriteIntent[], { language, facts, now }: Voice): string {
  const words = wordsFor({ language, facts, now });
  return changes
    .map((change) => {
      switch (change.action) {
        case "reattempt":
          return LINES.slot[language]({ ...words, when: slotInWords(change, language, now, false) });
        case "address": {
          const near = change.landmark ? [NEAR_LANDMARK[language](change.landmark)] : [];
          const lines = [change.line1, ...near, `${change.city} ${change.pincode}`].join(", ");
          return LINES.address[language]({ ...words, lines });
        }
        case "prepaid":
          return LINES.prepaid[language](words);
        case "rto":
          return `↩️ ${facts.brand}`;
        case "opt_out":
          return "STOP";
      }
    })
    .join("\n");
}

function wordsFor({ language, facts, now }: Voice): Words {
  const days = daysToOffer(now);
  const [item = "parcel", ...others] = facts.items;
  return {
    name: facts.customerName.trim().split(/\s+/)[0] ?? "",
    brand: facts.brand,
    item: others.length > 0 ? `${item} + ${others.length}` : item,
    amount: `₹${new Intl.NumberFormat("en-IN").format(facts.amount)}`,
    awb: facts.awb,
    pincode: facts.address.pincode,
    when: facts.booked ? slotInWords(facts.booked, language, now) : "",
    ...timesFor({ language, now }),
    lastDay: dayInWords(days.at(-1)!, language, now),
    lines: "",
    link: facts.paymentLink ?? "",
    contact: env().OPS_CONTACT,
    languages: namesOf(facts.policy.languages, language),
  };
}

const NAMES: Record<Language, string> = { en: "English", hinglish: "Hinglish", hi: "हिन्दी", ta: "தமிழ்" };
const OR: Record<Language, string> = { en: "or", hinglish: "ya", hi: "या", ta: "அல்லது" };

/** "English, Hinglish, हिन्दी or தமிழ்". Tamil comes last, and in a Tamil sentence it means "in Tamil". */
function namesOf(languages: Language[], reader: Language): string {
  const names = LANGUAGES.filter((one) => languages.includes(one)).map((one) => (one === "ta" && reader === "ta" ? "தமிழில்" : NAMES[one]));
  return oneOf(names, reader);
}

/** "morning, afternoon or evening" */
function oneOf(words: string[], language: Language): string {
  const last = words.at(-1) ?? "";
  return words.length > 1 ? `${words.slice(0, -1).join(", ")} ${OR[language]} ${last}` : last;
}

/** The days and the times of day that we can offer, without those that the customer has refused. */
function timesFor({ language, now }: Pick<Voice, "language" | "now">, refused?: RefusedTime[]): Pick<Words, "days" | "times"> {
  const open = slotsToOffer(now, refused);
  const days = [...new Set(open.map(({ date }) => date))];
  const times = SLOTS.filter((slot) => open.some((one) => one.slot === slot));
  return {
    days: days.map((date) => dayInWords(date, language, now, true)).join(", "),
    times: oneOf(times.map((slot) => slotName(slot, language)), language),
  };
}

/** For tests and previews: one text with every gap filled. */
export function preview(key: TextKey, voice: Voice, slot: DeliverySlot): string {
  return textOf(key, voice, { when: slotInWords(slot, voice.language, voice.now), lines: "…" });
}
