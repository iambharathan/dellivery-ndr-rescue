import type { TextKey, Texts } from "./messages";
import type { Tone } from "./policy";

/**
 * The tone of a brand. It makes a difference where people notice it: in the greeting, and when something is done.
 * The questions are the same for every brand, because they decide what a "yes" means.
 */
export const IN_TONE: Record<Tone, Partial<Record<TextKey, Texts>>> = {
  /** The texts in messages.ts. */
  friendly: {},
  formal: {
    hello: {
      en: (w) => `Dear ${w.name}, this is the Dellivery assistant, writing about your ${w.brand} order (${w.item}, ${w.amount}).`,
      hinglish: (w) => `Namaskar ${w.name} ji, main Dellivery ka assistant hoon. Ye message aapke ${w.brand} order ke baare mein hai (${w.item}, ${w.amount}).`,
      hi: (w) => `नमस्कार ${w.name} जी, यह Dellivery असिस्टेंट है। यह मैसेज आपके ${w.brand} ऑर्डर के बारे में है (${w.item}, ${w.amount})।`,
      ta: (w) => `மதிப்பிற்குரிய ${w.name}, இது Dellivery உதவியாளர். உங்கள் ${w.brand} ஆர்டர் தொடர்பாக எழுதுகிறேன் (${w.item}, ${w.amount}).`,
    },
    reminder: {
      en: (w) => `Dear ${w.name}, this is a reminder about your ${w.brand} parcel. It is the only one we will send.`,
      hinglish: (w) => `Namaskar ${w.name} ji, ye aapke ${w.brand} parcel ke baare mein ek reminder hai. Iske baad hum dobara yaad nahi dilayenge.`,
      hi: (w) => `नमस्कार ${w.name} जी, यह आपके ${w.brand} पार्सल के बारे में एक रिमाइंडर है। इसके बाद हम दोबारा याद नहीं दिलाएँगे।`,
      ta: (w) => `மதிப்பிற்குரிய ${w.name}, இது உங்கள் ${w.brand} பார்சல் பற்றிய நினைவூட்டல். இதற்குப் பிறகு மீண்டும் நினைவூட்ட மாட்டோம்.`,
    },
    booked: {
      en: (w) => `Your delivery is confirmed. Your ${w.item} will come ${w.when}.`,
      hinglish: (w) => `Aapki delivery confirm ho gayi hai. Aapka ${w.item} ${w.when} aa jayega.`,
      hi: (w) => `आपकी डिलीवरी पक्की हो गई है। आपका ${w.item} ${w.when} आ जाएगा।`,
      ta: (w) => `உங்கள் டெலிவரி உறுதி செய்யப்பட்டது. உங்கள் ${w.item} ${w.when} வந்து சேரும்.`,
    },
    returned: {
      en: (w) => `Your return is confirmed. The delivery is cancelled and the parcel goes back to ${w.brand}. You do not need to do anything.`,
      hinglish: (w) => `Aapka return confirm ho gaya hai. Delivery cancel hai aur parcel ${w.brand} ko wapas jayega. Aapko kuch nahi karna hai.`,
      hi: (w) => `आपकी वापसी की पुष्टि हो गई है। डिलीवरी रद्द है और पार्सल ${w.brand} को वापस जाएगा। आपको कुछ नहीं करना है।`,
      ta: (w) => `பார்சலைத் திருப்பி அனுப்புவது உறுதி செய்யப்பட்டது. டெலிவரி ரத்து செய்யப்பட்டது, பார்சல் ${w.brand} நிறுவனத்துக்குத் திரும்பிச் செல்லும். நீங்கள் எதுவும் செய்ய வேண்டாம்.`,
    },
  },
  casual: {
    hello: {
      en: (w) => `Hey ${w.name}! 👋 It's the Dellivery assistant, about your ${w.brand} order (${w.item}, ${w.amount}).`,
      hinglish: (w) => `Hey ${w.name}! 👋 Main Dellivery ka assistant hoon, aapke ${w.brand} order ke liye (${w.item}, ${w.amount}).`,
      hi: (w) => `हाय ${w.name}! 👋 यह Dellivery असिस्टेंट है, आपके ${w.brand} ऑर्डर के बारे में (${w.item}, ${w.amount})।`,
      ta: (w) => `ஹாய் ${w.name}! 👋 இது Dellivery உதவியாளர், உங்கள் ${w.brand} ஆர்டர் பற்றி (${w.item}, ${w.amount}).`,
    },
    reminder: {
      en: (w) => `Hey ${w.name}, just a little nudge about your ${w.brand} parcel 📦 This is the only one we will send.`,
      hinglish: (w) => `Hey ${w.name}, aapke ${w.brand} parcel ka ek chhota sa reminder 📦 Iske baad hum dobara yaad nahi dilayenge.`,
      hi: (w) => `हाय ${w.name}, आपके ${w.brand} पार्सल का एक छोटा सा रिमाइंडर 📦 इसके बाद हम दोबारा याद नहीं दिलाएँगे।`,
      ta: (w) => `ஹாய் ${w.name}, உங்கள் ${w.brand} பார்சல் பற்றி ஒரு குட்டி நினைவூட்டல் 📦 இதற்குப் பிறகு மீண்டும் நினைவூட்ட மாட்டோம்.`,
    },
    booked: {
      en: (w) => `Yay, all done! 🎉 Your ${w.item} will come ${w.when}.`,
      hinglish: (w) => `Yay, ho gaya! 🎉 Aapka ${w.item} ${w.when} aa raha hai.`,
      hi: (w) => `हो गया! 🎉 आपका ${w.item} ${w.when} आ रहा है।`,
      ta: (w) => `முடிஞ்சது! 🎉 உங்க ${w.item} ${w.when} வந்துடும்.`,
    },
    returned: {
      en: (w) => `Sure, done! The delivery is cancelled and your parcel goes back to ${w.brand}. Nothing more for you to do 👍`,
      hinglish: (w) => `Theek hai, ho gaya! Delivery cancel hai aur parcel ${w.brand} ko wapas jayega. Aapko kuch nahi karna hai 👍`,
      hi: (w) => `ठीक है, हो गया! डिलीवरी रद्द है और पार्सल ${w.brand} को वापस जाएगा। आपको कुछ नहीं करना है 👍`,
      ta: (w) => `சரி, முடிஞ்சது! டெலிவரி ரத்து செய்யப்பட்டது, பார்சல் ${w.brand} நிறுவனத்துக்குத் திரும்பிப் போகும். நீங்கள் எதுவும் செய்ய வேண்டாம் 👍`,
    },
  },
};
