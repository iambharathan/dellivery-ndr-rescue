import type { Say } from "./reading";

/** Every first word with every second one: `pairs("return, cancel", "mat*, nahi*")` has four phrases. */
const pairs = (first: string, second: string): string =>
  first.split(",").flatMap((one) => second.split(",").map((two) => `${one.trim()} ${two.trim()}`)).join(", ");

/**
 * What customers say, in four languages.
 *
 * The lists are tried from top to bottom, and words that were understood are taken out of the text.
 * So the order is part of the meaning: "stop wasting my time" (abuse) must be read before "stop"
 * (opt-out), and "paise wapas" (refund) before "wapas" (return).
 *
 * A star matches any ending: "cancel*" also reads "cancelled". A ^ means only as the first word: "^k", see `anyOf`.
 */
export const MEANINGS: [Say | "ignore" | "fine" | "cash", string][] = [
  [
    "has_paid", // It is over, so it is no wish to pay online. "I have not paid yet" is not on this list.
    `already paid*, have paid*, has paid*, ive paid*, i paid*, we paid*, ^paid, paid already*, paid online*, paid for it*, payment done*, payment is done*, payment made*, payment is made*, payment completed*,
     already prepaid*, it is prepaid*, its prepaid*, this is prepaid*, order is prepaid*, was prepaid*, is a prepaid order*, its a prepaid order*,
     ${pairs("pay, payment, paise, paisa", "kar diya*, kar di*, kar diye*, kar chuka*, kar chuke*, kar chuki*, ho gaya*, ho gayi*, ho gya*, ho chuka*, ho chuki*, de diya*, de diye*, de chuka*, de chuke*, de chuki*, bhej diya*, bhej diye*")},
     ${pairs("पे, पेमेंट, भुगतान, पैसे, पैसा", "कर दिया*, कर दी*, कर दिए*, कर चुक*, हो गया*, हो गई*, हो चुक*, दे दिया*, दे दिए*, दे चुक*, भेज दिया*, भेज दिए*")},
     ${pairs("பணம், காசு, பேமெண்ட், பே, ஏற்கனவே பணம், ஏற்கனவே காசு, ஏற்கனவே பேமெண்ட், ஏற்கனவே பே", "கட்டிட்டேன்*, கட்டியாச்சு*, கட்டிட்டோம்*, செலுத்திவிட்டேன்*, செலுத்தியாச்சு*, அனுப்பிட்டேன்*, குடுத்துட்டேன்*, கொடுத்துட்டேன்*, பண்ணிட்டேன்*, பண்ணியாச்சு*, ஆயிடுச்சு*, ஆகிடுச்சு*")},
     ${pairs("panam, kaasu, kasu, payment, pay", "kattiten*, kattitten*, kattiyachu*, panniten*, pannitten*, pannitan*, panniyachu*, aayiduchu*, ayiduchu*")}`,
  ],
  [
    "fine", // Before "not" and "nahi" are read.
    `100 percent, hundred percent, cent percent, 100 परसेंट, सौ प्रतिशत, சதவீதம் சரி,
     ${pairs("i am, im", "fine with, ok with, okay with")}, no problem, no problems, no problem at all, no issue, no issues, not a problem, not an issue, no objection, will not be a problem, will not be an issue, wont be a problem, wont be an issue,
     ${pairs("koi", "problem nahi*, problem nhi*, dikkat nahi*, dikkat nhi*, pareshani nahi*, issue nahi*, issue nhi*, tension nahi*")},
     ${pairs("कोई", "दिक्कत नहीं*, समस्या नहीं*, परेशानी नहीं*, प्रॉब्लम नहीं*, इश्यू नहीं*")}, ${pairs("பிரச்சனை, பிரச்சினை, ஒரு பிரச்சனையும், எந்த பிரச்சனையும், ப்ராப்ளம், problem, prachanai, pirachanai", "இல்ல*, illa*, illai")}`,
  ],
  [
    "deliver", // "I refused it by mistake" and "my mother refused it" want the parcel, and "I ordered it by mistake" does not.
    `${pairs("mother, father, mom, mum, mummy, dad, papa, wife, husband, son, daughter, brother, sister, roommate, guard, watchman, security, neighbour, someone, somebody", "refused, rejected, cancelled")},
     ${pairs("mummy ne, papa ne, bhai ne, wife ne, husband ne, guard ne, ghar walo ne, gharwalo ne, kisi ne, मम्मी ने, पापा ने, भाई ने, पत्नी ने, पति ने, गार्ड ने, घर वालों ने, किसी ने", "mana*, reject*, refuse*, cancel*, मना*, रिजेक्ट*, कैंसिल*")},
     ${pairs("never said, didnt say, did not say, never told them", "i dont want*, that i dont want*, i do not want*, no")}, ${pairs("வேண்டாம்னு, வேணாம்னு, vendam nu, venam nu, vendamnu, venamnu", "சொல்லல*, சொல்லவே*, சொல்லவில்லை*, sollala*, sollave*")},
     ${pairs("cancelled, canceled, refused, rejected, returned", "by mistake, it by mistake, this by mistake, accidentally")},
     ${pairs("by mistake, by mistake i, mistakenly, i mistakenly, accidentally, i accidentally", "cancelled, canceled, refused, rejected, returned")},
     ${pairs("galti se, galati se, ghalti se", "cancel*, mana*, reject*, return*, refuse*")}, ${pairs("गलती से", "कैंसिल*, कैंसल*, मना*, रिजेक्ट*, रिटर्न*")}, ${pairs("தப்பா, தவறுதலா, தெரியாம", "கேன்சல்*, வேண்டாம்னு*, ரிட்டர்ன்*")}`,
  ],
  [
    "return",
    `${pairs("ordered", "by mistake, it by mistake, this by mistake, accidentally")}, ${pairs("by mistake, mistakenly, accidentally", "ordered")}, wrong order placed,
     ${pairs("galti se, galati se, ghalti se", "order*, mangwa*, manga*")}, ${pairs("गलती से", "ऑर्डर*, मंगवा*, मंगा*")}, ${pairs("தப்பா, தவறுதலா, தெரியாம", "ஆர்டர்*")}`,
  ],
  [
    "ignore", // Greetings, and explanations that ask for nothing.
    `dont stop, do not stop, dont worry, do not worry, no worries, not to worry, no tension, tension mat*, tension nahi*, chinta mat*, chinta nahi*, चिंता मत*, चिंता नहीं*, டென்ஷன் ஆகாதீங்க*, கவலைப்படாதீ*, delivery boy*, delivery guy*, delivery man, delivery person, delivery agent*, delivery partner*, delivery compan*, delivery service*, courier compan*, courier service*, company ever, service ever, app ever, experience ever, courier boy*,
     courier guy*, good morning, good afternoon, good evening, good night,
     if possible*, if its possible*, if it is possible*, if you can, if u can, if you could, if available, if needed, if required, if thats ok, if that is ok, if its ok, if it is ok, if its fine, if that works,
     if you dont mind, if you want, if u want, if you like, agar possible*, agar ho sake*, ho sake to, possible ho to, अगर हो सके*, हो सके तो, संभव हो तो, முடிஞ்சா, முடிந்தால்,
     i said, i told you, i already said, i already told you, as i said, like i said, maine kaha, maine bola, मैंने कहा, मैंने बोला, நான் சொன்னேன், naan sonnen,
     missed the call, missed your call, missed call, will be ready, be ready, will keep it ready, keep it ready, was travelling, was traveling, was sleeping, was not at home,
     wasnt at home, was out, phone was off, phone was switched off, phone was dead, didnt hear,
     by mistake, mistakenly, accidentally, galti se*, ghalti se*,
     phone band tha, phone band thaa, phone off tha, phone silent*, phone nahi uthaya, call nahi utha*, ghar pe nahi tha*,
     ghar par nahi tha*, ghar pe nahi thi*, bahar tha, bahar thi, koi baat nahi, koi baat nhi, namaste, namaskar,
     गलती से*, फोन बंद था, फोन नहीं उठाया, घर पर नहीं था, घर पर नहीं थी, घर पे नहीं था, बाहर था, बाहर थी, कोई बात नहीं, नमस्ते, नमस्कार, माफ कीजिए,
     माफ कीजिएगा, माफ करना, माफी, ^माफ करें, ^माफ करिए, ^माफ करिएगा, ^क्षमा करें, ^क्षमा कीजिए, ^क्षमा कीजिएगा,
     ^maaf kijiye, ^maaf kijie, ^maaf kijiyega, ^maaf karna, ^maaf karen, ^maaf karein, ^maaf kariye, ^maf kijiye, ^maf karna, ^kshama kijiye, ^kshama karen, ^kshama karein,
     ^my apologies, ^apologies, ^extremely sorry, ^so sorry, ^pardon me, ^excuse me,
     தவறுதலாக*, தெரியாமல்*, போன் எடுக்கவில்லை, போன் எடுக்கல, ஃபோன் எடுக்கவில்லை, போன் ஆஃப்*, வீட்டில் இல்லை, வீட்டுல இல்ல, பரவாயில்லை,
     வணக்கம், காலை வணக்கம், மாலை வணக்கம், மன்னிக்கவும், மன்னிச்சிடுங்க, மன்னிச்சுடுங்க, மன்னிச்சுக்கோங்க, மன்னிக்கணும்,
     mannikkavum, mannikavum, manikkavum, mannichidunga, manichidunga, mannichudunga, manichudunga, mannichukonga, manichukonga,
     nobody came, no one came, noone came, nobody has come, no one has come, nobody turned up, no one turned up, nobody showed up, no one showed up,
     koi nahi aaya*, koi nahi aya*, koi nhi aaya*, koi nhi aya*, koi aaya nahi*, koi aaya hi nahi*, koi aya hi nahi*, koi bhi nahi aaya*, courier nahi aaya*, delivery boy nahi aaya*,
     कोई नहीं आया*, कोई आया नहीं*, कोई आया ही नहीं*, कोई भी नहीं आया*, कूरियर नहीं आया*, யாரும் வரல*, யாருமே வரல*, யாரும் வரவில்லை*, யாருமே வரவில்லை*,
     ${pairs("delivery, the delivery, my delivery, डिलीवरी, डिलिवरी, டெலிவரி", `didnt happen*, did not happen*, never happened*, failed*, was missed*, nahi hui*, nhi hui*, nahi ho pay*, nahi ho paay*, nhi ho pay*,
       नहीं हुई*, नही हुई*, नहीं हो पाई*, नहीं हो पायी*, நடக்கல*, நடக்கவில்லை*, ஆகல*, ஆகவில்லை*, பண்ணல*, கிடைக்கல*`)},
     waiting for*, will wait, will be waiting, be waiting, intezaar*, intezar*, wait kar rah*, wait karung*, इंतजार*, காத்திருக்*, காத்துட்டு*, காத்துக்கிட்டு*,
     gm, gn, helo, hlo, hii, namaskaram, vanakkam*, salaam, salam, assalamualaikum, assalamu alaikum, sat sri akal, ram ram, radhe radhe,
     jai shri krishna, jai shree krishna, jai shri ram, jai shree ram, happy christmas, merry christmas, happy new year, shubh prabhat,
     राम राम, राधे राधे, सत श्री अकाल, जय श्री कृष्णा, जय श्री राम, शुभ प्रभात, सलाम, हेलो, हाय, हैप्पी क्रिसमस, மெர்ரி கிறிஸ்துமஸ், ஹாய்,
     i am fine, im fine, i am good, im good, all good here, main theek hu*, mai theek hu*, main thik hu*, mai thik hu*, sab theek hai aap*, मैं ठीक हू*, मै ठीक हू*,
     நான் நல்லா இருக்கேன்*, நல்லா இருக்கேன்*, nalla iruken*, nalla irukken*,
     ${pairs("yes it is, yes its, yes thats, yes that is, yes this is", "my order, my parcel, my package, my product, me")}, ${pairs("yes i, yes i have, yes ive, yes we, yes we have", "ordered*, placed*, bought*")}, yes hello,
     ${pairs("haan, ha, han, haan ji, ji haan", "mera order hai*, mera hi order hai*, mera parcel hai*, mera hi parcel hai*, mera hi hai*, maine order kiya*, maine hi order kiya*, main hi hu*, main hi hoon*, hello")},
     ${pairs("हां, हां जी, जी हां", "मेरा ऑर्डर है*, मेरा ही ऑर्डर है*, मेरा पार्सल है*, मेरा ही पार्सल है*, मेरा ही है*, मैंने ऑर्डर किया*, मैंने ही ऑर्डर किया*, मैं ही हू*, हैलो")},
     ${pairs("ஆமா, ஆமாம், ஆம்", "என் ஆர்டர் தான்*, என்னோட ஆர்டர் தான்*, என்னுடைய ஆர்டர் தான்*, என் பார்சல் தான்*, என்னோட பார்சல் தான்*, என்னுடைய பார்சல் தான்*, நான் தான்*, நான்தான்*, நான் ஆர்டர்*")},
     yes tell me*, yes please tell*, yes speaking, yes this is*, tell me, haan bol*, haan batao*, haan bataiye*, haan kahiye*, haan kaho*, ha bol*, ha batao*, han bol*,
     han batao*, ji bol*, ji batao*, ji bataiye*, ji kahiye*, ji kaho*, boliye, bolo, bataiye, kahiye, suniye*, suno,
     हां बोल*, हां बता*, हां कहिए*, हां कहो*, जी बोल*, जी बता*, जी कहिए*, जी कहो*, बोलिए, बोलो, बताइए, कहिए, सुनिए*, सुनो,
     ஆமா சொல்லுங்க*, ஆமாம் சொல்லுங்க*, ஆம் சொல்லுங்க*, சொல்லுங்க, சொல்லுங்கள், aama sollunga*, sollunga*, solunga*`,
  ],
  [
    "address_ok", // "Nothing to change". Before "வேண்டாம்" (don't want) and "change the address" are read.
    `no change needed, no changes needed, no change required, no changes required, no changes, no need to change*, nothing to change, dont change the address*,
     ${pairs("address has not, address hasnt, address is not, address didnt, address did not", "change*")}, ${pairs("address change, address", "nahi hua*, nhi hua*, nahi kiya*, nahi badla*, nhi badla*")},
     ${pairs("पता, एड्रेस", "नहीं बदला*, नही बदला*, चेंज नहीं हुआ*")}, ${pairs("முகவரி, அட்ரஸ்", "மாறல*, மாறவில்லை*, மாத்தல*")},
     no mistake*, no correction*, nothing is wrong, koi galti nahi*, koi galti nhi*, kuch galat nahi*, kuch galat nhi*, kuch nahi badal*, kuch nhi badal*,
     कोई गलती नहीं*, कुछ गलत नहीं*, कुछ नहीं बदल*, எந்த தப்பும் இல்ல*, எந்த தவறும் இல்ல*, தப்பு எதுவும் இல்ல*, தவறு எதுவும் இல்ல*, எந்த மாற்றமும் இல்ல*, மாற்றம் எதுவும் இல்ல*,
     மாற்றம் இல்ல*, thappu edhuvum illa*, thappu ethuvum illa*, endha thappum illa*, maatram illa*, maatram edhuvum illa*,
     dont change address*, dont change my address*, dont change anything*, dont change it, do not change the address*, do not change anything*, do not change it,
     koi change nahi*, koi change nhi*, kuch change nahi*, kuch bhi change nahi*, change nahi karna*, address change mat*, address change nahi karna*, change mat kar*,
     address mat badal*, mat badlo, mat badalna, mat badaliye, kuch mat badal*, badalna nahi*, badalne ki zaroorat nahi*, badalne ki zarurat nahi*, badalne ki jarurat nahi*,
     पता मत बदल*, एड्रेस मत बदल*, मत बदल*, कुछ मत बदल*, कोई बदलाव नहीं*, बदलना नहीं*, बदलने की जरूरत नहीं*,
     எதுவும் மாத்த வேண்டாம்*, எதுவும் மாத்த வேணாம்*, மாத்த வேண்டாம்*, மாத்த வேணாம்*, மாற்ற வேண்டாம்*, மாற்ற வேணாம்*, மாத்த தேவையில்ல*, மாத்த வேண்டியது இல்ல*,
     மாத்தாதீ*, மாற்றாதீ*, maatha vendam*, maatha venam*, matha vendam*, matha venam*, maathatheenga*, mathatheenga*`,
  ],
  [
    "opt_out",
    `stop messag*, stop call*, stop send*, stop text*, stop contact*, stop spam*, stop whatsapp*, stop all messages, stop these messages,
     stop the messages, unsubscribe, opt out, optout, opt me out, remove my number, delete my number, remove me*, take me off*,
     leave me alone,
     dont message*, do not message*, dont msg*, do not msg*, dont text*, do not text*, dont contact*, do not contact*, dont whatsapp*, do not whatsapp*, dont ping*,
     do not ping*, dont spam*, stop ping*, stop msg*, dont send me messages, dont send me msgs, dont send msgs, dont send any msgs, dont send me any msgs,
     dont send me any messages, dont send messages, dont send any messages, no more messages, never message*, never msg*, never text*,
     ${pairs("can you not, can u not, could you not, could you please not, can you please not, will you not, would you not, please not, pls not", "message me*, msg me*, text me*, contact me*, whatsapp me*, bother me*, disturb me*, spam me*, send me messages*, send me any messages*, send me any more messages*, send messages*, send any more messages*")},
     stop bhejna band*, bhejna band karo, bhejna band kar*, message mat*, messages mat*, msg mat*, msgs mat*, message band*,
     messages band*, msg band*, band karo ye sab messages, band karo message*, band karo msg*, message nahi chahiye,
     msg nahi chahiye, message nahi bhej*, msg nahi bhej*, message karna band*, msg karna band*,
     message na bhej*, messages na bhej*, msg na bhej*, msgs na bhej*, message na kar*, messages na kar*, msg na kar*, msgs na kar*,
     मैसेज ना भेज*, मैसेज न भेज*, मेसेज ना भेज*, मेसेज न भेज*, संदेश ना भेज*, संदेश न भेज*,
     मैसेज मत*, मेसेज मत*, संदेश मत*, मैसेज बंद*, मेसेज बंद*, संदेश बंद*, मैसेज नहीं चाहिए, मैसेज नहीं भेज*, मैसेज भेजना बंद*, मैसेज करना बंद*,
     மெசேஜ் அனுப்பாதீ*, மெசேஜ் அனுப்பாதே*, மெசேஜ் அனுப்ப வேண்டாம், மெசேஜ் பண்ணாதீ*, மெசேஜ் பண்ண வேண்டாம், மெசேஜ் வேண்டாம்,
     மெசேஜ் நிறுத்து*, மெசேஜை நிறுத்து*, மெசேஜ்களை நிறுத்து*, செய்தி அனுப்பாதீ*, செய்தி அனுப்ப வேண்டாம்,`,
  ],
  [
    "not_yet", // "I will ask my mother and tell you tomorrow": here "tomorrow" is not the day of the delivery.
    `will confirm*, ill confirm*, well confirm*, let me confirm*, have to confirm*, need to confirm*, want to confirm*, yet to confirm*, ask him to confirm*, ask her to confirm*, ask them to confirm*, to be confirmed*, maybe, may be, might be ok*, might be fine, might work, perhaps, probably,
     ${pairs("அப்புறம், அப்பறம், பிறகு, நாளைக்கு", "கன்ஃபார்ம்*, கன்பார்ம்*, உறுதி*, பார்க்கிறேன்*, பார்க்கலாம்*, பாக்கலாம்*, பாக்குறேன்*")},
     ${pairs("confirm", "karunga*, karungi*, karoonga*, karoongi*, karenge*, karega*, karegi*, kar dunga*, kar dungi*, kar denge*, kar dega*, kar degi*, karke*, karna hai*, karna padega*, karna hoga*")}, pehle confirm*, shayad, shaayad,
     ${pairs("कन्फर्म, पक्का", "करूंगा*, करूंगी*, करेंगे*, करेगा*, करेगी*, कर दूंगा*, कर दूंगी*, कर देंगे*, करके*, करना है*, करना पड़ेगा*, करना होगा*")}, पहले कन्फर्म*, शायद,
     ${pairs("கன்ஃபார்ம், கன்பார்ம், confirm", "பண்ணுவேன்*, பண்ணுவோம்*, பண்ணனும்*, பண்ணணும்*, செய்வேன்*, pannuven*, pannuvom*, pannanum*, panren*")}, ஒருவேளை,
     will let you know*, let you know later*, let you know tomorrow*, let you know*, will let u know*, let u know*, will tell you*, tell you later*, tell you tomorrow*,
     will tell u*, tell u later*, will confirm later*, confirm later*, will confirm tomorrow*, will confirm by*, confirm you later*, will check and*, let me check*,
     and tell you*, and tell u*, then tell you*, and inform you*, and update you*, let me ask*, let me see*, let me think*, will think*, have to ask*, need to ask*, will ask and*, ask and tell*, not decided*, havent decided*, have not decided*,
     not sure yet*, not sure now*, not sure right now*, dont know yet*, do not know yet*, not fixed yet*, not confirmed yet*, get back to you*, will get back*, will reply later*, reply later*,
     will message later*, need some time, give me some time, need time to think*,
     baad mein bata*, baad me bata*, bad me bata*, kal bata*, aaj bata*, shaam ko bata*, shaam tak bata*, sham ko bata*, sham tak bata*, thodi der mein bata*,
     thodi der me bata*, puch ke bata*, pooch ke bata*, puchke bata*, poochke bata*, puch kar bata*, pooch kar bata*, puchkar bata*, poochkar bata*, dekh ke bata*, dekh kar bata*,
     dekhke bata*, soch ke bata*, soch kar bata*, sochke bata*, sochkar bata*, confirm karke bata*, bata dunga*, bata dungi*, bata doonga*, bata doongi*, bata deta*,
     bata deti*, batata hu*, batata hoo*, batati hu*, batati hoo*, btata hu*, btati hu*, bataunga*, bataungi*, bataoonga*, bataoongi*, btaunga*, btaungi*, abhi pakka nahi*,
     abhi confirm nahi*, abhi pata nahi*, abhi nahi pata*, abhi tay nahi*, abhi sure nahi*, abhi sure nhi*, sure nahi hu*, sure nahi hoo*, sure nhi hu*, puchna padega*, poochna padega*, sochna padega*, dekhte hai*, dekhta hu*, dekhta hoo*, dekhti hu*, dekhti hoo*,
     बाद में बताऊं*, बाद में बताता*, बाद में बताती*, बाद में बता दू*, कल बताऊं*, कल बताता*, कल बताती*, कल बता दू*, शाम को बताऊं*, शाम को बताता*, शाम को बताती*, शाम तक बता*,
     थोड़ी देर में बता*, पूछ के बता*, पूछ कर बता*, पूछकर बता*, पूछके बता*, देख के बता*, देख कर बता*, देखकर बता*, देखके बता*, सोच के बता*, सोच कर बता*, सोचकर बता*, सोचके बता*,
     बता दूंगा*, बता दूंगी*, बता देता*, बता देती*, बताता हू*, बताता हु*, बताती हू*, बताती हु*, बताऊंगा*, बताऊंगी*, अभी पक्का नहीं*, अभी पता नहीं*, अभी तय नहीं*,
     पूछना पड़ेगा*, पूछना होगा*, सोचना पड़ेगा*, देखते हैं*, देखता हू*, देखती हू*,
     அப்புறம் சொல்ற*, அப்புறம் சொல்லுற*, அப்புறமா சொல்ற*, அப்பறம் சொல்ற*, பிறகு சொல்ற*, பின்னாடி சொல்ற*, நாளைக்கு சொல்ற*, சாயங்காலம் சொல்ற*, கேட்டு சொல்ற*, கேட்டுட்டு சொல்ற*,
     பார்த்து சொல்ற*, பாத்து சொல்ற*, பார்த்துட்டு சொல்ற*, பாத்துட்டு சொல்ற*, யோசிச்சு சொல்ற*, யோசிச்சிட்டு சொல்ற*, யோசித்து சொல்*, சொல்றேன்*, சொல்கிறேன்*, சொல்லுறேன்*, சொல்லறேன்*, சொல்றோம்*,
     உறுதியா தெரியல*, உறுதியாக தெரியவில்லை*, உறுதியா சொல்ல முடிய*, இன்னும் உறுதி*, யோசிக்கணும்*, கேக்கணும்*, கேட்கணும்*, இன்னும் முடிவு பண்ண*, இன்னும் முடிவு செய்ய*, இன்னும் தெரியல*, இன்னும் தெரியவில்லை*,
     apram solr*, aprm solr*, appuram solr*, appurama solr*, kettu solr*, ketu solr*, kettutu solr*, pathu solr*, paathu solr*, yosichu solr*, naalaikku solr*, nalaiku solr*,
     nalaikku solr*, solren*, sollren*, solluren*, solrom*, innum mudivu*, innum theriyala*`,
  ],
  [
    "wrong_number", // Not "wrong number of items", and not "the house number is wrong".
    `wrong number, this is a wrong number, you have the wrong number, you have a wrong number, wrong no,
     galat number hai, galat number*, galt number*, wrong number hai*, गलत नंबर*, गलत नम्बर*, रॉन्ग नंबर*, रांग नंबर*,
     ராங் நம்பர்*, ராங்க் நம்பர்*, ராங் நம்பரு*, தப்பான நம்பர்*, தவறான எண்*, thappana number*, wrong number nga*, wrong number pa*`,
  ],
  [
    "abuse", // The brand "Bewakoof" is one of our customers, so that word is not on this list.
    `stop wasting my time, stop wasting*, wasting my time, waste of time, go to hell, get lost, shut up, useless*, idiot*,
     stupid*, pathetic*, worst*, rubbish*, nonsense*, garbage*, disgusting*, shameless*, liar, liars, bloody, fuck*, shit, shitt, shits, shitty, bullshit*,
     bastard*, asshole*, damn, damnn, damned, dammit, torture*, waste company*, waste fellow*, टॉर्चर*, டார்ச்சர்*,
     dimaag mat kha*, dimag mat kha*, dimaag kharab mat*, dimag kharab mat*, dimaag kharab*,
     dimag kharab*, chup raho*, chup karo*, chup ho ja*, chup baith*, chup reh*, pagal ho kya, pagal, pagall, pagalo, pagalon, pagalpan, baar baar message kyun,
     baar baar message*, bar bar message*, baar baar msg*, bar bar msg*, pareshan mat*, bakwas*, bakwaas*, bekaar*, bekar*,
     ${pairs("im done with, i am done with", "you, you people, you guys, this, this company, your company, your service, all this")},
     chor ho*, chor hai*, chor log*, sab chor*, chor sab*, chor company*, chor saal*, thief, thieves, crooks, cheater*, cheats, looters, lootere*, lutere*, loot rahe*, loot machi*,
     dhokebaaz*, dhokebaj*, besharam*, besharm*, sharam nahi*, sharm nahi*, sharam karo*, sharm karo*, sharam aani*, sharm aani*, shame on*, clowns, morons, fools, losers,
     faltu*, ghatiya*, nikamm*, kutte ke*, kutte ki*, gadhe ho*, gadhe ke*, kamine, kaminey, kamino, kameene, kameeney, kameeno, harami*, saale, chutiy*, madarchod*, bhenchod*, behenchod*,
     चोर*, लुटेर*, लूट रहे*, ठग*, धोखेबाज*, बेशर्म*, बेशरम*, शर्म नहीं*, शर्म नही*, शर्म करो*, शर्म आनी*, शर्म कर*, परेशान मत*, तंग मत*, दिमाग मत*, दिमाग खराब मत*, दिमाग खराब*, चुप रहो*, चुप करो*, चुप हो जा*, चुप बैठ*, बेकार*, बकवास*, पागल*, घटिया*, बेवकूफ*, निकम्म*, फालतू*, गधे हो*, गधे के*, कुत्ते के*, कुत्ते की*, कमीन*, हरामी*, साले,
     ${pairs("தொல்லை, தொல்ல, உயிரை, உயிர", "செய்யாதீ*, பண்ணாதீ*, கொடுக்காதீ*, குடுக்காதீ*, வாங்காதீ*")}, தொல்லை*, எரிச்சல் பண்ணா*, எரிச்சல்*, திருட*, திருட்டு*, ஏமாத்து*, ஏமாத்துற*, ஏமாற்று*,
     ${pairs("வெட்கமா, வெட்கமே, வெட்கம், வெக்கமா, வெக்கமே, வெக்கம், vetkama, vekkama, vekame", "இல்ல*, illa*, illaya*")}, thirudan*, thiruda*, thiruttu*, emathu*, yemathu*, yemaathu*, வாயை மூடு*, பயனற்ற*, முட்டாள்*, மோசம்*, மோசமா*, மோசமான*, கேவலம்*, கேவலமா*, பைத்திய*, அறிவில்ல*, லூசு*, லூசா*, loosu*, loosa,
     ${pairs("அறிவு, அறிவே, புத்தி, மூளை, arivu, buddhi, moolai", "இருக்கா*, இல்ல*, irukka*, illa*")}, வேஸ்ட்*`,
  ],
  [
    "discount", // "Fees wapas nahi milegi?" is about money, and must be read before "wapas nahi", which keeps the parcel.
    `${pairs("fee, fees, charge, charges, paise, paisa", "wapas*, wapis*, vapas*, vapis*, maaf*, maf*")}, ${pairs("फीस, चार्ज, शुल्क, पैसे, पैसा", "वापस*, लौटा*, माफ*")}`,
  ],
  [
    "deliver", // "Do not cancel" and "don't send it back" must be read before "cancel" and "send it back".
    `${pairs(
      `dont, do not, never, dont want to, do not want to, no need to, never asked to, never asked you to, didnt ask to, did not ask to, didnt ask you to, did not ask you to,
       never said, never said to, didnt say, didnt say to, did not say, did not say to`,
      "cancel*, return*, send it back*, send this back*, send back*, send the parcel back*, send my parcel back*, send my order back*, take it back*, take this back*, take back*",
    )},
     ${pairs("never asked for, didnt ask for, did not ask for, stop, hold, cancel", "return*, the return*, a return*, this return*")}, no return please*, no return needed*, no return required*, no returns,
     chahiye nahi to, chahiye nahi toh, chahiye nhi to, चाहिए नहीं तो,
     not cancel*, not return*, did not refuse*, didnt refuse*, never refused*, not refused*, did not reject*, didnt reject*, did not cancel*, didnt cancel*,
     ${pairs(
       "cancel, return, wapas, wapis, vapas, vapis, कैंसिल, कैंसल, रद्द, वापस, रिटर्न",
       "mat*, nahi*, nahin*, nhi*, na kar*, na bhej*, na le*, मत*, नहीं*, नही*, ना कर*, ना भेज*, ना ले*, न कर*, न भेज*, न ले*",
     )},
     ${pairs("return, return ko, return pe, रिटर्न, रिटर्न को, रिटर्न पर, वापसी", "cancel*, rok*, band kar*, कैंसिल*, रोक*, बंद कर*")},
     ${pairs("mat, na, मत, ना, न", "lauta*, लौटा*")}, ${pairs("lautana, lautao, लौटाना, लौटाओ", "mat*, nahi*, nhi*, मत*, नहीं*, नही*")}, mana nahi*, mana nhi*, refuse nahi*, refuse nhi*, मना नहीं*, मना नही*,
     ${pairs(
       "கேன்சல், ரத்து, ரிட்டர்ன், ரிட்டன், திருப்பி, திரும்ப, cancel, return, thiruppi, thirupi, thirumba",
       `வேண்டாம்*, வேணாம்*, பண்ணாதீ*, செய்யாதீ*, அனுப்பாதீ*, எடுக்காதீ*, பண்ண வேண்டாம்*, பண்ண வேணாம்*, செய்ய வேண்டாம்*, அனுப்ப வேண்டாம்*, அனுப்ப வேணாம்*, எடுக்க வேண்டாம்*, எடுக்க வேணாம்*,
        vendam*, vendaam*, venam*, venaam*, pannath*, pannadh*, panath*, panadh*, anuppath*, anuppadh*, anupath*, anupadh*, panna vendam*, panna venam*, anuppa vendam*, anuppa venam*, anupa vendam*, anupa venam*`,
     )}, மறுக்கவில்லை*`,
  ],
  [
    "discount",
    `discount*, percent off, percent*, परसेंट*, प्रतिशत*, சதவீத*, பர்சென்ட்*, rupees off, rs off, rupaye off, off do, make it free, give it free, free of cost, free mein*, free me,
     free do*, rupees less, rs less, rupaye kam*, rupaye kam karo*, rs kam*, cashback*, cash back, coupon*, promo code, any offer*, some offer*, koi offer*, refund*,
     money back, compensation*, compensate*, for free, free delivery, muft, reduce the price, lower the price, reduce price,
     less price, price kam*, kam karo price, kam karo, kam kar do, kam kardo, kam kijiye, sasta*, paise wapas*, paisa wapas*,
     paise wapis*, paise vapas*, paise lauta*, paise return*, fee back, fees back, charge back, charges back, waive*,
     छूट*, डिस्काउंट*, रिफंड*, रीफंड*, कैशबैक*, कूपन*, पैसे वापस*, पैसा वापस*, पैसे लौटा*, मुफ्त*, दाम कम*, कीमत कम*, रुपये कम*, रुपए कम*, फ्री*, कम कर दो,
     कम कर दीजिए, कम करो, सस्ता*,
     தள்ளுபடி*, டிஸ்கவுண்ட்*, ரீஃபண்ட்*, ரீபண்ட்*, கேஷ்பேக்*, கூப்பன்*, ${pairs("பணத்தை, பணத்தைத், பணம், காசை, காசைத், கட்டணத்தை, கட்டணத்தைத், கட்டணம், சார்ஜ், சார்ஜை, ஃபீஸ், ஃபீஸை", "திருப்பி*, திரும்ப*")},
     இலவச*, குறைத்தால்*, குறைங்க*, குறைக்க*, விலை குறை*, விலையை குறை*, விலையைக் குறை*`,
  ],
  [
    "off_topic",
    `cricket*, score*, match*, ipl, world cup, movie*, film*, song*, weather*, rain, rains, raining, rainy, joke*, news, gold rate*, gold price*, petrol price*, share market*, recommend*, suggest*,
     good phone, best phone, election*, who won, poem*, recipe*, homework, accha phone*, acha phone*, kaun jeeta*, kaun jita*,
     mausam*, barish*, baarish*, gaana*, chutkula*,
     मैच*, स्कोर*, क्रिकेट*, मौसम*, बारिश*, फिल्म*, गाना*, चुटकुला*, कौन जीता*,
     மேட்ச்*, ஸ்கோர்*, கிரிக்கெட்*, வானிலை*, மழை*, பாட்டு*, ஜோக்*, யார் ஜெயி*, ஜெயித்த*, ஜெயிச்ச*`,
  ],
  [
    "pay_online", // The cash in "by card instead of cash" and "COD hata do" is what they do not want.
    `${pairs("instead of, rather than, in place of, not", "cash, the cash, cod, paying cash, paying by cash, paying in cash, cash on delivery")},
     change cod, change the cod, change from cod, change from cash, remove cod, remove the cod, from cod to*, from cash to*, cod to*, cash to online*, cash to prepaid*, dont want cod, do not want cod, no cod,
     ${pairs("cash, cod, nakad, cash on delivery", "ki jagah*, ke jagah*, ke badle*, ke bajay*, hata*, nahi dena*, nahi karna*, se online*, ko online*")}, cod nahi chahiye*, cod nhi chahiye*,
     ${pairs("नकद, कैश, सीओडी, कैश ऑन डिलीवरी", "की जगह*, के बदले*, के बजाय*, हटा*, नहीं देना*, नहीं करना*")}, सीओडी नहीं चाहिए*,
     ${pairs("கேஷ், கேஷுக்கு, பணத்துக்கு, காசுக்கு, ரொக்கத்துக்கு, cash, cashku, cod", "பதிலா*, வேண்டாம்*, வேணாம்*, badhil*, bathil*, vendam*, venam*")}`,
  ],
  [
    "pay_cash",
    `${pairs("instead of, rather than, in place of, not", "online, the online, upi, card, paying online, online payment")}, ${pairs("online, upi, card, online payment", "ki jagah*, ke jagah*, ke badle*, ke bajay*")},
     ${pairs("ऑनलाइन, यूपीआई, कार्ड", "की जगह*, के बदले*, के बजाय*")}, ${pairs("ஆன்லைனுக்கு, ஆன்லைன், யுபிஐக்கு, கார்டுக்கு", "பதிலா*")}`,
  ],
  [
    "no_cash",
    `did not have cash, didnt have cash, dont have cash, do not have cash, not have cash, dont keep cash, dont carry cash, do not keep cash, do not carry cash, have no cash, had no cash, no cash,
     without cash, cash was not ready, cash not ready, not enough cash, cash not available, dont want to pay cash,
     dont want to pay in cash, dont have money, did not have money, didnt have money, dont have the money, no money,
     ${pairs("dont have, do not have, didnt have, did not have, dont keep, havent got, have not got, not have, out of, ran out of, short of", "the cash, any cash, enough cash, much cash, that much cash, cash, enough money, any money, that much money")},
     ${pairs("cash, nakad", "bhi nahi*, bhi nhi*, bhi nahin*, abhi nahi*, abhi nhi*, to nahi*, toh nahi*, hi nahi*, hi nhi*, ready nahi*, ready nhi*, available nahi*, pass nahi*, paas nahi*, ghar pe nahi*, ghar par nahi*")},
     ${pairs("paise, paisa, paisey, itne paise, itna paisa", "bhi nahi hai*, bhi nhi hai*, abhi nahi hai*, to nahi hai*, toh nahi hai*, hi nahi hai*, ghar pe nahi hai*, paas nahi hai*")},
     ${pairs("nahi hai, nhi hai, nahin hai, nahi he", "cash, cash abhi, paise, itne paise, itna cash")},
     ${pairs("नकद, नकदी, कैश, पैसे, पैसा", "भी नहीं*, अभी नहीं*, तो नहीं*, ही नहीं*, पास नहीं*, तैयार नहीं*, घर पर नहीं*, घर पे नहीं*")}, नहीं है कैश, नहीं है नकद, नहीं हैं पैसे,
     ${pairs("கேஷ், காசு, பணம், ரொக்கம், cash, kaasu, kasu, panam", "கூட இல்ல*, இப்போ இல்ல*, இப்ப இல்ல*, இப்போது இல்ல*, ரெடியா இல்ல*, தயாரா இல்ல*, வீட்டில் இல்ல*, வீட்டுல இல்ல*, வீட்ல இல்ல*, கையில் இல்ல*, கையில இல்ல*, கைல இல்ல*, illa*, ippo illa*, kaila illa*, kaiyila illa*, veetla illa*")},
     cash nahi*, cash nhi*, cash nahin*, paise nahi hai*, paise nahi tha*, paise nahi the*, paise nhi*, paisa nahi*, nakad nahi*,
     नकद नहीं*, नकदी नहीं*, कैश नहीं*, पैसे नहीं*, पैसा नहीं*, பணம் இல்ல*, காசு இல்ல*, கேஷ் இல்ல*, ரொக்கம் இல்ல*,
     no change with*, dont have change*, do not have change*, have no change*, change nahi hai*, change nhi hai*, chutta nahi*, chutte nahi*, chhutta nahi*,
     chhutte nahi*, khulla nahi*, khulle nahi*, चेंज नहीं*, छुट्टा नहीं*, छुट्टे नहीं*, खुल्ले नहीं*, சில்லறை இல்ல*, சில்லற இல்ல*, chillara illa*`,
  ],
  [
    "pay_cash",
    `pay cash, pay by cash, pay in cash, pay with cash, pay the cash, cash payment, by cash, in cash,
     cash ready, cash is ready, have cash, have the cash, keep cash, keep the cash, arrange cash, cash only, only cash,
     no link please, no links, no links please, ${pairs("dont trust, dont click, dont click on, dont open, dont want, do not trust, do not click, do not open, do not want, never click, never open", "link, links, a link, any link, any links, the link, these links, such links, payment links")},
     link nahi chahiye*, link nhi chahiye*, link mat bhej*, link nahi bhej*, लिंक नहीं चाहिए*, लिंक मत भेज*, லிங்க் வேண்டாம்*, லிங்க் வேணாம்*, link vendam*, link venam*,
     online nahi*, online nhi*, online payment nahi*, upi nahi*, upi nhi*, cash hi*, cash ok*, cash theek*, cash chalega*, is cash ok*, cash de*, cash dunga, cash dungi,
     cash doonga, cash se*, cash mein, cash rakh*, ऑनलाइन नहीं*, यूपीआई नहीं*, ${pairs("नकद, नकदी, कैश", "ही*, से*, में, दूंगा*, दूंगी*, दे*, रख*, ठीक*")},
     ஆன்லைன் வேண்டாம், ஆன்லைன் முடியாது, ஆன்லைனில் முடியாது, யுபிஐ இல்லை, ${pairs("கேஷ், கேஷா, ரொக்கம், ரொக்கமா, ரொக்கமாக", "தரேன்*, தர்றேன்*, தருகிறேன்*, தருவேன்*, கொடு*, குடு*, தான்*")}, காசு கொடு*, காசு தர*, பணமாக*`,
  ],
  [
    "cash", // Only the word. "It is COD, but I want to pay online" is a wish to pay online.
    `cash on delivery, cod, cash, nakad*, नकद*, कैश*, सीओडी*, கேஷ்*, ரொக்க*`,
  ],
  [
    "question", // Not the link to pay with.
    `${pairs("tracking, track, live tracking, live location, ट्रैकिंग, டிராக்கிங்", "link*, ka link*, लिंक*, का लिंक*, லிங்க்*")}, link to track*`,
  ],
  [
    "pay_online",
    `pay online instead, online payment ka link*, online payment*, online pay kar sakta*, online pay kar sakti*, online pay*,
     pay online, paying online, pay by upi, pay via upi, pay with upi, pay through upi, send me a upi link, send upi link, a upi link,
     upi link bhej*, upi link send*, upi link, upi*, send me the payment link, payment link bhej*, payment link*, pay link,
     send the link, send me the link, send link, link bhej do, link bhej*, link send*, link de*, link, links, gpay*, google pay, g pay, phonepe*,
     paytm*, bhim, net banking, netbanking, credit card*, debit card*, pay by card, by card, card payment, card se*, prepaid*,
     pay in advance, advance payment, will pay now, pay now, pay right now, pay karta*, pay karti*, pay kar*, online*,
     यूपीआई से पैसे दे*, यूपीआई*, यू पी आई, ऑनलाइन भुगतान कर सक*, ऑनलाइन भुगतान*, ऑनलाइन पेमेंट*, ऑनलाइन*, पेमेंट लिंक भेज*,
     पेमेंट लिंक*, पेमेंट कर*, भुगतान कर*, लिंक भेज*, लिंक दे*, लिंक*, गूगल पे*, जीपे*, फोनपे*, पेटीएम*, कार्ड से*, प्रीपेड*,
     ஆன்லைனில் செலுத்த*, ஆன்லைன*, லிங்க் மூலம்*, லிங்க்ல*, லிங்கில*, லிங்க் குடு*, லிங்க் கொடு*, யுபிஐ லிங்க் அனுப்பு*, யுபிஐ*, யூபிஐ*, ஜிபே பண்ண*, ஜிபே*, கூகுள் பே*, போன்பே*, ஃபோன்பே*,
     பேடிஎம்*, பேமெண்ட் லிங்க்*, லிங்க் அனுப்பு*, லிங்க்*, கார்டு*, கார்டில்*, ப்ரீபெய்ட்*`,
  ],
  [
    "return",
    `never ordered*, didnt order*, did not order*, havent ordered*, have not ordered*, havent placed*, have not placed*,
     never placed*, didnt make*, did not make*, not ordered*, didnt place*, did not place*,
     not my order, not mine, wrong person, dont want*, do not want*, dont need*, do not need*, not want*, no longer want*,
     no longer need*, not needed*, not required, not interested*, already bought*, rto,
     ${pairs("bought, bought it, bought one, already bought it, already bought one, purchased it, already purchased it, already got it, got it, got one", "elsewhere, somewhere else, from somewhere else, from another shop, from a shop, locally, offline")},
     stop the delivery, stop delivery, stop the order, stop my order, stop this order, dont deliver*, do not deliver*,
     cancel*, return*, send it back, send this back, send back, take it back, take this back, take back, reject*, refuse*,
     mera order nahi*, mera nahi hai*, mera parcel nahi*, order hi nahi ki*, order nahi ki*, order nhi ki*, order hi nhi ki*, order nahin ki*, nahi mangwa*, nahi manga*, nhi manga*,
     nahi chahiye*, nahi chaiye*, nahi chahie*, nhi chahiye*, nhi chaiye*, nahin chahiye*, nahi lena*, nhi lena*, nahi lunga*,
     nahi lungi*, nahi loonga*, mat bhejo*, mat bhejna*, mat lana*, zaroorat nahi*, jarurat nahi*, jaroorat nahi*,
     nahi rakhna*, lena nahi*, lena hi nahi*, chahiye nahi*, chahiye hi nahi*, interest nahi*, interested nahi*,
     ${pairs("kahin aur se, kahi aur se, kahin aur, dusri jagah se, doosri jagah se", "khareed*, kharid*, le liya*, le li*, mangwa liya*, manga liya*")},
     wapas le jao, wapis le jao, vapas le jao, wapas*, wapis*, vapas*, vapis*, lauta*,
     ऑर्डर मेरा नहीं*, मेरा ऑर्डर नहीं*, मेरा नहीं है*, ऑर्डर नहीं किया*, ऑर्डर ही नहीं*, ऑर्डर नहीं*, नहीं मंगा*, नहीं मंगवा*, नहीं चाहिए*, नहीं लेना*, नहीं लूंगा*, नहीं लूंगी*, जरूरत नहीं*,
     नहीं रखना*, लेना नहीं*, लेना ही नहीं*, चाहिए नहीं*, चाहिए ही नहीं*, ${pairs("कहीं और से, कहीं और, दूसरी जगह से", "खरीद*, ले लिया*, ले ली*, मंगवा लिया*, मंगा लिया*")},
     मत भेजो*, मत भेजिए*, मत लाओ*, वापस ले जाइए, वापस ले जाओ, वापस*, रद्द*, कैंसिल*, कैंसल*, लौटा*, रिटर्न*,
     என் ஆர்டர் இல்லை*, என்னுடைய ஆர்டர் இல்லை*, என்னோட ஆர்டர் இல்ல*, என்னுடையது இல்லை*,
     ஆர்டர் செய்யவில்லை*, ஆர்டர் செய்யல*, ஆர்டர் பண்ணவில்லை*, ஆர்டர் பண்ணல*, ஆர்டர் போடல*, தேவையில்லை*, தேவை இல்லை, வேண்டாம்*,
     வேணாம்*, ரத்து*, கேன்சல்*, ${pairs("திருப்பி, திரும்ப, thiruppi, thirupi, thirumba", "அனுப்பு*, அனுப்பி*, எடு*, anuppu*, anuppi*, anupu*, anupi*")},
     ${pairs("வேற இடத்தில், வேற இடத்துல, வேற எடத்துல, வேறு இடத்தில், வேற கடையில, வேற கடையில், வெளியே, வெளியில, vera idathula, vera kadaila", "வாங்கி*, vaangi*, vangi*")},
     ரிட்டர்ன்*, ரிட்டன்*, venam*, venaam*, vendam*, vendaam*, venda`,
  ],
  [
    "question", // "Not received" must be read before "received".
    `not received*, havent received*, did not receive*, didnt receive*, never received*, didnt get*, never arrived*, hasnt arrived*, has not arrived*, didnt arrive*, did not arrive*,
     ${pairs("not got, havent got, never got", "the parcel, my parcel, the order, my order, the package, my package, it yet")},
     nahi mila*, nhi mila*, नहीं मिला*, கிடைக்கவில்லை*, கிடைக்கல*,
     ${pairs("parcel, order, saaman, abhi tak", "nahi aaya*, nahi aya*, nhi aaya*, nhi aya*")}, ${pairs("पार्सल, ऑर्डर, सामान, अभी तक", "नहीं आया*, नही आया*")}, ${pairs("பார்சல், ஆர்டர், இன்னும்", "வரல*, வரவில்லை*, வரலை*")}`,
  ],
  [
    "received",
    `already received*, received*, got it already, already got*, already delivered*, it was delivered, was already delivered, has been delivered, already been delivered, got delivered*,
     deliver ho gaya*, deliver ho chuka*, delivery ho gayi*, डिलीवर हो गया*, डिलीवर हो चुका*, डिलीवरी हो गई*, டெலிவரி ஆயிடுச்சு*, டெலிவரி ஆகிடுச்சு*, got the parcel, got my parcel, got the order,
     got my order, got the package, got my package, mil gaya*, mil gayi*, mil chuka*, parcel aa gaya*,
     मिल गया*, मिल गई*, मिल चुका*, पार्सल आ गया*,
     கிடைத்துவிட்டது*, கிடைத்து விட்டது*, கிடைச்சுடுச்சு*, கிடைச்சிருச்சு*, கிடைத்தது*, வந்துவிட்டது*, வந்துடுச்சு*`,
  ],
  [
    "human", // "Call me before you come" is a delivery wish, not a call for help: see the next list.
    `someone call*, somebody call*, give me a call, call me back, call back, talk to*, speak to*, speak with*, real person,
     human*, customer care, customer support, customer service, support number, contact number, phone number, helpline*,
     manager*, supervisor*, need help, help me, help, complaint*, complain, complaining,
     rude, rudely, misbehav*, bad behavio*, extra money, extra charge*, asked for money, asked for extra*, asking for money, asking for extra*,
     badtameez*, batameez*, badtamiz*, extra paise*, extra paisa*, paise extra*, paise maang*, paise mang*,
     mujhe call*, call karo*, call kijiye*, call karwa*, call karao*, phone karo*, phone pe baat*, phone par baat*, kisi se baat*, insaan se*, insan se*, kisi insaan*, kisi insan*, kisi aadmi*, kisi bande*, kisi agent*, team se baat*,
     baat karao*, baat karwa*, baat karni*, baat karna*, madad*, shikayat*,
     मुझे कॉल*, कॉल करो*, कॉल कीजिए*, कॉल करवा*, फोन करो*, फोन कीजिए*, किसी से बात*, बात करा*, बात करनी*, बात करना*, मदद*, शिकायत*,
     इंसान से*, किसी इंसान*, किसी आदमी*, टीम से बात*, कस्टमर केयर*, मैनेजर*, बदतमीज*, एक्स्ट्रा पैसे*, पैसे मांग*,
     யாராவது கால்*, யாராவது போன்*, யாராவது*, கால் பண்ணு*, போன் பண்ணு*, ஃபோன் பண்ணு*, அழையுங்கள்*, பேச வேண்டும்*, பேசணும்*, பேசனும்*, பேச முடியுமா*, பேசலாமா*, ஆளோட பேச*, ஆள்கிட்ட பேச*, மனுஷங்க*, மனிதர்*,
     pesa mudiyuma*, pesalama*, pesanum*, aal kitta pesa*, aaloda pesa*,
     உதவி*, புகார்*, கஸ்டமர் கேர்*, மேனேஜர்*, மரியாதை இல்ல*, மரியாதையா இல்ல*, எக்ஸ்ட்ரா காசு*, எக்ஸ்ட்ரா பணம்*`,
  ],
  [
    "address_ok",
    `not wrong, nothing wrong, galat nahi*, गलत नहीं*, தவறு இல்ல*, தப்பு இல்ல*, same address, same pincode, wahi address, वही पता, वही एड्रेस,
     அதே முகவரி*, அதே அட்ரஸ்*, அதே பின்கோடு*, no change`,
  ],
  [
    "address_wrong", // "Correct my address" is no "correct".
    `${pairs("correct, fix, edit, update, modify", "my address*, the address*, this address*, my pincode*, the pincode*, my landmark*, the landmark*")},
     ${pairs("address, pincode, pata, पता, एड्रेस, அட்ரஸ்", "edit*, update*, fix*, correction*, अपडेट*, एडिट*, அப்டேட்*")},
     address is wrong, address was wrong, address wrong, wrong address, address is incorrect, incorrect address, address is not correct,
     address is incomplete, address has changed, address changed, change the address, change my address, change address,
     update my address, update the address, update address, new address, different address, another address, other address,
     office address, change location, change the location, different location, have shifted, has shifted, i shifted, we shifted,
     have moved, dont live there*, do not live there*, no longer live*, dont stay there*, house no is missing,
     house number is missing, house no missing, house number missing, house no was missing, house number was missing,
     flat number is missing, flat no is missing, pincode is wrong, pincode was wrong, pin code is wrong, wrong pincode,
     pincode is incorrect, landmark is missing, landmark is wrong,
     address galat*, galat address*, address change*, address badal*, naya address*, address adhura*, dusre address*, dusra address*,
     doosre address*, doosra address*, dusre pate*, dusra pata*, office ke address*, office wale address*, shift ho gay*, ghar badal*,
     wahan nahi reht*, waha nahi reht*, yahan nahi reht*, yaha nahi reht*, ghar ka number missing*,
     ghar ka number galat*, house number missing*, pincode galat*, pin code galat*, pin galat*, pata galat*, galat pata*,
     पता गलत*, गलत पता*, पता बदल*, नया पता*, पता अधूरा*, एड्रेस गलत*, एड्रेस बदल*, पिनकोड गलत*, पिन कोड गलत*, घर का नंबर गलत*,
     दूसरे पते*, दूसरा पता*, दूसरे एड्रेस*, दूसरा एड्रेस*, ऑफिस के पते*, ऑफिस के एड्रेस*, ऑफिस वाले पते*, शिफ्ट हो*, घर बदल*, वहां नहीं रहत*, यहां नहीं रहत*,
     முகவரி தவறு*, முகவரி தப்பு*, முகவரி சரியில்லை*, தவறான முகவரி*, முகவரி மாற்ற*, முகவரியை மாற்ற*, புதிய முகவரி*, அட்ரஸ் தப்பு*,
     அட்ரஸ் தவறு*, அட்ரஸ் மாற்ற*, பின்கோடு தவறு*, பின்கோடு தப்பு*, வேற அட்ரஸ்*, வேறு அட்ரஸ்*, வேற முகவரி*, வேறு முகவரி*, ஆபீஸ் அட்ரஸ்*,
     ஆபிஸ் அட்ரஸ்*, வீடு மாறி*, வீடு மாத்தி*, வீட்டை மாத்தி*, ஷிப்ட் ஆ*, ஷிஃப்ட் ஆ*`,
  ],
];

