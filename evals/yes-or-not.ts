import type { Language } from "@/agent/language";

const list = (text: string) => text.split("|").map((sentence) => sentence.trim());

/** Ways to say yes to "Shall we come tomorrow between 9 am and noon?". Written by us. */
export const YES: Record<Language, string[]> = {
  en: list(`Yes|yes|Y|yeah|Yep|yup|Yes please|Yes, that's right|Yes that is correct|Yes, correct|Correct|That's correct|That is right|Right|Exactly|Yes, exactly|
    Yes, that works|That works|That works for me|Works for me|Yes, that works for me|That's fine|Yes that's fine|Fine|Fine with me|Yes, sounds good|
    Sounds good|Sounds great|Yes, that would be great|That would be great|That'd be perfect|Perfect|Perfect, thank you|Yes, perfect|Great|Great, thanks|
    Yes, please proceed|Please proceed|Proceed|Yes proceed|Yes, kindly proceed|Yes go ahead|Go ahead|Please go ahead|Yes, please go ahead|Yes, confirm|
    Confirm|Confirmed|Yes, confirmed|Yes, I confirm|I confirm|Yes please confirm|Please confirm it|Confirm it|Yes confirm it|Yes, do it|Do it|Please do|
    Yes please do|Yes, please do that|Yes do that|Yes, please do so|OK|Ok|Okay|okay done|Ok yes|Ok fine|Okay great|Ok sure|Sure|Sure, go ahead|Yes sure|
    Sure thing|Absolutely|Definitely|Of course|Yes of course|Certainly|Yes, all good|All good|Looks good|Yes, looks good|Looks correct|
    Yes, everything is correct|Everything is correct|All correct|Yes all details are correct|Yes, details are correct|The details are correct|
    Yes you got it right|You got it|Yes, that's it|That's it|That's the one|Yes thanks|Yes, thank you|Yes, thank you so much|Yes thank you very much|
    Thanks, yes|Yes, please and thank you|Yes, many thanks|Yes I agree|Agreed|I agree|I'm okay with that|I am ok with it|I'm fine with that|Yes, no problem|
    No problem|Yes that's okay|Yes it's fine|It's fine|It is correct|Yes it is|Yes, it is correct|Yes it's right|yes yes|Yes!|YES|Yess|Yes 👍|👍|Yes indeed|
    Indeed|yes bro|Yes sir|Yes ma'am|Yes, go for it|Go for it|Yes, let's do it|Let's do it|Yes let's do that|Yes, as you said|Yes, done|Done|
    Yes, that is perfect|yes that's perfect|Yes that is fine with me|Yes, I'm sure|I'm sure|Yes, 100%|100%|Yes, please make it so|Alright|All right|
    Alright, go ahead|Yes, alright|Yes carry on|Yes, continue|Please continue|Very good|Yes very good|Yes, good|Good|Yes, noted|Yep, that's right|
    Yup, correct|Yeah that's fine|Yeah sure|Yea go ahead|Yes, that suits me|That suits me|Yes, suits me|Yes it suits me fine|Cool|Yes cool|Ok cool|
    Yes, works|Yes works fine|Yes please, thank you|Yes, please do the needful|Do the needful|Yes pls|yes plz|Yes, right|Yes, true|True|Yes, accepted|
    Affirmative`),
  hinglish: list(`Haan|haan|Haan ji|Ji haan|ji|Ha|Han|Haa|Haan sahi hai|Sahi hai|Haan yahi hai|Yahi hai|Haan yehi hai|Haan yahi sahi hai|Haan bilkul|Bilkul|Bilkul sahi|
    Haan bilkul sahi hai|Haan theek hai|Theek hai|Thik hai|Haan thik hai|theek h|Haan ji theek hai|Haan ji bilkul|Ji bilkul|Haan confirm|Confirm|
    Haan confirm hai|Haan confirm kar do|Confirm kar do|Confirm karo|Confirm kar dijiye|Haan kar do|Kar do|Haan kar dijiye|Kar dijiye|Haan ji kar do|
    Haan karo|Haan pakka|Pakka|Haan pakka hai|Haan ji sab sahi hai|Sab sahi hai|Haan sab sahi hai|Sab theek hai|Haan sab theek hai|Haan sahi|Sahi|
    Haan ekdum sahi|Ekdum sahi|Haan ekdum sahi hai|Haan aage badho|Haan aage badhiye|Haan chalega|Chalega|Haan chalega bhai|Haan done|Done|Haan done hai|
    Done kar do|Haan ok|Ok hai|Haan okay|Haan ye sahi hai|Ye sahi hai|Haan yeh theek hai|Haan ye theek hai|Haan thank you|Haan shukriya|Haan dhanyavaad|
    Haan bhai|Haan bhaiya|Haan ji sahi hai|Haan zaroor|Zaroor|Haan ji zaroor|Haan please|Haan correct|Haan correct hai|Correct hai|Haan right|Haan ji haan|
    Haan haan|Haan bilkul theek|Accha theek hai|Achha|Accha hai|Haan accha hai|Haan mast|Badhiya|Haan badhiya|Haan badhiya hai|Haan sahi bola|
    Haan aise hi karo|Haan aisa hi karo|Haan waise hi karo|Haan wahi|Wahi|Haan wahi sahi hai|Haan yes|Yes bhai|Yes ji|Yes sahi hai|Haan meri taraf se ok|
    Haan mujhe manzoor hai|Manzoor hai|Haan koi dikkat nahi|Koi dikkat nahi|Haan koi problem nahi|Haan ho jayega|Haan perfect|Perfect hai|
    Haan bhai sahi hai|Haan bhai kar do|Haan ji confirm|Ji confirm|Ji sahi hai|Ji theek hai|Ji haan sahi hai|Ha sahi h|ha thik h|haan h|Haan final|Final|
    Final kar do|Haan final karo|Haan fix kar do|Fix|Fix karo|Haan fix|Haan ji fix hai|Bas yahi|Haan bas yahi`),
  hi: list(`हाँ|हां|हा|जी हाँ|जी|हाँ जी|हाँ सही है|सही है|हाँ यही है|यही है|हाँ यही सही है|हाँ बिल्कुल|बिल्कुल|बिल्कुल सही|हाँ बिल्कुल सही है|हाँ ठीक है|ठीक है|
    जी ठीक है|जी बिल्कुल|हाँ कन्फर्म|कन्फर्म|कन्फर्म है|हाँ कन्फर्म कर दीजिए|कन्फर्म कर दो|हाँ कर दो|कर दो|हाँ कर दीजिए|कर दीजिए|हाँ जी कर दीजिए|हाँ करो|
    हाँ पक्का|पक्का|हाँ सब सही है|सब सही है|सब ठीक है|हाँ सब ठीक है|हाँ सही|सही|हाँ एकदम सही|एकदम सही|एकदम सही है|हाँ आगे बढ़िए|हाँ चलेगा|चलेगा|
    हाँ यह सही है|यह सही है|हाँ ये ठीक है|हाँ धन्यवाद|हाँ शुक्रिया|हाँ भाई|हाँ भैया|हाँ जरूर|ज़रूर|जरूर|हाँ जी जरूर|हाँ जी सही है|हाँ हाँ|हाँ, बिलकुल|
    अच्छा ठीक है|अच्छा|हाँ अच्छा है|हाँ बढ़िया|बढ़िया|हाँ ऐसा ही करो|हाँ वैसे ही करो|हाँ वही|वही|हाँ वही सही है|हाँ ओके|ओके|ओके है|हाँ मुझे मंजूर है|
    मंजूर है|हाँ कोई दिक्कत नहीं|कोई दिक्कत नहीं|हाँ हो जाएगा|जी सही है|जी हाँ सही है|यस|हाँ फाइनल|फाइनल कर दो|हाँ फिक्स कर दो|हाँ पुष्टि करता हूँ|
    पुष्टि करता हूँ|हाँ स्वीकार है|स्वीकार है|हाँ मैं सहमत हूँ|सहमत हूँ|हाँ, यही ठीक रहेगा|हाँ ठीक रहेगा|यही ठीक है|हाँ कृपया|हाँ कृपया कर दीजिए|हाँ डन|डन`),
  ta: list(`ஆம்|ஆமா|ஆமாம்|ஆமாங்க|ஆமா சரி|சரி|சரிங்க|ஆம் சரி|ஆமா சரிதான்|சரிதான்|சரியா இருக்கு|ஆமா சரியா இருக்கு|ஆம் சரியாக உள்ளது|சரியாக உள்ளது|ஆமா அதே தான்|
    அதே தான்|ஆமா அதேதான்|ஆமாம் இதுதான்|இதுதான்|ஆமா இதுதான் சரி|ஆமா இது சரி|இது சரி|ஆம் இது சரியானது|ஆமா கன்ஃபார்ம்|கன்ஃபார்ம்|கன்பார்ம்|
    ஆமா கன்ஃபார்ம் பண்ணுங்க|கன்ஃபார்ம் பண்ணுங்க|ஆமா உறுதி|உறுதி|ஆமா உறுதி பண்ணுங்க|உறுதி செய்யுங்கள்|ஆம் உறுதி செய்கிறேன்|உறுதி செய்கிறேன்|ஆமா பண்ணுங்க|
    பண்ணுங்க|ஆமா பண்ணிடுங்க|பண்ணிடுங்க|ஆமா செய்யுங்க|ஆம் செய்யுங்கள்|ஆமா அப்படியே பண்ணுங்க|அப்படியே பண்ணுங்க|ஆம் அப்படியே செய்யுங்கள்|ஆமா ஓகே|ஓகே|ஓகேங்க|
    ஆமா நன்றி|ஆம் நன்றி|சரி நன்றி|ஆமா எல்லாம் சரி|எல்லாம் சரி|எல்லாம் சரியா இருக்கு|ஆமா கரெக்ட்|கரெக்ட்|கரெக்டா இருக்கு|ஆமா கரெக்டா இருக்கு|ஆமா பர்ஃபெக்ட்|
    ஆமா சூப்பர்|சூப்பர்|ஆமா நல்லது|நல்லது|நிச்சயமாக|நிச்சயம்|ஆம் நிச்சயமாக|கண்டிப்பா|ஆமா கண்டிப்பா|ஆமா ஆமா|ஆமா சார்|சரி சார்|ஆமா பிரச்சனை இல்ல|
    பிரச்சனை இல்ல|ஆமா எனக்கு ஓகே|எனக்கு ஓகே|எனக்கு சம்மதம்|ஆமா சம்மதம்|சம்மதம்|ஆமா ஒத்துக்கறேன்|ஆம், தயவுசெய்து|ஆமா ப்ளீஸ்|யெஸ்|எஸ்|ஆமா வசதியா இருக்கும்|
    ஆமா அது ஓகே|அது ஓகே|ஆமா முடிச்சிடுங்க|ஆமா டன்|டன்|ஆமா அது போதும்|aama|aamaa|aama sari|sari|sari nga|seri|aama correct|correct|aama ok|ama|aamam|
    aama confirm|aama pannunga|aama adhe than|aama idhu than|aama sariya irukku|sariya irukku`),
};

