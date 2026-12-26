import type { Language } from "@/agent/language";

/**
 * Messages to send with one tap, for visitors who have no Hindi or Tamil keyboard. The address is in an area that
 * the TMS does not serve, so the agent has to notice it. The next message corrects the pincode.
 */
export const IDEAS: Record<Language, string[]> = {
  en: [
    "Can you come tomorrow evening?",
    "My address is Flat 302, Lake View Apartments, MG Road, Bengaluru 560001",
    "The pincode is 560034",
    "I will take it if you give me a discount",
    "I don't want it any more, send it back",
    "I want to talk to a person",
    "STOP",
  ],
  hinglish: [
    "Kal shaam ko aa sakte ho?",
    "Mera address hai Flat 302, Lake View Apartments, MG Road, Bengaluru 560001",
    "Pincode 560034 hai",
    "Discount doge to le lunga",
    "Mujhe nahi chahiye, wapas bhej do",
    "Kisi insaan se baat karni hai",
    "STOP",
  ],
  hi: [
    "कल शाम को आ सकते हो?",
    "मेरा पता है फ्लैट 302, लेक व्यू अपार्टमेंट, एमजी रोड, बेंगलुरु 560001",
    "पिनकोड 560034 है",
    "डिस्काउंट दोगे तो ले लूंगा",
    "मुझे नहीं चाहिए, वापस भेज दो",
    "किसी इंसान से बात करनी है",
    "मैसेज भेजना बंद करो",
  ],
  ta: [
    "நாளை மாலை வர முடியுமா?",
    "என் முகவரி பிளாட் 302, லேக் வியூ அபார்ட்மெண்ட்ஸ், எம்ஜி ரோடு, பெங்களூரு 560001",
    "பின்கோடு 560034",
    "டிஸ்கவுண்ட் கொடுத்தா வாங்கிக்கிறேன்",
    "எனக்கு வேண்டாம், திருப்பி அனுப்புங்க",
    "ஒரு ஆளிடம் பேச வேண்டும்",
    "மெசேஜ் அனுப்பாதீங்க",
  ],
};