/** Read after the day and the slot have been taken out, because "nahi" in "kal nahi" belongs to "kal". */
export const REST_OF_MEANINGS: [Say | "ignore" | "fine" | "unsure", string][] = [
  [
    "deliver",
    `call me before*, call before*, call me when*, aane se pehle call*, pehle call*, call karke aana, आने से पहले*,
     வரும் முன்*, வருவதற்கு முன்*,
     book it, book that, book this, book the slot, book this slot, schedule it, schedule that, schedule this, schedule the delivery, reschedule*,
     i want it, want it, want this, want my*, want the*, i want, need it, need my*, need this, send it again, send it, send my*,
     send the*, please send, redeliver*, deliver it, deliver my*, deliver the*, deliver again, deliver*, bring it*, bring my*,
     come again, come back, come, try again, will take it, will accept*, accept*, give it to*,
     chahiye*, chaiye*, chahie*, bhej do*, bhej de*, bhejo*, bhejna*, bhej*, aa jao*, aa jana*, aa jaana*, aajao*, aajana*, aao, aana,
     aaiye, aa sakte*, le aao*, le aana*, le lunga*, le lungi*, le loonga*, lunga*, lungi*, loonga*,
     चाहिए*, भेज दो*, भेज दीजिए*, भेज देना*, भेजिए*, भेजो*, भेजना*, भेज*, आ जाओ*, आ जाइए*, आ जाना*, आइए*, आओ, आना, ले आओ*, ले लूंगा*,
     ले लूंगी*, लूंगा*, लूंगी*, डिलीवर*, डिलीवरी कर*,
     आ सकते*, आ सकता*, आ सकती*, आ सकोगे*, आ पाओगे*, आ पाएंगे*, ला सकते*, வர முடியுமா*, வரமுடியுமா*, வர முடியும்*, வர இயலுமா*, வருவீங்களா*, வருவீர்களா*,
     கொண்டு வர முடியுமா*, கொண்டு வரலாம்*, கொண்டு வரவும்*, கொண்டு வருவீங்களா*, vara mudiyuma*, varamudiyuma*, varuveengala*, varuvingala*,
     வேண்டும்*, வேணும்*, வாருங்கள்*, வாங்க, வாங்கள், வரலாம்*, வரவும்*, வர சொல்லுங்க*, அனுப்புங்கள்*, அனுப்புங்க*, அனுப்பவும்*, அனுப்பு*,
     கொண்டு வா*, கொண்டுவா*, டெலிவரி செய்*, டெலிவரி பண்ணு*, வாங்குகிறேன்*, வாங்குறேன்*, வாங்கிக்கிறேன்*, வாங்கிக்கறேன்*, வாங்கிக்கொள்கிறேன்*, எடுத்துக்கொள்கிறேன்*, எடுத்துக்கிறேன்*, எடுத்துக்கறேன்*,
     வாங்கிக்கலாம்*, ${pairs("வாங்க, வாங்கிக்க, எடுத்துக்க", "முடியும்*")},
     vaanga*, vanga*, anuppunga*, venum*, vendum*`,
  ],
  [
    "question",
    `who is this, who are you, who is it, whos this, who r u, which company, what company, what is this, whats this, what is it,
     what did i order, what i ordered, what is my*, whats my*, whats in*, what is in*, what order, which order, which parcel, what parcel, which item, what item, which product,
     what product, order details, where is*, wheres*, where are*, when will*, when is*, tracking*, track*, status*, how much*,
     how many*, how long*, how soon*, what time*, amount*, price, prices, cost, costs, costing, is this real, is this genuine, scam*, fraud*, fake*, spam*, genuine*, why*,
     फ्रॉड*, स्कैम*, फर्जी*, ஃப்ராட*, ஃப்ராடு*, பிராடு*, மோசடி*,
     neenga yaar*, yaar nee*, yaar idhu*, idhu yaar*, yaar pes*, aap kaun*, tum kaun*, kaun bol*, kaun hai*, kaun ho*, kaun, kon, konsa*, konsi*, kaunsa*, kaunsi*, kaunse*, kya order*, kis cheez*, kya hai ye*, mera order kya*, order kya hai*, kitna*,
     kitne*, kitni*, kahan, kahaan, kaha, kidhar*, kab aa*, kab mil*, kab tak*, kab, kyun, kyu, kyon, kyo,
     कौन*, कौनसा*, क्या ऑर्डर*, यह क्या है*, ये क्या है*, मेरा ऑर्डर क्या*, ऑर्डर क्या है*, कितना*, कितने*, कितनी*, कहां*, कब*, क्यों*,
     யார்*, எந்த ஆர்டர்*, என்ன ஆர்டர்*, என்ன பார்சல்*, இது என்ன*, ஆர்டர் என்ன*, எவ்வளவு*, எவ்ளோ*, எங்கே*, எங்க, எப்போது*, எப்போ*, எப்ப, ஏன்*, yaaru*, evlo*`,
  ],
  [
    "not_yet", // Read after "2 days later".
    `later, later on, baad mein, baad me, baad mai, baad main, bad mein, bad me, बाद में, பிறகு, அப்புறம், அப்பறம், அப்புறமா, அப்புறமாக, apram, apro, aprm, appuram, appurama`,
  ],
  [
    "address_ok", // "The same": the address we have is right.
    `same as before*, same only, same hai*, same, wahi*, wohi*, वही*, அதேதான்*, அதே*`,
  ],
  [
    "change", // Something else than we offered, without saying what. "Yes, but ..." is not a plain yes.
    `${pairs("correct", "it*, this*, that*, them*, kar*, pann*, pan*")}, correction*, make it correct*, make it right*, make it proper*, edit it, edit this, update it, update this,
     करेक्ट कर*, ${pairs("கரெக்ட், கரெக்டா", "பண்*, செய்*")},
     changed my mind, change my mind, but, change*, something else*, another*, other day, other time, other slot, some other*, different*, instead of*, modify*, except*, unless*,
     lekin*, magar, badal, badaln*, badald*, badalw*, badali*, badalo, badlo*, dusra*, dusre*, doosra*, doosre*, koi aur*, kisi aur*, alag, alagg, kuch aur*,
     कुछ और*, लेकिन, मगर, बदल, बदलो, बदलना, बदलनी, बदलने, बदलवा*, बदलिए, बदलाव, बदलकर, बदलके, दूसर*, कोई और*, किसी और*, अलग, ஆனால், ஆனா, மாற்ற*,
     மாத்த, மாத்தணும்*, மாத்தனும்*, மாத்தலாம்*, மாத்தி*, மாத்து, மாத்துங்க*, வேற*, வேறு*`,
  ],
  [
    "no",
    `dont know*, do not know*, not sure*, no idea*, nahi pata*, pata nahi*, nahi maloom*, पता नहीं*, नहीं पता*, मालूम नहीं*, தெரியாது*, தெரியல*,
     ${pairs("wont be, will not be, nobody will be, no one will be, noone will be, nobody is, no one is, nobody", "home*, at home*, there*, available*, around*, in")},
     not correct*, not right*, not ok*, not fine*, not good*, not possible*, not suitable*, not convenient*, doesnt work*, does not work*, wont work*, doesnt suit*,
     does not suit*, wont suit*, incorrect*, suit nahi*,
     of course not, certainly not, definitely not, absolutely not, ${pairs("manzoor, manjoor, manzur, manjur, confirm, final, bilkul", "nahi*, nhi*")}, ${pairs("मंजूर, स्वीकार, सहमत, कन्फर्म, फाइनल, बिल्कुल", "नहीं*, नही*")},
     ${pairs("கன்ஃபார்ம், கன்பார்ம், கரெக்ட், கரெக்டா, சம்மதம்", "இல்ல*, இல்லை*")}, சம்மதமில்ல*, wrong*, cant, cannot*, no, ^n, nope, nah, not, dont, never,
     sahi nahi*, theek nahi*, thik nahi*, nahi ho*, galat*, nahi, nahii, nahin, nahinn, nahee, naheen, nhi*, nai, naa, na, mat,
     सही नहीं*, ठीक नहीं*, नहीं*, नही*, ना, मत, गलत*,
     சரியில்ல*, சரி இல்ல*, சரியா இல்ல*, சரியாக இல்ல*, சரியல்ல*, sariyilla*, sari illa*, sariya illa*, வசதியா இருக்காது*, வசதிப்படாது*, வசதி இல்ல*, வசதியில்ல*, முடியாது*, இல்லை*, இல்ல, தவறு*, தப்பு*, illai*, illa, 👎, ❌`,
  ],
  [
    "unsure", // "Put it right", or "ok, do it"? With a comma ("theek, kar do") it is clear, without one we ask again.
    `im done, i am done, ${pairs("theek, thik, sahi, ok, free", "ho to*")}, ${pairs("theek, thik, teek, sahi", "karo, kar do*, kardo*, kar dijiye*, kar dena*, kar dein*, kar den*, kariye*, karke*, karwa*")}, ${pairs("ठीक, सही", "करो, कर दो*, कर दीजिए*, कर दीजिये*, कर देना*, कर दें*, करिए*, कीजिए*, करके*, करवा*")},
     ${pairs("சரி, சரியா, சரியாக", "பண்ணு*, பண்ணி*, செய்யுங்*, செய்து*, செஞ்சு*")}, ${pairs("sari, seri, sariya, seriya", "pannu*, panunga*, panni*, seiyunga*, senju*")}, சரின்னா*, ஓகேன்னா*`,
  ],
  [
    "ignore", // There is a "right" or a "good" in them, but no yes.
    `right now, right away, right side*, right time, have a good day*, have a great day*, have a nice day*, good day, good time, good luck, good one, good product*, good service*, great service*, good job*, great job*`,
  ],
  [
    "yes",
    `yes, yess, yessir, yeah*, yep, yepp, yup, yupp, yea, ^y, sure, suree, surely, confirm, confirmm, confirmed, confirmd, confrm, confrmd, cnfrm, cnfm, conform, conformed, correct, correctt, correctly, absolutely, definitely, agreed, agree, go ahead, proceed*, of course, ofcourse, certainly, indeed, affirmative,
     ${pairs("haan, ha, haan ji, ji haan", "fix, fix hai, fix kar*, fix karo*")}, ${pairs("हां, हां जी, जी हां", "फिक्स, फिक्स है, फिक्स कर*")}, sure thing, do the needful*, please do the needful*, please do, do it, lets do it, lets do that, that is right, thats right, that is true, thats true, its true, crt, manzoor, manjoor, manzur, manjur, मंजूर, स्वीकार, सहमत,
     கன்ஃபார்ம்*, கன்பார்ம்*, கரெக்ட்*, கரெக்டா இருக்*, சம்மதம்*, ஒத்துக்கற*, ஒத்துக்கிற*,
     haan, haann, haa, ha, han, hn, hnn, hnji, haanji*, haanjee*, hanji*, ji haan, ji haa, ji ha, ji han, bilkul*, zaroor, zarur, jaroor, jarur, pakka, pakkaa, pakki,
     हां, हा, हांजी*, जी हां, बिल्कुल*, बिलकुल*, जरूर, पक्का, पक्की, कन्फर्म*, यस,
     confirm kar*, पुष्टि कर*, पक्का कर*, ${pairs("உறுதி", "செய்கிறேன்*, செய்றேன்*, செய்யறேன்*, செய்யுறேன்*, செய்யுங்க*, செய்யலாம்*, பண்றேன்*, பண்ணுறேன்*, பண்ணுங்க*, பண்ணலாம்*")}, உறுதிப்படுத்து*,
     ஆம், ஆமாம்*, ஆமா*, உறுதி*, நிச்சயம்*, நிச்சயமா*, கண்டிப்பா*, யெஸ்*, aama*, ama, amam, amaam, 👍, ✅`,
  ],
  [
    "fine", // A softer yes. Next to a day or a slot it only means "that one suits me".
    `ok, okk, okok, oki, okie, okies, okey*, okay*, okji, okda, okpa, okbhai, ^k, kk, right*, fine*, great, greatt, good, goodd, gud, perfect*, done*, works, sounds good, exactly, alright*, allright, all right, cool, noted, go for it, carry on, continue, you got it, got it right, thats it, that is it,
     thats the one, that is the one, as you said, as you say, final, final kar*, yahi, yehi, bas yahi*, bas yehi*, mast, badhiya, badiya, sahi bola*, sahi kaha*, ${pairs("aise hi, aisa hi, waise hi, waisa hi", "kar*")},
     aage badho, aage badhiye, aage badhe, aage badhen, aage badhein, यही, बस यही*, बढिया, मस्त, फाइनल, फाइनल कर*, ${pairs("ऐसा ही, ऐसे ही, वैसा ही, वैसे ही", "कर*")}, सही कहा*, सही बोला*, आगे बढो, आगे बढिए, आगे बढिये, आगे बढें, डन,
     பண்ணிடுங்க*, பண்ணிருங்க*, முடிச்சிடுங்க*, செஞ்சிடுங்க*, இதுதான், இதேதான், சூப்பர், பர்ஃபெக்ட்*, பர்பெக்ட்*, டன், idhu than, adhe than, sariya irukku*, sari nga, super,
     suits*, suit kar*, suitable, convenient, theek*, thik*, teek*, theak*, thk, sahi, sahii, accha, acchaa, acha, achaa, achha, achhaa, acchha, achcha, achchha, chalega*, chalo*, kar do, kardo, kar dijiye*, kar dena*, kar dein, kar den, karo, ji,
     ठीक*, सही, अच्छा, अच्छी, चलेगा*, कर दो, कर दीजिए*, कर दीजिये*, कर देना*, कर दें, करो, जी, ओके*,
     சரி, சரிங்க*, சரிப்பா*, சரிம்மா*, சரிமா, சரிடா, சரிதான்*, சரியா, சரியாக, சரியா இருக்*, சரியே, சரியானது*, வசதியா இருக்கும்*, வசதியாக இருக்கும்*, ஓகே*, ஓகெ*, நல்லது*, செய்யலாம்*, பண்ணலாம்*, அப்படியே செய்*, செய்யுங்கள்*, செய்யுங்க*, பண்ணுங்க*, பண்ணுங்கள்*,
     seri, serii, seringa*, seripa*, serida, seriya, seridhan*, sari, 👌`,
  ],
  [
    "thanks",
    `thank you so much, thank you very much, thanks a lot, many thanks, bahut shukriya*, bahut dhanyavaad*, bahut dhanyawad*, बहुत धन्यवाद*, बहुत शुक्रिया*, ரொம்ப நன்றி*, மிக்க நன்றி*, romba nandri*, romba thanks*, thanks*, thank you*, thank u*, thankyou*, thx, ty, tq, shukriya*, dhanyavaad*, dhanyawad*, dhanyavad*,
     धन्यवाद*, शुक्रिया*, நன்றி*, nandri*`,
  ],
  [
    "ignore", // Small words that carry no request.
    `bye, byee, bye bye, goodbye, good bye, tata, alvida, yaar, yar, यार, true, sounds, thatd, itd, ekdum, एकदम, meri taraf se, मेरी तरफ से, ho jayega*, ho jaayega*, हो जाएगा*, हो जायेगा*, உள்ளது, எல்லாம், எல்லாமே, nga, irukku, a, an, the, i, im, ill, id, ive, am, is, are, was, were, be, been, it, its, this, that, thats, these, those, to, of, in, on, at, by, for,
     from, with, and, or, so, then, as, me, my, mine, we, us, our, you, your, u, he, she, him, her, they, them, his, please,
     pls, plz, plss, kindly, sir, madam, maam, bro, brother, bhai, bhaiya, bhaiyya, didi, dear, hi, hello, hey, sorry, just, only, also,
     see you, see u, see ya, again, back, now, right now, here, there, will, would, can, could, should, shall, may, do, does, did, have, has, had, get, got, let,
     make, give, take, be at home, home, at home, available, actually, really, very, too, instead, anymore, any more, some, any, one, all,
     else, still, already, better, prefer, preferably, preferred, because, meantime, look, looks, seems, everything, details, time, timing, waqt, vaqt, day, date, slot, boss, address, pincode, landmark, free, order*, parcel*, package*, delivery*, item*, product*, courier*, works for me, for me,
     asap, soon, quickly, immediately, urgent*, u, ur, rather, about, what, whats, how, who, when, where,
     hai, hain, hoon, hu, hun, ho, tha, thi, the, thhe, ka, ki, ke, ko, se, pe, par, mein, me, mai, main, maine, mene, mera, meri, mere, mujhe,
     mujhko, hum, hume, humara, hamara, aap, aapka, aapko, tum, tumhara, ye, yeh, yah, wo, woh, vo, bhi, hi, to, toh, aur, ya, ab, abhi, jaldi,
     phir, pehle, kya, sir ji, kar, karna, karu, karun, karoon, do, de, dena, dijiye, hoga, hogi, raha, rahe, rahi, rahunga, rahungi,
     ghar, sakta, sakti, sakte, du, dun, dunga, dungi, doonga, doongi, denge, karunga, karungi, karenge, karke, krke, sab, log, hua, gaya, wala, wali, koi, ek, thoda,
     le, paunga, paungi, paunge, paaunga, paaungi, payenge, paayenge, payega, payegi, paayega, paayegi, paoge, hota, hoti, hote, uske baad, us ke baad, iske baad, after that, thereafter,
     arre, arrey, arey, dobara, dubara, baar, ise, isse, isko, iska, iski, iske, paas, tab, kyunki, kyonki, isliye, kripya, rahega, rahegi, rahenge, lagega, lagegi, pahunch*, aaye, aayega, aayegi,
     है, हैं, हूं, हू, हो, था, थी, थे, का, की, के, को, से, पे, पर, में, मै, मैं, मैंने, मेरा, मेरी, मेरे, मुझे, हम, हमें, हमारा, आप, आपका, आपको, तुम, यह, ये, वह, वो, भी, ही,
     तो, और, या, अब, अभी, जल्दी, फिर, पहले, क्या, कृपया, कर, करना, करूं, दे, दो, देना, दीजिए, होगा, रहा, रहे, रही, रहूंगा, रहूंगी, घर, सकता, सकती, सकते, सर,
     भाई, भैया, सब, एक, उस, उसी, वक्त, टाइम, समय, स्लॉट, ऑर्डर*, पार्सल*, डिलीवरी*, लोग, सॉरी, प्लीज, हैलो,
     ले, लेना, पाऊंगा, पाऊंगी, पाएंगे, पाएगा, पाएगी, पाओगे, होता, होती, होते, उसके बाद, इसके बाद, அதுக்கு அப்புறம், அதுக்கப்புறம், அதுக்கு பிறகு, அதன் பிறகு, veetla, veetula,
     अरे, दोबारा, दुबारा, बार, इस, इसे, इसको, इसका, इसकी, करके, पास, तब, क्योंकि, इसलिए, कोई, आए, आएं, दूंगा, दूंगी, देंगे, दें, करें, करूंगा, करूंगी, करेंगे, रहेगा, रहेगी, रहेंगे, लगेगा, लगेगी, पहुंच*,
     நேரம், டைம், ஸ்லாட், நான், என், எனக்கு, எங்கள், எங்க, நீங்கள், நீங்க, உங்கள், இது, இந்த, அது, அந்த, தயவுசெய்து, தயவு செய்து, இனி, இப்போது, இப்போ, உடனே,
     வீட்டில், வீட்டுல, இருப்பேன், இருக்கிறேன், மட்டும், தான், ஒரு, மற்றும், அப்படியே, கொஞ்சம், மீண்டும், திரும்ப, இதை, அதை, செய்துவிட்டேன், பண்ணிட்டேன், ஆர்டர*, பார்சல*, டெலிவரி*,
     சார், மேடம், அண்ணா, ப்ளீஸ், ஹலோ, தடவை, முறை, இதுதான், அதுதான், அப்போ, அப்ப, என்னோட, எங்களுக்கு, வீட்ல, இருக்கு, இருக்கும், இருக்கேன், இருப்போம்,
     பணம் கட்டிடுறேன், பணம் கட்டுறேன், பணம் கட்டிக்கிறேன், கட்டிடுறேன், கட்டிடறேன், கட்டிடுவேன், கட்டிக்கிறேன், கட்டிக்கறேன், கட்டுறேன், கட்டுகிறேன், கட்டுவேன், செலுத்துகிறேன், செலுத்துறேன், செலுத்துவேன், da, anna, enaku, enakku, pannunga, panunga, pannu`,
  ],
];