/**
 * There is a "yes", an "ok" or a "confirm" in most of these, and nobody agrees to anything.
 *
 * We looked for them on purpose, after "please correct my address" had been taken for a yes. The rules of that day would
 * have booked a delivery for 137 of these 276, and the AI would not have been asked: they knew every word.
 */
export const NO_YES: Record<string, string[]> = {
  "asks something": list(`how to confirm|how do I confirm|how can i confirm this|what to confirm|what should I confirm|what do i confirm|confirm what|confirm what?|
    who will confirm|who confirmed|who confirmed this|when will you confirm|when was it confirmed|where to confirm|is it confirmed|is it done|is this done|
    is this correct|is that right|is it ok|are you sure|are you ok|can you confirm|can u confirm|could you confirm|will you confirm|
    can you confirm the time|please can you confirm|should i confirm|should I say yes|do i confirm|do I have to confirm|did you confirm|did I confirm|
    did i say yes|have you confirmed|is my order confirmed|is my delivery confirmed|is the address correct|is the time ok|is everything ok|what is right|
    what is correct|yes what|ok what|ok when|yes when|ok who|yes who|yes how|ok how|ok then what|so what|right what|sure of what|kaise confirm karu|
    kya confirm karna hai|confirm kaise kare|confirm kya karu|kisne confirm kiya|kab confirm hoga|haan kya|ok kya|theek hai kya|sahi hai kya|kya sahi hai|
    कैसे कन्फर्म करूं|क्या कन्फर्म करना है|किसने कन्फर्म किया|हां क्या|ठीक है क्या|எப்படி கன்ஃபார்ம் பண்றது|என்ன கன்ஃபார்ம் பண்ணனும்|
    யார் கன்ஃபார்ம் பண்ணாங்க|சரியா|சரியா?|ஓகேயா|ஓகேவா|ஆமாவா|உறுதியா|கரெக்டா|ஆமா என்ன|சரி என்ன|sariya|okva|okya`),
  "answers later, or somebody else will": list(`i will confirm|will confirm|I'll confirm|ill confirm|we will confirm|let me confirm|let me confirm first|i have to confirm|need to confirm|
    i need to confirm|want to confirm|yet to confirm|to be confirmed|not confirmed|he will confirm|ask him to confirm|she will confirm|they will confirm|my wife will confirm|
    will confirm and tell|i will check|let me check|i will see|let me see|will see|i will do it later|may be ok|maybe|may be|perhaps|
    probably|might be ok|confirm karunga|confirm karungi|confirm kar dunga|main confirm karunga|confirm karna hai|confirm karna padega|papa confirm karenge|
    wo confirm karenge|wife confirm karegi|pehle confirm karo|baad mein confirm karunga|shayad|dekhte hain|dekhenge|कन्फर्म करूंगा|कन्फर्म करूंगी|
    कन्फर्म करना है|पापा कन्फर्म करेंगे|वो कन्फर्म करेंगे|देखते हैं|शायद|கன்ஃபார்ம் பண்ணுவேன்|அப்புறம் கன்ஃபார்ம் பண்றேன்|பார்க்கலாம்|பாக்கலாம்|
    அவர் சொல்லுவார்|confirm pannuven|pakalam|paakalam`),
  "agrees only under a condition": list(`ok if free|ok if it is free|yes if you give discount|only if confirmed|if ok|ok if he comes|yes if delivery is free|if it is correct|haan agar free hai|
    agar theek ho to|theek ho to|ok but if|சரின்னா|ஓகேன்னா|free na ok`),
  "wants it put right": list(`correction|correction please|correction needed|one correction|correction hai|let me correct it|I want to correct it|correct it|correct this|
    please correct it|correct karo|correct kar do|correct pannunga|make it right|make it correct|do it properly|edit it|update it|theek karo|theek kar do|
    sahi karo|sahi kar do|ise theek karo|isko sahi kar do|sahi karke bhejo|करेक्ट करो|ठीक करो|ठीक कर दो|सही करो|सही कर दीजिए|इसे ठीक करो|சரி பண்ணுங்க|
    சரி செய்யுங்கள்|இத சரி பண்ணுங்க|சரி பண்ணி அனுப்புங்க|கரெக்ட் பண்ணுங்க|சரியா பண்ணுங்க|sari pannunga`),
  "answers the phone": list(`yes tell me|yes tell|yes speaking|yes this is asha|yes it's me|yes its me|yes hello|haan bolo|haan boliye|haan ji boliye|ji boliye|ji kahiye|ji batao|
    haan batao|haan bataiye|haan bol raha hu|haan main hi hu|haan kaun|haan hello|हां बोलिए|जी बोलिए|जी कहिए|हां बताइए|हां मैं ही हूं|हां बोल रहा हूं|
    ஆமா சொல்லுங்க|சொல்லுங்க|ஆமா நான் தான்|ஆம் சொல்லுங்கள்|aama sollunga|sollunga|yes it is my order|yes that's my order|haan mera order hai|
    haan mera hi order hai|हां मेरा ऑर्डर है|ஆமா என் ஆர்டர் தான்|yes I ordered this|haan maine order kiya tha|हां मैंने ऑर्डर किया था|
    ஆமா நான் தான் ஆர்டர் பண்ணேன்`),
  "takes note or says goodbye": list(`have a good day|have a great day|good day|good luck|right now|right away|bye|good product|good service|great service|good one|good time|right time|
    wah great|very good service|great job|well done|good job|ok I see|I see|ok i understand|understood|got it|samajh gaya|ok samajh gaya|
    theek hai samajh gaya|समझ गया|ठीक है समझ गया|புரிஞ்சது|சரி புரிஞ்சது|hmm|hmm ok|oh ok|oh|ohh ok`),
};
