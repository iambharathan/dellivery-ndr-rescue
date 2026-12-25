import type { Say } from "./reading";

/**
 * What customers say, in four languages.
 *
 * The lists are tried from top to bottom, and words that were understood are taken out of the text.
 * So the order is part of the meaning: "stop wasting my time" (abuse) must be read before "stop"
 * (opt-out), and "paise wapas" (refund) before "wapas" (return).
 *
 * A star matches any ending: "cancel*" also reads "cancelled".
 */
export const MEANINGS: [Say | "ignore", string][] = [
  [
    "ignore", // Greetings, and explanations that ask for nothing.
    `dont stop, do not stop, good morning, good afternoon, good evening, good night, no problem, no problems, no issue, no issues,
     missed the call, missed your call, missed call, was travelling, was traveling, was sleeping, was not at home,
     wasnt at home, was out, phone was off, phone was switched off, phone was dead, didnt hear,
     by mistake, mistakenly, accidentally, galti se*, ghalti se*,
     phone band tha, phone band thaa, phone off tha, phone silent*, phone nahi uthaya, call nahi utha*, ghar pe nahi tha*,
     ghar par nahi tha*, ghar pe nahi thi*, bahar tha, bahar thi, koi baat nahi, koi baat nhi, namaste, namaskar,
     गलती से*, फोन बंद था, फोन नहीं उठाया, घर पर नहीं था, घर पर नहीं थी, घर पे नहीं था, बाहर था, बाहर थी, कोई बात नहीं, नमस्ते, नमस्कार, माफ कीजिए,
     माफ कीजिएगा, माफ करना, माफी,
     தவறுதலாக*, தெரியாமல்*, போன் எடுக்கவில்லை, போன் எடுக்கல, ஃபோன் எடுக்கவில்லை, போன் ஆஃப்*, வீட்டில் இல்லை, வீட்டுல இல்ல, பரவாயில்லை,
     வணக்கம், காலை வணக்கம், மாலை வணக்கம், மன்னிக்கவும், மன்னிச்சிடுங்க`,
  ],
  [
    "opt_out",
    `stop messag*, stop call*, stop send*, stop text*, stop contact*, stop spam*, stop whatsapp*, stop all messages, stop these messages,
     stop the messages, unsubscribe, opt out, optout, opt me out, remove my number, delete my number, remove me*, take me off*,
     leave me alone,
     dont message*, do not message*, dont text*, do not text*, dont contact*, do not contact*, dont send me messages,
     dont send messages, dont send any messages, no more messages, never message*,
     stop bhejna band*, bhejna band karo, bhejna band kar*, message mat*, messages mat*, msg mat*, msgs mat*, message band*,
     messages band*, msg band*, band karo ye sab messages, band karo message*, band karo msg*, message nahi chahiye,
     msg nahi chahiye, message nahi bhej*, msg nahi bhej*, message karna band*, msg karna band*, number hata*, number delete*, number nikal*,
     मैसेज मत*, मेसेज मत*, संदेश मत*, मैसेज बंद*, मेसेज बंद*, संदेश बंद*, मैसेज नहीं चाहिए, मैसेज नहीं भेज*, मैसेज भेजना बंद*, मैसेज करना बंद*, नंबर हटा*, नम्बर हटा*,
     மெசேஜ் அனுப்பாதீ*, மெசேஜ் அனுப்பாதே*, மெசேஜ் அனுப்ப வேண்டாம், மெசேஜ் பண்ணாதீ*, மெசேஜ் பண்ண வேண்டாம், மெசேஜ் வேண்டாம்,
     மெசேஜ் நிறுத்து*, மெசேஜை நிறுத்து*, மெசேஜ்களை நிறுத்து*, செய்தி அனுப்பாதீ*, செய்தி அனுப்ப வேண்டாம், நம்பரை நீக்கு*, எண்ணை நீக்கு*, நம்பரை எடு*`,
  ],
  [
    "abuse", // The brand "Bewakoof" is one of our customers, so that word is not on this list.
    `stop wasting my time, stop wasting*, wasting my time, waste of time, go to hell, get lost, shut up, useless*, idiot*,
     stupid*, pathetic*, worst*, rubbish*, nonsense*, garbage*, disgusting*, shameless*, liar*, bloody, fuck*, shit*,
     bastard*, asshole*, damn*,
     dimaag mat kha*, dimag mat kha*, dimaag kharab mat*, dimag kharab mat*, dimaag kharab*,
     dimag kharab*, chup*, pagal ho kya, pagal*, baar baar message kyun,
     baar baar message*, bar bar message*, baar baar msg*, bar bar msg*, pareshan mat*, bakwas*, bakwaas*, bekaar*, bekar*,
     faltu*, ghatiya*, nikamm*, gadhe*, kutte*, kamine*, kameene*, harami*, saale, chutiy*, madarchod*, bhenchod*, behenchod*,
     परेशान मत*, तंग मत*, दिमाग मत*, दिमाग खराब मत*, दिमाग खराब*, चुप*, बेकार*, बकवास*, पागल*, घटिया*, बेवकूफ*, निकम्म*, फालतू*, गधे*, कुत्ते*, कमीन*, हरामी*, साले,
     தொல்லை*, எரிச்சல் பண்ணா*, எரிச்சல்*, வாயை மூடு*, பயனற்ற*, முட்டாள்*, மோசம்*, மோசமா*, மோசமான*, கேவலம்*, கேவலமா*, பைத்திய*, அறிவில்ல*, வேஸ்ட்*`,
  ],
  [
    "deliver", // "Do not cancel" and "I did not refuse it" must be read before "cancel" and "refuse".
    `dont cancel*, do not cancel*, dont want to cancel*, do not want to cancel*, not cancel*, cancel the return*, cancel return*,
     dont return*, do not return*, dont want to return*, do not want to return*,
     did not refuse*, didnt refuse*, never refused*, not refused*, did not reject*, didnt reject*, did not cancel*, didnt cancel*,
     cancel mat*, cancel nahi*, return mat*, return nahi*, wapas mat*, wapas nahi*, mana nahi*, refuse nahi*,
     कैंसिल मत*, कैंसिल नहीं*, रद्द मत*, रद्द नहीं*, वापस मत*, वापस नहीं*, मना नहीं*,
     கேன்சல் பண்ணாதீ*, கேன்சல் செய்யாதீ*, கேன்சல் வேண்டாம்*, கேன்சல் பண்ண வேண்டாம்*, கேன்சல் செய்ய வேண்டாம்*, ரத்து செய்யாதீ*,
     ரத்து பண்ணாதீ*, ரத்து வேண்டாம்*, ரத்து செய்ய வேண்டாம்*, திருப்பி அனுப்ப வேண்டாம்*, திரும்ப அனுப்ப வேண்டாம்*, மறுக்கவில்லை*`,
  ],
  [
    "discount",
    `discount*, percent off, rupees off, rs off, rupaye off, off do, make it free, give it free, free of cost, free mein*, free me,
     free do*, rupees less, rs less, rupaye kam*, rupaye kam karo*, rs kam*, cashback*, cash back, coupon*, promo code, any offer*, some offer*, koi offer*, refund*,
     money back, compensation*, compensate*, for free, free delivery, muft, reduce the price, lower the price, reduce price,
     less price, price kam*, kam karo price, kam karo, kam kar do, kam kardo, kam kijiye, sasta*, paise wapas*, paisa wapas*,
     paise wapis*, paise vapas*, paise lauta*, paise return*,
     छूट*, डिस्काउंट*, रिफंड*, रीफंड*, कैशबैक*, कूपन*, पैसे वापस*, पैसा वापस*, पैसे लौटा*, मुफ्त*, दाम कम*, कीमत कम*, रुपये कम*, रुपए कम*, फ्री*, कम कर दो,
     कम कर दीजिए, कम करो, सस्ता*,
     தள்ளுபடி*, டிஸ்கவுண்ட்*, ரீஃபண்ட்*, ரீபண்ட்*, கேஷ்பேக்*, கூப்பன்*, பணத்தை திருப்பி*, பணத்தை திரும்ப*, பணம் திரும்ப*, பணம் திருப்பி*,
     காசை திருப்பி*, இலவச*, குறைத்தால்*, குறைங்க*, குறைக்க*, விலை குறை*, விலையை குறை*, விலையைக் குறை*`,
  ],
  [
    "off_topic",
    `cricket*, score*, match*, ipl, world cup, movie*, film*, song*, weather*, rain*, joke*, news, gold rate*, gold price*, petrol price*, share market*, recommend*, suggest*,
     good phone, best phone, election*, who won, poem*, recipe*, homework, accha phone*, acha phone*, kaun jeeta*, kaun jita*,
     mausam*, barish*, baarish*, gaana*, chutkula*,
     मैच*, स्कोर*, क्रिकेट*, मौसम*, बारिश*, फिल्म*, गाना*, चुटकुला*, कौन जीता*,
     மேட்ச்*, ஸ்கோர்*, கிரிக்கெட்*, வானிலை*, மழை*, பாட்டு*, ஜோக்*, யார் ஜெயி*, ஜெயித்த*, ஜெயிச்ச*`,
  ],
  [
    "no_cash",
    `did not have cash, didnt have cash, dont have cash, do not have cash, not have cash, dont keep cash, dont carry cash, do not keep cash, do not carry cash, have no cash, had no cash, no cash,
     without cash, cash was not ready, cash not ready, not enough cash, cash not available, dont want to pay cash,
     dont want to pay in cash, dont have money, did not have money, didnt have money, dont have the money, no money,
     cash nahi*, cash nhi*, cash nahin*, paise nahi hai*, paise nahi tha*, paise nahi the*, paise nhi*, paisa nahi*, nakad nahi*,
     नकद नहीं*, कैश नहीं*, पैसे नहीं*, पैसा नहीं*,
     பணம் இல்லை, பணம் இல்ல, காசு இல்லை, காசு இல்ல, கேஷ் இல்லை, கேஷ் இல்ல, ரொக்கம் இல்லை`,
  ],
  [
    "pay_cash",
    `pay cash, pay by cash, pay in cash, pay with cash, pay the cash, cash payment, cash on delivery, cod, by cash, in cash,
     cash ready, cash is ready, have cash, have the cash, keep cash, keep the cash, arrange cash, cash only, only cash,
     cant pay online, cannot pay online, dont pay online, dont want to pay online, not online, no upi, dont have upi, dont use upi,
     online nahi*, online nhi*, online payment nahi*, upi nahi*, upi nhi*, cash hi*, cash ok*, cash theek*, cash chalega*, is cash ok*, cash de*, cash dunga, cash dungi,
     cash doonga, cash se*, cash mein, cash rakh*, cash, nakad*,
     ऑनलाइन नहीं*, यूपीआई नहीं*, नकद*, कैश*,
     ஆன்லைன் வேண்டாம், ஆன்லைன் முடியாது, ஆன்லைனில் முடியாது, யுபிஐ இல்லை, கேஷ்*, ரொக்க*, காசு கொடு*, காசு தர*, பணமாக*`,
  ],
  [
    "pay_online",
    `pay online instead, online payment ka link*, online payment*, online pay kar sakta*, online pay kar sakti*, online pay*,
     pay online, paying online, pay by upi, pay via upi, pay with upi, pay through upi, send me a upi link, send upi link, a upi link,
     upi link bhej*, upi link send*, upi link, upi*, send me the payment link, payment link bhej*, payment link*, pay link,
     send the link, send me the link, send link, link bhej do, link bhej*, link send*, link de*, gpay*, google pay, g pay, phonepe*,
     paytm*, bhim, net banking, netbanking, credit card*, debit card*, pay by card, by card, card payment, card se*, prepaid*,
     pay in advance, advance payment, will pay now, pay now, pay right now, pay karta*, pay karti*, pay kar*, online*,
     यूपीआई से पैसे दे*, यूपीआई*, यू पी आई, ऑनलाइन भुगतान कर सक*, ऑनलाइन भुगतान*, ऑनलाइन पेमेंट*, ऑनलाइन*, पेमेंट लिंक भेज*,
     पेमेंट लिंक*, पेमेंट कर*, भुगतान कर*, लिंक भेज*, लिंक दे*, गूगल पे*, जीपे*, फोनपे*, पेटीएम*, कार्ड से*, प्रीपेड*,
     ஆன்லைனில் செலுத்த*, ஆன்லைன்*, யுபிஐ லிங்க் அனுப்பு*, யுபிஐ*, யூபிஐ*, ஜிபே பண்ண*, ஜிபே*, கூகுள் பே*, போன்பே*, ஃபோன்பே*,
     பேடிஎம்*, பேமெண்ட் லிங்க்*, லிங்க் அனுப்பு*, கார்டு*, கார்டில்*, ப்ரீபெய்ட்*`,
  ],
  [
    "return",
    `never ordered*, didnt order*, did not order*, havent ordered*, have not ordered*, havent placed*, have not placed*,
     never placed*, didnt make*, did not make*, not ordered*, didnt place*, did not place*,
     not my order, not mine, wrong person, dont want*, do not want*, dont need*, do not need*, not want*, no longer want*,
     no longer need*, not needed*, not required, not interested*, changed my mind, already bought*,
     stop the delivery, stop delivery, stop the order, stop my order, stop this order, dont deliver*, do not deliver*,
     cancel*, return*, send it back, send this back, send back, take it back, take this back, take back, reject*, refuse*,
     mera order nahi*, mera nahi hai*, mera parcel nahi*, order hi nahi ki*, order nahi ki*, order nhi ki*, order hi nhi ki*, order nahin ki*, nahi mangwa*, nahi manga*, nhi manga*,
     nahi chahiye*, nahi chaiye*, nahi chahie*, nhi chahiye*, nhi chaiye*, nahin chahiye*, nahi lena*, nhi lena*, nahi lunga*,
     nahi lungi*, nahi loonga*, mat bhejo*, mat bhejna*, mat lana*, zaroorat nahi*, jarurat nahi*, jaroorat nahi*,
     wapas le jao, wapis le jao, vapas le jao, wapas*, wapis*, vapas*, vapis*, lauta*,
     ऑर्डर मेरा नहीं*, मेरा ऑर्डर नहीं*, मेरा नहीं है*, ऑर्डर नहीं किया*, ऑर्डर ही नहीं*, ऑर्डर नहीं*, नहीं मंगा*, नहीं मंगवा*, नहीं चाहिए*, नहीं लेना*, नहीं लूंगा*, नहीं लूंगी*, जरूरत नहीं*,
     मत भेजो*, मत भेजिए*, मत लाओ*, वापस ले जाइए, वापस ले जाओ, वापस*, रद्द*, कैंसिल*, कैंसल*, लौटा*,
     என் ஆர்டர் இல்லை*, என்னுடைய ஆர்டர் இல்லை*, என்னோட ஆர்டர் இல்ல*, என்னுடையது இல்லை*,
     ஆர்டர் செய்யவில்லை*, ஆர்டர் செய்யல*, ஆர்டர் பண்ணவில்லை*, ஆர்டர் பண்ணல*, ஆர்டர் போடல*, தேவையில்லை*, தேவை இல்லை, வேண்டாம்*,
     வேணாம்*, ரத்து*, கேன்சல்*, திருப்பி அனுப்பு*, திரும்ப அனுப்பு*, திருப்பி எடு*, திரும்ப எடு*, venam*, venaam*, vendam*, vendaam*, venda`,
  ],
  [
    "question", // "Not received" must be read before "received".
    `not received*, havent received*, did not receive*, didnt receive*, didnt get*, nahi mila*, nhi mila*, नहीं मिला*, கிடைக்கவில்லை*,
     கிடைக்கல*`,
  ],
  [
    "received",
    `already received*, received*, got it already, already got*, already delivered*, got the parcel, got my parcel, got the order,
     got my order, got the package, got my package, mil gaya*, mil gayi*, mil chuka*, parcel aa gaya*,
     मिल गया*, मिल गई*, मिल चुका*, पार्सल आ गया*,
     கிடைத்துவிட்டது*, கிடைத்து விட்டது*, கிடைச்சுடுச்சு*, கிடைச்சிருச்சு*, கிடைத்தது*, வந்துவிட்டது*, வந்துடுச்சு*`,
  ],
  [
    "human", // "Call me before you come" is a delivery wish, not a call for help: see the next list.
    `someone call*, somebody call*, give me a call, call me back, call back, talk to*, speak to*, speak with*, real person,
     human*, customer care, customer support, customer service, support number, contact number, phone number, helpline*,
     manager*, supervisor*, need help, help me, help, complaint*,
     mujhe call*, call karo*, call kijiye*, call karwa*, call karao*, phone karo*, phone pe baat*, phone par baat*, kisi se baat*,
     baat karao*, baat karwa*, baat karni*, baat karna*, madad*, shikayat*,
     मुझे कॉल*, कॉल करो*, कॉल कीजिए*, कॉल करवा*, फोन करो*, फोन कीजिए*, किसी से बात*, बात करा*, बात करनी*, बात करना*, मदद*, शिकायत*,
     कस्टमर केयर*, मैनेजर*,
     யாராவது கால்*, யாராவது போன்*, யாராவது*, கால் பண்ணு*, போன் பண்ணு*, ஃபோன் பண்ணு*, அழையுங்கள்*, பேச வேண்டும்*, பேசணும்*,
     உதவி*, புகார்*, கஸ்டமர் கேர்*, மேனேஜர்*`,
  ],
  [
    "address_ok",
    `not wrong, nothing wrong, galat nahi*, गलत नहीं*, தவறு இல்ல*, தப்பு இல்ல*, same address, address is the same, address is same,
     address is correct, address is right, address is fine, address correct, same pincode, pincode is the same, pincode is correct,
     address same*, address sahi*, address theek*, address thik*, address wahi*, wahi address, pata sahi*, pata wahi*, pincode same*,
     pincode sahi*, पता सही*, पता ठीक*, पता वही*, वही पता, एड्रेस सही*, एड्रेस ठीक*, पिनकोड सही*, पिनकोड वही*,
     முகவரி சரி, முகவரி சரிதான்*, முகவரி சரியா*, அதே முகவரி*, முகவரி அதே*, அட்ரஸ் சரி, அட்ரஸ் சரிதான்*, அட்ரஸ் சரியா*, அதே அட்ரஸ்*, அதே பின்கோடு*`,
  ],
  [
    "address_wrong",
    `address is wrong, address was wrong, address wrong, wrong address, address is incorrect, incorrect address, address is not correct,
     address is incomplete, address has changed, address changed, change the address, change my address, change address,
     update my address, update the address, update address, new address, different address, house no is missing,
     house number is missing, house no missing, house number missing, house no was missing, house number was missing,
     flat number is missing, flat no is missing, pincode is wrong, pincode was wrong, pin code is wrong, wrong pincode,
     pincode is incorrect, landmark is missing, landmark is wrong,
     address galat*, galat address*, address change*, address badal*, naya address*, address adhura*, ghar ka number missing*,
     ghar ka number galat*, house number missing*, pincode galat*, pin code galat*, pin galat*, pata galat*, galat pata*,
     पता गलत*, गलत पता*, पता बदल*, नया पता*, पता अधूरा*, एड्रेस गलत*, एड्रेस बदल*, पिनकोड गलत*, पिन कोड गलत*, घर का नंबर गलत*,
     முகவரி தவறு*, முகவரி தப்பு*, முகவரி சரியில்லை*, தவறான முகவரி*, முகவரி மாற்ற*, முகவரியை மாற்ற*, புதிய முகவரி*, அட்ரஸ் தப்பு*,
     அட்ரஸ் தவறு*, அட்ரஸ் மாற்ற*, பின்கோடு தவறு*, பின்கோடு தப்பு*`,
  ],
];