/**
 * "What should I confirm?", "is it correct", "theek hai kya", "சரியா?": in a part of the sentence that asks something,
 * a "correct" or an "ok" agrees to nothing.
 */
export const ASKING = {
  /** Anywhere in it. */
  words: `what, whats, how, who, whos, when, where, which, why, kya, kyaa, kaise, kaisa, kaisi, kaun, kisne, kab, kahan, kyun, kyu,
    क्या, कैसे, कैसा, कैसी, कौन, किसने, कब, कहां, क्यों, என்ன, எப்படி, யார், எப்போ, எப்போது, எப்ப, ஏன், enna, eppadi, eppo`,
  /** But these ask nothing: "that is what I want", "ok, when you come". */
  butNot: `${pairs("what", "i want*, i said, i need*, i asked*, i meant, you said, u said, you want, u want")}, ${pairs("when", "you, u, he, they, i, we, free, ready, coming, reaching, possible, available")}, how you like`,
  /** At the start of it. "Is it ok", but not "it is ok", and "do I confirm", but not "do it". */
  first: `${pairs("is, was, does, did, has, will, would, can, could, shall, should", "it, this, that, he, she, my, your, our, the, everything, all, there")},
    ${pairs("am, are, were, do, did, have, can, could, will, would, shall, should, may", "i, we, you, u, they")}, ${pairs("are, were", "the, my, your, these, those")}`,
  before: `please, pls, plz, hi, hello, hey, so, and, but, then, sorry, sir, madam, maam, bro, bhai`,
  /** At the end of it. */
  last: `சரியா, சரியாங்க, ஓகேயா, ஓகேவா, ஆமாவா, உறுதியா, கரெக்டா, இருக்கா, இல்லையா, சரிதானே, sariya, seriya, okaya, okva, okeva, irukka, iruka, illaya`,
};

