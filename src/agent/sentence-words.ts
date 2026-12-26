import { plain } from "./words";

/**
 * Words that people use in a sentence, and never in an address: "your boy KNOWS the place", "let me CHECK".
 *
 * Two readers need them right after we have asked for an address. The rules, so that they do not take
 * such a sentence for a street. And the masking, which hides every other word from the AI at that point:
 * these words give nobody away, and without them the AI could not tell a sentence from an address.
 *
 * So no word that is part of a name or a place may stand here: "service" and "link" are roads, "beta" is a
 * sector and "bata" a shoe shop. The names test in tests/unit/mask.test.ts watches over this list as well.
 */
const LIST = `
  give gives gave given giving tell tells told telling say says said saying ask asks asked asking know knows knew known
  think thinks thought check checks checked checking wait waits waited waiting let lets see saw seen seeing read share
  shared sharing speak spoke talk talked talking reply replied replying answer answered explain understand understood
  remember forget forgot forgotten want wants wanted needs needed helped make makes made making put keep kept keeps goes
  going went gone go comes find finds buy bought sell ordered ordering refused accept accepted opened closed start
  started finish finished happen happened happening mean means meant mentioned provide provided contacted confirm
  confirmed complete completed fill filled visit visited miss missed lose lost break broke broken anyone someone
  somebody nobody everyone everybody anything nothing something everything myself yourself himself herself other others
  another each every both many much most few less several lots enough very too so really always never ever often
  sometimes usually once twice yet since until till while because during about around through without maybe perhaps
  probably surely sure soon later earlier early quickly immediately asap properly correctly clearly easily exactly
  obviously seriously finally recently currently whose whom whichever than such else like cannot wont doesnt isnt arent
  wasnt werent havent hasnt hadnt wouldnt couldnt shouldnt lemme gonna wanna gotta boy guy guys customer problem issue
  ive weve youve theyve
  mistakenly reason info details detail thing things question label sticker invoice app gps wife husband daughter
  neighbour neighbours neighbor neighbors watchman write writes writing written wrote
  locked blocked flooded narrow missing allowed allowing far same
  msg msgs mssg messages sms texts notification notifications reminder nope nah dnt dont didnt cancelled
  add added adding note mention include included including wrong incorrect incomplete mistake

  batao batata batati bataya bataye bataunga batana bataiye bol bolo bole bolta bolna boliye dekh dekho dekhta dekhiye
  ruk ruko rukiye rukna samajh samjho samjha samjhe puch pucho pucha poocho poocha puchiye milta milte milega mila milna
  mangwaya mangaya hota hoti hote hoga hogi honge sakta sakti sakte chahta chahte chahti lagta lagti lagega aati aate
  aaunga aaungi aayega aayegi aayenge aayi jaata jaati jaate jaunga jayega jaana bhejta bhejte bhejunga bhejungi bheja
  bheji deta dete deti dunga dungi doonga diye leta lete lunga lungi karta karti karte karunga karungi karenge karega
  karke rakho rakha rakhna thoda thodi likha likhi likhe zyada jyada kam bahut bohot hamesha kabhi aksar kisi kisko kisne usko usse unko
  unhe unse isko isse khud dono log logon ladka ladke bachche shayad zaroor jarur zarur bilkul problem dikkat aisa aise
  waisa jaisa kaise kaisa kyunki kyonki isliye warna matlab baaki poora dhoondh dhundh padosi biwi pati beti mummy
  band khula khuli kharab galat adhura adhoora wahi
  mt ni nhi nahin naa zarurat jarurat zaroorat jaroorat jarurt zarurt bta btao btana btata btati btaya btaunga btaungi
  bataungi bataoonga puchke puchkar poochke poochkar puchke pucch poochna puchna puchh sochke sochkar sochna krna krdo kro krke krdena skta skti
  skte rha rhi rhe rhunga rhungi

  बता बताओ बताता बताया बताऊंगा बताइए बताना बोलो बोला बोलिए बोलना देखो देखिए देखा रुको रुकिए रुकना समझ समझा पूछो पूछा
  पूछिए मिलता मिलते मिलेगा मिला मिलना मंगवाया मंगाया होता होती होते होगा होगी होंगे सकता सकती सकते चाहता चाहते चाहती
  लगता लगेगा आता आती आते आऊंगा आऊंगी आएगा आएगी आएंगे जाता जाती जाते जाऊंगा जाएगा जाना भेजता भेजते भेजूंगा भेजूंगी भेजा
  भेजी देता देते देती दूंगा दूंगी दूं लेता लेते लूंगा लूंगी करता करती करते करूंगा करूंगी करेंगे करेगा करके रखो रखा रखना
  थोडा थोडी ज्यादा कम बहुत हमेशा कभी किसी किसको किसने उसको उसे उससे उनको उन्हें उनसे इसको इससे अपना अपने अपनी खुद दोनों
  लोग लोगों लडका लडके बच्चे शायद जरूर बिल्कुल बिलकुल समस्या दिक्कत ऐसा ऐसे वैसा जैसा कैसे कैसा क्योंकि इसलिए ताकि वरना
  मतलब बाकी पूरा पडोसी पत्नी पति बेटा बेटी मम्मी बॉय लिखा
  बंद खुला खुली खराब गलत अधूरा वही
  नी नहि मना जरुरत बताऊंगी बताउंगा बताउंगी बताती पूछ पूछके पूछकर पूछना पूछूंगा पूछूंगी सोचकर सोचके सोचना हु हुं मैसेज मेसेज मेसज संदेश

  சொல் சொல்லு சொல்லுங்க சொல்லுங்கள் சொல்றேன் சொன்னேன் சொன்ன சொன்னாங்க சொல்ல தெரியும் தெரியாது தெரியல தெரியுமா தெரிஞ்ச
  கேளுங்க கேட்டேன் கேட்டாங்க கேக்க பாருங்க பாருங்கள் பார்த்து பாத்து பாக்கறேன் பார்க்கிறேன் பாக்க இருங்க இருங்கள் வெயிட்
  கொடுத்தேன் குடுத்தேன் குடுக்க கொடுக்க குடுத்துட்டேன் தரேன் தர்றேன் தருவேன் தருகிறேன் அனுப்பறேன் அனுப்புறேன்
  அனுப்புவேன் அனுப்பினேன் அனுப்புகிறேன் வருவேன் வருது வரும் வந்தாங்க வரல வரவில்லை வந்தார் போனேன் போறேன் போகிறேன்
  பண்ணுங்க பண்றேன் பண்ணேன் பண்ண பண்ணி பண்ணுவேன் செய்யுங்க செய்யுங்கள் செய்கிறேன் இருந்தேன் இருந்துச்சு இருந்தது
  இருப்பேன் இருக்காங்க ஆகும் ஆச்சு முடியும் முடியாது முடியல எல்லாம் எல்லாரும் யாரும் யாரோ யாராவது ஏன் எப்படி என்ன எது
  எதுவும் எதுக்கு எப்பவும் அடிக்கடி ரொம்ப கொஞ்சம் அதிகம் சீக்கிரம் அப்புறம் பிறகு ஏற்கனவே ஆனா ஆனால் அதனால ஏன்னா பிரச்சனை
  பிரச்சினை பையன் ஆள் மனைவி கணவர் எழுதி எழுதியிருக்கு லொகேஷன் சரி சரியா சரியான சரிதான் தப்பு தப்பா தவறு தவறான இருக்கு
  இருக்கும் இருக்கற இருக்கிற மாத்த மாத்தி மாத்துங்க மாத்தணும் கேட்டு கேட்டுட்டு முழு முழுசா
  மூடி மூடியிருக்கு பூட்டி பூட்டியிருக்கு
  வேண்டா வேணா வேண்டாங்க வேணாங்க வேண்டாமே வேணாமே இல்லங்க இல்லைங்க இல்லீங்க கூடாது தேவை தேவையில்ல தேவையில்லை தேவயில்ல தேவல்ல அப்பறம் யோசிச்சு
  மெசேஜ் மெசெஜ் மெசஜ் மேசேஜ் மெஸேஜ் மெசேஜு செய்தி சொல்லுறேன் சொல்லறேன் சொல்றோம் வர்றேன் வராது வராதீங்க வேணுமா
  venda vena venaam vendaam venanga vendamnga ila illanga illainga illama koodathu koodadhu kudathu theva thevai thevaiyilla thevailla
  kettu kettutu ketutu kekren ketkaren yosichu solran sollren solluren aprm apram apuram appurama sollunga solren sonnen theriyum theriyadhu theriyathu
  theriyala kelunga kettaen paarunga pathu irunga kuduthen kuduthuten tharen anupparen anuppuren varuven varudhu varala
  vandhanga ponen poren panren pannunga pannitten irundhen irukken irukku mudiyum mudiyadhu mudiyala ellam yarum yaaru
  yen eppadi enna edhu romba konjam seekiram appuram aana aanaal pirachanai paiyan`;

/** In plain form, see words.ts. */
export const SENTENCE_WORDS: ReadonlySet<string> = new Set(plain(LIST).trim().split(" "));
