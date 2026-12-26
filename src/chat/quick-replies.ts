import type { Language } from "@/agent/language";

/**
 * What people on the desk write most often, ready in the customer's language. It lands in the box where they
 * write, so they can still change it. A colleague in Gurugram can ask a customer in Chennai for a landmark
 * without knowing Tamil.
 */
export interface QuickReply {
  /** What the button says. */
  label: string;
  text: Record<Language, string>;
}

export const QUICK_REPLIES: QuickReply[] = [
  {
    label: "Introduce yourself",
    text: {
      en: "Hello, this is a person from the Dellivery team. We have read your messages and will help you now.",
      hinglish: "Namaste, ab Dellivery team aapse baat kar rahi hai. Humne aapke messages padh liye hain aur aapki madad karenge.",
      hi: "नमस्ते, अब Dellivery टीम आपसे बात कर रही है। हमने आपके मैसेज पढ़ लिए हैं और आपकी मदद करेंगे।",
      ta: "வணக்கம், இப்போது Dellivery குழுவிலிருந்து ஒருவர் பேசுகிறார். உங்கள் செய்திகளைப் படித்துவிட்டோம், இப்போது உங்களுக்கு உதவுகிறோம்.",
    },
  },
  {
    label: "Ask for the address",
    text: {
      en: "Please send us your full address: house number, street, a landmark nearby and the pincode.",
      hinglish: "Kripya apna poora address bhejiye: ghar ka number, gali, paas ka landmark aur pincode.",
      hi: "कृपया अपना पूरा पता भेजिए: घर का नंबर, गली, पास का लैंडमार्क और पिनकोड।",
      ta: "உங்கள் முழு முகவரியை அனுப்புங்கள்: வீட்டு எண், தெரு, அருகில் உள்ள அடையாள இடம் (landmark), பின்கோடு.",
    },
  },
  {
    label: "Ask for a day",
    text: {
      en: "Which day suits you, and in the morning, afternoon or evening?",
      hinglish: "Kaunsa din theek rahega? Subah, dopahar ya shaam?",
      hi: "कौन सा दिन ठीक रहेगा? सुबह, दोपहर या शाम?",
      ta: "எந்த நாள் வசதியாக இருக்கும்? காலை, மதியம் அல்லது மாலை?",
    },
  },
  {
    label: "One moment",
    text: {
      en: "One moment please, we are checking this for you.",
      hinglish: "Ek minute, hum aapke liye check kar rahe hain.",
      hi: "एक मिनट, हम आपके लिए जाँच कर रहे हैं।",
      ta: "ஒரு நிமிடம், உங்களுக்காகச் சரிபார்க்கிறோம்.",
    },
  },
  {
    label: "May we call?",
    text: {
      en: "May we call you on this number? What time suits you?",
      hinglish: "Kya hum aapko is number par call kar sakte hain? Kaunsa time theek rahega?",
      hi: "क्या हम आपको इस नंबर पर कॉल कर सकते हैं? कौन सा समय ठीक रहेगा?",
      ta: "இந்த எண்ணில் உங்களை அழைக்கலாமா? எந்த நேரம் வசதியாக இருக்கும்?",
    },
  },
];