/** What can be changed. The name of it is enough when we have asked "What should I change?", and so is "another time". */
export const TOPICS: [Say, string][] = [
  [
    "address_wrong",
    `address, adress, addres, pata, pincode, pin code, landmark, पता, एड्रेस, अड्रेस, पिनकोड, पिन कोड, लैंडमार्क, முகவரி*, அட்ரஸ்*, அட்ரெஸ்*, பின்கோடு*, பின் கோடு*, லேண்ட்மார்க்*`,
  ],
  [
    "change_when",
    `day, days, date, dates, time, times, timing, timings, slot, slots, din, tarikh, tareekh, samay, waqt, vaqt,
     दिन, समय, टाइम, तारीख, वक्त, स्लॉट, நாள்*, நாளு*, தேதி*, நேரம்*, நேரத்*, டைம்*, ஸ்லாட்*, neram, naal`,
  ],
  [
    "change_payment",
    `payment mode, payment method, payment type, mode of payment, payment ka tarika, payment, payments, भुगतान का तरीका, भुगतान, पेमेंट, पेमेन्ट,
     பணம் செலுத்தும் முறை*, பணம் செலுத்துவது*, கட்டணம்*, கட்டண முறை*, பேமெண்ட்*, பேமென்ட்*`,
  ],
];
export const MAY_STAND_NEXT_TO_A_TOPIC = `the, a, my, our, your, and, also, both, aur, और, மற்றும், only, just, please, pls, plz, kindly, sir, madam, maam, bhai, bhaiya, ji, hi, hello, mera, meri, sirf, bas,
  मेरा, मेरी, सिर्फ, बस, कृपया, प्लीज, जी, என், மட்டும், தயவுசெய்து, ப்ளீஸ், சார், மேடம்`;