/** Read after the day and the slot have been taken out, because "nahi" in "kal nahi" belongs to "kal". */
export const REST_OF_MEANINGS: [Say | "ignore" | "fine", string][] = [
  [
    "deliver",
    `call me before*, call before*, call me when*, aane se pehle call*, pehle call*, call karke aana, आने से पहले*,
     வரும் முன்*, வருவதற்கு முன்*,
     i want it, want it, want this, want my*, want the*, i want, need it, need my*, need this, send it again, send it, send my*,
     send the*, please send, redeliver*, deliver it, deliver my*, deliver the*, deliver again, deliver*, bring it*, bring my*,
     come again, come back, come, try again, will take it, will accept*, accept*, give it to*,
     chahiye*, chaiye*, chahie*, bhej do*, bhej de*, bhejo*, bhejna*, bhej*, aa jao*, aa jana*, aa jaana*, aajao*, aajana*, aao, aana,
     aaiye, aa sakte*, le aao*, le aana*, le lunga*, le lungi*, le loonga*, lunga*, lungi*, loonga*,
     चाहिए*, भेज दो*, भेज दीजिए*, भेज देना*, भेजिए*, भेजो*, भेजना*, भेज*, आ जाओ*, आ जाइए*, आ जाना*, आइए*, आओ, आना, ले आओ*, ले लूंगा*,
     ले लूंगी*, लूंगा*, लूंगी*, डिलीवर*, डिलीवरी कर*,
     வேண்டும்*, வேணும்*, வாருங்கள்*, வாங்க, வாங்கள், வரலாம்*, வரவும்*, வர சொல்லுங்க*, அனுப்புங்கள்*, அனுப்புங்க*, அனுப்பவும்*, அனுப்பு*,
     கொண்டு வா*, கொண்டுவா*, டெலிவரி செய்*, டெலிவரி பண்ணு*, வாங்குகிறேன்*, வாங்கிக்கிறேன்*, வாங்கிக்கொள்கிறேன்*, எடுத்துக்கொள்கிறேன்*,
     vaanga*, vanga*, anuppunga*, venum*, vendum*`,
  ],
  [
    "question",
    `who is this, who are you, who is it, whos this, who r u, which company, what company, what is this, whats this, what is it,
     what did i order, what i ordered, what is my*, whats my*, whats in*, what is in*, what order, which order, which parcel, what parcel, which item, what item, which product,
     what product, order details, where is*, wheres*, where are*, when will*, when is*, tracking*, track*, status*, how much*,
     how many*, amount*, price*, cost*, is this real, is this genuine, scam*, fraud*, fake*, genuine*, why*,
     aap kaun*, tum kaun*, kaun bol*, kaun hai*, kaun ho*, kaun*, konsa*, kaunsa*, kya order*, kis cheez*, kya hai ye*, mera order kya*, order kya hai*, kitna*,
     kitne*, kitni*, kahan*, kaha*, kidhar*, kab aa*, kab mil*, kab tak*, kab*, kyun*, kyu*,
     कौन*, कौनसा*, क्या ऑर्डर*, यह क्या है*, ये क्या है*, मेरा ऑर्डर क्या*, ऑर्डर क्या है*, कितना*, कितने*, कितनी*, कहां*, कब*, क्यों*,
     யார்*, எந்த ஆர்டர்*, என்ன ஆர்டர்*, என்ன பார்சல்*, இது என்ன*, ஆர்டர் என்ன*, எவ்வளவு*, எங்கே*, எங்க, எப்போது*, எப்போ*, ஏன்*, yaaru*, evlo*`,
  ],
  [
    "address_ok", // "The same": the address we have is right.
    `same as before*, same only, same hai*, same, wahi*, wohi*, वही*, அதேதான்*, அதே*`,
  ],
  [
    "change", // Something else than we offered, without saying what. "Yes, but ..." is not a plain yes.
    `but, change*, another*, other day, other time, other slot, some other*, different*, instead of*, modify*, except*, unless*,
     lekin*, magar, badal*, badlo*, dusra*, dusre*, doosra*, doosre*, koi aur*, kisi aur*, alag*,
     लेकिन, मगर, बदल*, दूसर*, कोई और*, किसी और*, अलग*, ஆனால், ஆனா, மாற்ற*, மாத்த*, மாத்து*, வேற*, வேறு*`,
  ],
  [
    "no",
    `dont know*, do not know*, not sure*, no idea*, no landmark*, nahi pata*, pata nahi*, nahi maloom*, koi landmark nahi*,
     landmark nahi*, पता नहीं*, नहीं पता*, मालूम नहीं*, कोई लैंडमार्क नहीं*, लैंडमार्क नहीं*, தெரியாது*, தெரியல*, லேண்ட்மார்க் இல்ல*,
     not correct*, not right*, not ok*, not fine*, not good*, not possible*, doesnt work*, does not work*, wont work*, incorrect*,
     wrong*, cant*, cannot*, no, n, nope, nah, not, dont, never,
     sahi nahi*, theek nahi*, thik nahi*, nahi ho*, galat*, nahi*, nahin*, nhi*, nai, naa, na, mat,
     सही नहीं*, ठीक नहीं*, नहीं*, नही*, ना, मत, गलत*,
     சரியில்லை*, சரி இல்லை*, சரியல்ல*, முடியாது*, இல்லை*, இல்ல, தவறு*, தப்பு*, illai*, illa, 👎, ❌`,
  ],
  [
    "yes",
    `yes*, yeah*, yep*, yup*, yea, y, sure*, confirm*, correct*, absolutely, definitely, exactly, agreed, agree, go ahead,
     please do, do it, that is right, thats right,
     haan*, haa, ha, han, haanji*, hanji*, ji haan*, ji han*, bilkul*, zaroor*, jarur*, pakka*,
     हां*, हा, हांजी*, जी हां*, बिल्कुल*, बिलकुल*, जरूर*, पक्का*, कन्फर्म*, यस*,
     ஆம்*, ஆமாம்*, ஆமா*, உறுதி*, நிச்சயம்*, நிச்சயமா*, கண்டிப்பா*, யெஸ்*, aama*, ama, amam, amaam, 👍, ✅`,
  ],
  [
    "fine", // A softer yes. Next to a day or a slot it only means "that one suits me".
    `ok*, okay*, k, kk, right*, fine*, great*, good*, perfect*, done*, works*, sounds good,
     theek*, thik*, teek*, sahi*, accha*, acha*, achha*, chalega*, chalo*, kar do, kardo, kar dijiye*, kar dena*, karo, ji,
     ठीक*, सही*, अच्छा*, चलेगा*, कर दो, कर दीजिए*, कर दीजिये*, कर देना*, करो, जी*, ओके*,
     சரி*, ஓகே*, ஓகெ*, நல்லது*, அப்படியே செய்*, செய்யுங்கள்*, செய்யுங்க*, பண்ணுங்க*, பண்ணுங்கள்*, seri*, sari, 👌`,
  ],
  [
    "thanks",
    `thanks*, thank you*, thank u*, thankyou*, thx, ty, tq, shukriya*, dhanyavaad*, dhanyawad*, dhanyavad*,
     धन्यवाद*, शुक्रिया*, நன்றி*, nandri*`,
  ],
  [
    "ignore", // Small words that carry no request.
    `a, an, the, i, im, ill, id, ive, am, is, are, was, were, be, been, it, its, this, that, thats, these, those, to, of, in, on, at, by, for,
     from, with, and, or, so, if, then, as, me, my, mine, we, us, our, you, your, u, he, she, him, her, they, them, his, please,
     pls, plz, plss, kindly, sir, madam, maam, bro, brother, bhai, bhaiya, bhaiyya, didi, dear, hi, hello, hey, sorry, just, only, also,
     again, back, now, right now, here, there, will, would, can, could, should, shall, may, do, does, did, have, has, had, get, got, let,
     make, give, take, be at home, home, at home, available, actually, really, very, too, instead, anymore, any more, some, any, one, all,
     else, still, already, time, day, date, slot, address, pincode, landmark, free, order*, parcel*, package*, delivery*, item*, product*, courier*, works for me, for me,
     asap, soon, quickly, immediately, urgent*, u, ur, rather, about, what, whats, how, who, when, where,
     hai, hain, hoon, hu, hun, ho, tha, thi, the, thhe, ka, ki, ke, ko, se, pe, par, mein, me, mai, main, maine, mene, mera, meri, mere, mujhe,
     mujhko, hum, hume, humara, hamara, aap, aapka, aapko, tum, tumhara, ye, yeh, yah, wo, woh, vo, bhi, hi, to, toh, aur, ya, ab, abhi, jaldi,
     phir, pehle, kya, sir ji, kar, karna, karu, karun, karoon, do, de, dena, dijiye, hoga, hogi, raha, rahe, rahi, rahunga, rahungi,
     ghar, sakta, sakti, sakte, du, dun, dunga, sab, log, hua, gaya, wala, wali, koi, ek, thoda,
     है, हैं, हूं, हू, हो, था, थी, थे, का, की, के, को, से, पे, पर, में, मै, मैं, मैंने, मेरा, मेरी, मेरे, मुझे, हम, हमें, हमारा, आप, आपका, आपको, तुम, यह, ये, वह, वो, भी, ही,
     तो, और, या, अब, अभी, जल्दी, फिर, पहले, क्या, कृपया, कर, करना, करूं, दे, दो, देना, दीजिए, होगा, रहा, रहे, रही, रहूंगा, रहूंगी, घर, सकता, सकती, सकते, सर,
     भाई, भैया, सब, एक, ऑर्डर*, पार्सल*, डिलीवरी*, लोग, सॉरी, प्लीज, हैलो,
     நான், என், எனக்கு, எங்கள், எங்க, நீங்கள், நீங்க, உங்கள், இது, இந்த, அது, அந்த, தயவுசெய்து, தயவு செய்து, இனி, இப்போது, இப்போ, உடனே,
     வீட்டில், வீட்டுல, இருப்பேன், இருக்கிறேன், மட்டும், தான், ஒரு, மற்றும், அப்படியே, கொஞ்சம், மீண்டும், திரும்ப, இதை, அதை, செய்துவிட்டேன், பண்ணிட்டேன், ஆர்டர*, பார்சல*, டெலிவரி*,
     சார், மேடம், அண்ணா, ப்ளீஸ், ஹலோ, da, anna, enaku, enakku, pannunga, panunga, pannu`,
  ],
];

