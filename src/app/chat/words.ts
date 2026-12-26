import type { Language } from "@/agent/language";

/** The words around the chat, in the customer's language. The agent's own texts are in src/agent/messages.ts. */
export interface PhoneWords {
  online: string;
  typing: string;
  write: string;
  send: string;
  /** Above the messages of a person, so that nobody takes them for the agent. */
  team: string;
  today: string;
  notSent: string;
  tooMany: string;
  stopped: (contact: string) => string;
}

export const PHONE_WORDS: Record<Language, PhoneWords> = {
  en: {
    online: "online",
    typing: "typing…",
    write: "Message",
    send: "Send",
    team: "Dellivery team",
    today: "Today",
    notSent: "Not sent. Tap to try again.",
    tooMany: "Too many messages. Please wait a few minutes, then tap to send this one.",
    stopped: (contact) => `You asked us to stop, so we do not write to you any more. If you need help, write to ${contact}.`,
  },
  hinglish: {
    online: "online",
    typing: "typing…",
    write: "Message likhiye",
    send: "Bhejiye",
    team: "Dellivery team",
    today: "Aaj",
    notSent: "Message nahi gaya. Dobara bhejne ke liye tap kijiye.",
    tooMany: "Bahut saare messages ho gaye. Kuch minute rukiye, phir bhejne ke liye tap kijiye.",
    stopped: (contact) => `Aapne STOP likha, isliye ab hum aapko koi message nahi bhejenge. Madad chahiye to ${contact} par likhiye.`,
  },
  hi: {
    online: "ऑनलाइन",
    typing: "टाइप कर रहे हैं…",
    write: "मैसेज लिखिए",
    send: "भेजिए",
    team: "Dellivery टीम",
    today: "आज",
    notSent: "मैसेज नहीं गया। दोबारा भेजने के लिए टैप कीजिए।",
    tooMany: "बहुत सारे मैसेज हो गए। कुछ मिनट रुकिए, फिर भेजने के लिए टैप कीजिए।",
    stopped: (contact) => `आपने STOP लिखा, इसलिए अब हम आपको कोई मैसेज नहीं भेजेंगे। मदद चाहिए तो ${contact} पर लिखिए।`,
  },
  ta: {
    online: "ஆன்லைன்",
    typing: "டைப் செய்கிறது…",
    write: "மெசேஜ் எழுதுங்கள்",
    send: "அனுப்பு",
    team: "Dellivery குழு",
    today: "இன்று",
    notSent: "மெசேஜ் செல்லவில்லை. மீண்டும் அனுப்பத் தட்டுங்கள்.",
    tooMany: "நிறைய மெசேஜ்கள் வந்துவிட்டன. சில நிமிடங்கள் கழித்து, அனுப்பத் தட்டுங்கள்.",
    stopped: (contact) =>
      `நீங்கள் STOP என்று எழுதியதால், இனி உங்களுக்கு மெசேஜ் அனுப்ப மாட்டோம். உதவி தேவைப்பட்டால் ${contact} என்ற முகவரிக்கு எழுதுங்கள்.`,
  },
};