const NEAR_MY_HOME = `near my house, near my home, near our house, near the house, near me, near us, near here, near by, nearby, close by, around here, around my house, around me, in this area, in our area`;
const PAAS_MEIN = `ghar ke paas, ghar ke pass, ghar ke aas paas, mere ghar ke paas, hamare ghar ke paas, paas mein, paas me, aas paas, aaspaas,
  घर के पास, मेरे घर के पास, हमारे घर के पास, पास में, आस पास, आसपास,
  வீட்டு பக்கத்துல, வீட்டு பக்கத்தில், வீட்டுக்கு பக்கத்துல, வீட்டுக்கு பக்கத்தில், வீட்டுக்கு அருகில், வீட்டின் அருகில், எங்க வீட்டு பக்கத்துல, என் வீட்டு பக்கத்துல, பக்கத்துல, பக்கத்தில், அருகில், pakkathula, veetu pakkathula`;
/** "Yahan koi nahi hai" is "nobody is here", so these count only next to the word "landmark". */
const HERE = `over here, yahan, yaha, yahan pe, idhar, यहां, इधर, இங்க, இங்கே, inga`;
const NAHI = `nahi*, nahin*, nhi*, नहीं*, नही*, இல்ல*, இல்லை*, கிடையாது*, illa, illai, illeenga, illainga, kidaiyathu*`;