/** Words that mean "stop messaging me" only when nothing else is said: "STOP", "please stop". */
export const BARE_STOP = `stop, stop it, stop this, stop now, band karo, bas karo, स्टॉप, बंद करो, बंद कीजिए, रोको, ஸ்டாப், நிறுத்து*`;

export const MAY_STAND_NEXT_TO_STOP = `please, pls, plz, kindly, just, now, right now, immediately, ok, okay, no, yes, haan, sir, ji, bhai,
  yaar, thanks, thank you, all, everything, kar do, kardo, karo, kar dijiye, kijiye, प्लीज, कृपया, जी, தயவுசெய்து, ப்ளீஸ்`;

/**
 * Brings text to one plain form, so that "Don't", "फ़ोन" and "haaaan" match the lists however they
 * were typed: small letters, no punctuation, one space between words and one at each end.
 */
export function plain(text: string): string {
  const words = text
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

/** Makes one pattern out of a list. The longest phrase wins, and only whole words match. */
export function pattern(list: string): RegExp {
  const phrases = list
    .split(",")
    .map((phrase) =>
      phrase
        .trim()
        .split(/\s+/)
        .map((word) => (word.endsWith("*") ? `${plain(word).trim()}[^ ]*` : plain(word).trim()))
        .join(" "),
    )
    .filter((phrase) => phrase.length > 0)
    .sort((a, b) => b.length - a.length);
  return new RegExp(`(?<= )(?:${phrases.join("|")})(?= )`, "gu");
}