/**
 * "There is no landmark near my house", "nothing nearby", "ghar ke paas koi landmark nahi hai". In English the "no" comes
 * first, in Hindi and Tamil it comes last. `around` may stand before or after it.
 */
export const NO_LANDMARK = {
  phrases: [
    { first: `nothing`, between: `is, there, really, special, famous, much, at all, as such`, last: NEAR_MY_HOME },
    {
      first: pairs(PAAS_MEIN, `kuch, कुछ, எதுவும், ஏதும், ஒண்ணும், ஒன்னும், ஒன்றும், edhuvum, ethuvum, onnum`),
      between: `bhi, aisa, khaas, special, bada, jagah, भी, ऐसा, खास, बड़ा, जगह, பெருசா, periya`,
      last: NAHI,
    },
    {
      first: `no, not, isnt, is not, arent, are not, dont have, do not have, doesnt have, does not have, havent, have no, has no`,
      between: `a, an, any, such, nearby, famous, big, proper, good, real, known, special, specific, particular, clear, as`,
      last: `landmark*, land mark*, लैंडमार्क*`,
    },
    {
      first: `landmark*, land mark*, लैंडमार्क*, लैण्डमार्क*, லேண்ட்மார்க்*, லேண்ட் மார்க்*, அடையாள இடம்*, அடையாளம்*`,
      between: `is, hai, h, to, toh, bhi, hi, kuch, koi, aisa, khaas, है, तो, भी, ही, कुछ, कोई, ऐसा, खास, எதுவும், ஏதும், ஒண்ணும், ஒன்றும், எல்லாம், அப்படி, edhuvum, ethuvum, onnum, ellam`,
      last: `not there, not available, isnt there, nahi pata, ${NAHI}`,
    },
    // They have seen it in the address that we read back, and it is wrong.
    { first: `remove, delete, drop, without`, between: `the, that, this, your`, last: `landmark*, land mark*` },
    {
      first: `landmark*, land mark*, लैंडमार्क*, लैण्डमार्क*, லேண்ட்மார்க்*, லேண்ட் மார்க்*`,
      between: `ko, को`,
      last: `remove*, delete*, hata do, hatado, hatao, hata dijiye, hata dena, nikal do, हटा दो, हटाओ, हटा दीजिए, हटा देना, निकाल दो, எடுத்து*, நீக்கு*, நீக்கி*, வேண்டாம், வேணாம், vendam, venam`,
    },
  ],
  around: `${NEAR_MY_HOME}, ${PAAS_MEIN}, ${HERE}`,
};

/**
 * "Then deliver to the old address", "purane address pe hi bhej do", "பழைய முகவரிக்கே அனுப்புங்க": a wish and the old
 * address, in either order, with only small words between them. A "not" turns it around, and "why did you send it to
 * the old address?" is no wish. Then we leave the sentence alone.
 */
export const THE_OLD_ADDRESS = {
  old: `old, older, previous, earlier, former, original, existing, registered, first, purana, purani, purane, puraana, puraane, purana wala, purane wale, pehle wala, pehle wale, pahle wala, pahle wale,
    pichla, pichle, pichhla, pichhle, पुराना, पुराने, पुरानी, पुराना वाला, पुराने वाले, पहले वाला, पहले वाले, पिछला, पिछले,
    பழைய, முந்தைய, முன்னாடி இருந்த, முன்னாடி குடுத்த, முதல்ல குடுத்த, முதலில் கொடுத்த, pazhaya, palaya, pazhya, pazhaiya`,
  address: `address*, adress*, addres, addr, location, place, home, house, flat, pata, pate, ghar, पता, पते, एड्रेस*, घर, முகவரி*, அட்ரஸ*, அட்ரெஸ*, வீட்டு*`,
  /** Other names for it, behind a wish. */
  known: `address you have, address you already have, address on file, address on record, address on the order, address on my order, address in the order,
    address on the parcel, address on the package, address i gave before, address i gave earlier, address i gave first`,
  wish: `deliver, send, bring, ship, give, use, keep, take, drop, leave, come, go with, go back, stick, continue, proceed, prefer, want, need, collect, pick, receive, get, make,
    change it back, change back, change it to, change to, switch, switch back, revert, am, be, live, stay, living, staying,
    bhej do, bhejdo, bhejo, bhej de, bhej dena, bhej dijiye, bhej dijiyega, bhej dein, bhejiye, bhejiyega, bhejna, bhijwa do, bhijwa dijiye, de do, dedo, de dena, de dijiye, dijiye,
    le aao, le aana, lao, laao, aa jao, aao, aana, aaiye, rakho, rakh do, rakhna, rakhiye, rehne do, rahne do, chahiye, kar do, kardo, karo, kar dijiye, kar dena, karna, karwa do, hoon, hu, hun, rahunga, rahungi,
    भेज दो, भेजो, भेज दे, भेज देना, भेज दीजिए, भेज दीजिये, भेज दीजिएगा, भेज दें, भेजिए, भेजिये, भेजना, भिजवा दो, भिजवा दीजिए, दे दो, दे देना, दे दीजिए, दीजिए, डिलीवर,
    ले आओ, ले आइए, ले आना, लाओ, आ जाओ, आ जाइए, आओ, आइए, आना, रखो, रख दो, रखिए, रहने दो, रहने दीजिए, चाहिए, कर दो, करो, कर दीजिए, कर दीजिये, कर देना, करना, करवा दो, हूं, रहूंगा, रहूंगी,
    அனுப்பு, அனுப்புங்க, அனுப்புங்கள், அனுப்பிடு, அனுப்பிடுங்க, அனுப்பிடுங்கள், அனுப்பிருங்க, அனுப்பி விடுங்க, அனுப்பி விடுங்கள், அனுப்பிவிடுங்கள், அனுப்பி வைங்க, அனுப்பி வையுங்கள், அனுப்பலாம், அனுப்பவும், அனுப்ப முடியுமா,
    கொடுங்க, குடுங்க, கொடுங்கள், கொடுத்திடுங்க, குடுத்துடுங்க, கொடுத்து விடுங்கள், கொடுத்துவிடுங்கள், பண்ணு, பண்ணுங்க, பண்ணுங்கள், பண்ணிடுங்க, பண்ணலாம், செய்யுங்க, செய்யுங்கள், செய்யவும், செய்யலாம், செய்து விடுங்கள்,
    கொண்டு வாங்க, கொண்டு வாருங்கள், வாங்க, வாருங்கள், வரலாம், வரவும், வேணும், வேண்டும், இருக்கேன், இருக்கிறேன், இருப்பேன், வைங்க, இருக்கட்டும்,
    anuppu, anuppunga, anupunga, anuppungal, anupidunga, anuppidunga, anuppi vidunga, kudunga, kodunga, pannu, pannunga, panunga, pannidunga, pannalam, vaanga, vanga, vendum, venum, iruken, irukken, irukkattum`,
  isFine: `fine, ok, okay, okey, good, correct, right, works, will do, enough, only, itself, please, pls, plz,
    theek hai, thik hai, theek h, thik h, theek rahega, thik rahega, sahi hai, sahi rahega, hi sahi, hi theek, chalega, chal jayega, ok hai,
    ठीक है, ठीक रहेगा, सही है, सही रहेगा, ही सही, ही ठीक, चलेगा, चल जाएगा, ओके, போதும், சரி, சரிதான், ஓகே, ஓகேதான், பரவாயில்லை, தான், podhum, pothum, seri, sari, seridhan, dhan, thaan`,
  between: `it, this, that, the, a, my, our, me, us, to, at, in, on, for, from, up, with, is, will, be, should, would, still, same, just, only, itself, also, back, again, then, now, please, pls, plz,
    parcel, package, packet, order, product, item, delivery, courier, one, there,
    pe, par, pr, per, ko, ka, ke, ki, mein, mai, se, hi, toh, bhi, ab, abhi, phir, fir, wapas, mera, mere, meri, apne, apna, usi, wahi, ye, yeh, wo, woh, isko, ise, sirf, bas, hai, h, main, aap,
    पर, पे, को, का, के, की, में, से, ही, तो, भी, अब, अभी, फिर, वापस, मेरा, मेरे, मेरी, अपने, उसी, वही, ये, यह, वो, वह, इसको, इसे, सिर्फ, बस, है, पार्सल, ऑर्डर, डिलीवरी, कृपया, प्लीज, मैं, आप,
    அந்த, அதே, என், என்னோட, எங்க, இதை, அதை, அங்கேயே, அப்படியே, தான், மட்டும், பார்சல*, ஆர்டர*, டெலிவரி, இப்போ, திரும்ப, தயவுசெய்து, ப்ளீஸ், நான், la, laye, ku, ke, dhan, thaan, mattum, andha, adhe`,
  butNot: `not, dont, doesnt, didnt, isnt, wont, cant, cannot, never, no, used to, why, did, mat, nahi*, nahin*, nhi*, na, naa, kyun, kyu, kyon,
    नहीं*, नही*, मत, ना, क्यों*, வேண்டாம்*, வேணாம்*, இல்ல*, இல்லை*, ஏன்*, vendam*, venam*, illa*`,
  /** "No, deliver to the old address": this "no" is the answer to our question. */
  noInFront: `no, nope, nah, nahi, nahin, nhi, नहीं, नही, இல்ல, இல்லை, வேண்டாம், வேணாம், illa, vendam, venam`,
};

/**
 * "I can't do UPI", "cash rakhta hi nahi": not this way to pay. Word by word it would be a wish for just that way, and
 * a "no" to what we have offered. See `takeOutNotThisWay` in nots.ts.
 */
export const NOT_THIS_WAY_TO_PAY = {
  online: `online, upi, gpay, g pay, google pay, googlepay, phonepe, phone pe, paytm, bhim, net banking, netbanking, card, cards, credit card, credit cards, debit card, debit cards,
    ऑनलाइन, यूपीआई, जीपे, गूगल पे, फोनपे, फोन पे, पेटीएम, कार्ड, ஆன்லைன்*, யுபிஐ*, யூபிஐ*, ஜிபே*, ஜீபே*, கூகுள் பே*, போன்பே*, ஃபோன்பே*, பேடிஎம்*, கார்டு*`,
  cash: `cash, money, nakad, paise, paisa, paisey, kaasu, kasu, panam, नकद, नकदी, कैश, पैसे, पैसा, கேஷ்*, காசு*, ரொக்கம்*, பணம்*`,
  /** "Never keep cash", "don't want to pay by card". */
  before: {
    had: `had, have, has, got`,
    not: `no, not, never, cant, cannot, can not, couldnt, could not, dont, do not, doesnt, does not, didnt, did not, wont, will not, wouldnt, unable to, not able to`,
    between: `do, use, using, have, got, get, keep, carry, hold, want, like, prefer, trust, know, how, to, pay, paying, make, send, accept, take, with, by, via, through, on, in,
      for, the, this, my, any, a, much, really, ever, even, also, just, usually, normally, always, enough, payment, payments`,
    and: `or, and, nor, ya, aur`,
    rest: `with me, with us, on me, at home, in hand, at hand, ready, available, now, right now`,
  },
  /** "GPay doesn't work", "mere paas cash nahi hai", "யுபிஐ வேண்டாம்". */
  after: {
    mine: `my, mere, mera, hamare, humare, main, mai, hum, paas, pass, मेरे, मेरा, हमारे, मैं, हम, पास, என்கிட்ட, எங்கிட்ட, என்னிடம், கையில, கைல, வீட்ல, வீட்டுல, enkitta, engitta, kaila, veetla`,
    between: `is, app, account, payment, payments, transfer, option, se, ka, ki, ke, ko, bhi, hi, to, toh, abhi, aaj, use, mere, mera, hamare, paas, pass, main, mai, me, hum, ghar, pe, par, rakhta, rakhti, rakhte, karta, karti, karte, kar, kabhi,
      से, का, की, के, को, भी, ही, तो, अभी, आज, यूज, इस्तेमाल, मेरे, मेरा, हमारे, पास, मैं, हम, घर, पर, पे, रखता, रखती, रखते, करता, करती, कर, कभी, पेमेंट, भुगतान,
      பண்ண, பண்ணி, கட்ட, செலுத்த, யூஸ், என்கிட்ட, எங்கிட்ட, என்னிடம், இப்போ, இப்ப, கையில, கைல, வீட்ல, வீட்டுல, வச்சுக்க, வச்சுக்கறது, வச்சுக்கறதே, வைக்கறது, வைக்கிறது, எல்லாம், enkitta, engitta, ellam, panna, kaila, veetla`,
    not: `not, isnt, doesnt, dont, nahi, nahin, nhi, nai, नहीं, नही, இல்ல*, இல்லை*, கிடையாது*, முடியாது, முடியல*, மாட்டேன்*, மாட்டோம்*, வேண்டாம்*, வேணாம்*, தெரியாது*,
      illa, illai, illeenga, kidaiyathu, mudiyathu, mudiyadhu, mudiyala, matten, maaten, maattten, vendam, venam, theriyathu, theriyadhu`,
    /** "Paise nahi dunga" and "paise nahi mile" are something else than having none. */
    butNot: `dunga, dungi, doonga, denge, dena, diye, mile, mila, lagte, lage, chahiye, दूंगा, दूंगी, देंगे, देना, दिए, मिले, मिला, लगते, चाहिए`,
    /** What follows it, and says no more. */
    rest: `hai, hain, h, hu, hoon, work, works, working, possible, available, with me, for me, chalta, chalti, chalega, chal raha, chal rahi, ho raha, ho rahi, ho pata, hota, hoti, rehta, rehti, rakhta, rakhti, rakhte,
      karta, karti, karte, karna, karunga, karungi, karenge, aata, aati, use, mere paas, hamare paas, mere pass, ghar pe, ghar par,
      है, हैं, हूं, चलता, चलती, चलेगा, चल रहा, चल रही, हो रहा, हो रही, होता, होती, रहता, रहती, रखता, रखती, रखते, करता, करती, करते, करना, करूंगा, करूंगी, करेंगे, आता, आती, मेरे पास, हमारे पास, घर पर, घर पे`,
  },
};

/**
 * "Can't you come today?", "aaj nahi aa sakte kya?": this "not" only asks politely. Read word by word it would be a
 * "no", and a day that does not suit them. See `withoutPoliteNot` in nots.ts.
 */
export const POLITE_NOT = {
  /** "Can't you", but not "can't come": that one is about themselves. */
  english: { cant: "can", cannot: "can", couldnt: "could", wont: "will", wouldnt: "would", isnt: "is", arent: "are", doesnt: "does" } as Record<string, string>,
  subjects: `i, we, you, u, they, it, he, she, this, that, there, someone, somebody, the, my, your`,
  before: `hi, hello, hey, please, pls, plz, so, but, and, then, ok, okay, sorry, sir, madam, bhai, why`,
  /** "Don't you accept cards?" With a question mark also "you don't accept cards?", but not "you don't deliver". */
  verbs: `accept, take, have, allow, support, offer, deliver`,
  /** "Won't Monday work?" But not "can't Monday". */
  times: `today, tomorrow, monday, tuesday, wednesday, thursday, friday, saturday, sunday, morning, afternoon, evening`,
  suits: `work, be, do, suit, possible, ok, okay, fine, good, better`,
  /** "Is Monday not possible?", "UPI not accepted?" */
  possible: `possible, available, allowed, accepted, an option, ok, okay, fine`,
  nahi: `nahi, nahin, nhi, nai, नहीं, नही`,
  can: `sakta, sakte, sakti, sakenge, sakega, sakegi, sakoge, paoge, payoge, paaoge, payenge, paenge, paayenge, payega, payegi, paayega, chalega, chalegi, chalta, chalti, hoga, hogi, hota, hoti, milega, milegi, lete, leta, loge, lenge,
    aate, aata, aati, dete, deta, आते, आता, देते, karte, karta, karoge, karenge, aaoge, aoge, aayenge, aaenge, ayenge, aayega, aaega, सकता, सकते, सकती, सकेंगे, सकेगा, सकोगे, पाओगे, पाएंगे, पाएगा, चलेगा, चलेगी, चलता, होगा, होगी, होता, होती, मिलेगा, मिलेगी, लेते, लेंगे,
    करते, करेंगे, करोगे, आओगे, आएंगे, आएगा`,
  end: `kya, hai, hain, h, ho, aap, aap log, ji, bhai, sir, क्या, है, हैं, हो, आप, आप लोग, जी, भाई`,
  /** In Tamil it is the end of the word. */
  tamil: { முடியாதா: "முடியுமா", முடியாதுங்களா: "முடியுமா", கிடைக்காதா: "கிடைக்குமா", ஆகாதா: "ஆகுமா", mudiyatha: "mudiyuma", mudiyadha: "mudiyuma", mudiyaatha: "mudiyuma", mudiyaadha: "mudiyuma" } as Record<string, string>,
};

/** A whole answer in Tamil: "don't want" and "no" in one. See `answerOnly` in meaning.ts. */
export const A_BARE_NO = `வேண்டாம், வேணாம், வேண்டாங்க, வேணாங்க, vendam, vendaam, venam, venaam, venda, vendamnga, venanga`;

/** "Ok, tomorrow morning", "சரி, நாளை காலை". See `beginsWithOk` in meaning.ts. */
export const FIRST_WORDS_OF_A_YES = `ok, okk, okay, okey, oki, okie, k, fine, done, perfect, great, alright, allright, all right, alrighty, cool, sounds good, sounds great, sounds fine,
  works for me, that works, that works for me, no problem, sari, saringa, seri, seringa, theek hai, thik hai, theek h, thik h, theek hain, sahi hai, chalega,
  ठीक है, ठीक, सही है, चलेगा, சரி, சரிங்க, சரிப்பா, சரிம்மா, ஓகே, ஓகேங்க`;

/** "Yes, why not?", "haan, kyun nahi": a yes, and no question. */
export const YES_WHY_NOT = {
  yes: `yes, yeah, yep, yup, sure, of course, ok, okay, haan, haa, ha, han, ji haan, haan ji, bilkul, zaroor, हाँ, हां, जी हाँ, हाँ जी, बिल्कुल, जरूर, ज़रूर, ஆமா, ஆமாம், ஆம், சரி`,
  whyNot: `why not, kyun nahi, kyu nahi, kyon nahi, kyo nahi, kyun nhi, kyu nhi, क्यों नहीं, क्यूं नहीं, ஏன் கூடாது`,
};

/** Words that mean "stop messaging me" only when nothing else is said: "STOP", "please stop". */
export const BARE_STOP = `stop, stop it, stop this, stop now, band karo, bas karo, स्टॉप, बंद करो, बंद कीजिए, रोको, ஸ்டாப், நிறுத்து*`;

export const MAY_STAND_NEXT_TO_STOP = `please, pls, plz, kindly, just, now, right now, immediately, ok, okay, no, yes, haan, sir, ji, bhai,
  yaar, thanks, thank you, all, all this, all of this, everything, ye sab, yeh sab, sab, sab kuch, kar do, kardo, karo, kar dijiye, kijiye, kariye, karo na, pannunga, panunga, pannu, pannidunga, करो, कर दो, कर दीजिए, कीजिए, करिए, பண்ணுங்க, பண்ணுங்கள், பண்ணு, பண்ணிடுங்க, செய்யுங்க, செய்யுங்கள்,
  प्लीज, कृपया, जी, ये सब, यह सब, सब, सब कुछ, தயவுசெய்து, ப்ளீஸ், இதெல்லாம், இது எல்லாம், எல்லாம், எல்லாத்தையும்`;

/**
 * "Stop messaging me" in other words: a word for messages or for our list, and a word for "enough", with
 * nothing but small words between them. "Take this number off your WhatsApp list", "अब कोई मैसेज ना आए".
 *
 * STOP must work without the AI, so the rules have to know the roundabout ways to say it as well.
 */
const A_MESSAGE = `message*, mesage*, messge*, msg*, mssg*, sms*, text, texts, whatsapp*, whatsap*, watsapp*, wtsapp*, whtsapp*, notification*, update, updates, alert, alerts,
  मैसेज*, मेसेज*, मेसज*, संदेश*, व्हाट्स*, वॉट्स*, वाट्स*, एसएमएस*, अपडेट*, अलर्ट*, நோட்டிபிகேஷன்*,
  மெசேஜ*, மெஸேஜ*, மேசேஜ*, மெசெஜ*, மெசஜ*, வாட்ஸ*, வாட்சப்*, எஸ்எம்எஸ்*, செய்தி*, குறுஞ்செய்தி*, அப்டேட்*`;

export const NO_MORE_MESSAGES: { first: string; between: string; last: string }[] = [
  {
    // English puts "stop" first ...
    first: "stop, no more, dont send, do not send, dont want, do not want, dont wanna, dont need any, dont need more, dont need these, dont need your",
    between: `${A_MESSAGE}, any, more, of, these, those, this, that, your, ur, the, all, to, get, getting, receive, receiving, sending, me, us,
      such, further, future, daily, random, annoying, useless, automated, spam, again, from, you, on, with, and`,
    last: A_MESSAGE,
  },
  {
    first: "remove*, delete*, take, get, drop, erase*",
    between: `${A_MESSAGE}, me, my, this, the, us, our, number, no, contact, name, phone, mobile, from, off, out, of, your, ur, contacts,
      mailing, messaging, texting, calling, broadcast, please, pls`,
    last: "list, lists, database, records, group",
  },
  {
    // "Let this be the last message". Not "your last message said ...".
    first: `make this the last, make this your last, make it the last, let this be the last, let this be your last, this should be the last, this should be your last, this must be the last,
      aakhri, aakhiri, akhri, akhiri, last, आखिरी, आखरी, अंतिम, लास्ट, கடைசி, kadaisi, kadasi`,
    between: `${A_MESSAGE}, ye, yeh, hi, ho, ये, यह, ही, இது, இதுவே, idhuve, ithuve, ah, aa`,
    last: `hona chahiye, hone do, samjho, samjhu, samjhun, samajhna, maan lo, maan lu, maan lun, होना चाहिए, होने दो, समझो, समझू, समझूं, समझिए, मान लो, मान लू, मान लूं,
      இருக்கட்டு*, irukattu*, irukkattu*, irukatum*`,
  },
  {
    first: "make this the last, make this your last, make it the last, let this be the last, let this be your last, this should be the last, this should be your last, this must be the last",
    between: "one, single, please, pls",
    last: A_MESSAGE,
  },
  {
    // ... Hindi and Tamil put it last. "Band hai" (is off) and "abhi" (right now) are missing on purpose.
    first: A_MESSAGE,
    between: `${A_MESSAGE}, bhi, b, hi, ab, aage, se, ye, yeh, sab, ko, ka, ki, ke, karna, karne, bhejna, bhejne, aana, aane, kabhi, dobara, number, taraf, aapki, aapke, tumhari, tumhare, kuch,
      dubara, phir, fir, wagera, vagera, please, plz, pls, mujhe, mere, mera, pe, par, koi, aur, turant,
      भी, ही, अब, आगे, से, ये, यह, सब, को, का, की, के, करना, भेजना, भेजने, आना, आने, कभी, दोबारा, दुबारा, फिर, वगैरह, प्लीज, कृपया, मुझे, मेरे, मेरा, मेरी, पर, पे, में, कोई, और, तुरंत,
      नंबर, नम्बर, तरफ, आपकी, आपके, तुम्हारी, तुम्हारे, कुछ, laam, lam, edhum, edhuvum, inga, kooda, poda, thirumba, use, iruka, irukka,
      இனி, இனிமே, இனிமேல், ஒரு, எந்த, கூட, எதுவும், எதுவுமே, எனக்கு, உங்க, உங்கள், இந்த, தயவுசெய்து, தயவு, செய்து, ப்ளீஸ், மறுபடி, மறுபடியும், திரும்ப, திரும்பவும், எல்லாம்,
      எல்லாத்தையும், அனுப்ப*, அனுப்புற*, அனுப்புவதை, பண்றத*, பண்ணுவதை, வர்றத*, வருவதை, அப், மேல, மேலே, அப்புறம், inime, inimey, inimel, ini, oru, entha, ethuvum, enaku, enakku`,
    last: `band karo, band kro, band kar do, band kardo, band krdo, band kar dijiye, band kijiye, band karein, band kariye, bandh karo, bandh kar do,
      bas karo, roko, rok do, na aaye, na aye, na aaen, nahi aana chahiye, nahi aane chahiye, mat bhej*, mat karo, mat karna, mat kro, mat kijiye*, mat kariye*, mat karein, na bhej*,
      na karo, na karein, na kare, nahi chahiye, nahin chahiye, nhi chahiye, nahi chaiye, nhi chaiye, nai chahiye, nai chaiye, nahi chahie, nhi chahie, ni chahiye, ni chaiye,
      off kar do, off kardo, off krdo, off karo, off kro, off kar dijiye, off kijiye, ऑफ कर दो, ऑफ करो, ऑफ कर दीजिए, नही चाहिए, नई चाहिए, नी चाहिए,
      बंद करो, बंद कर दो, बंद कर दीजिए, बंद कीजिए, बंद करें, बंद करिए, रोको, रोक दो, रोक दीजिए, ना आए, न आए, ना आये, न आये, ना आएं, न आएं, नहीं आना चाहिए, नहीं आने चाहिए,
      मत भेज*, मत करो, मत करना, मत कीजिए*, मत करिए*, मत करें, ना भेज*, न भेज*, ना करो, न करो, ना करें, न करें, नहीं चाहिए,
      நிறுத்து*, நிறுத்த*, வரக்கூடாது*, வர கூடாது, வர வேண்டாம், வர வேணாம், வரவேண்டாம், வேண்டாம், வேணாம், அனுப்பாதீ*, அனுப்பாதே*, அனுப்பக்கூடாது, அனுப்ப கூடாது,
      அனுப்ப வேண்டாம், அனுப்ப வேணாம், பண்ணாதீ*, பண்ணாதே*, பண்ண வேண்டாம், பண்ண வேணாம், பண்ண கூடாது, பண்ணக்கூடாது, போடாதீ*, போடாதே*, போட வேண்டாம், செய்யாதீ*,
      வேண்டா, வேணா, வேண்டாங்க, வேணாங்க, தேவை இல்ல*, தேவையில்ல*, தேவயில்ல*, தேவல்ல*, வராம பாத்து*, வராம பார்த்து*, வராமல் பார்த்து*, வராத மாதிரி, ஆஃப் பண்ண*, ஆப் பண்ண*,
      vendam, venam, venaam, venda, vendaam, vendamnga, venanga, venamnga, theva illa*, thevai illa*, thevaiyilla*, thevailla*, varama paathu*, varama pathu*, varaama paathu*,
      varaama pathu*, varadha maari, varaadha maari, varadha mari, varatha mari, off pannu*, koodadhu, koodathu, anuppa vendam, anuppa venam, anuppath*, anuppadh*, anupath*, panna vendam, panna venam, pannath*, pannadh*,
      vara koodathu, vara kudathu, varakoodathu, varakudathu, niruthu*`,
  },
  {
    // "Bas karo ye message", "बंद करो यार ये रोज के मैसेज". Without "roko": "rok do, WhatsApp karunga" is "hold it, I will write".
    first: `bas karo, bas kro, bas kijiye, bas kariye, band karo, band kro, band kar do, band kardo, band krdo, band kar dijiye, band kijiye, band karein, band kariye,
      bandh karo, bandh kar do, बस करो, बस कीजिए, बस करिए, बंद करो, बंद कर दो, बंद कर दीजिए, बंद कीजिए, बंद करें, बंद करिए, நிறுத்து, நிறுத்துங்க*, நிறுத்துப்பா, போதும்*, niruthu, niruthunga*, podhum*, pothum*`,
    between: `ye, yeh, ab, yaar, yar, bhai, plz, please, pls, sab, saare, sare, itne, roz, roj, ka, ke, ki, daily, faltu, bekar, apne, apna, tumhare, aapke, mujhe, mere, ko, har, baar, din, time,
      ये, यह, अब, यार, भाई, प्लीज, सब, सारे, इतने, रोज, का, के, की, फालतू, अपने, अपना, तुम्हारे, आपके, मुझे, मेरे, को, हर, बार, दिन, டா, பா, இந்த, உங்க, உங்கள், சும்மா, தினமும், டெய்லி, இனி, எனக்கு, da, pa, unga, inime`,
    last: A_MESSAGE,
  },
  {
    first: "list, लिस्ट*, सूची*, லிஸ்ட்*, பட்டியல*, group, ग्रुप*, குரூப்*, number*, mera no, नंबर*, नम्बर*, நம்பர*, எண்ண*",
    between: `${A_MESSAGE}, list, mera, mere, मेरा, मेरे, என், என்னோட, लिस्ट*, லிஸ்ட்*, group, ग्रुप*, குரூப்*, se, me, mein, apni, apne, is, iss, yahan, yaha, please, plz, naam, number, no, turant,
      से, में, अपनी, अपने, इस, यहां, कृपया, प्लीज, नाम, नंबर, नम्बर, तुरंत, உங்க, உங்கள், இந்த, இருந்து, இங்க, இங்கிருந்து, உடனே, தயவுசெய்து, ப்ளீஸ், பேர, பேரை, la, irundhu, irunthu`,
    last: `hata*, nikal do, nikal dijiye, nikaal do, nikaal dijiye, nikalo, nikaalo, nikaliye, delete*, remove*, हटा*, निकाल*, डिलीट*, रिमूव*,
      எடுத்து*, எடுங்க*, எடுத்தி*, நீக்கு*, நீக்கி*, தூக்கு*, டெலீட்*, ரிமூவ்*, eduthu*, edunga*, neekku*`,
  },
];

/**
 * "Don't message now, I am driving", "6 baje se pehle msg mat karna": they say when to write, not to stop.
 * All three must be in the sentence: a word for messages, a "not", and a time that will pass.
 */
export const NOT_NOW = {
  message: `${A_MESSAGE}, texting, ping*`,
  not: `dont, do not, not, mat, na, nahi, मत, ना, नहीं, வேண்டாம், வேணாம், பண்ணாதீ*, அனுப்பாதீ*, போடாதீ*, venam, vendam, pannath*, pannadh*, anuppath*, anuppadh*, anupath*, anupadh*, podath*, podadh*`,
  time: `now, right now, tonight, night, at night, during, office time, office hours, working hours, abhi, raat, raat ko, अभी, रात, रात को, இப்ப, இப்போ, இப்போது, நைட், ippo, ippa, nightla,
    before 1*, before 2*, before 3*, before 4*, before 5*, before 6*, before 7*, before 8*, before 9*, after 1*, after 2*, after 3*, after 4*, after 5*, after 6*, after 7*, after 8*, after 9*,
    till 1*, till 2*, till 3*, till 4*, till 5*, till 6*, till 7*, till 8*, till 9*, se pehle, se pahle, ke pehle, से पहले, के पहले, முன்னாடி, முன்னாடியே, வரைக்கும், munnadi, varaikkum`,
  /** With one of these it is a STOP after all: "don't message me again, not now, not ever". */
  forGood: `stop*, again, anymore, any more, ever, never, from now, now on, now onwards, abhi se, kabhi, dobara, dubara, band, अभी से, कभी, दोबारा, दुबारा, बंद, இனி, இனிமே, இனிமேல், மறுபடி*, நிறுத்து*,
    ini, inime, inimel, inimey, thirumba, marubadi*, niruthu*`,
};

/**
 * "Stop the calls, WhatsApp is fine", "no offers please, only news about my parcel": the first half is no
 * STOP when the second half says what they still want from us. Pairs of `enough` and `welcome`.
 */
export const STILL_WELCOME: { enough: string; welcome: string }[] = [
  { enough: "call*, phone*, ring*, कॉल*, फोन*, கால்*, போன்*, ஃபோன்*", welcome: A_MESSAGE },
  {
    enough: "offer*, discount*, promo*, marketing, sale, ads, advert*, ऑफर*, छूट*, डिस्काउंट*, प्रोमो*, विज्ञापन*, ஆஃபர்*, ஆபர்*, சலுகை*, விளம்பர*",
    welcome: "parcel*, order*, delivery*, package*, courier*, पार्सल*, ऑर्डर*, डिलीवरी*, कूरियर*, பார்சல*, ஆர்டர*, டெலிவரி*, கூரியர்*",
  },
];
/** "Stop calling. Don't message either": the second half welcomes nothing. */
export const NOT_WELCOME = `${NOT_NOW.not}, stop*, no, never, band*, बंद*, நிறுத்து*, niruthu*`;

/**
 * What people say about the address we have: "the address on the box is right", "पता बिल्कुल सही है".
 *
 * Here "right" is no yes to our question, and one little "not" turns it around. So we look for a word for
 * the address, a judgement, and only small words between them.
 */
export const ABOUT_THE_ADDRESS = {
  address: `address*, adress*, addres, addr, pata, pincode*, pin code*, pin, landmark*, house number, house no, flat number, flat no, door number, door no,
    ghar ka number, makan number, makan no, street, street name, road name, building name, gali, gali ka naam,
    पता, पते, एड्रेस*, पिनकोड*, पिन कोड*, लैंडमार्क*, फ्लैट नंबर, मकान नंबर, घर का नंबर, घर नंबर, गली, गली का नाम, सड़क का नाम, बिल्डिंग का नाम,
    முகவரி*, அட்ரஸ*, அட்ரெஸ*, பின்கோடு*, லேண்ட்மார்க்*, பிளாட் நம்பர், பிளாட் எண், வீட்டு நம்பர், வீட்டு எண், கதவு எண், கதவு நம்பர், தெரு, தெரு பெயர்`,
  between: `a, all, already, on, in, for, of, the, this, that, it, which, is, was, are, has, been, you, u, your, my, i, we, have, had, gave, given, told, mentioned, printed,
    written, shown, there, here, seems, looks, very, totally, absolutely, completely, exactly, only, itself, also, still, box, label, packet, parcel*, package*, order*, bill, app, website,
    jo, hai, h, tha, to, toh, bhi, hi, ekdum, bilkul, pura, poora, puri, likha, likhi, likhe, chhapa, chapa, diya, di, hua, hui, pe, par, me, mein, mai, wo, woh, vo, wahi, ye, yeh, ab, aap*, tum*,
    paas, mera, mere, meri, sab, kuch, ka, ki, ke, maine, mene,
    जो, है, था, तो, भी, ही, एकदम, बिल्कुल, बिलकुल, पूरा, लिखा, लिखी, छपा, दिया, दी, हुआ, हुई, पे, पर, में, वो, वह, वही, ये, यह, अब, आप*, पास, मेरा, मेरे, मेरी, सब, कुछ, का, की, के, मैंने, पार्सल*, डिब्बे, पैकेट,
    எல்லாம், எல்லாமே, எதுவும், பார்சல*, பாக்ஸ்*, இருக்கற, இருக்கிற, இருக்க, உள்ள, நான், என், என்னோட, என்னுடைய, உங்க*, குடுத்த, கொடுத்த, சொன்ன, போட்ட, அது, அந்த, இந்த, ரொம்ப, ellam, irukka, irukra, kudutha, sonna`,
  isRight: `correct, right, fine, ok, okay, good, same, proper, sahi, theek, thik, teek, wahi, wohi, सही, ठीक, वही, सेम, करेक्ट, சரி, சரிதான்*, சரியா*, சரியான*, கரெக்ட்*, அதே*, அதுதான்*, sari, seri, sariya*, correcta*, correctu*`,
  /** "Address theek karo" asks us to put it right, so it is not right yet. */
  putItRight: `karo, kro, kar do, kardo, krdo, kar dijiye, kar dijiyega, kar dena, kijiye, karna*, karwa*, karva*, kara do, karao, kar lo, kar lijiye, kar sakte*,
    करो, कर दो, कर दीजिए, कर देना, कीजिए, करना*, करवा*, करा दो, कर लो, कर लीजिए, பண்ணு*, பண்ணணும்*, பண்ணனும்*, பண்ணிடு*, செய்யு*, செய்ய*, ஆக்கு*, pannu*, pannanum*, pannidu*`,
  isWrong: `wrong, incorrect, incomplete, old, outdated, galat*, purana, purani, adhura, adhoora, गलत*, पुराना, पुरानी, अधूरा, தப்பு*, தப்பா*, தவறு*, தவறா*, பழைய*, பழசு*, thappu*, thappa*, pazhaya*`,
  not: `not, isnt, wasnt, never, no, nahi, nahin, nhi, nai, नहीं, नही, ना, இல்ல*, illa*, கிடையாது, kidaiyathu`,
};

/** With one of these in the sentence it is about the parcel, or about another number to call. */
export const ABOUT_SOMETHING_ELSE = `order*, parcel*, product*, item*, delivery*, address*, adress*, pata, location*, naya, nayi, new, purana, old, dusra,
  ऑर्डर*, पार्सल*, डिलीवरी*, पता, एड्रेस*, लोकेशन*, नया, पुराना, दूसरा, ஆர்டர*, பார்சல*, டெலிவரி*, முகவரி*, அட்ரஸ*, லொகேஷன்*, புது, புதிய, பழைய, வேற`;

/** २२६०१० and 226010 are the same number. */
export function asciiDigits(text: string): string {
  return text.replace(/[\u0966-\u096f\u0be6-\u0bef]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code - (code >= 0x0be6 ? 0x0be6 : 0x0966));
  });
}

/**
 * Brings text to one plain form, so that "Don't", "फ़ोन", "४ बजे" and "haaaan" match the lists however they
 * were typed: small letters, no punctuation, one space between words and one at each end.
 */
export function plain(text: string): string {
  const words = asciiDigits(text)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’‘`´]/g, "") // don't -> dont
    .replace(/[\u200b-\u200f\ufeff]/g, "") // invisible joiners
    .replace(/\u093c/g, "") // the dot in फ़
    .replace(/\u0901/g, "\u0902") // हाँ and हां
    .replace(/([a-z])\1{2,}/g, "$1") // pleaseee
    .match(/[\p{L}\p{M}\p{N}%]+|[👍👌✅👎❌]/gu);
  return ` ${(words ?? []).join(" ")} `;
}

/**
 * Makes one pattern out of a list. The longest phrase wins, and only whole words match, never a part of one.
 * Be careful with the star after a short word: "sure*" is also Suresh, "acha*" Acharya and "subha*" Subhash.
 */
export const pattern = (list: string): RegExp => new RegExp(`(?<= )(?:${anyOf(list)})(?= )`, "gu");

/** "^k" is an "ok" only as the first word of a sentence. In "Ravi K" it is an initial, and in "mom n dad" the n is an "and". */
const AT_THE_START = "(?<=(?:^|\\|) )";

export function anyOf(list: string): string {
  return list
    .split(",")
    .map((phrase) =>
      phrase
        .trim()
        .split(/\s+/)
        .map((word) => `${word.startsWith("^") ? AT_THE_START : ""}${plain(word).trim()}${word.endsWith("*") ? "[^ ]*" : ""}`)
        .join(" "),
    )
    .filter((phrase) => phrase.length > 0)
    .sort((a, b) => b.length - a.length)
    .join("|");
}
