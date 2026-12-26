/**
 * The words that may leave our server. See mask.ts.
 *
 * Collected on 25 December 2026 with small AI models. They listed the words and the verb forms people use
 * in everyday chats, with the usual spellings of the most frequent ones, and wrote about 23,000 made-up
 * chat messages in English, Hinglish, Hindi and Tamil. The words of our own rules were added. Then we took
 * out every word that is also a name: 7,012 Indian first names, surnames, cities and localities, and most of
 * the 5,786 words that streets, buildings and shops are named with ("green", "royal", "lotus"). A bigger
 * model read the list three times, for names we had missed and for junk. No customer data was used.
 *
 * A word that is missing here costs a little understanding. A name that is here would leave our server.
 * So when in doubt, take the word out. tests/unit/mask.test.ts checks the list.
 */
const LATIN = `
  a aa aab aabhar aach aacha aachaa aachchu aachu aachunu aada aadamee aadanum aadat aadha aadhaa aadhay aadhe aadhee aadhey aadhha aadina aadinaa aadinaan
  aadmi aadudhu aaduvaanga aaega aaegi aaenge aaengi aaf aafar aag aaga aagaadheenga aagaadhu aagaama aagaar aagadhaa aagadhe aagadheenga aagadhu aagadhunu
  aagakoodadhu aagala aagalaam aagalam aagalaye aagale aagali aagama aagantuk aaganum aagapogudhu aagapoguthu aagaraanga aagaren aagathu aagattum aagave aagay
  aage aagi aagiduchaa aagiduchu aagiduchuna aagidudhu aagidum aagiduma aagidumnu aagidumo aagiduthu aagiduve aagiduven aagikitte aagira aagiraan aagireergal
  aagiren aagirukka aagirukkaadhu aagirukko aagirukku aagiruku aagirundha aagitaan aagite aagiten aagittaanga aagitten aagitu aagrom aagu aagudha aagudhaa
  aagudham aagudhe aagudhu aagudhunna aagudu aagugirom aagum aaguma aagumaa aagumbodhu aagume aagumla aagumnu aagumo aagunga aagura aaguraanga aaguradhu
  aaguradhukku aaguradhukulla aagurathukulla aaguren aaguringa aaguthu aaguvaal aaguvaan aaguvaar aaguvan aaguvanga aaguveenga aaguveergal aaguven aai aaitem
  aaiye aaiyega aaiyo aaj aaja aajaa aajaiye aajana aajao aajayega aajayegi aajayenge aajkal aajkall aakar aake aakheer aakhir aakhiri aakhr aakhree aakhri
  aakiduchu aakiteenga aakkaadheenga aakkineenga aakkureenga aakum aal aala aalai aalas aall aaloda aalodadhaa aalu aalukku aaluku aalum aalunga aama aamaa
  aamaah aamaam aamaamda aamaamdi aamaamnga aamaanga aamaava aamad aamadi aamaithaan aamama aamanga aamathaan aamaunga aamava aamda aamla aamle aamppa aamunga
  aan aana aanaa aanaah aanaal aanaalum aanaan aanaanga aanaar aanadhu aanadhukkapram aanadhukku aanadhum aanae aananga aanch aandhi aandu aane aaneh aanen aani
  aank aankda aankh aankhein aankhen aankhon aanlain aanline aann aansu aanu aany aao aaoge aaogi aaoon aaoonga aap aapees aaph aaphar aapis aapji aapka aapkaa
  aapkaah aapkay aapke aapkee aapkey aapki aapko aapnay aapne aapneh aapp aapse aapsey aar aaraam aarala aaram aarambattum aarambi aarambichaanga aarambichacha
  aarambichadhu aarambichanga aarambichen aarambichidalaam aarambichiduchu aarambichiduven aarambichiduvom aarambichiruchu aarambichirukku aarambichittom
  aarambichom aarambichu aarambichudhu aarambikka aarambikkalaam aarambikkaradhukku aarambikkiraanga aarambikkiranga aarambikkirathukulla aarambikkiren
  aarambikkunga aarambinga aarambippaanga aarambippen aarambippom aararai aari aaril aarodu aarokkiyam aarokkiyama aartar aartarai aartaray aarudhal aarukku
  aarula aas aasa aasaan aasai aasaiya aasaiye aasan aasapaduren aasirvaadham aasman aaspaas aaspathri aata aataa aate aatee aateh aatey aath aathh aatho aathon
  aati aattam aattaren aau aaun aaunga aaungi aavaan aavaanga aavadhu aavala aavashyak aave aaveenga aaven aavom aaw aay aaya aayaa aayachu aaye aayega aayegi
  aayeh aayein aayen aayenge aayengi aayi aayiducha aayiduchaa aayiducham aayiduchu aayiduchuna aayidum aayiduma aayidunga aayiduthu aayiduva aayiduven aayie
  aayiram aayiruchu aayirukka aayirukkalam aayirukken aayirukku aayirukkum aayirundha aayirundhaan aayirundhaanga aayirundhadhu aayirundheergal aayirundhen
  aayirundhom aayirundhuchu aayirundhuthu aayitaan aayitanga aayiten aayitiya aayitom aayitta aayittaanga aayitten aayngi aayun aaz aazham aazhu ab abandon
  abandoned abandons abb abe abey abhaar abhee abhi abhy ability able abnormal aboard about above abroad abrupt abruptly absence absent absolute absolutely
  absorb absorbed absorbing absorbs abstract absurd abundant abuse abused abuses ac academic accent accept acceptable accepted accepts access accessible
  accessories accha acchay acche acchha acchi accident accidental accidentally accompanied accompany accomplished according accordingly account accountability
  accounting accountu accurate accurately acha achaa achaanak achaji achanak achar achchhi achchi ache ached aches achha achhe achhey achhi achi achieve
  achieved achievement achieves achieving aching acid acknowledged acknowledgement across act acted acting action activate active actively activities activity
  actor actress acts actual actually ad ada adaa adaan adab adada adadaa adadha adaichirukku adaippu adaiyaalam adakka adanala adangave adangudhu adangura
  adapter adchaa add added adding addition additional additionally addres addrese address adds ade adenga adept adh adha adhaan adhae adhai adhaivida adhaiyala
  adhaiyum adhala adhan adhanaala adhanala adhattadheenga adhaye adhayum adhe adhellam adhiga adhigaarikku adhigam adhigama adhigamaa adhigamaagudhu adhigamnu
  adhik adhikama adhil adhilirundhu adhinga adhoda adhoora adhu adhudhaan adhukapram adhukkapparam adhukku adhukkulla adhukkum adhukondu adhukooda adhukulla
  adhul adhula adhulayum adhule adhunaala adhura adhuraa adhuthaan adhuthan adhuvaraikkum adhuve adhuvum adicha adichaa adichadhu adichadhum adichalum adichanga
  adichathu adichcha adichchathu adichen adichha adichirukkum adichirunga adichittu adichitu adichu adichudhu adichudren adichuduchu adichuttu adigam adikama
  adikka adikkaadheenga adikkaama adikkadheenga adikkadi adikkala adikkama adikkanumna adikkattuma adikkireenga adikkiren adikkudha adikkudhu adikkum
  adikkumbodhu adikkuthu adikudhu adikutha adikuthu ading adinga adippen adjacent adjust adjusted adjustment adkadi admi admin admire admission admit admits
  admitted adopt adopted adopts adorable adore adrak adras adres adress adrress adrs adrss ads adsath adtalis adtees adukki adukku adula adult aduppa aduppu
  aduppula adutha aduthaan advance advanced advances advancing advantage adventure advert advertisement advertising adverts advice advisable advise advised
  adviser advises advising advisor aee aega aegi aenge aengi aesa aesthetic aethureenga afaik afer affair affect affected affecting affects afford affordable
  affords afr afraid afresh afsos after afternoon afternoons afterward afterwards afwaah again against agala agale agar age aged agency agenda agent agents ager
  ages aggressive agile agla aglaa aglay agle aglee agley agli aglii ago agr agree agreed agreeing agreement agrees agudhu agum ah ahead ahnu ai aid aidea aidi
  aidia aidiya aijent aik aim aimbathu aimbathukku aimbathula aimed aiming aimpathu aims aindhu ainooru aint ainthaal ainthai aintharai ainthil ainthodu ainthu
  ainthukku air aircon aircraft aired airing airplane airs airtight airy aisa aisaah aise aiseh aisey aisi aisle ait aitem aiti aittam aiya aiyayo aiydea aiye
  aiyo aj aja ajaa ajar ajeeb ajeebh ajib ajj ajkal ajkl aka akaa akad akar akdu akela akele akeli akhbaar akheree akhir akhiri akhri akk akka akkaa akkaavum
  aksar akshar aksharam akshr alaaram alaarm alag alagse alaikum alainjen alainjom alaiy alaiya alamaari alanjitten alaram alarm alarmed alarming alarms alarum
  alas alatchiyam alav alava alavu alavukku album alcohol aleiya alert alerts alfaaz alg algg alike alive all alladhu allag allathu allergen allergic allergy
  allow allows alls almari almost alone alonee along aloo alot aloud alphabet already alright alrighty alrm also alter alteration alterations alternate
  alternative alters although altogether alu alukku aluthupochu alv alvida always am ama amaa amaam amaidhi amaidhiya amaidhiyaagum amaidiya amaithia amaithiya
  amaiya amaiyattum amam amanga amaount amateur amateurs amaunt amavukku amazed amazing amazingly ambassador ambathu ambiguous ambitious ambulance amends amm
  amma ammaa ammaavukku ammaikku ammavku ammavoda ammavukku ammavuku ammi amnt among amont amount amounts amountu amountum amthiya amukinaan amukinen amukkinaan
  amukkinaanga amukkinanga amukkineenga amukkinen amukku amukkum amukkunga amukkura amukkuraanga amukkuren amukkuvaanga amukkuvanga amukkuven amunga amuse
  amused amuses amusing amuthina amuthinaan amuthinaanga amuthineenga amuthinen amuthum amuthunga amuthura amuthuren an ana anaal anaindhuduchu analog analysis
  analytical anbudan anchu ancient and anda andaaz andaaza andar andarhi andarme andaza ander andh andha andhapakkam andhar andhera andhi andho andr ane ang
  anga angae angaikku angakku angaye ange angee anger angey angeye angga angge angirundhu angle angrier angrily angry angu angular animals animated aniyaayam
  anj anjai anjju anjodu anjukku anjula anjuu ank ankh ankle ankles anmathi anmthi ann annaa annae annaikku annan annay anne annee anniversary announce
  announced announcement announcements announces announcing annoy annoyance annoying annoys annual annually another anp anpadh anpi anpina anpna answer
  answerable answers anta anth antha antim antiseptic antisocial anubina anugaatheenga anumaathi anumadhi anumathi anumati anupa anupadheenga anupattuma
  anupchuten anupi anupidinga anupidu anupidung anupidungal anupiduven anupii anupin anupina anupinaa anupinen anupinna anupinnen anupirukeenga
  anupirundheengala anupiten anupitten anupiyadhu anupnen anuppa anuppaadhe anuppaadheenga anuppaadhenga anuppaama anuppaanga anuppach anuppachchol
  anuppachchollu anuppachchollunga anuppachonnaanga anuppachonnaar anuppachonnen anuppadheenga anuppadhing anuppadhinga anuppadhu anuppaen anuppala anuppalaam
  anuppalaama anuppalaamaa anuppama anuppanga anupparen anuppathinga anuppattuma anuppavechaan anuppavechaanga anuppen anuppi anuppichaan anuppichaanga
  anuppichen anuppichu anuppida anuppidaadheenga anuppidalaam anuppidren anuppidu anuppidung anuppidunga anuppidungga anuppiduvaen anuppiduvanga anuppiduven
  anuppiduvom anuppikko anuppikkodu anuppin anuppina anuppinaa anuppinaai anuppinaal anuppinaan anuppinaanga anuppinaar anuppinadhula anuppinaen anuppine
  anuppineenga anuppineengala anuppineergal anuppinen anuppinom anuppirukaanga anuppirukken anuppirukkom anuppirundha anuppitaan anuppitaanga anuppitaen
  anuppitain anuppiteenga anuppiten anuppitten anuppittn anuppittu anuppitu anuppivai anuppivaikka anuppivaithaanga anuppivaiththen anuppivaiyunga anuppivechen
  anuppivechidu anuppivechunga anuppividu anuppividunga anuppiyaachu anuppom anuppradha anuppren anuppu anuppum anuppumbodhu anuppuna anuppunaanga anuppunadhu
  anuppunen anuppunga anuppungal anuppungo anuppunna anuppura anuppuradha anuppuradhai anuppuradhu anuppuraen anuppureenga anuppurein anuppuren anuppuvaai
  anuppuvaal anuppuvaan anuppuvaanga anuppuvaar anuppuvadhai anuppuvanga anuppuveenga anuppuveengala anuppuveengalaa anuppuveergal anuppuvein anuppuven
  anuppuvom anuppy anupu anupuna anupunga anupuren anupuveengala anxiety anxious any anybody anyhow anymore anyone anyones anything anytime anyway anyways
  anywhere aoge aogi aor aorder ap apa apadiye apana aparahna apart apartment apdet apdi apdinnu apdithaan apdiya apdiyah apdiye apdye apeesla apeesukku apk
  apka apke apki apko apmaan apn apna apnaa apnapan apnay apne apnee apney apni apnii apo apologies apologise apologising apologize apologized apologizes
  apologizing apology app appa appaa appadi appadithaan appadiya appadiyaa appadiyae appadiye appah apparam apparama apparently appavoda appavum appear
  appearance appetite appetizing apph applause appliance application applied apply appo appoave appodhaikku appoh appointment appointments appothaan appove
  appreciate appreciated appreciates appreciating apprma approach approaching approm appropriate approval approve approx approximate approximately apps appuram
  appurama appuramaa appuramthaan appuramum appurathu apram aprama april aprm aprom apron aps apse apuram apurama araam arachachu arai araichen araichitu araii
  araikka araikkanum araikkiren araikren araimani araiu araiy araiya aray archive archived are area arent arey argh argue argued argues arguing argument
  arimugam arisi arived ariveilla arm armed arming arms aromatic around arrange arrangement arrangements arre arrears arrey arrival arrive arrived arrives
  arrivin arrogance arrogant artham article articulate artificial artificially artistic artsy arty aru arubathu arugil arumai arundhuduchu arupathu as asaan
  asaindhuchu asal asalee asambhav asan asandhu asandhuru asap asar asathi ashamed ashubh aside asignment asingama ask asked askin asking asks asl aslee asleep
  asli aslii asn aspataal aspect asptal assalamu assalamualaikum assemble assessment asset asshole assi assign assigned assignment assignments assignmnt assist
  assistance assistant assume assumed assumes assuming assumption assurances at ata atah atak ataki atakna atakti ate ath atha athaan athaann athaanve athai
  athais athaiyala athaiyum athak athala athan athanaal athanaala athanala atharah athasi athavan athavida athe athellaam athellam athhattar athigam athigama
  athikam athikama athil athilirundhu athkku athlete athletic athn athnl athoda athon aththa athu athudaya athudhaan athukapram athukku athukkulla athukondu
  athukooda athuku athukull athukulla athula athule athunaala athuthaan athuthan athuve ati atk atka atkaa atkaah atkao atke atkee atkengi atki atkiye atkk atko
  atkta atkte atkti atkunga atkungi atm atras attach attached attachment attack attacks attak attandance attempt attempts attemptu attend attendance attendant
  attendence attends attention attentive attitude attract attractive attracts aty atypical audible audience audio audit audition auf august aunga aungi aunt
  auntie aunties aunts aunty auntyji auntys auntyy aur aurat aurt authentic author auto automaatic automated automatic auzaar ava avai avaikku availability
  available aval avala avalai avalaiya avalaiyum avale avalidam avalidamirundhu avalilirundhu avalitta avalkitta avalkooda avalku avalkuda avall avaloda avalodu
  avalta avaludan avaludaya avalukitta avalukku avaluku avan avana avanai avanaiya avanaiyum avanga avangakita avangakitta avangal avangala avangalai
  avangalaiyum avangale avangalidam avangalilirundhu avangaloda avangalodadhe avangalukitta avangalukku avangaoda avangitta avanidam avanidamirundhu
  avanilirundhu avanitta avankit avankita avankitta avankooda avankuda avanoda avanodu avanudan avanudaya avanuh avanuk avanukitta avanukku avanuku avanunga
  avar avara avaraikkai avargal avargalai avargalaiyum avargalidam avargalidamirundhu avargaloda avargalodu avargaludan avargalukku avargitta avaridam avarkita
  avarkitta avaru avaruk avarukitta avarukku avaruku avasaara avasaram avasarama avasaramaa avasaramna avasarapaduthaama avashya avashyak avasiyam avasthai
  avatrai avatril avatrilirundhu avatrukku average avial avl avlkku avlo avlodhaan avn avng avngkt avnkku avnkt avoid avoids avr avrktt avsra avsrm avun
  avvappozhudhu awaaz awake awar award awards aware away awb awesome awful awhile awkward awn axar aya ayayo aye ayega ayegi ayenge ayengi ayga ayi ayiduch
  ayiduchu ayiram ayiye ayndhu ayo aysa aytu ayya ayyae ayyo azhaga azhagana azhaichutu azhaikkaadhinga azhaippu azhaithu azhara azhichiduvenaa azhikka azhudha
  azhudhaa azhuduttu azhugai azhugudhu azhukka azhutha azhuthaanga azhuthina azhuthinaa azhuthunga baa baad baadal baadh baadka baadke baadki baadme baadmein
  baadmeinh baadse baahar baai baais baakee baaki baakii baakiyaa baakki baaks baal baand baandh baandhne baandi baant baanta baantna baanve baaqi baar baaraah
  baarah baare baari baaris baarish baat baatcheet baatein baath baay baayein baayen baayi babble babies baby babys baccha bacche bacchi bacchon bach bacha
  bachaiye bachana bachane bachao bachat bachay bachcha bachchon bache bachee bachha bachhi bachi bachne bachon back backed background backing backmost backs
  backside backtrack backup backward bad bada badaa badal badaliye badalkar badalkr badalna badalnaa badalne badalon badalta badalte badalti badalunga badalva
  badalvaya badalwana badalwao badalwaye badalwayi badan bade badge badges badh badha badhana badhani badhao badhaunga badhegi badhil badhila badhiya badhke
  badhna badhne badho badhte badi badil badiya badl badla badlay badle badlega badlegi badlenge badley badli badlna badlo badlunga badly badmaash badtameez
  badtameezi badtamiz bae bag bagal bags bagul bahan bahana bahane bahar bahari baharme bahen bahir bahoot bahr bahtar bahu bahut baich bail bait baite baith
  baitha baithaa baithe baithenge baithengi baithh baithi baithii baithiye baithkar baithke baithna baithne baitho baithrha baithrhi baithta baithte baithti
  baithunga baithungi baj baja bajai bajakar bajana bajane bajat bajata bajate bajatt bajay bajaya bajaye bajayi baje bajegi bajet bajey baji bajji bajne bajre
  bajta bajte bajti bakaiti bakbak bake baked bakes baki baking bakrid bakriyon bakshish bakwaas bakwaasii bakwas bakwasi bakwass balaance balam balama balamaa
  balance balanced balancing balans balaveenama balcony balconyla bald balke balki ball balls balm balnce balti ban bana banaa banaayi banah banai banaiye banao
  banaoge banaogi banata banate banati banaunga banaungi banaya banayaa banaye banayega banayegi banayein banayenge banayi band banda bandage bande bandh bandha
  bandhe bandhenge bandhi bandhiye bandhna bandho bandhta bandhte bandhti bandhunga bandhungi bands bane banee banega banegaa banegi banenge baney bangaya
  bangayi bangle bani banja banjaana banjaaye banjaayein banjao banjata banjate banjayega banjayegi banjayenge bank banking banks banku bann banna bannay banne
  bannega banoge banogi banta bantaa bantay bante bantey banti bantii banunga banungi banwa banwaiye banwana banwao banwaoge banwaya banwayega banwayenge
  banwayi bar baraah baraat barah barasenge barbaad barbar bardasht bare barefoot barely bargain barha baris barish barked barometer bars barsaat barse barsega
  bartan bas basath base basement bases bashful basic basically basics basin basket baskets bass bastard bat bata bataa bataai bataana bataao bataau bataaya
  bataee bataenge bataengey batai bataia bataiye bataiyega batameez batan batana batao bataoge bataogi batata batate batati batau bataun bataunga bataungi
  bataya batayaa bataye batayega batayegi batayenge batayi batayiye batch batega bateri bath bathe bathed bathes bathil bathing bathroom baths batn batsman
  battan batter batteries battery batterys batti batting battis battle battled battri batua bavan bawarchi bayam bayama bayamaana bayamuruthudhu bayandhu
  bayandhutten bayangarama bayapadadha bayasi bayein bazaar bbye bc bcchi bch bcha bchaa bchche bchcho bchchon bchha bchi bck bcz bdal bdalna bdhwar bdle bdlna
  be bean beans bear bearable bearing bears beat beats beautiful beautifully became because bech becha beche bechega bechegi bechenge bechh bechi bechna bechne
  becho bechta bechte bechti bechunga bechungi become becomes becoming bed bedding bedla bedridden bedroom beds bedsheets bedtime bee beech beechh beej beemar
  been beer beers bees beet before beforehand beg began begged begging begin beginner beginning begins begs begun behalf behas behave behaved behaves behavio
  behaviour behen behenchod behetar behind behn behne behtar behtareen behter beijat beijjat being beizzat beizzath beizzati bekaar bekar believable believe
  believed believes believing bell bells belne belong belonging beloved below belt belts bench bend bending bends beneath beneficial benefit bent berries berth
  berths besan besharam beside best bet beta bete betee beteh betey beth betha bethi bethkar bethna beti bets better betting between bevakoof bewafa bewakoof
  bewildered bewildering beyond bff bgl bhaag bhaaga bhaagdaud bhaagi bhaagna bhaagne bhaago bhaai bhaar bhaari bhaata bhada bhago bhagwan bhai bhaii bhaijaan
  bhaiya bhaiyaa bhaiyaaji bhaiyya bhajan bhar bhara bharaa bhare bharee bhari bharne bharoge bharosa bharosemand bharr bharri bharte bharwaani bhatti bhay
  bhayya bhee bheed bheeg bheegte bheekh bheetar bhej bheja bhejaa bhejatee bhejay bhejdo bheje bhejee bhejega bhejegi bhejeh bhejein bhejen bhejenge bhejey
  bhejeye bhejha bhejho bheji bhejie bhejii bhejiye bhejiyega bhejiyo bhejn bhejna bhejnaa bhejne bhejni bhejo bhejoge bhejogi bhejra bhejre bhejri bhejta
  bhejtaa bhejtay bhejte bhejtey bhejtha bhejthe bhejthi bhejti bhejty bheju bhejun bhejunga bhejungi bhejva bhejvaana bhejwa bhejwaana bhejwana bhejwao
  bhejwaunga bhejwaungi bhejwaya bhejwayega bhejwayegi bhejwayenge bhenchod bher bhgtan bhhej bhi bhigo bhijva bhijwa bhijwaa bhijwaya bhim bhindi bhitar bhitr
  bhj bhja bhje bhjen bhji bhjiye bhjna bhjne bhjo bhjta bhjte bhjwa bhkh bhl bhn bhojan bhol bhook bhookh bhool bhoolanaa bhoolh bhooliye bhooliyega bhoolna
  bhoolne bhoolta bhoolte bhoolti bhoolungi bhor bhot bhr bhri bht bhtar bhtr bhugataan bhugtaan bhugtan bhuk bhukh bhul bhula bhulana bhuli bhulna bhulo bhulta
  bhulte bhulti bhune bhy bhya bich bicycles big bigaad bigda bigdegi bigdi bigger biggest bii biis bijjt bijlee bijli bike bikes bil bilh bilingual bilkool
  bilkul bilkulh bill billa billed billi billing bills billukku billulae billum billwala bilqul bilula bimar bimari bimonthly bin bina binaa bio biological
  birds biriyani birthday bis biscuit biscuits bistar bit bite bites bitha biting bits bitten bitter bitterly biweekly biwi bizarre bizzat bje bjli bjt bki
  bking bla black blackout blade blame blamed blameless blames blaming bland blank blanket blankets blaring blazing bleak blend blender blessed blessing
  blessings blew bli blind blindfolded blink blinked blissful blkul bll blna blns blo bloated blocked blocking blocks blond blood bloody blouse blouses blow
  blowing blown blows blue blueish bluetooth blunt blur blurred blurry blushing bna bnaa bnd bndh bnega bnegaa bnta bntay bnte bnti boal board boards boastful
  boat boats bodhu bodies body bogus bohot boht bohut boi boil boiled boiling boils bojh bol bola bolaa bolana bolchaal boldly bole bolee bolenge boli bolie
  bolin boliye boliyega boliyeh bolke bolna bolnaa bolnaah bolne bolo bologe bologi boloo bolta bolte bolti bolu bolun bolunga bolungi bone bones bonfire bonus
  boog book booked booking bookish bookmark books bool boola boond boonda boondein boora boore boori boot boots bore bored bori boring boriyaan borrow borrowing
  boss bosses bossy bot botal both bother bothered botl bottal bottle bottom botul bought bounce bounced bounces bouncing bouncy boundary boundless bowl bowled
  bowler bowling bowls box boxes boy boyaai boys boyy bp bra bracket braek brain brains brainy brake branch brand bravely bravo brb bre bread break breakable
  breakdown breakfast breakfasts breaking breaks breakup breath breathe breathed breathing breathless breezes breezy breiku brek brekkie brh bri bricks bridal
  bridge bridges brief briefing briefly brightened brighter brightly brightness brilliant brilliantly bring brings brish brisk briskly brittle brk brng bro
  broad broadcast broadcasts broadly broke broken brokenhearted broom brother brought browser browsing brsh bruh brunch brung brush brushed brushes brushing bss
  bta btaa btaana btaaya btaayi btaiye btana btao btaya btayi bte bthkr bthl bthna bti btl btn btr btry bttry btw btya bua bub bubble bubbles bubbly buck bucket
  buckets buddhi buddy budget budhe budhvar buffet bug bugs build building buildings builds buildup built bujhani buk bukhaar bukhar buking bula bulaa bulaana
  bulaane bulana bulane bulaunga bulaya bulayi bulb bulk bulky bulletin bullock bullshit bumps bumpy bun bunai bunch bund bundle bunk buns buoyant bura buraa
  burah buray burden bure buree buri buried burii burly burn burned burner burning burns burnt burp burped burst bursts bus buses bushes busier busily business
  businesslike busla buso buson buss bustling busy busya but buttermilk buttery button buttoned buttons buy buyer buyers buying buys buzurg buzurgon buzz buzzed
  buzzer buzzing bwy by byaaj bye byee bygone bzy caar cab cabinet cable cables cafeteria caish cake calculate calculation calculator calendar calf call
  callback called caller calling calls callum calm calmer calmest calmly calorie calories came camera campaign campaigns can cancel cancellation cancels cancle
  candle candlelight cannot canopy cans cansel cansil cansl cant canteen cap capable capsule captivating car carbs card cardboard cardd cardio cards cardu care
  cared career careful carefully carefuly careless carelessly carelessness cares caretaker caring carried carrier carries carrom carrot carrots carry carrying
  cars cart carton cartoon cartridge case cases cash cashback cashes cashew cashh cashier cashless cashu casing casual casually cat catch catching catchup
  catchy category caterer cats caught cauliflower cause caused causes causing cautious cautiously cavity cctv cease ceiling cek celebrate celebrated celebrating
  celebration cell centre cereal ceremony certain certainly certificate cha chaabi chaach chaah chaaha chaahi chaahna chaahta chaai chaal chaalu chaan chaap
  chaar chaarge chaarj chaarjar chabee chabhi chabi chacha chachha chachi chachii chack chadar chadh chadha chadhaungi chadhaye chadhe chadhega chadhegi
  chadhenge chadhi chadhiye chadhkar chadhke chadhna chadhne chadho chadhta chadhte chadhti chadhunga chadhungi chaet chah chaha chahane chahata chahe chahenge
  chahi chahie chahiega chahiyai chahiye chahiyega chahiyeh chahiyei chahiyen chahiyengi chahl chahna chahnaa chahne chahney chaho chahoge chahogey chahogi
  chahta chahtaa chahte chahtee chahtey chahti chahu chahun chahunga chahungi chai chain chainge chair chairs chaiye chakkar chakla chal chala chalaa chalana
  chalao chalaungi chalaya chalayi chale chalee chalega chalegi chaleinge chalenge chalengi chali chalie chalii chalis chaliye chaliyeh chalk chalke chall
  chalna chalne chalo chalogi chaloo chalri chalta chalte chaltey chalti chalu chalunga chamak chamakdar chammach champions champs chana chance chances chang
  changa change changeable changed changes channel channels chaotic chapathi chapati chapter char chara charge chargeable charger charging chargr charismatic
  charj charjer charm charo charon charpai chart chase chashma chashme chasing chat chathurthi chati chatni chats chatt chatting chaubis chauda chaudah chaudai
  chaudi chauhattar chaukidar chauntalis chauntis chauranve chaurasi chausath chauth chauthi chauvan chawal chay chbi chcha chchi che cheap cheaper cheapest
  cheaply cheapu cheat cheater cheating cheats check checkap checked checker checkout checks checkup chee cheeks cheeni cheer cheered cheerful cheerfully
  cheering cheers cheesy cheet cheez cheeze cheezein chef cheh chehra chehre chek chekup chellathukku chemistry chenj cheque chewy chey cheyunga chh chha chhaan
  chhabis chhah chhajja chhakka chhala chhan chhantunga chhappan chhar chhat chhata chhath chhattis chhaye chhe chhed chheda chhedi chhediye chhedna chhedo
  chhedoge chhedta chhedte chhedti chhedunga chhedungi chheelna chheet chheh chhidak chhidakungi chhidka chhie chhihattar chhiyanve chhiyasath chhiyasi chhod
  chhoda chhode chhodega chhodegi chhoden chhodenge chhodi chhodiye chhodiyega chhodkar chhodke chhodna chhodne chhodo chhodoge chhodogi chhodoon chhodta
  chhodte chhodti chhodun chhodunga chhodungi chhoo chhoot chhootna chhootne chhota chhotaa chhotah chhote chhotee chhotey chhoti chhotu chhup chhupa chhupai
  chhupakar chhupan chhupana chhut chhuti chhutta chhutte chhuttee chhuttey chhutti chi chid chidh chidha chidhana chidna chief chil child children childs
  chilke chill chillara chillarai chillayi chilled chilli chillies chilling chills chilly chimney chini chinna chinnadha chinnadhaa chinnatha chinta chip chipak
  chipka chipkayi chipki chipped chips chirchira chirp chit chitchat chithappa chithi chiyalis chiz chk chke chkidar chl chla chli chliye chlna chlo chloo chlte
  chlti chlu chn chna chnna chocolate chocolates chod choda choice choices chokidar choodaa chook choon choose chooses choosing choot chopped chopping chor
  chores chorus chose chosen chot chota chotay chote choti chowkidar chr chrg christening christmas chrj chrjr chrn cht chta chte chtny chubby chubhta chuckle
  chuka chukaa chukaenge chukai chukana chukao chukaunga chukaungi chukay chukaye chuke chukee chukey chuki chukii chukka chul chulha chulhe chumma chun chune
  chuni chuniye chuniyega chunn chunna chuno chunta chunte chunti chup chupchaap chupchap chupke chut chutiy chutiya chutiye chutkula chutney chutni chutta
  chutte chuttey chuttii chuttiyan ciao cinema cinematic circles circulate circus cities citizen claas claim claims clamp clap clapped clapping claps
  clarification clarify clarity clas clash class classes classmate classroom classu classwork classy clean cleaning cleanliness cleanly cleans clear clearance
  clearer clearing clearly clears clerk clever cleverly click clicks clicku client clik climate climates climax climb climbing climbs clinic clinking clip
  clipped clips clk clng clock clocked clocks clockwise close closed closely closer closes closest closet closets closing closure cloth clothes clothing
  cloudburst clouds cloudy cls clssla clubs clue clueless clumsy cm cme cmpny cn cncl coach coat cod code coding coffee coffees coherent coin coins cold colder
  coldest coldness collaborative collage colleague collect collected collection collective collectively collects college collegeku collegela collej color
  colored colorful colorless colors colour coloured colourful combination combined combo come comed comedy comes comfortable comfortably comforting comic comin
  coming comment commentary commented comments comming commission commit commitment common commonly communication commute comng compact companies company
  companys companyy comparable compare compared compares comparing comparison compartment compassionate compelling compensate compensation competent competition
  competitive compile complain complaining complains complaint complaints complete completed completely completes completing compliant complicated comply
  compost compound comprehensible compromise compulsory computer conceal concentrated concept concepts concern concerning concert concession concise concrete
  condition conditions conduct conductor conference conferm confetti confidence confident confidently confirm confirmation confirmations confirmed confirmeshan
  confirming confirms confirmtion confirmu confrmation confuse confused confuses confusing confusion congested congo congrats congratulations connect connected
  connection connects conscious consecutive consent consider considerate considered considering considers consignment consistency consistent constant constantly
  consultation consumer contact contacts contain container contains contemporary content contentment contents contestants continual continually continue
  continued continues continuing continuous continuously contract contradict contributed control controls convenience convenient conveniently conversation
  conversations convince convinced convinces convincing cook cookbook cooked cooker cookies cooking cooks cool coola coolar cooled cooler coolie cooling coolly
  cools cooperate coordinated coordination copi copied copies copy cord coriander corn corner corny correct corrected correcting correction correctly corridor
  cosiest cost costed costing costly costs couch cough coughs could couldnt count counter counterclockwise counterfeit counting countless countries counts
  couple coupon couriar courier couriers course courteous cousin cousins cover coverage covered covering covers cowardly coworker coz cozy crack cracked
  crackers crackle cracks cramped cramps cranky crap crappy crash crashes crave craving crawl crawling crayons crazier crazily crazy crd creams crease create
  creative creativity credible credit credits creepy crew cricket cried cries crime cringe crisp crispy critical crooked crop crops crossed crossword crowd
  crowded crowds crucial cruel crumb crumbs crunchy crush crushed cry crying csh cstm ctni cubes cucumber cud cuddling culture cumin cup cupboard cups curd
  curfew curier curiosity curious curiously currant currency current currently curry curtain curtains curve curved cushion cushioned cushions custmer custom
  customar customer cut cute cuter cutest cutit cutlet cuts cutting cuz cya cycle cyclone cylinder da daa daadi daag daahine daaktar daal daala daalay daale
  daalega daalegi daalen daalenge daalh daali daaliye daaliyega daalna daalnaa daalo daaloge daalogi daaloon daalta daalte daalu daalun daalunga daalungi daam
  daantte daarj daawat daaye daayein daayi dab daba dabaaye dabae dabana dabane dabao dabav dabaya dabaye dabba dabbe dabegi dad dada dadaji dadi dadii dads
  dafa daftar dahi dahine dahini daily dailyum dair dairi daisies daitaa daiti daktar dal dala dale dali daliya dall dalna dalo dalta dalte dalti damage damagea
  damages dambi damge dammaged damn damp dance danced dances dancing dane danger dangerous dangerously darakht darana darban dard dardh dare dared dares daring
  darj darja dark darkaar darkar darkened darker darkest darkly darks darvaze darwaaza darwaaze darwaje darwajey darwaza darwaze darwazon darz dashboard daso
  dason dasoon dass dastak dastkhat data datas date dates datum daud dauda daude daudenge daudengi daudi daudiye daudna daudo daudta daudte daudti daudunga
  daudungi daughter daughters dauran dava davaa davat dawa dawaat dawai dawat dawns day dayar dayara dayavu dayavuseidhu dayavuseithu daydream daydreams dayne
  dayoff days dayta dayte daytime dbaaye dbaye dbr dctr ddi de deactivate deactivated dead deadah deadline deadlines deal dealer dealing dealings deals dealt
  dear dearly dears dearuu death deaths debate debating debit debt debts decade deceitful decent decently decide decided decides deciding decipher decision
  decisions deck decks declaration declarations decline declined declines declining decoction decorate decorated decorates decorating decoration decorations
  decorative decorator decrease decreased decreases decreasing dedication dedijiye dedo deduct deducted deduction dee deedi deen deepam deeparadhanai deepavali
  deeper deeply deervu deetails deewar def defeat defect defective defects defense defenses defiant deficit definately definite definitely definition dega degaa
  dege degee degha degi degree dehleez dehydrated dehydration dei dein deina deinge deir deiti dejaiye dejao dejiye dekar deke dekh dekha dekhaa dekhaah
  dekhanaa dekhe dekhega dekhenge dekhh dekhha dekhi dekhie dekhiye dekhiyega dekhiyye dekhkar dekhke dekhkr dekhna dekhne dekhni dekho dekhoge dekhoon dekhta
  dekhtaa dekhtay dekhte dekhtey dekhtha dekhthe dekhthi dekhti dekhtii dekhunga dekhungi delay delays delayu delete deliberate delicate delicious delightful
  delivar delivari delivarikku delivary deliver deliverd delivered deliveri delivers delivery deliverya deliverykku deliveryku deliveryman deliverys
  deliverywala delivrd delivred delivri delivrikku delivry delvri demand demanding demands demo demonstration demonstrations den dena denaa dene deney denge
  dengey deni denial denials denied denies dense dent dental dented dentists dents deny depart departed departments departs departure departures depend
  dependable dependent depending depends deposit deposits depressing depression depressions depth depths der dera dere deree deri dery describe described
  describes description descriptions deserted deserts deserve deserved deserving design designed designer designing desire desired desires desk desks despite
  dessert desserts destroy destroys deta detaa detail detailed detaills details detailz dete detect detective detects detee detel detergent determined detey
  detha dethi deti detls detour deunga deungi deuty devar develop device devil devils dey deynge deyo dha dhaaee dhaaga dhaagam dhaai dhaan dhaana dhaane dhaar
  dhadaam dhadak dhadava dhai dhairiyam dhak dhakel dhakka dhakkan dhakkanh dhale dhalne dhamakedaar dhambi dhan dhang dhaniya dhanyabaad dhanyavaad dhanyavad
  dhanyawad dhanyawadji dharren dhas dhayaar dhayara dhayavu dhayi dhayir dhedhi dheedee dheela dheeli dheema dheemi dheere dheervu dhekho dhemi dhena dher
  dhethi dhey dhi dhimi dhimii dhinam dhinamum dhire dhirey dhittam dho dhoka dhokar dhoke dhokebaaz dhokha dhokhaa dhol dholak dhona dhone dhool dhoondh
  dhoondhe dhoondhiye dhoondhna dhoondhne dhoondho dhoondhta dhoondhte dhoondhti dhoondi dhoondna dhoondte dhoop dhooram dhooramave dhoorathilirundhu
  dhoorathula dhossai dhote dhoye dhoyenge dhp dhre dhu dhul dhun dhund dhundha dhundhe dhundhiye dhundhla dhundhle dhundhna dhundhnaa dhundho dhundhta dhundhte
  dhundhti dhundi dhundla dhundna dhup dhuu dhuul dhuup dhyaan dhyan di dia diagrams dial dialer dialogue diaper diary dibb dibba dibbi dictionary did didi
  didiya didnt die died dies diet dietician diets differ difference differences different differenta differently differs difficult difficulties difficulty dig
  digging digit digital digitally digits digs dii diin dijie dijiega dijiye dijiyega dijiyeh dijye dikat dikh dikha dikhaa dikhaana dikhaata dikhai dikhaii
  dikhaiye dikhaiyega dikhana dikhane dikhani dikhao dikhata dikhate dikhati dikhaya dikhaye dikhayee dikhayi dikhe dikhega dikhh dikhha dikhi dikhne dikhta
  dikhte dikkat dikkt dil dila dilao dilata dileever dilevari dilevery dilivary diliver dilivery dilivry dilva dilvaa dilwa dilwah dim dimaag dimaagh dimag
  dimension dimensions dimly din dinam dinamum dinein dinh dining dinn dinner dinnertime dinnerukku dinon dinoon dinosaurs dint diplomatic dips direct directa
  directed direction directions directly director directors directs dirt dirtier dirties dirtiest dirtiness dirty disable disabled disagree disagreeable
  disagreed disagreement disagreements disappear disappearance disappearing disappears disappoint disappointed disappointing disappointment disappoints disaster
  disasters discharge discharged discipline disciplined disciplines disconnect disconnected disconnects discontinue discount discountt discountu discouraging
  discover discovered discoveries discovery discuss discussion discussions disease disgraceful disgusting dish dishes dishonest diskount dislike disliking
  disloyal dispatc dispatch dispenser display displeased disposable dispute disregard disrespectful dissonant distance distances distant distantly distinct
  distracted distribute disturb disturbadha disturbance disturbed disturbing disturbng disturbs ditail ditel dittam dive diverse diversion diversions dives
  divide diwaar diwali diya diyaa diyas diye diyeh diyo dizziness dizzy djie dkh dkha dkhai dkhiye dkhna dkhta dkhti dle dlvr dlvry dlwa dm dmg dna dnd dno dnon
  do doable dobaara dobara dobaraa dobarah dobra doc doctar doctor doctorr doctors document documentary documented documents dodgy dodo does doesnt dog dogay
  doge dogey dogi dogs dohrao doin doing doktar doll dollar dolls domestic dominate donation done dono donon dont donut donuts doo doodh doodle doodles dooge
  dooj doon doonga doongi door dooram doorbell doors doorstep dooru doorway doosara doosra doosray doosre doosri doost dopahar dopahariya dopahariyo dopahariyon
  dopaharo dopaharon dopahr dopahriya dopahriyo dopahriyon dopahro dopahron dopehar dopehriya dophr dor doraan dorky dos dosa dosage dosai dosas dosay dose
  doses dosri dost dosth dosti dostji dosto dostom doston dot dots double doubled doubt doubtful doubtfully doubting doubts douran doust down downhill download
  downpour downs downstairs downtown downward doyen dozed dozen dozing dp dr draft drafts drag dragged dragging dragon drags drai drain drainage drained drains
  draivar draiver drama dramatic dramatically drame dramebaaz dran drank draw drawer drawers drawing drawn draws drd dreadful dreamt dreamy drenched dresing
  dress dressed dressing drew dri dried drier dries driest drink drinking drinks drip dripping drivar drive driven driver drives driving drivingla drivr drizzle
  drizzling drj drop dropping drops drought droughts drove drowsy drug drugs drum drummer drums drunk drwaze dry drying dryness dryver dskount dsn dsra dsri dst
  dsto dta dte dteils dti dtl dtls dty du dubara dubbed duck ducks dude dudes due dues dug dugna dukaan dukaano dukaanon dukan duke dukes dukh dukha dukhi
  dukhne dulhan dull dulled dumb dummy dumped dumps dun dunga dungeon dungeons dungi duniya dunno dupatte dupehar duplicate duplicates dur durable duration
  during durr dus dusara dusra dusre dusree dusrey dusri duss dust dusts dusty duties dutty duty duun duur dva dwaa dwara dwarf dwarfs dya dye dyed dyeing dyes
  dying dyooti each eager ear earache earbud earbuds earkanave earliest early earn earned earning earnings earns earphone earring ears earth earthquake
  earthquakes earwax ease eased eases easier easiest easily easing easter eastern eastward easy easya easygoing eat eaten eater eaters eating eats eavesdrop
  eavesdropping echo echoed echoes eclipse eclipses eco economic economics economies economist economy edai edathu edathula edge edges edgy edha edhaachu
  edhaavadhu edhaavathu edhachu edhai edhanaala edharku edhavadhu edhavathu edhay edhayum edhellam edhir edhirla edhirpaakkave edho edhoda edhu edhukku
  edhukkunu edhuku edhula edhulaam edhum edhume edhunaala edhunu edhuvu edhuvum edhuvume edhuvumilla edhuvumillai edible edit edited editor editorials editors
  edits edk edth edthkng edthko edthp edthtt edthtten edthup edu educate educated educates educating education educational educations educator eduka edukaa
  edukala edukaren edukka edukkaadhe edukkaadheenga edukkaama edukkaave edukkadheenga edukkala edukkalaam edukkalaama edukkalaamnu edukkale edukkama
  edukkamaatten edukkanum edukkanuma edukkara edukkaradhukku edukkardhukku edukkaren edukkave edukkudhu edukkum edukkumbodhu edukkuren edukkurom edukreenga
  edukren eduku edukudhu edukum edukuren edunga edungal edupaanga eduppaai eduppaal eduppaan eduppaanga eduppaar eduppaen eduppanga eduppangala eduppeenga
  eduppeengala eduppeergal eduppen eduppinga eduppom edutha eduthaa eduthaalum eduthaan eduthaanga eduthacha eduthachu eduthadhu eduthadhukku eduthadhum
  eduthaen eduthanga eduthangala eduthathu edutheenga edutheengala edutheergal eduthen eduthidu eduthidunga eduthiduvaanga eduthiduvaen eduthiduven eduthiduvom
  eduthinga eduthingala eduthirukken eduthirukkinga eduthirukkom eduthirundha eduthiya eduthom eduththa eduththaai eduththaal eduththaan eduththaanga eduththaar
  eduththacha eduththaen eduththeenga eduththu eduththukariya eduththukko eduththuko eduththukonga eduththup eduththuttu eduththutu eduthu eduthuchonga
  eduthuchu eduthudren eduthudu eduthudunga eduthuduven eduthuka eduthukadheenga eduthukaren eduthukiren eduthukittu eduthukka eduthukkadhe eduthukkalaam
  eduthukkalam eduthukkalama eduthukkama eduthukkaren eduthukkariya eduthukkattum eduthukkave eduthukkitten eduthukko eduthukkonga eduthukkuren eduthukkuven
  eduthuko eduthukong eduthukonga eduthukoonga eduthup eduthuponga eduthuppaangala eduthuppeengala eduthuppen eduthura eduthuru eduthuteengala eduthuten
  eduthuttaa eduthutten eduthuttu eduthutu eduthutup eduthuvechidu edutten eduttha edutthen eduttu eduvum eels eeram eerama eeramaa eerappadhamum eerie eerm
  eerma effect effective effectiveness effects efficiency efficient effort efforts eggplant eggs ego egos egzaam eh ehsaan eight eighteen eighty eik either
  ejent ejentt ek ekdam ekdm ekdum ekstra ekstraa ela elaborate elastic elbow elbows elder elderly elders eldest election elections electrician electricity
  electronic elementary elements elephants elevating elevations elevator elevators eleven eleventh elimiya elites ell ellaa ellaam ellaamum ellaar ellaarukkum
  ellaarum ellaarume ellaarunga ellaathayum ellah ellam ellame ellamee ellamey ellameyum ellar ellaraiyum ellarukkum ellarum ellarume ellathayum ellathilum
  ellathukkum ellathukum ellathula ellathulae ellathulayum ellm elloraiyum ellorukkum ellorum ellrm else elsewhere elth elu elundhu elupathu eluthi eluththu
  eluthu eluthunga elves emaathaadheenga emaathina emaathuraangala emaathureenga email emails embarrass embarrassed embarrassing embarrassment emergencies
  emergency emi emoji emojis emotion emotional emotionally emotions emperors emphasis employ employed employee employees employer employment employments employs
  emptied emptier empties empty en ena enabled enadhu enai enak enakchu enakk enakkaaga enakkt enakku enakkuch enakkuk enakkum enakkup enakkuth enakkuthaan
  enakkuu enaku enakuch enakuk enakum enakup enakupp enakuth enakuthu enal enala enale enannu enathu enave encash encourage encouraged encouragement encourages
  encouraging end enda ended endha endhap ending endings endless endlessly endorse endralum endru ends endurance enemies enemy energetic energies eng enga
  engaannu engada engadi engae engaged engagement engaging engakita engakitta engal engala engalae engalai engalale engalaley engalathu engalitta engaloda
  engalodae engaludaiya engaludaya engaluk engalukku engalukkum engaluku engannu enganu engavadhu engavathu engay engayavadhu engayo engayum enge engendu
  engennu engenu engey engeyo engga engge engine engineering engines engirundhu engitta english engn engnnu engum engume enidam enitta enjoy enjoyable enjoying
  enjoyment enjoys enk enkita enkitta enkitte enkku enkm enkp enkt enlightening enn enna ennaachu ennaala ennaannu ennada ennadhu ennadi ennai ennaik ennaiy
  ennal ennala ennalae ennale ennamo ennana ennang ennanga ennannu ennanu ennathu ennay ennaya enne enneenna ennellaam ennena ennenn ennenna enney ennidam ennip
  ennitta ennkitta ennl ennod ennoda ennodadhu ennodae ennodu ennu ennudaiya ennudaiyadhe ennudaiyadhu ennudaya enoda enodae enormous enough enoughh enpathu
  enquiries enquiry ensure enter entering enters entertain entertainer entertaining entertainment entertainments entertains entha enthusiasm enthusiastic entire
  entirely entrance entrances entry enu enudaiya enudaya envelope environment environmentally environments epadi epavum epdi epdiya epdiyaachu episode episodes
  epo epodhu epoo epozo epp eppa eppadi eppadinu eppadiya eppadiyo eppavathu eppavum eppavume eppdi eppidi eppo eppodhaavadhu eppodhu eppodhum eppola eppothum
  eppovadhu eppovathu eppovum eppovume eppozhavadhu eppozhudhum eppozhuthu eppvm epvm equal equally equals equipment era erala eranga eranganum erangi
  erangirunga erase erchla erichala erichalaa erichalootura erichalpaduthadha erichchala erichl eriduchuna erina eriyala eriyara eriyudhu erkanaave erkanave
  erkenavae erkenave erkeneve erm erpaadu erpad erpadu errand errands erratic error errors erumbodhu erunadhum eruradhukkulla escalate escape escort escorts
  esemes especially essay essays essential essentially essentials estimate estimates eta etc eth ethaavathu ethachu ethai ethana ethanaala ethanai ethanaikkum
  ethanaikum ethani etharku ethavadhu ethavathu ethical ethinaa ethinom ethk ethn etho ethoda eththana eththanai ethu ethukku ethuku ethula ethulaam ethume
  ethuvum ethuvume ethuvunga ethvm ethvthu ett ettala ettarai ettodu ettu ettukku ettula euro euros evalavu evalavunnu evalo evasive even evening eveningla
  evenings event events eventual eventually ever everlasting every everybody everyday everyone everyones everything everythings everywhere evidence evident evil
  evlo evvalav evvalavu evvalavunnu evvalavunu evvlv evvlvnu ex exaam exact exactly exam examinations examine examined examiner examines examining example
  examples exams exceed exceeding exceeds excellence excellent except exceptional exceptions excess excessive exchange exchangeable exchanging excited
  excitement exciting excursions excuse excuses execute execution executive executives exercise exercised exercises exercising exhaust exhausted exhausting
  exhaustion exhausts exist existence exists exit exits expand expanded expanding expands expect expectation expectations expects expedite expense expenses
  expensive experience experienced experiences expert expertise experts expire expired expires expiry explain explaining explains explanation explanations
  explore explored explores exploring export exports expose exposed exposure expressed expression expressions extend extended extending extends extensions
  extent external extra extraa extraordinary extras extreme extremely exttra eye eyebrow eyebrows eyed eyes eyesight ezh ezha ezhala ezharai ezhndhu ezhth ezhu
  ezhudha ezhudhaadheenga ezhudharen ezhudhi ezhudhiko ezhudhina ezhudhinaalum ezhudhinen ezhudhitaan ezhudhitu ezhudhivaen ezhudhiyirukken ezhudhiyirukku
  ezhudhu ezhudhumbodhu ezhudhunga ezhudhuraanga ezhudhuradhu ezhudhuraen ezhudhuren ezhudhuven ezhudi ezhudinen ezhukku ezhula ezhum ezhund ezhundh ezhundha
  ezhundhaan ezhundhaanga ezhundhadhum ezhundhaen ezhundhathum ezhundhen ezhundhiradhu ezhundhirikka ezhundhirikkaama ezhundhirukka ezhundhirundhaan
  ezhundhirundhaanga ezhundhirundhaen ezhundhirundhen ezhundhiruppaanga ezhundhiruppen ezhundhom ezhundhu ezhundhukka ezhundhukkanum ezhundhunga ezhundhungal
  ezhundhuru ezhundhuten ezhundhutiya ezhundhuttaanga ezhundu ezhupathu ezhuppi ezhuppitteenga ezhuppu ezhuppunga ezhutha ezhuthala ezhuthalaam ezhuthalae
  ezhuthanum ezhuthavum ezhutheenga ezhuthi ezhuthina ezhuthinaan ezhuthinaanga ezhuthinaen ezhuthinan ezhuthinanga ezhuthineenga ezhuthinen ezhuthinga
  ezhuthinom ezhuthitinga ezhuthittaan ezhuthittaanga ezhuthittaen ezhuthitten ezhuthittom ezhuthitu ezhuthiya ezhuthraan ezhuthraanga ezhuthran ezhuthranga
  ezhuthreenga ezhuthren ezhuthrom ezhuththu ezhuthu ezhuthukala ezhuthumbodhu ezhuthunga ezhuthura ezhuthuradhu ezhuthuraen ezhuthureenga ezhuthuren ezhuthurom
  ezhuthuva ezhuthuvaan ezhuthuvaanga ezhuthuvaen ezhuthuvan ezhuthuvanga ezhuthuven ezhuvaanga ezhuvaen ezhuven ezu faan faarsh faayda fab fabric fabricated
  fabulous face faced faces facing fact factory facts factual fade faded fading faen fahrenheit fail faila failao failed failing fails failure failures fainal
  fainel faint fair fairly faisla faithful fake fall fallen falling falls false falsely faltu faltugiri familiar family fan fancy fane fankshan fans fansa
  fansaa fanso fantastic fanum far farak faras faraway fare fares farewell farma farq farsh farshh farther farthest fas fasa fasaa fasal fascinating fase
  fashionable fashionably fashioned fasi fasii fasna fast fasten fastening faster fasting fat fatafat father fatter faucet fault faults faulty fauran fave favor
  favorite favour favourite fayda fear feared fearful fearless fears feast feature fed fedup fee feeble feed feedback feedbaek feedbak feeding feeds feeka feel
  feeling feelings feels fees feet fekna fel fell fellow felt female fen fence fer fest festival festive fetch fetched fetching fever feverish few fewer fewest
  fi fibre fiction fictional fidbak field fields fifteen fifth fifty fight fighting fights figure figured figures figuring fikar fikr file filed files filhaal
  filhal filing fill filled filling fills film filmi filmon films filter filters final finale finalize finally financial find finding finds fine finely finer
  finest finger fingerprint fingerprints finish finished finishing fir fired fires firing firm firmly firr firse first firstly firsts fish fished fishes fishy
  fisla fit fiting fitingg fits fitted fitting fittings fittng five fives fix fixed fixes fixing fizool flame flap flashcards flashed flashes flashy flat flatly
  flatmates flatme flats flattened flatter flavor flawless flew flexible flexibly flicker flickered flickering flies flight flighted flights flimsy flip floar
  float flood flooded flooding floor floora floorpe floors flooru flop flor flore flour flow flowed flowing flown flows flr flu fluctuation fluent fluffy fluids
  flung flush fly flying fnl fns fnsa focus fog foggy foil fokat fold folded folder folding folk folks follow following follows fon fone font food foodie fool
  fooled fooling foolish fools foon foot football footprints footsteps footwear for foran force forced forces forcing forecast forecasting forehead foreign
  forever forged forget forgetful forgetting forgive forgiving forgot forgotten fork form formal formally format formed former formerly forming forms formula
  formulas forthcoming fortnight fortnightly fortunately forty forum forward forwarding forwards fought foul found founding four fourteen foyer fragile fragrant
  frail frame frames frankly fraud fraudsters fre freak free freeah freebie freely freer freest freeze freezer freezes freezing frequent frequently fresh fresha
  freshest freshly freshness fri friday fridge fried friend friendly fries fright frightening frog frogs from front fronts froze frozen frsh fruit fruits
  frustrate frustrated frustrating frustration fry frying fu fuck fuel ful fulfill full fulla fullaa fuller fullness fully fumble fumes fun function functionla
  fund funds funnier funniest funnily funny furious furniture fursat further furthermore furthest fus fuse fuss future futures futuristic fuzzier fuzziest fuzzy
  fyi fyl fyn g ga gaa gaadi gaadiyan gaali gaana gaanaa gaane gaaram gaard gaardh gaate gaav gaay gaayab gaayb gaaye gadbad gadd gadget gadha gadhe gadhi gae
  gag gags gahr gai gaib gain gains gairhaazri gait gaiyb gajab gala galat gale galleries gallon galt galtee galti galtiyan game gamer gamers games gaming gana
  ganaa ganama ganchi ganda gande gandi gang gangs ganji ganwar gaon gaonon gaonwalo gap gaps garaj garam garba garbage gard gardan gargle garje garland garlic
  garm garmee garmi garmii garum gas gaseous gases gasoline gasp gasps gat gate gated gateilirundhu gatekeeper gatepe gates gateu gathered gathering gatherings
  gati gatu gaudy gaurd gavanama gavanathula gavanichu gavanikka gavanippen gave gawar gay gaya gayaa gayab gaye gayei gayein gayi gayin gazab gaze gazes gear
  gears gee geeky geela geele geeli geer geera geet gehre geit gel gels gender generally generals generation generations generic generous generously genius
  genre genres gent gentle gentleman gentlemanly gently gents genuine genuinely geographies geography geologies geology geometries geometry germ germs gesture
  gestures get getaway gets getting gettu getup geyser ghaas ghabra ghabrana ghadi ghadiye ghalat ghalti ghamandi ghanta ghante ghantey ghanti ghanto ghar gharh
  gharme gharmein gharon gharoon gharpar gharpe gharwaale gharwala gharwale gharwali gharwalon ghaseet ghata ghataya ghatiya gheela gheelaa ghir ghire ghirte
  ghntay ghnte ghnti ghoom ghoomna ghoomo ghost ghosts ghr ghuma ghumaao ghumana ghumane ghumao ghumaoge ghumate ghumaya ghus ghusa ghusana ghuse ghusega
  ghusenge ghusi ghusiye ghusna ghusne ghuso ghussa ghuste ghutna ghutne ghutnon giants giddily giddy gif gift gifted gifts gigantic gigantically giggle
  giggling gila gile gimme gin ginke gino ginti gir gira giraa girl girlfriends girlish girls girly girr girte girti give giveaway gived given gives givin
  giving givn givng glacier glaciers glad gladly gladness glamorous glamorously glance glanced glances glancing glass glasses glat glimpse glimpses glitch
  global globally gloomily gloomy glories glorious gloriously glossy glove gloves glowing glows glt glti glue glues gluten gm gmorning gn gna gng gngg gnite
  gnyabagam go goal goals goat goaway god gods goes goin going gol gold goli golly gone gonna good goodbyes goodness goofily goofy google goonj goose gorgeous
  gosh goshawk gossip gossips got gotcha gotit gotta gotten gourd gourmet government governments gown gowns gpay gra grab grabs graceful gracefully gracious
  graciously grade grades gradual gradually grahak grains gramam gramathula grammar grandchild granddaughter grandly grandma grandmother grandpa grandparent
  grandpas grandson grans grants grapes grasp grass grated grateful gratefully gravity gravy grays grd greased greasy great greater greatest greatly greedily
  greedy greenish greet greeting greetings greets grew grey greys grief griefs grih grills grim grin grind grinder grinding grinning grins grip grippy grips grm
  grmi groans groceries grocery gross grossly groundnuts grounds groundskeepers groundwork group groups groupu grout grow growing grown grows growth growths
  grubby grumpily grumpy gss gst gtg guarantee guaranteed guarantees guard guardians guchha gud guess guessing guest guests guide guidebook guides guilt
  guiltily guilts guilty guitar guitars gullible gum gums gun gundh gungunaye guns gunshot gupshup gurbar guruvaar gurvaar gusa gusaa gussa gussah gusse gust
  gusty gut guts gutter guy guys guzar guzarti guzri gya gyaa gyaarah gyab gyae gyaraah gyarah gyarh gye gyee gyi gym gyms ha haa haaji haal haalat haan
  haanbhai haanji haar haasil haath haathh haaye habit habits habitual had hadd haddh hadnt hae hafta haftaa haftabhar haftay hafte haftey hafto hafton hafty
  haha hahaha hai haii hail hain hainn hainy hair hairaan hairan haircut hairs hairy hajaar hajar haji hal hala halaanki halanki halat haldi half halfway halka
  halkaa halkaah halkha halki hall hallo halls hallway halt halves halwa ham hamara hamarae hamare hamarey hamari hamburger hamburgers hamen hameshaa hamko
  hammer hammers hamse hamster hamsters han hand handbag handed handful handfuls handle handled handling handmade handouts handover hands handset handshake
  handsome handwork handwriting handy hang hanged hanger hanging hangout hangouts hangs hangup hanji hans hansaaunga hanse hansi haphta haphtaa happen happening
  happenings happier happiest happily haq har harami haramkhor harassment harbaar harbar hard harder hardest hardheaded hardly hardness hardship hardware harh
  harm harmed harmful harmless harmonious harms harr harroj harroz harshly has hase hasi hasnt hassle haste hastily hasty hat hata hatana hatao hate hated
  hateful hater haters hates hath hating hato hatred hats hatt hattjao hatto haul hausla hava have havent having hawa hawaa hawale hawker haye haywire hazaar
  hazar hazy hbd he head headache headed heading headings headline headlines headphone headquarters heads headset heal healed healing heals health healthier
  healthiest healthily healthy heap heaps hear heard hearing hears heart heartbeat hearted heartfelt hearts heat heated heater heating heats heatstroke heavens
  heavier heaviest heavily heavy heavyweight heck hectic hed hedge hee heel heels hehe hehehe height hein heiran held helicopter helicopters hell hello helloo
  hellos helmet helo help helped helper helpful helpfully helping helpless helplessly helpline helps hem hence henceforth her herb herbs here hereafter hereby
  herein heroes heroic heroically heroine heros hers herself hes hesitant hesitate hesitated hesitates hesitating hesitation hey heya heyy hfta hftaa hga hgayi
  hgya hi hiccup hid hidden hide hideous hides hiding high higher highest highlight highly hii hike hil hilana hilarious hilariously hilate hilne hilte him
  himmat himself hinge hint hinterland hints hip hippo hippos hips hire hired hires hiring his hisaab hisaabh hisab hiss hissa hisse hisson historical
  historically history hit hits hitter hitters hlka hllo hlo hm hmesha hmm hmmk hmsha hnaa hne hnge hngy ho hobbies hobby hoega hoegi hoenge hoga hogai hogaya
  hogaye hogayi hoge hogee hogey hogha hogi hogya hogye hogyi hoja hojaa hojao hojaye hojna hokar hokr hold holder holding holds hole holes holi holiday hollow
  hollows holy home homeless homely homemade homework homie homies hon hona honaa honay hone honest honestly honesty honge hongey hongi honi honna honor
  honorable honorably honors hoo hood hoods hook hooked hooks hoon hoona hoonga hoongi hooni hoota hope hoped hopeful hopefully hopeless hopes hoping hopped
  horaha horahi horha horhe horizontal hormone horn horoscope horrible horribly horrid horrific horrified horrify horror horses hose hoses hospitable hospital
  hospitals hospitel hospitl host hosted hostel hostile hosting hosts hot hota hotaa hotay hote hotee hoteh hotels hotey hotha hothay hoti hotii hotter hounga
  houngi houni hour hourly hours house household housekeeper housemate houses housewarming housework housing how howdy however hows hoya hoye hr hrr hrs hru
  hsab hta hte hth hti hu hua huaa hub huddle hue huee huey hug huge hugely hugged hugging hugs huh huhh huhuhu hui huii hum human humane humanity humanly
  humans humara humare humble humbly hume humein humeisha humid humidity humiliate humiliated humiliates humiliating humko humm humme hummed humming humne humor
  humorous humorously humour hums humse humsey hun huna hundred hundreds hung hunga hunger hungi hungriest hungrily hungry hunh hunna hunt hunted hunter hunting
  hunts hur hurried hurry hurt hurtful hurtfully hurting hurts husband husbands hush hushed hushes hushing husky hustle hustled hustles hustling huts huu huun
  huva huve huvi huwa huwaa huwe huy huye huyee huyi huzoor hvaa hwa hydrated hydration hype hyped hypes hyping hypocritical hysterical hysterically hzaar i ice
  icing ick icon icons icy id ida idadhu idaivelai idaiyila idam idama idame idar idathu idathukku idathula idc iddam ide idea ideaa ideally ideas identical
  identified identifies identify identities identity ideya idh idha idhai idhaiyala idhaiye idhaiyum idhala idham idhama idhan idhanala idhar idhay idhaye idhe
  idhellaam idhellam idher idhey idhil idhilirundhu idhod idhoda idhodae idhr idhu idhukku idhukkum idhukondu idhuku idhukulla idhul idhula idhule idhunaala
  idhuthaan idhuthan idhuvarai idhuvaraikkum idhuve idhuvum idi idiom idioms idiot idiotic idiots idiyappam idk idl idle idlee idli idlis idly idm idoda idu
  idukku idula idya if ifs iftar ignorant ignore ignored ignores ignoring ihs ijazat ikasi ikatha ikattis ikhattar ikkis ikr iksath iktalis ikyanve ikyavan il
  ila iladha ilai ilama ilati ilavasam ilirundhu ill illa illaa illaadha illaadhadhunaala illaama illaati illaatti illabpa illada illadh illadha illadhadhaal
  illadhadhaan illadhadhu illadhadhunaala illadi illae illai illaina illainaa illainga illainna illaiya illaiyaa illaiyae illaiye illama illamaa illamal illana
  illang illanga illannaa illannu illannuu illanu illapa illapaa illappa illappaa illat illatha illati illatti illavae illave illaya illayaa illaye illayo illd
  ille illeenga illegal illena illenga illenna illenu illing illiterate illn illness illng illnnu illogical illp ills illya ilm ilng ily im image images
  imaginable imaginary imagination imaginative imagine imagined imagines imagining imitate imitated imitating imkaan immature immediate immediately immense
  immoral imo impact impatient impatiently imperfect imperfectly impersonating implausible implement implements imply impolite import importance important
  imports impose imposed imposing impossibility impossible impossibly impractical imprecise impress impression impressions impressive impressively improbable
  improper improperly improve improvement improvements improving improvising impulse impure imtihaan imtihan in inaccessible inaccurate inaccurately inactive
  inaikku inappropriate inarticulate inattentive inaudible inbox inboxx incapable inch inches incident incidentally include included includes including
  incoherent income incoming incomparable incompetence incomplete incomprehensible inconsistent inconvenience inconvenient inconveniently incorrect incorrectly
  increase increased increases increasing increasingly incredible incredibly ind indap indecision indeed indefinitely independent independently indha indhapp
  india indicate indicated indicating indication indications indirect indirecta indirectly individual individually individuals indoor indoors indr indru
  induction industry inedible inee ineffective inefficient inept inexpensive inexperienced infection inflated influence influenced influences influencing info
  inform informal informally information informative informed infrequent ing inga ingae ingaeikku ingaikku ingakku ingaye inge ingeh ingey ingga ingirundhu
  ingredient ingredients ingu ingy inhaler inhalers inhe inhein inhen inheyn ini inikku iniku inimae inimaiya inime inimeel inimeh inimel inimey inippa initial
  initially initials initiate initiative initiatives injection injure injured injures injury ink inka inkaar inkar inke inki inko innaik innaikke innaikku
  innaiku innamum inner inni inniki innikke innikki innikku inniku innings innk innm innocent innondru innonnu innoru innoruthar innoruthi innoruvar innovation
  innovations innovative innu innum innuma innumm innumoru inoru input inputs inquiries inquiry inr inru insaan insaanee insaani insaaniyat insalt insan insane
  insani insect insects insecure insensitive insert inside insider insideu insight insightful insist insists inslt insni inspect inspected inspection
  inspections inspiration inspire inspired inspires inspiring install installation installations installment installs instance instances instant instantaneous
  instantly instead instinctive instinctively institutes instruct instructed instruction instructions instructs instrument instrumental instruments insufficient
  insult intact intajaar intangible intazar intelligent intend intended intending intends intense intensely intention intentional intentionally intentions
  interact interaction interactions intercom interest interested interesting interestingly interests interface intermediate internal internet internets
  interpret interpretation interpretations interprets interrogation interrupt interrupted interrupting interruption interruptions interrupts interval interview
  intezaar intezam intezar intha inthap intimate intizaar into intolerant intriguing intro introduce introduced introducing introduction introductions intros
  introverted intuitive intzaar intzar inum invalid invented inventory inverter invest investigate investment investments invigilator invisible invitation
  invitations invite invited invitedd invites inviting invoice involve involved involvement involves involving inward ipa ipadi ipathan ipave ipdi ipl ipo
  ipothikku ipothk ipp ippa ippadha ippadhaan ippadi ippathaan ippathan ippavae ippave ippo ippoathuku ippodhaikku ippodhaiyku ippoo ippoothaikku ippothaikku
  ippove ipptn ippu ippv iptn iraada irada irandaal irandaga irandodu irandu irangamaattaanga irangaren irangi irangunga iravu iravula irkk irkkannu irkkngla
  irkm irkn irknm irkom irmal irndh irndha irndu irng irnthn iron ironed ironic ironically ironing irons irony irpa irpaaru irpan irpn irpp irrational irregular
  irrelevant irresponsible irritate irritated irritating irritation irru iru irubathu iruk iruka irukaa irukaadhu irukaan irukaanga irukaangala irukaar irukaaru
  irukala irukalaam irukalam irukalum irukanga irukannu irukanu irukanum irukaru iruke irukee irukeenga irukeengala iruken irukhan irukinga irukingala irukingla
  irukira irukiren irukiya irukiyae irukk irukka irukkaa irukkaadheenga irukkaadhu irukkaama irukkaan irukkaanga irukkaangala irukkaanganu irukkaannu irukkaanu
  irukkaaru irukkaathu irukkadhu irukkala irukkalaam irukkalam irukkam irukkan irukkanga irukkannu irukkannum irukkanum irukkanumam irukkanumnu irukkapogudhu
  irukkapoguthu irukkara irukkaraanga irukkaradha irukkaradhe irukkaradhu irukkaradhunaala irukkaran irukkaranga irukkaravanga irukkaru irukkattum irukkavanga
  irukkavangakitta irukke irukkeeng irukkeenga irukkeengala irukken irukkennu irukkey irukking irukkinga irukkingal irukkingala irukkingalaa irukkir irukkira
  irukkiraan irukkiraanga irukkiraangala irukkiraar irukkiravanga irukkireenga irukkireergal irukkiren irukkirom irukkiya irukkiyaa irukkiyae irukkiye irukko
  irukkom irukkome irukku irukkudha irukkudhaa irukkudhu irukkum irukkuma irukkumaa irukkumaam irukkumbodhe irukkumbodhu irukkumo irukkumonu irukkunnu irukkunu
  irukkura irukkuradha irukkuradhala irukkuradhe irukkuradhu irukkuravanga irukkutha irukkuthu iruklam irukn irukng iruknnu irukom irukomga irukr irukra
  irukradha irukradhu iruku irukudha irukudhu irukum irukuma irukumo irukumoo irukunnu irukunu irukutha irukuthu irumal irumel iruml irunda irundaanga irundalum
  irundatha irundathala irundathu irundchu irundha irundhaa irundhaal irundhaalum irundhaan irundhaanga irundhaar irundhaaru irundhadha irundhadhaala irundhadhe
  irundhadhillai irundhadhu irundhadhukku irundhadhunaala irundhadu irundhae irundhaen irundhaingala irundhal irundhalum irundhan irundhanga irundhappo irundhar
  irundharu irundhathal irundhathala irundhathu irundhavanga irundhe irundheenga irundheergal irundhen irundhenae irundhinga irundhingala irundhirukkalaam
  irundhirukken irundhirukkom irundhirukku irundhirukkum irundhirundha irundhirundhaan irundhirundhaanga irundhirundhaen irundhirundhen irundhirundhom irundhiya
  irundhlm irundhom irundhth irundhu irundhucha irundhuchchu irundhuchu irundhuchuna irundhudhu irundhudu irundhuduven irundhukkonga irundhuko irundhukonga
  irundhum irundhuru irundhuttu irundhutu irundthala irunduchu irunga irungal irunth iruntha irunthaalum irunthaanga irunthalum irunthanga irunthen irunthom
  irunthu irunthuchchu irunthuchu irupa irupaa irupaan irupaanga irupaar irupaaru irupan irupanga irupathu irupeengala irupen irupom irupp iruppa iruppaa
  iruppaal iruppaan iruppaanga iruppaar iruppaaru iruppaen iruppal iruppan iruppang iruppanga irupparu iruppeenga iruppeergal iruppen iruppenga iruppinga
  iruppom irutta iruttula iruvadh iruvathu irv is ise isey isi isiliye iska iske iski iskih isko islie isliye isme ismein ismen isnt iss isse issi isski issme
  issue issued issues issuing it itam itanii itch itched itches itching itchy itd item itemm items itemu ith itha ithae ithai ithaikku ithaiyala ithaiyum ithala
  ithallam ithan ithana ithanai ithanala ithay ithe ithil ithilirundhu ithkku ithl ithla ithn ithnai ithoda iththanai ithu ithukku ithukondu ithuku ithukulla
  ithula ithule ithunaala ithunga ithuthaan ithuthan ithuvarai ithuve itineraries itinerary itli itll itm itmm itn itna itnaa itnah itne itnee itni its itself
  ittli itwaar iv iva ivai ival ivala ivalai ivalaikku ivalidam ivalilirundhu ivalitta ivalo ivaloda ivaludaya ivalukitta ivalukku ivaluku ivan ivana ivanai
  ivanaikku ivang ivanga ivangalai ivangalidam ivangalidamirundhu ivangalilirundhu ivangaloda ivangalukitta ivangalukku ivangaoda ivanidam ivanilirundhu
  ivanitta ivanu ivanudaya ivanukitta ivanukku ivanuku ivargal ivargalai ivargalidam ivargaloda ivargalodu ivargaludan ivargalukku ivaru ivatrai ivatril
  ivatrilirundhu ivatrukku ive ivenga ivlavu ivlo ivlodhaana ivn ivng ivvalav ivvalavu ivvlo ivvlv iyala iyalaadhu iyalavillai izhukka izhukkaadhe
  izhukkaadheenga izhukkudhu izhupeengala izhuthen izhuthu izhuthutu izzat ja jaa jaaega jaag jaaga jaage jaagenge jaagengi jaagh jaagi jaagna jaagta jaagte
  jaagti jaagunga jaagungi jaahil jaaiye jaakar jaake jaakkiradhaya jaakr jaali jaam jaamh jaana jaanati jaanch jaanchiye jaanchna jaane jaaney jaaniye
  jaaniyega jaankaree jaankari jaanna jaano jaanta jaantae jaantay jaante jaantey jaanti jaao jaaoge jaaogi jaara jaasthi jaasthiya jaasthiyaa jaata jaataa
  jaataah jaate jaatee jaatey jaati jaaun jaaunga jaay jaaye jaayega jaayegi jaayein jaayen jaayenge jaayun jab jabab jabb jabbed jabber jabbering jabbing jabki
  jabs jachta jacked jacket jacketed jackets jacks jaded jae jaeb jaega jaegi jaen jaenge jaengey jag jaga jagaa jagah jagahh jagged jaggedly jaggery jaggy
  jagha jagi jagin jagiye jagna jago jags jagta jagti jah jahil jaib jailed jails jaisa jaisay jaise jaisi jaiye jaiyega jaiyeh jaiyo jakar jaker jalad jalan
  jalaya jald jaldee jaldh jaldi jaldii jaldiya jalne jalti jam jama jamaa jamaaiye jamane jamao jamb jambs jamke jammed jams jana janaa janaab janab janabji
  janam janana janch jane janey janitor janitors jankaree janmashtami janna jannal jannala jannalai jannl janta jantae jante janti jantiya jao jaoge jaogee
  jaogey jaogi jaoon jaoonga jar jara jaraa jare jargon jari jaroorat jaroori jarred jarring jars jarur jarurat jaruri jashn jasthi jata jate jati jaty jau jaun
  jaunga jaungi jaunty javaab jaw jawaab jawab jawani jawlines jaws jaye jayega jayegi jayenge jayengi jayga jaygi jayiye jaynge jays jazzier jazziest jazzy jbb
  jbh jealous jealously jealousy jeans jeb jebb jee jeehaan jeeju jeer jeera jeered jeering jeers jeeta jega jell jelled jellies jells jelly jellyfish
  jeopardize jeopardized jeopardizes jeopardizing jerk jerky jersey jerseys jese jesee jest jested jesting jests jet jets jewellery jewels jga jgah jgh jhagde
  jhamela jhamele jhanjatt jhanjhat jhanjht jhapka jhapki jhel jho jhoot jhoota jhoote jhooth jhootha jhoothe jhoothh jhoothi jhooti jhula jhule jhut ji jib
  jibs jig jiggly jigs jigsaw jigsaws jihaan jii jiju jingle jingled jingling jink jinks jis jise jiska jiske jiski jisko jita jitna jitnaa jitni jitter jitters
  jittery jive jived jives jiving jiye jkr jld jldi jldii jma jmaa jna jnaa jne jnkari jnl jnta jnte jnti jo job jobs jockey jockeys jocular jod joda jode
  jodega jodegi joden jodenge jodi jodiya jodiye jodke jodna jodo jodoge jodogi jodta jodte jodti jodun jodunga jodungi jog joge jogged jogger jogs joh join
  joined joining joins joint jointly joints joke joked joker jokers jokes joking jokingly jollier jollies jolliest jolt jolted jolting jolts joo joota jootey
  jootiyan jooton jora joraa jot jots jotted jotting jou journal journalism journalist journalists journals journey journeying journeys journi joust jousts
  jovial joviality jovially jowls joyful joyfully joyless joylessly joyous joyously joys jra jsk jta jti jty jubilant jubilantly jubilation jubilees jud judged
  judges judgment judgments judi judicial judicious judiciously judo judte jug jugaad juggle juggled juggles juggling jugs juice juicer juices juicy juke
  jukebox juked jukes juking julta jumble jumbled jumbles jumbling jumbo jump jumped jumper jumpier jumpiest jumps jumpy junctions jungles junior juniors
  juniper junipers junk junkie junkies juries jurisdiction jurni juror jurors jury just justice justices justifiable justifiably justified justifies justify
  justifying justly juth juvenile jwab jyaada jyada jyda jye jysa k ka kaa kaabil kaachi kaachu kaadha kaadhula kaafee kaafi kaaga kaaha kaai kaaichal kaakka
  kaal kaala kaalai kaalail kaalaila kaalaiyil kaalaiyila kaalaiyileyae kaalaiyileye kaalaiyilirundhu kaalaiyilirunthu kaalal kaalam kaalangal kaalathula
  kaalayil kaalayila kaalayileyae kaalayileye kaalayilirundhu kaalayilirunthu kaalayilla kaale kaalee kaaling kaalingu kaaliya kaaliyaa kaaliyaachu kaall
  kaalmani kaam kaamicha kaamichan kaamichanga kaamicheenga kaamichen kaamichiduveenga kaamichitu kaamichom kaamichu kaamikala kaamikira kaamikiren kaamikka
  kaamikkaama kaamikkala kaamikkanum kaamikkireenga kaamikkiren kaamikkuraanga kaamikradhu kaamikudhu kaamikunga kaamikura kaamikuraanga kaamikuren kaaminga
  kaamingalen kaamiyunga kaamkr kaamkrunga kaamkrungi kaamwali kaan kaanaama kaanala kaanam kaanama kaanjiduchu kaanom kaanomnu kaanpte kaanum kaaphi kaapii
  kaappi kaaram kaarama kaaramaa kaaramu kaarana kaaranam kaard kaardhu kaardu kaarma kaart kaartu kaas kaasa kaasai kaasay kaasayum kaasu kaasugal kaat kaata
  kaatala kaathe kaathiru kaathiruk kaathiruka kaathirukach kaathirukanga kaathirukeengala kaathiruken kaathirukingala kaathirukiraan kaathirukiradhu
  kaathirukiraen kaathirukiranga kaathirukirargal kaathirukirathu kaathirukiren kaathirukirom kaathirukiya kaathirukka kaathirukken kaathirukkiren kaathirukko
  kaathirukkom kaathirukkum kaathirukom kaathirukomga kaathirundathu kaathirundhaal kaathirundhaan kaathirundhaanga kaathirundhadhu kaathirundhaen
  kaathirundhanga kaathirundhargal kaathirundhen kaathirundhom kaathirundhu kaathirunga kaathirungal kaathirunthen kaathiruppaal kaathiruppaan kaathiruppaanga
  kaathiruppaen kaathiruppanga kaathiruppargal kaathiruppen kaathiruppingalaa kaathiruppom kaathiruven kaaththu kaathu kaathuttu kaati kaatinen kaatirunthen
  kaatiye kaatkar kaatna kaatne kaatren kaatru kaatta kaattaadha kaattaadheenga kaattala kaattanga kaattanum kaattaunga kaattavillai kaatti kaattidum
  kaattiduvaanga kaattiduven kaattikaren kaattikittu kaattikka kaattikodunga kaattikonga kaattikuren kaattina kaattinaan kaattineenga kaattinen kaattinom
  kaattirukken kaattirundhen kaattittu kaattu kaattudhu kaattudu kaattukiren kaattum kaattunadhukku kaattung kaattunga kaattura kaatturaanga kaatturan
  kaatturanga kaattureenga kaattureergal kaatturen kaattuthu kaattuvaanga kaattuveengala kaatudhu kaatunga kaaturen kaatuthu kaaval kaavalar kaavalkaaran
  kaavalkaarar kaavalkaran kaaya kaayam kab kabhee kabhi kabi kabool kabu kachche kachra kachre kadae kadaikku kadaila kadaisi kadaisil kadaisila kadaisile
  kadaisiya kadaisla kadaiyila kadakudunu kadamai kadamaipattirukken kadan kadana kadandha kadavu kadavukku kadavuku kaday kade kadei kadhachit kadhai kadhava
  kadhavoda kadhavu kadhavukku kadhavuku kadhavula kadhavule kadhay kadumai kadumaiya kadumaiyaa kadupa kadupayitten kadupethadha kaduppethadhe kaduppethura
  kaduppu kadupu kadupula kadwa kadwe kadwi kaekkala kaelu kaelunga kaet kaetka kaetta kaetten kafi kaga kagaz kah kaha kahaa kahaan kahan kahana kahani kahate
  kahe kahee kaheen kahenge kahengey kahey kahi kahin kahiye kahiyega kahl kahna kaho kahoge kahogi kahoo kahta kahte kahti kahunga kahungi kai kaichchal kaiil
  kaikari kaikku kaiku kair kaisa kaise kaisee kaisei kaish kaisi kaiya kaiyaala kaiyaalunga kaiyalichidunga kaiyeluthu kaiyezhuthu kaiyil kaiyila kaiyile kaiyl
  kaiyla kaiyoda kaka kal kalaai kalai kalaichitten kalail kalaila kalaindha kalaippa kalaippaa kalaippu kalaiyilirundhu kalakkal kalakku kalakkudhu kalakkunga
  kalandhu kalandhuka kalangiduchu kalash kalayileye kalee kalej kalichu kaling kalingu kalke kall kalparso kalyaana kalyaanam kalyana kalyanam kalyanathula kam
  kamaal kamai kamar kamare kambal kambi kameena kameene kameeni kami kamina kamine kamm kammi kammia kammiya kammiyaa kammiyaachu kammiyah kampani kampnee
  kamra kamray kamre kamrey kamzor kamzori kan kanadi kanakkhu kanakku kanakkula kanakkulae kanaku kanam kanama kanamaa kanamaana kanavarum kanavu kancel kanchi
  kanda kandhe kandiba kandipa kandipaa kandipah kandipanga kandippa kandippaa kandu kandukkaadha kandukkaama kandukkave kandupidichadhum kandupidichen
  kandupidichitten kandupidichu kandupidikka kandupidikkalaam kandupidikkalam kandupidikkaradhu kanekt kanj kanji kanjiya kann kannaadi kannaadiya kannadi
  kannai kannati kannukku kannul kannula kannulaa kanom kansel kanula kapde kapdon kapi kappi kaput kar kara karaanay karaane karakarannu karam karama karamaa
  karanam karandhachu karane karani karant karantt karao karataa karaya kard kardo kare kareeb karega karegaa karegee karegi karein karen karenge karengi karent
  kari kariye kariyega karke karle karli karlo karm karmachaaree karmachaari karmachari karmchari karna karnaa karnae karne karnee karney karni karo karoge
  karogi karoji karonga karoo karoon karpaya karpaye karpayi karta kartay karte kartha karti kartii karu karugudhu karun karunga karungee karungi karuppa
  karuppaa karutha karuthuttu karva karvaana karvaane karvatein karwa karwaa karwaane karwaiye karwana karwanaa karwane karwao karwata karwate karwati karwaunga
  karwaungi karwaya karwaye karwayenge karwayi karz kas kasai kasam kasappa kash kashtam kashtama kashtamaa kashtamaagum kashtamana kashtamna kashtapada
  kashtapadraanga kashtapadraru kashtapadren kashtapaduraanga kashtapadutha kashtapaduvaanga kashtapaten kashtapattu kashtathula kashtm kasiyudhu kasne kasoor
  kastama kastamar kastumer kasu kasuu kaswa kat kata kathadheenga kathai kathakoodadhu kathav kathava kathavaith kathavu kathavukku kathavuku kathay kathin
  kathinaan kathinom kathirng kathirukach kathiruken kathirukka kathirukkach kathirukken kathirundhen kathirunga kathirunthen kathrntn kaththaadheenga
  kaththadheenga kaththala kathu kathukiren kathukitta kathukonga katitten katori katoti katt katta kattam kattanam kattattumaa katthanam kattidathukku
  kattidren kattina kattineengala kattinen kattitein kattiten kattitteen kattitten kattiyachu kattu kattupadi katturen kattuthu kaun kaunsa kaunse kaunsi kavala
  kavalai kavalapadadha kavalapadatheenga kavanamaa kavar kaver kavnma kawn kay kayak kayaks kayi kayil kaykku kazhandhudu kazhandu kazhattunga kazhich kazhichu
  kazhuthu kazhuvi kazhuviko kazhuviten kazhuvittu kazhuvra kazichu kbb kbhi kbi kch kda kdai kdavu kdcha kdchen kdchth kdi kdk kdkma kdl kdn kdng kds kdsil kdt
  kdthrng kdthttu kdunga kdy kdyathu ke kebab kebabs kedacha kedachadham kedachadhu kedachiduchu kedachirukkanum kedachudhu kedaichaa kedaichadhu kedaichadhum
  kedaichanga kedaichathu kedaichen kedaichidhu kedaichitu kedaichuchu kedaikadhu kedaikala kedaikka kedaikkala kedaikkave kedaikkum kedaikkuma kedaikum
  kedaikuma kedaikuthu kedaiyaadhu kedaiyaatha kedaiyadhu kedakkaren kedakku kedandhuchu kedayaadhu kedayadhu kedka kedukkudhu keduthu keduthuchu keduthutteenga
  kee keejiye keel keela keelae keele keemat keemti keen keenly keep keeper keeping keeps keepsake keepsakes keer keerai keeraiya keeraiyum keeru keez keezha
  keezhae keezhe keezhukku keh keha kehana kehdo kehii kehna kehne kehni kehta kehtaa kehtay kehte kehtey kehti kehtii kehunga keit kekala kekalaam kekalama
  kekatheenga kekathinga kekathng kekka kekkaadha kekkaadhe kekkaadheenga kekkaadhinga kekkaadhu kekkaama kekkaatheenga kekkadheenga kekkal kekkala kekkalaam
  kekkalaama kekkama kekkanum kekkaradhu kekkardhu kekkareenga kekkareengala kekkaren kekkathinga kekkave kekkudha kekkudhu kekkumbodhu kekkura kekkuraanga
  kekkuradhu kekkuradhukku kekkureenga kekkurom kekl kekla kekraan kekraanga kekradhu kekran kekranga kekreenga kekren kekriya kekrom kekura kekuraen kekuren
  kelambalaam kelambalama kelambanum kelambaren kelambidaatheenga kelambiduven kelambina kelambinen kelambinom kelambiten kelambitiya kelambittaanga
  kelambittaaru kelambittan kelambitten kelambu kelambum kelambumbodhe kelambumbodhu kelambunga kelambura kelamburadhukku kelamburen kelambuva kele kelkum
  kellung kelng kelu kelung kelunga kelungal kelvi kelvigal kelvikku keppen kept ker kerna kese kesh kesi ket keta ketadhukku ketanga ketathum ketchup keten
  ketiruppen ketk ketka ketkaadha ketkaadheenga ketkaadhu ketkaama ketkaamal ketkaatheenga ketkadinga ketkala ketkalaam ketkalaama ketkama ketkanum ketkanumnu
  ketkaren ketkathinga ketkave ketkiren ketkom ketkraan ketkraanga ketkranga ketkren ketkriya ketkudhe ketkudhu ketkum ketkumbodhu ketkunga ketkura ketkuraen
  ketkureenga ketkuren ketpa ketpaan ketpaanga ketpaen ketpan ketpanga ketpeenga ketpen ketpinga ketpom ketta kettaa kettaale kettaalum kettaan kettaanga
  kettaaru kettacha kettadhu kettadhukku kettadhum kettah kettan kettathum ketteenga ketten kettena kettengala kettinga kettirukaan kettirukaanga kettirukaen
  kettirukanga kettirukken kettirukku kettle kettles kettom kettu kettukitte kettuko kettukonga kettupaaru ketu keturukaanga ketutu kevalam key keyboard
  keychains keyed keyhole keying keyless keynote keypad keypads keys keystone kha khaa khaad khaah khaaiye khaali khaana khaane khaansi khaas khaate khaaya
  khaaye khabar khada khade khadi khaenge khaengi khafa khai khair khaiye khali khamoshi khana khane khaney khani khans khansi khany khao khaogi kharaab kharab
  kharachaa kharca kharch kharcha khareedari khareedna khareedne khareedta khareedti kharha kharhe kharhi kharid kharidari kharidatee kharidega kharidegi
  kharidenge kharidi kharidkar kharidna kharidnaa kharidnay kharidne kharidni kharidoge kharidogi kharidta kharidtaa kharidte kharidti kharidunga kharidungi
  kharidva kharidvaega kharidvaegi kharidvaenge kharidvao kharidvaunga kharidvaungi kharidvaya kharidwa kharidwaana kharidwana kharidwao kharidwaye kharidwayi
  khat khata khatam khate khati khatkhata khatkhatana khatkhatao khatm khatta khaun khaunga khaungi khaya khayal khaye khayega khayi khayiye kheech kheechi
  kheechna kheench kheenchna kheer kheera khel khela khelte kheti kheton khichav khichdi khidki khidkiyan khij khijana khil khiladi khilaun khilaya khilkhila
  khinch khinchav khirki khl khla khli khlne khna kho khoh khol khola khole kholenge kholh kholiye kholkar kholke kholna kholnay kholne kholney kholni kholo
  kholta kholte kholti kholun kholunga kholungi khoo khoob khool khooli khrab khrcha khrd khreed khreedna khreedta khridari khridna khridne khridta khridti khs
  khta khtam khti khtm khu khub khubsoorat khud khudh khudhd khul khula khulaa khule khulee khulega khulegi khulenge khulh khuli khulla khullay khulle khulna
  khulne khulta khulte khulti khulunga khulwa khulwaane khurma khush khushh khushhaali khuub ki kick kickback kicked kicker kicking kickoff kickoffs kicks kid
  kida kidachathum kidaicha kidaichaa kidaichadhu kidaichadhuna kidaichadu kidaichadum kidaichanga kidaichath kidaichathu kidaichathum kidaichatum kidaichcha
  kidaichdum kidaichen kidaichha kidaichiduchu kidaichirukku kidaichirukkum kidaichirundha kidaichom kidaichuchu kidaichudhu kidaichutha kidaichuthu kidaikala
  kidaikka kidaikkaama kidaikkadhu kidaikkala kidaikkalai kidaikkalana kidaikkale kidaikkalena kidaikkama kidaikkattum kidaikkave kidaikkavillai kidaikkira
  kidaikkudhu kidaikkum kidaikkuma kidaikkumaa kidaikkuthu kidaikla kidaikum kidaikuma kidaippen kidaithaanga kidaithathu kidaiththaan kidaiththathu kidaiththen
  kidaiththom kidaiyaadhu kidaiyadhu kidaiyathu kidakku kidakren kidandhadhu kidar kidayaadhu kidayadhu kidayathu kidding kiddo kidhar kidhhar kidiyathu kidnap
  kidney kidneys kids kii kijie kijiye kijiyega kijye kikku kilambalaama kilambanum kilambaren kilambariya kilambave kilambinaanga kilambitten kilambung
  kilambunga kilamburen kilick kilinjirukku kilinjiruku kill killed killer killing killings kills kilo kilogram kilograms kilometer kilometers kilometres
  kilowatt kilowatts kimat kin kinare kinathula kind kinda kindal kindling kindly kindness kindof kinds kingdoms kingpin kink kinks kinship kiosk kiosks kir
  kiraya kirayedaar kirich kirukirukkudhu kirukka kirukku kiruku kirukuthanam kis kisako kise kisee kisei kisey kisi kisiko kiska kiskaa kiskay kiske kiskee
  kiski kiskii kisko kismat kisne kiss kissa kisse kissed kisser kisses kissing kit kita kitaab kitaabein kitab kitanaa kitani kitayum kitbag kitchen
  kitchenette kitchenettes kitchens kitchenware kitchenwares kite kites kitna kitnaa kitnaah kitnay kitne kitnee kitney kitni kits kitsch kitta kittae
  kittathula kittayachum kittayum kitte kitted kitten kitty kiun kiunki kiya kiyaa kiye kiyeh kizha kizhavi kizhe kizhichedhu kizhichirukku kizhindhuduchu
  kizhinju kjiye kk kku klaas klaasla klaass klas klasla klchu kli klick klik kliya klng klutz kly klyan klyla kmmya kmre kmt knack knacks knd kndp kndu knead
  kneading kneads knect knee kneecap kneecaps kneel kneeling kneels kneepad kneepads knees knelt knew knfrm knife knight knights knit knits knitted knitting
  knitwear knives knj knji knk knkl knnadi knnula kno knob knobs knock knocking knockout knockouts knocks knoll knom knot knots knotted knotting knotty know
  knowing knowledge knowledgeable known knows knuckle knuckled knuckles knw ko koad kobappadren kod koda kodi kodknm kodthtu kodu koduka kodukadheenga kodukanum
  kodukaren kodukiraan kodukiraanga kodukiraar kodukireen kodukiren kodukka kodukkaadheenga kodukkadheenga kodukkadhing kodukkadhinga kodukkala kodukkalaam
  kodukkanum kodukkaren kodukkathinga kodukkavum kodukkiraan kodukkiraanga kodukkiraar kodukkiraen kodukkiren kodukkum kodukkuraen kodukkuren kodukkurom kodukum
  kodukuraen kodukuren koduma kodumai kodumaiyaana kodunga kodungal kodungamma kodunganna kodungappa kodungo kodupanga kodupinga koduppa koduppaai koduppaal
  koduppaan koduppaanga koduppaar koduppaen koduppanga koduppeenga koduppeengala koduppen koduppinga koduppom koduth kodutha koduthaa koduthaal koduthaalum
  koduthaan koduthaanga koduthadhu koduthadhukku koduthaen koduthanga koduthathu kodutheenga kodutheergal koduthen koduthidu koduthidunga koduthinga
  koduthirukken koduthn koduthom koduthrunga koduththa koduththaai koduththaal koduththaan koduththaar koduththaen koduththudu koduththukko koduththuttu
  koduththuvidu koduthu koduthudung koduthudunga koduthukkollungal koduthunga koduthuru koduthurunga koduthut koduthuttaan koduthuttaanga koduthuttaar
  koduthutten koduthuttu koduthuttyp koduthuvitten koduttheenga kodutthen koduven koee koi koii kol kolam kollavo kollunga kon kona koncha kondaai kondaal
  kondaan kondaanga kondaar kondeenga konden kondhu kondom kondu konduvaa konduvaanga konduvaarungal konduvandha konduvandhaa konduvandhaan konduvandhaanga
  konduvandhen konduvandhu konduvandhudu konduvandhunga konduvandhuten konduvandhuttu konduvanga konduvantha konduvanthaan konduvanthaanga konduvanthaen
  konduvanthen konduvanthom konduvanthu konduvanthudu konduvanthunga konduvanthuten konduvanthuttu konduvaranuma konduvarattum konduvaren konduvarom konduvarren
  konduvaru konduvaruvaanga konduvaruvaen konduvaruveenga konduvaruven konduvaruvom kone konect konee koney konja konjaa konjam konjama konjamaavadhu
  konjamaavathu konjamachu konjamachum konjamah konjamavadhu konjamavathu konjamper konjamum konjm konjum konndu konsa konse konsi koochal kood kooda koodaadhu
  koodadhu koodave koodhal koodu koodudal koodudala koodudhu kooduthal kooduthala kooduthalaa kooduthl kook kookiest kooks kooky kool koolar kooler kooli koopda
  koopdaatheenga koopdara koopdu koopdunga koopida koopidaadhe koopidaadheenga koopidaama koopidaathe koopidalaam koopidalam koopidama koopidanum koopidhanum
  koopidren koopidu koopidunga koopidura koopiduren koopittu kooppidanum kooppidraan kooppidraanga kooppidran kooppidranga kooppidreenga kooppidren kooppidrom
  kooppidu kooppidunga kooppidura kooppiduraanga kooppiduraen kooppidureenga kooppiduren kooppidurom kooppiduvaanga kooppiduvaen kooppiduvanga kooppiduven
  kooppitaen kooppiteenga kooppitinga kooppitta kooppittaan kooppittaanga kooppittan kooppittanga kooppitten kooppittom kooptaan kooptaanga kooptaen kooptan
  kooptanga koopten koopttuteenga koora koorier kooriyar koormaya kootam kootitu koottam kootti koottu kootu kopi kopy kora korachaalum korachu korachutaangala
  korai koraivu koraiya koraiyaadhu koraiyala koraiyave koraiyudhu koraiyum koraiyuma koraiyunga koranja koranjadha koranjadhu koranjadhum koranjiduchu
  koranjirucha koranjiruchu koranjirukku koranjiruku koranju kosher koshis koshish koshishh kosis kosu kothamalli kothikkanum kotta kotthudhu kottudhu koud koun
  kovam kovama kovapadadheenga kovappadadhe kovathula kovilukku kowtow kowtows koyee koyi kozhandha kozhandhai kozhukattai kpidnm kpidunga kr krane krchu krd
  krdo krdu krega kregi kren krenge krengi krengy krga krge kripajee kripaya kripya kripyaa kriye krk krkay krke krle krlo krma krn krna krnaa krne krnee krnga
  krnge krni krnm kro kroge krogey krogi krpya krr krta krtaa krte krti krtii krty kru krun krunga krungi krupaya krupya krvaa krvane krwa krwana krwane krye
  ksai kse kshamasv kshamikkavum kshtma ksi kske ksko kta ktab ktai kte kth kthai kthm kthv kthvkku ktn ktna ktni ktt ktta kttm kttn kttunga ku kuaan kucch kuch
  kuchh kuda kudai kudave kuday kude kudey kudi kudichaa kudichaan kudichaanga kudichacha kudichadhu kudichadhukku kudichadhum kudichaen kudichanga kudichchen
  kudichen kudichidu kudichirundhen kudichitten kudichittu kudichitu kudichiya kudichom kudichu kudichum kudichuttu kudichutu kudikka kudikkaama kudikkalaam
  kudikkama kudikkaradhu kudikkiraan kudikkiraanga kudikkiraen kudikkiren kudikkudhu kudikkum kudikkuthu kudineer kudinga kudippaanga kudippaen kudippen
  kudippom kudithargal kudithathu kudithen kudithirundhen kudithom kudithu kudos kudu kudukadheenga kudukalama kudukka kudukkaadhe kudukkaadheenga kudukkaama
  kudukkala kudukkalaam kudukkalaama kudukkalam kudukkama kudukkanum kudukkanuma kudukkanumaa kudukkaporen kudukkara kudukkaraanga kudukkaradhu kudukkaradhukku
  kudukkareengalaa kudukkaren kudukkattum kudukkattuma kudukkava kudukkiren kudukkrom kudukkudhu kudukkum kudukkumbodhu kudukkura kudukkuraanga kudukkuradhu
  kudukkuradhula kudukkuraen kudukradhu kudukren kudumbam kudung kudunga kudungal kudupeengala kuduppaal kuduppaan kuduppaanga kuduppaen kuduppen kuduppiya
  kuduppom kudutha kuduthaa kuduthaachu kuduthaal kuduthaalum kuduthaan kuduthaanga kuduthaanganu kuduthaar kuduthaaru kuduthacha kuduthachu kuduthadhu
  kuduthadhukku kuduthaen kuduthal kuduthala kuduthanga kudutheenga kudutheengala kuduthidu kuduthidunga kuduthinga kuduthirukaanga kuduthirukaen kuduthirukanga
  kuduthiruken kuduthirukkaanga kuduthirukkalaama kuduthirukkeenga kuduthirukken kuduthirukkom kuduthirundhaan kuduthirundhaanga kuduthirundhaen kuduthirundhen
  kuduthom kuduthu kuduthudren kuduthudu kuduthudunga kuduthuduven kuduthuduvingala kuduthuduvom kuduthunga kuduthupaaru kuduthuru kuduthurunga
  kuduthuruvaangala kuduthuteenga kuduthuten kuduthuttaanga kuduthuttu kul kulandai kulandaiku kulandhai kulandhaikku kulandhaing kulandhainga kulandhaingala
  kulandhe kular kulayil kulayila kulichittu kulikkanum kulippaatti kulir kulira kulirndha kulirndhaa kulirndhadhunaala kulirndhathu kulirndhirukku kulirndhu
  kulirndhuchu kulirsaadhana kulirudhu kulirukku kull kulla kulurla kum kundey kundi kung kuppidanum kurachitten kurachu kurai kuraichchu kuraichu kuraikka
  kurainchirukku kuraindha kuraindhirukku kurainga kurainja kurainjiduchu kurainjirukku kuraippu kuraiva kuraivaa kuraivu kuraiya kuraiyaadhaa kuraiyaama
  kuraiyala kuraiyave kuraiyudhu kuraiyum kuraiyuma kuraiyumaam kuraiyunga kurakka kurakkanum kural kuranchirukku kuranja kuranjiduchu kuranjirucha kuranjirukku
  kuranjirukkum kuray kuriar kurichirukken kurichu kurier kurithu kuriyai kursi kurte kurti kurukala kurukkida kuryr kuttaiya kuttam kutte kuttygal kuttykitta
  kuttyku kuupidunga kuvinjirukku kuviyudhu kuzappama kuzhail kuzhambu kuzhandai kuzhandaiku kuzhandhai kuzhandhaigal kuzhandhaikku kuzhandhaiku kuzhandhainga
  kuzhandhaiya kuzhanthainga kuzhayil kuzhayila kuzhayilae kuzhi kuzhndhai kvr kya kyaa kyaah kye kyo kyon kyonki kyoota kyu kyuki kyun kyunh kyunki kzhayil la
  laa laab laah laaiye laaiyega laaiyo laal laam laana laanaa laane laao laaparwahi laata laate laati laaw laay laaya laaye laayenge laayi laayiye laazmi lab
  label labels labor labors lack lacked lacks lad ladder ladies ladka ladle ladna lads lady lae laee laesa lafz lafzon lag laga lagaa lagaakar lagaana lagaataar
  lagaiye lagakar lagake lagakr lagana lagane lagani lagao lagat lagataar lagatar lagate lagati lagaunga lagay lagaya lagayi lagbhag lage lagee lagega lagegaa
  lagegi lagenge lagey lagg lagge lagging lagha lagi lagii lagin lagna lagne lagney lagta lagtaa lagtah lagtay lagte lagtee lagtey lagtha lagthe lagti lagty
  lagwa lahasun lahsun lai laid laikin lairundhu lait laiv laive laiye laiyega laiyum lakes lakin lambai lambe lambi lambii lame lamha lamhe lamhon lamps lana
  lanaa lanch lanchh land landed landing landlady landlord landlords landmark lands lane lanes language languages lantern lanterns lao laoge laogi lap laparwahi
  laps laptop lare large largely larger lari lassi last lasted lasting lastly lasts latch late latea latee lately later laterz latest lati latka laug laugh
  laughable laughing laughs laughter lauki laun laundry launga laungi laut lauta lautaa lautaaney lautaao lautaiye lautana lautane lautani lautao lautaye
  lautayi laute lautega lautegi lautenge lautey lauth lauti lautiye lautkar lautke lautna lautne lauto lautoge lautogi lautte lautunga lautungi lava lawful
  lawless lawns laws lawyer lawyers lay laya layaa layak laye layega layegi layenge layer layers layi laying layiye lays layum lazier laziest lazily lazmi lazy
  lazya le lead leader leading leads leaf league leagues leak leakage leakaj leaked leaks leaky lean leaner leaning leans leap leaping leaps learn learned
  learner learning learns learnt lease leases leash least leather leave leaves leaving lecture lectures led ledge ledger lee leejiye leesa leest leeva leevu
  lefft left leftmost leftover leftu leftward leg lega legaa legal legally legals legend legi legit legs lehsun lein leit leita leja lejao lejiye lekar leke
  lekin lekinn lekn lelo lemme lemonade lemons len lena lenaa lenay lend lender lendhu lends lene leney lenge lengi length lengths lengthwise lengthy leni
  lenient lenn lenne lens lent lentils lept lera lere leri lerundhu les lesa lesaa less lessa lesser lesson lest let leta letaa lete letey letha leti letkar
  letme letne lets lett letta letter lettuce letunga leval level levelly levels levil ley leye leyga leykar leyte leza lft lftla lge lhsun li liability liable
  liar libraries library lice license licenses lid lids lie lied liek lies lifaafe lifafa life lifft lift lifted liftil lifting liftla lifts liftt liftu
  liftukku lifty light lighta lighter lightest lighting lightly lightning lights lightum lightweight lii liivu lijie lijiye lijiyega lijiyeh lijye lik like
  liked likely likes likh likha likhaa likhe likhee likhenge likhh likhi likhii likhiye likhiyega likhna likhne likho likhoge likhogi likhta likhte likhti likhu
  likhunga likhungi likhvaya likhwa liking lil limit limited limiting limitless limits linc line lined lingk lining link linked linking linkk links lint liquid
  lisht list listed listen listener listening listing lists lit lite literal literally literary literate litre little littler liv live lived lively lives livid
  living livu liya liyaa liyae liye liyeh liyo lkn ll lmao lmk lna lnch lne lnk lo load loaded loading loads loaf loan loaned loans loathsome lobbies lobby
  local locally locals locate location locations loceshan lock lockd locked locker locking locks locksmith locn log loge logg loggin logi logic logical
  logically login logins logo logon logout logs lohri lol lollipop lollipops lols lolz lonely long longa longer longo loo look looked looker looking looks
  looming loon loonga loongi loop loops loosa loose loosely loosen looser loosu loot lord lords lorries lose loser loses losing loss lost lot lota lotane
  lotaney loti lotpot lots loud louder loudest loudly louse lousy lout louta love loved lovely lover lovers loves loving lovingly low lowbat lower lowered
  lowering lowest lowly loyal lst lta lte ltta lu luck luckily lucks ludicrous lug luggage lukewarm lump lumps lumpy lun lunar lunch lunchbox lunchla lunchu
  lung lunga lungi lungs lunj luscious lush luxuries luxurious luxury lvl lya lye lying lyrical lyrics lyve ma maa maachis maadhi maadhiri maadhiriye maadhri
  maadi maadikku maadila maadile maadilirundhu maadiyil maadiyila maadiyilae maadiyla maadu maadukku maaf maafi maafii maal maala maalai maalaikku maalaiyila
  maalik maalish maaloom maalum maam maama maamaa maamanar maami maamla maan maana maane maang maange maangi maangna maangne maangni maango maangoge maangta
  maangte maangunga maani maaniye maanna maanta maante maanti maapla maar maara maaradhu maarave maari maariduch maariduchu maaridum maarippochu maariruchu
  maariyadha maariyadhu maariyirukku maarudhu maarum maarunga maarungi maasa maasam maasamum maasathula maataan maataanga maataangala maatanga maateengala
  maateenganu maaten maatengala maatengareenga maatengraaru maatengren maatengudhu maatennga maath maatha maathala maathalaam maathalaamaa maathalama maathanga
  maathangal maathanum maathanumaa maathatheenga maathattum maathi maathidalaam maathidalaama maathiduchu maathidunga maathiduvaangala maathikalaam
  maathikalaama maathikalaamaa maathikaren maathikitten maathikkanum maathikkaren maathikkodu maathikkodunga maathikodu maathikodunga maathina maathinaa
  maathinaal maathinaalum maathinaan maathinaanga maathinaangala maathinadhu maathinaen maathinen maathinom maathirai maathiraiya maathiram maathiri
  maathirukaen maathirukanga maathirukken maathirukkom maathirundhaan maathirundhaanga maathirundhaen maathirundhen maathiruvom maathitaanga maathiteenga
  maathiteengala maathiten maathitingala maathitta maathitte maathitten maathittu maathitu maathiyachu maathra maathrom maaththi maathu maathumbodhu maathuna
  maathunga maathuraanga maathuraen maathuranga maathuren maathuvaal maathuvaan maathuvaanga maathuvaen maathuvom maati maatikala maatikalaya maatikichu
  maatikidhu maatikirukken maatikirukku maatikiteengala maatikittaan maatikittaanga maatikittan maatikittanga maatikitteenga maatikitten maatikka maatikkaadhu
  maatikkitten maatikko maatikudhu maatikum maatikura maatingreenga maatom maatta maattaa maattaal maattaan maattaanga maattaen maattain maattanga maatteen
  maatteenga maatten maattengudhu maattengudu maattenguthu maattennga maattikaadhu maattikala maattikidhu maattikiteengala maattikitten maattikka maattikkum
  maattiko maattikura maattom maattu maavu macchi macha machaa machan machayi machchi machhar machi machie machine mad madad madam madame madamjee madamji
  madangi madarchod madd maddad maddeningly madder made madest madhichadhaave madhichu madhikka madhiri madhiriye madhiya madhiyam madhiyana madhiyanam
  madhiyathukku madhiyathuku madhyanam madi madiri madiya madiyathukku madiyila madly madness maech maegam maesai mafi magal magaloda magalukku magan magar
  magazine magazines magic magical magically magizhchiyum magizhndhanga mahanga mahaul maheena maheene maherbani mahina mahine mahiney mahino mahsoos mahsus mai
  maich maid mail mailbox mails main mainay maine mainly maintain maintains maintenance majboori majlis major makaan makai makan makar make makes makeup makhan
  making male males malish maliva malli malls maloom malum mam mama mamaa mamee mami mamiyaar mamla mammi mamu man mana manage manageable management manager
  manah manai manaivee manaivi manakkum manasaara manase manasu manasukku manasula mandai mandaila mandaiya mandapathula mandate mandaya mandir mang manga
  mangalvaar mangao mangaya mangayein mangayi mange mangi mangna mangta mangte mangti mangudhu mangunga mangva mangvaa mangvaana mangvaega mangvaegi mangvaenge
  mangvao mangvaunga mangvaungi mangwa mangwaane mangwana mangwaya mangwaye mangwayi mangy manikku manikkull manikkulla maniku manikulla manippu manipu maniye
  manjil manky manna mannaa manner mannerly manners mannichidu mannichidunga mannichikonga mannichudunga mannichukko mannichuko mannichukonga mannichunga
  mannikka mannikkanum mannikkavum mannikku mannikkulla mannikonga mannipp mannippeengala mannippu mannipu manual manually manushan manushana manushanoda many
  manzil map mapillai mapla mappillai maps maraindhaalum marainjirukkum marakaama marakama marakkaadha marakkaadhe marakkaadheenga marakkaama marakkadhe
  marakkadheenga marakkala marakkam marakkama marakkathe marakkatheenga marakkavillai marakkiranga marakkireenga marakkiren marakkudhu marakkum marakkura
  marakkuraanga marakkuran marakkuthu marakren marammat marandha marandhaan marandhachu marandhan marandhanga marandheenga marandhen marandhidaadha
  marandhidaadheenga marandhidadha marandhiduvaan marandhiduvaanga marandhiduvaen marandhiduven marandhita marandhitaan marandhitaanga marandhitaen
  marandhittingala marandhittiya marandhom marandhu marandhuda marandhudaadha marandhudaadhe marandhudaadheenga marandhudaama marandhudadha marandhudadhe
  marandhudadheenga marandhudraanga marandhuduch marandhuduchu marandhuduven marandhupogudhu marandhupoiten marandhupoyitten marandhuraadhe marandhuta
  marandhutaara marandhuteenga marandhuteengala marandhutein marandhuten marandhutta marandhuttaan marandhuttaanga marandhuttaen marandhuttan marandhuttanga
  marandhutteenga marandhutten marandhuttom marandhuttu marandhutu marandtn maranduten marandutten maranthuten maranthutten marathon marathukku march margin
  margins mariduchu marigolds marinade marinate mariyaadhai mariyaadhaiya mariyadhaiya marji mark marked market marketing marketla markets marking markit marks
  marriage marriages married marries marry marrying marubadi marubadiyum marubadiyume marubadyum marubdiyum marumagal marunaal marunaalukku marund marundha
  marundhu marundu marunthu marupadi marupadiyum marupdi marvellous marvelous marzee marzi marzii masala masale mashin mask maska masks masla mass massej
  massive massu mast mastered masti mat mata matar match matchbox matching mate maten matengudhu matenguthu material materials matha mathanum mathatheenga
  mathavanga mathavargal mathia mathirai mathiri mathiya mathiyam mathiyanam mathiyathukku mathrai maths matki matlab matom matra matravanga matravargal matroru
  matrum mats matt matta matte matten matter mattha matthadhu matthavanga mattonnu mattress mattum mattumm matum mature maturely maturer maujood mauka mauke
  mausam mausum maximalist maximum maximuma may maybe maybes maza mazaa mazaak mazak mazdoor maze mazedaar mazh mazha mazhai mazhaikku mazhaila mazhaiyila
  mazhaiyoda mazhaya mazhayila mazhayile mazhayla mbl mdad mdd mdhya mdhyam mdi mdk mdlla mdnj mdnja mdnjthm mdnjthu mdv mdva mdyadha mdyadng mdyl mdyla mdylna
  mdym mdymnu mdyngla me meal meals mean meaner meanest meaning meaningful meaningfully means meant meanwhile measure measured measurement measurements measures
  measuring mechanic mechanical mechanically med medal medhu medhuva medhuvaa media medical medically medication medicine medicines mediocre meditation medium
  meds meduva meedhi meel meeli meendhirukku meendhum meendum meet meetd meeted meetha meethe meethi meetin meeting meetingla meetings meetingukku meetingum
  meetn meetng meets meetup megam megamoodi megum meh mehange meharbani mehendi mehenga mehengi meherbaani meherbani mehmaan mehmaanon mehman mehn mehndi mehnga
  mehngai mehsoos mehsus mein meine meja mel mela melae melam melaya mele meley mella melodic melt melted melting melts melukku melum member members membership
  memo memorandum memories memorised memorize memorized memorizes memorizing memory memorys memos mend mended mending mends mene menmaiya mental mentally
  mention mentions menu menus mera meraa meray mere meree merely merey meri merii merriest merrily mesage mesai mesajl mesajla mesay mesg mesh mess messag
  message messagele messages messaging messed messege messej messiest messily messing messy met metal meter method methods methuva methuvaa methuvaaga meting
  metre mez mgar mhine mhsus mic mice micham michamaagum micro microphone microwave mid midday middle midnight mids midway midweek might mightily mightve mighty
  migraine mikka mil mila milaa milaao milagai milagu milao milata milati milaunga milay mild milder mildest mildly mile mileage milee milega milegaa milege
  milegi milein mileinge milenge milengey milengi miles miley milga mili milii miliye miliyega miliyo milk milkar milke milking milkman millet milna milnaa
  milne miloge milogi milra milre milri milta miltaa miltah milte miltee miltey miltha milti milun milunga milungi milwao min mincharam mind minded minding
  minds mindum mine miniature minimalist minimally minimum minimuma minna minnal minor mins minsaaram minsaram minus minute minutes minvisiri miracle
  mirattaadheenga mirch mirchi mirror mirrors mis misaal misaligned misbehav miscall misdialled miserable miserably mish misleading mismatch misplaced
  misplacing miss missed misses missing missu mistake mistaken mistakenly mister misto mistu misty mit mithaas mithi miting mitr mitti mix mixed mixer mixes
  mixie mixing mixture mixtures mjhe mjse mkan mlai mle mlenge mlga mli mlna mlp mlta mlte mlti mlum mly mm mma mmi mna mnay mndm mne mnglvar mngva mngwa mnikku
  mnippu mnkku mnnadi mnnadye mns mnsrm mnvi mnzil mob mobail mobile mobyle moch mock mod mode model models moderate modes modest modham modify modna moist
  moisture mokai mokka mokkaa mokkai mokkapodadha mokkaya mokkey mom moment momentum moms monday money moneys monitor month monthly months moochu mood mooda
  moodala moodh moodi moodidunga moodiduvaanga moodikitten moodina moodinaal moodinaan moodinaanga moodinaen moodineenga moodineergal moodinen moodirukken
  moodirukku mooditaan mooditaanga mooditaen mooditanga mooditeenga mooditten moodiya moodiyirukken moodiyirukku moodiyirundhadhu moodra moods moodu moodum
  moodunga mooduraanga mooduranga moodureenga mooduvaan mooduvaanga mooduvanga mooduveenga mooduven mooduvinga moody mooku moolam moolama moolya moonai
  moondraal moondrai moondrarai moondril moondrodu moondru moondrukku moong moonnu moonodu moonru moonu moonukku moonum moottaila mop mopped mops moral more
  morea moreover mornin morning mornings moron mosadi mosam mosama mosquitoes most mostly mote motha motham mothama mothamum mothathayum mother motherly
  moththam moththama motion motionless motivated motivating motor motorcycle motorcycles motors mottam mottamaadi mountains mousam mouse mouth mouths move moved
  movement moves movie movies moving moze mrai mrdch mri mrmmat mrndhu mrng mrp mrpd mrzi msg msgd msgla msgs mshn msj msm mst mtch mthi mthl mting mtlb mtn mtr
  mttm much mud mudal mudalla mudde muddle muddy mudhal mudhala mudhalil mudhalla mudhiyavangalukku mudhugu mudi mudicha mudichaanga mudichacha mudichadha
  mudichadhala mudichadhu mudichadhukku mudichadhum mudichanga mudichathu mudichcha mudichchu mudichen mudichidalaam mudichidng mudichidren mudichidu
  mudichidung mudichidunga mudichidungga mudichiduvaangala mudichiduven mudichirukkaanga mudichirukkanga mudichirukken mudichiteenga mudichitingala
  mudichittaanga mudichittanga mudichitten mudichittom mudichittu mudichitu mudichitunga mudichom mudichu mudichudren mudichudunga mudichukalaam mudichukonga
  mudichuttaanga mudichuttu mudika mudikka mudikkaa mudikkala mudikkalaamnu mudikkanum mudikkaradhukulla mudikkaren mudikkiren mudikkunga mudila mudincha
  mudinchaa mudinchathu mudinchathum mudinchu mudindhaal mudinga mudinj mudinja mudinjaa mudinjaalum mudinjacha mudinjadhu mudinjadhum mudinjadum mudinjappuram
  mudinjatha mudinjathu mudinjathum mudinjiducha mudinjiduchaa mudinjiduchu mudinjidum mudinjiruchu mudinjirukku mudinjirukkum mudinjiruku mudinju mudinjudha
  mudinjudhaa mudinjudhu mudinjudhuku mudinjudhum mudinjum mudippaanga mudippanga mudippeengala mudippen mudippom mudium mudiv mudivu mudivukku mudivula
  mudiyaadhu mudiyaama mudiyaathu mudiyad mudiyadha mudiyadhaa mudiyadhu mudiyadhunga mudiyadhunna mudiyadhunnu mudiyadhunu mudiyadu mudiyadung mudiyadunga
  mudiyala mudiyalai mudiyalana mudiyalanna mudiyalannaa mudiyalanu mudiyalaye mudiyale mudiyaln mudiyam mudiyama mudiyamae mudiyara mudiyaradhukulla mudiyata
  mudiyath mudiyatha mudiyathu mudiyathuna mudiyathung mudiyathunga mudiyathunna mudiyathunnaa mudiyathunnu mudiyathunu mudiyattum mudiyave mudiyidha mudiyille
  mudiyngla mudiyudha mudiyudhu mudiyum mudiyuma mudiyumaa mudiyumae mudiyumla mudiyumnu mudiyunga mudiyungala mudiyungalaa mudiyungla mudiyunkala mudiyura
  mudiyutha mudiyuthu mudkar mudke mudna mudne mudoge mudra mudte mudu mudyma muffled muft mug mugavari mugavariya mugavri muggy muh muharram muhurat muhurtham
  muje mujh mujhe mujhey mujhko mujhpe mujhse mujhsey mujhy mujse mukarta mukhda mukkal mukkalmani mukkiyam mukkiyama mukkiyamaana mukkiyamnu mulaikku mulaqat
  mullukka multicolored multiple mulu mulukka mulup mulupp mulusa mulya mum mumble mumbles mumbling mumkin mumkn mumma mummi mummy mummys mums mun munaadi
  munadiye munasib munbae munbe munbey munbu munch mundan mundhina mundhinam munkootti munnaadi munnaadiyadhu munnaadiye munnaal munnadi munnadiy munnadiya
  munnadiyae munnadiye munnady munnala munne munnerunga munnokki munpe munthinam munu munzil muppadhu muppathu mur murai muraiy muray mure murjha muscular
  museums mushkil mushkl mushroom mushy musibat music musical muskhil muskurata must mustard mustnt mustve musty mutabik mute muted mutela muthal muthalla mutta
  muttaala muttal muttikidhu muttivaliyum mutual mutually muyarchi muyarchichaan muyarchichaanga muyarchichanga muyarchicheenga muyarchichen muyarchichirukken
  muyarchichirukku muyarchikira muyarchikiren muyarchikku muyarchikkum muyarchikkura muyarchikuren muyarchipanga muyarchippaanga muyarchippen muyarchithen
  muyarsi muz muzhichu muzhikkiren muzhp muzhu muzhucha muzhuka muzhukk muzhukka muzhup muzhupu muzhusa muzhuvadhum muzu my myrchi myself mysterious
  mysteriously mystery mzh n na naa naachne naah naak naal naala naalaal naalagala naalai naalaikk naalaikku naalaikkum naalaiku naalaiya naalakku naalala
  naalarai naalay naale naalgal naalh naalikk naalikki naaliku naaloda naalodu naalu naalukku naaluku naalum naam naama naamh naan naanae naane naaney naang
  naanga naangal naangala naangil naangodu naangu naangukku naani naannum naanu naanum naanumm naap naappathu naarkaali naarpathu naat naatkal nabbe nachu
  nachunu nad nada nadai nadak nadaka nadakka nadakkaa nadakkaadhu nadakkadhu nadakkala nadakkalaam nadakkanga nadakkanumnu nadakkapogudhu nadakkapoguthu
  nadakkara nadakkaraanga nadakkattum nadakkave nadakkira nadakkiraan nadakkiraanga nadakkiraen nadakkireergal nadakkiren nadakku nadakkudha nadakkudhaa
  nadakkudho nadakkudhu nadakkudhunu nadakkum nadakkuma nadakkumaa nadakkumbodhu nadakkura nadakkuraanga nadakkuren nadakkuringa nadakkuthu nadakudhu nadandathu
  nadandha nadandhaa nadandhaan nadandhaanga nadandhaar nadandhadha nadandhadhaa nadandhadhilla nadandhadhu nadandhadillai nadandhaen nadandhanga nadandhatha
  nadandhathu nadandhe nadandheenga nadandheergal nadandhen nadandhinga nadandhirukken nadandhirukku nadandhirundha nadandhirundhaan nadandhirundhaanga
  nadandhirundhen nadandhom nadandhu nadandhucha nadandhuchaa nadandhuchilla nadandhuchu nadandhukitte nadandhukonga nadandhukuren nadandhuten nadandhuttu
  nadandhutu nadandu nadanduchu nadanga nadanthatha nadanthu nadappaan nadappaanga nadappaen nadappeenga nadappen nadappom nadaswaram nadatha nadathaadheenga
  nadathala nadathuravan nadathureenga nadathuveenga nadavu nadichen nadula nadungitten nadungudhu naduvila naduvla naduvul naduvula naduvulaa naduvulla nae
  naethae naethu nagad nagara nagarthi nagarthinaangala nagged nagging nags nah naha nahaane nahaaya nahaungi nahh nahi nahiji nahin nahiya nahiyaar nai naight
  nail nailed nailing nails nait naive nakaam nakad nakd nakdee nakdi naked nakhra nakhre nakli nal nalaa nalai nalaiki nalaikku nalaiku nalam nalay nalayak
  nalik nalikk nalikku naliku nalk nalka nall nalla nallaa nallaarukum nallaave nalladho nalladhu nallairukkum nallairukum nallapadiya nallarkkum nallarukkum
  nallath nallathu nallava nallavan nallavanga nallavaru nalliravu nalliravula nalu nalvaazhthukkal nam namak namakk namakku namaku namala namaskaar namaskar
  namaskaram namaste namasteji namathu namba nambaa nambadhe nambalaama nambalae nambalama nambama nambamaataen nambamaaten nambamaattaan nambamaattaanga
  nambamaattaen nambamaatten nambar nambarukku nambaruku nambave nambavillai namberukku nambi nambikiren nambikkai nambikkaiye nambikkiren nambina nambinaan
  nambinaanga nambinaargal nambinaen nambinanga nambineenga nambinen nambinom nambiten nambitta nambittan nambittanga nambitteenga nambittom nambukiren nambum
  nambungalen nambura namburaanga namburadhu namburanga nambureenga nambureergal namburen namburennga nambuvaan nambuvaanga nambuvaen nambuvanga nambuvom name
  named namee namely names naming namma nammalum nammaoda nammudaiya nammudaya nampa namumkin nan nana nanaayam nanad nanaindhudum nanainjirukkum nanainjom
  nanaiyaama nanaiyama nananjachu nananjiduchu nananjiruchu nananjirukkalaam nanba nanbaa nanban nanbi nandri nandring nandringa nandriunga nane nanga nanhe
  nani nanii nann nanri nanrii nanum nap naping napkin napkins napped nappies napping naps naqad naqdi naraaj naraaz naraj naram naraz narazgi narham nariya
  narrative narratives narrow narrowa narrower narrowly nars narukki nashta nastier nastiest nastily nasty natak nathai nation nations nationwide native natives
  nativeu natural naturally natured nau naughtier naughtiest naughty nauh naukar naukri naummkin nausea nauseous naut nautanki nauu naval navarathri navasi
  navigate navigated navigates navigating nay naya nayaa naye nayi nazar nazara nazarandaaz nazdeek ndndh ne near nearby neared nearer nearest nearly nears neat
  neaten neater neatly neatness necessary necessitate necessitated necessitates necessitating necessity neck necklace necklaces necks nee neeche neechese
  neechey neechi need needed needful neediest needing needle needles needlework neednt needs needy neekkunga neelalaam neelamaa neeli neelma neeludhu neend
  neendiduchu neeng neenga neengakita neengakitta neengal neengala neengalaala neengalae neengalale neengale neengalitta neengaloda neengaludaiya neengaludaya
  neengalukku neengaluku neengalum neer neerattu neey neeya neeye neeyum negative negatively negatives neglect negligence negotiable negotiate negotiated
  negotiates negotiating negotiation negotiations neighbor neighborhood neighboring neighborly neighbors neighbour neighbours neither neksht nekst nel nenacha
  nenachaan nenachanga nenacheenga nenachen nenachirundha nenachirundhan nenachirundhanga nenachirundhen nenachirundhom nenachiteengala nenachom nenachu
  nenachutiya nenaicha nenaichan nenaichanga nenaicheenga nenaichen nenaichirundha nenaichirundhaan nenaichirundhanga nenaichirundhen nenaichirundhom nenaichom
  nenaikala nenaikalae nenaikiradhu nenaikiriya nenaikka nenaikkadhe nenaikkadheenga nenaikkala nenaikkalaam nenaikkalaama nenaikkalae nenaikkalama nenaikkathe
  nenaikkave nenaikkavillai nenaikkira nenaikkiraan nenaikkiraanga nenaikkiraargal nenaikkiraaya nenaikkiraayo nenaikkiradhu nenaikkiraen nenaikkiran
  nenaikkiranga nenaikkirathu nenaikkiraya nenaikkireenga nenaikkireengala nenaikkireergal nenaikkiren nenaikkiriya nenaikkirom nenaikkrom nenaikkum nenaikkumla
  nenaikkuren nenaikkuthu nenaikreenga nenaikren nenaikriya nenaikuren nenaikuthu nenakkale nenakkiren nenakren nend nenjam nenjula nephew nephews ner nera
  neraaga neradiya neradiyaa nerah neraiya neram nerama neramaachchu neramaachu neramaagum neramaayiduchu neramachchu neramachu neramille neramum nerangal
  nerathae nerathai nerathoda neraththai neraththula nerathukku nerathukkum nerathuku nerathula nerathulayum neratthula neraya nerdy nerisala nerisalla neriya
  nerla nerthukku neru nerum nerungudhu nerungumbodhu nerve nerves nerviest nervous nervously nests net netball netbanking neth nethae nethe neththae nethu
  netru nets network neutral neutralize neutralized neutralizes neutralizing neutrally never nevertheless new newborns newcomer newer newest newly newlyweds
  news newsletter newsletters newspaper newsreader nexst next nga nght nhe nhi ni nice nicely nicer nicest nichayam nichayama nichayamaa nichayamaaga
  nichayathartham niche nicheh nichey nicked nicking nickname nicks nidhanaamaa niece nieces night nightfall nightly nightmare nightmares nights nighttime
  nightu nii nijam nijama nijamaa nijamaana nijamaava nijamaave nijamave nikaal nikaala nikaalega nikaalegi nikaalen nikaalenge nikaalna nikaalne nikaaloge
  nikaalogi nikaaloon nikaalun nikaalunga nikaalungi nikah nikal nikala nikalaa nikale nikalee nikalenge nikali nikaliye nikaliyega nikall nikalna nikalnaa
  nikalne nikalney nikalni nikalo nikalta nikalte nikaltey nikalti nikalun nikalunga nikalungi nikalwa nikalwana nikalwane nikamm nikamma nikammai nikammapan
  nikammi nikas nikasi nikiren nikka nikkaadhe nikkaadheenga nikkaama nikkadheenga nikkala nikkalaam nikkama nikkaradhe nikkaren nikkattum nikkattunga nikkave
  nikkavum nikkiraan nikkiraanga nikkiradhu nikkiraen nikkiranga nikkirargal nikkirein nikkiren nikkudhu nikkum nikkuma nikkumbodhu nikkuven nikla niklaa niklay
  nikle niklee niklega niklegi niklenge nikley nikli niklii nikliye niklna niklo nikloge niklogi niklte nikren nil nilai nilama nilamai nilappaadu nillu
  nillunga nillungal nimadhiya nimbu nimidam nimisham nimishamum nimishangal nimishathukku nimishathula nimishatla nimishatthula nimishm nimmadhi nimmadhiya
  nimmadhiyaa nimmadhiyaachchu nimmadhiyaana nimmadhiyum nimmadiya nimmathiya nimshm ninaicha ninaichan ninaichanga ninaichen ninaichitten ninaichom ninaichuten
  ninaikiren ninaikka ninaikkala ninaikkira ninaikkireenga ninaikkiren ninaikkura ninaikkuraanga ninaikren ninaivula nind nindh nindhaan nindhaanga nindhadhu
  nindhathu nindhirundhaen nindhirundhen nindrappo nindren nine nineteen ninety ning ninga ningal ninna ninnaalum ninnaan ninnaanga ninnadhum ninnaen ninnalum
  ninnanga ninnaru ninnathala ninnen ninnirukku ninnom ninnu ninnudhu ninnuduchu ninnukitte ninnupochu ninnute ninnuten ninnuttu ninnutu ninraen ninth ninu
  ninyanve nip nipat nippaan nippaanga nippanga nipped nippen nipping nippom nips nipta niptaane niptaata niptaate niptaaya niptah niptao niptaungi nirainja
  nirainjirukkattum niraiva niraivera niraiya niraiyanjuttu niraiyya nirambi niranja nirappa nirappi nirappinen niraya nirkum nirthunga nirutha niruthaanga
  niruthadheenga niruthalaam niruthanga niruthanum niruthathula niruthattum niruthattuma niruthattunga niruthi niruthidu niruthidunga niruthikaren niruthiko
  niruthikonga niruthina niruthinen niruthirukken niruthiten niruthitten niruthittu niruthitu niruththa niruththala niruththalai niruththale niruththi
  niruththinen niruththu niruththung niruththunga niruththuvanga niruthu niruthunga niruthuvaanga niruthuven niruttu nishani nishchint nite nitrogen niyaayama
  niyaayame niyam nizhal nkad nkd nkl nkla nkle nkli nklne nla nlai nlla nlldhu nlma nmb nmbr nmk nmma nmmthiya nnaa nnaichen nnd nndri nne nngl nnkren nnu nnum
  no nobly nobody nobodys nod nodded nodding nodhi nods noh noise noises noisier noisiest noisily noisy nokki nombu non nonbu nondhu nonduten none nonetheless
  nonfiction nonrefundable nonrenewable nonreturnable nonsense nonsensical nonstop nonveg noo noodle noodles nool noor noorodu nooru noorukku noorula noottu
  nope nor normal normally northward norungi nose noses not notable notably note notebook noted notepads notes notess nothing notice noticeable noticeably
  notices notif notificashan notification notifications notifikeshan notifs notify noting notion notions nots nott nottu notu notz noun nouns nourish nourishing
  novel novels novelty november now nowadays nowhere np npls nra nraj nram nrathai nrm nrth nrthk nrthl nry ntfctn nth nts nttu ntwrk nu nuclear nudge nudged
  nudges nudging nuisance nuksaan nuksan num numb numbar numbed number numberukku numbing numbly numbness numbs numerous nur nurs nurse nursed nurses nurture
  nurtured nurtures nurturing nut nutrients nutrition nuts nutty nuuru nuzhainja nuzhainju nvm nw nxt nya nyaabagam nyabagam nyabgam nyayam nybgm nyi oats
  obedient obey obeyed obeys object objection objections objects oblige obliged obliges obliging observant observation observe observed observes observing
  obstacle obstinate obtain obtains obv obvious obviously obviouslyy occasional occasionally occupied occupy occur occurs oclock october od oda odachchu
  odachiruka odachirukeengala odachirukiya odachitaan odachittaanga odachu odachuten odadheenga odae odai odainju odaiya odaiyadhu odaiyala odaiyirukku
  odaiyirundhadhu odaiyudhu odaiyum odane odanja odanjadhu odanjiduchu odanjidum odanjiruchu odanjirukken odanjirukku odanjirundhadhu odanjirundhuchu odanum
  odar odara odattum odd oddly odh odibi odidraanga odidum odinaalum odinaan odinaanga odinaargal odinaen odinen odinom odipi odipochu odipogaama odippaanga
  odippaen odippen odippom odirukkum odirundhaen odirundhen oditte odittu oditu odiyadhu odiyathu odu odudha odudhu odugiren odum odumbodhu odunga odungal odura
  oduraan oduraanga oduraen oduren of ofc ofcourse off offar offday offend offended offer offering offers offic office officekku officeku officela officelaam
  officelae officele official officially officukku offis offla offline offlinee offlinejao offr offu ofis ofisku ofr ofs ofsl often oh ohh ohho oho oil oiling
  oily ointment oivu ok okaa okay okayish okayva okayy oke okey okeyy okie okies okk okkay oknga okok okunga olan older oldest olunga ombadhu ombathu ombathukku
  ombathum omelette omg on onam onbadhu onbathodu onbathu onbathukku onbathula once ondraal ondraga ondrai ondrarai ondril ondrin ondrodu ondru ondrukku ondrum
  one ones oneself ongoing onhold onion onions onlain onlin online onlinee onlinela onlinele onlinl onln onlne only onn onna onnaga onnai onnm onnu onnukku
  onnula onnum onnumm onnuu onrarai onru ontime onto onu onward onwards ooh oopen oops oopsie oor oorama oori oorla ooroda ooru oorukku oorvalam oothalaama
  oothi oothinaanga oothitten oothu oothumbodhu oottittu oottumbodhu ooziyaa opan opaque open opend opened opener opening openly opens operate operating
  operation operator opinion opn oppadaichittu oppadaikkanum oppadainga oppan opportunities oppose opposite oppukkitta oppukkollunga opshan opt opted optimistic
  option optional options optn optout or orae oram orama oramaa oranges orat ordar ordarai ordarla order ordera orderai ordered orderi orderka orderla orderly
  orderna ordero orders orderu orderwala ordinary ordr ordrl ordrla ore oree orey organic organically organised organising organize organized organizes
  organizing original originally ormaa orthr oru orukka orumurai oruthar orutharaa orutharoda orutharum oruththar oruvarai oruvela oruvelai oruvella otb other
  others otherwise oththu othukaren othukka othukkala othukkaren othukki othukkiduvom othukkunga othungi othuppaen otp otradha ottala ottidalaam ottikitte ottip
  ottirundhadhu ottitu ottumbodhu ottunga otturaaru ought our ours ourselves out outage outages outbox outdated outdid outdo outdoor outer outfit outfits
  outgoing outgrow outgrowing outing outlet output outright outside outsideu outstanding outstation outta outward oven over overa overall overcast overcharge
  overcome overdo overdone overdue overeat overeaten overflow overflowed overflowing overfull overhead overhear overlap overlaps overload overlook overnight
  overpay override overrun overrunning overs overseas oversee overseen oversight oversized oversleep overtake overthink overthrow overtime overweight
  overwhelming ovoru ovvororu ovvoru ovvru owe owed owes owing own owned owner ownership owning owns oxygen oy oye oyv oyveduthen oyvu oyvvu ozhng ozhugudhu
  ozhunga ozhungaa pa paa paach paada paadha paadhai paadhaiyil paadhaiyila paadhi paadi paadittu paadu paaega paagal paah paai paaka paakala paakalaam
  paakalaama paakalam paakalama paakama paakanum paakanuma paakanumaam paakareenga paakaren paakariya paakavillai paaket paaki paakiren paakiriya paakka
  paakkaama paakkaaren paakkala paakkalaam paakkalaamaa paakkanum paakkaraanga paakkaranga paakkaren paakket paakki paakkireenga paakkudhu paakkum paakkura
  paakkuraanga paakkuren paakkuthu paakra paakraanga paakradhu paakran paakreenga paakreengala paakreergal paakreeya paakren paakriya paakrom paakudhu paakum
  paakumbodhe paakumbodhu paakura paakuraan paakuraanga paakuradha paakuran paakure paakuren paakuthu paal paalkova paalum paana paanai paanam paanch paane
  paaneh paani paaoge paapa paapaa paapeenga paaper paapinga paapom paappa paappaen paappen paapper paappom paar paaralaam paaralama paarcelai paaren paark
  paarka paarkalaam paarkavillai paarkiren paarkka paarkkaama paarkkalaam paarkkalaamaa paarkkaren paarsalla paarthaa paarthaan paarthaanga paarthadhu paarthaen
  paarthain paarthen paarthenum paarthidu paarthiya paarthom paarththen paarththu paarthu paarthukollunga paarthukonga paarthuttu paarthutu paaru paarunga
  paarungalaen paarungalen paas paasamum paass paasu paata paataa paataan paate paath paatha paathaa paathaalum paathaan paathaanga paathadhum paathadhunaala
  paathai paathale paathanga paathangala paathay paathe paatheenga paatheengala paathein paathen paathi paathidu paathidunga paathiduvaanga paathiduvaen
  paathiduven paathiduvom paathinga paathingaa paathingala paathingalaa paathiram paathiramum paathirukaan paathirukaanga paathirukaen paathirukanga
  paathirukkaan paathirukkaanga paathirukken paathirukkinga paathirukkom paathirundha paathirundhaan paathirundhanga paathirundheenga paathirundhen
  paathirundhom paathiya paathiyae paathiyo paathom paathomnu paaththu paaththuttu paathu paathudu paathudunga paathuduven paathukaappa paathukalaam paathukalam
  paathukaren paathukiren paathukitta paathukittaar paathukittan paathukittanga paathukitteenga paathukitten paathukittom paathukittu paathukka paathukkalaam
  paathukkaren paathukko paathukkonga paathukkuren paathukkuvaanga paathuko paathukonga paathukuren paathurukken paathute paathuten paathuttu paathutu paati
  paatt paatti paattu paatu paavam paavi paay paaya paaye paayega paayegi paayenge paayi pace pachaas pachanve pachas pachasi pachhas pachhattar pachis pachpan
  pachtayenge pack package packages packaj packed packej packet packetah packetka packets packetum packs packt pad pada padadha padadhe padadheenga padala padam
  padatheenga padding paddle paddled paddles paddling pade padega padegi padein padenge padengi padh padha padhai padhana padhi padhila padhivu padhkar padhke
  padhna padhne padho padhte padi padichaacha padichalum padichen padichittu padichu padigal padik padika padikara padikattu padikattul padikattula padikattuu
  padikka padikkaama padikkaattu padikkaradhu padikkatilirundhu padikkattil padikkattu padikkattukku padikkattula padikkatula padikkavum padikkiren
  padikkumbodhu padikren padippen padippu padippula padivu padiye padm padna padne padni pados padosan padosi padren padta padte padti padukka padukkai
  padukkaiyila padukkaiyilirundhu padukkiren padunga padura paduthidu paduthiruken paduthirukken paduthirundha paduthirundhen paduthitten paduthukaren
  paduthukkalaam paduthukkaporen paduthukkaren paduthuko paduthunga paduvaen pae paega paegi paek paeking paenge paesa paesalaam paesura pagaar pagal pagalpanti
  page pages paheli pahila pahla pahle pahlee pahley pahli pahne pahuch pahucha pahuche pahuchi pahunch pahuncha pahunchaiye pahunchaya pahunche pahunchee
  pahunchega pahunchegi pahunchenge pahunchengi pahunchi pahunchiye pahunchkar pahunchke pahunchna pahunchne pahuncho pahunchoge pahunchogi pahunchta pahunchte
  pahunchti pahunchunga pahunchungi paia paid paidal paidup paij paik paikej paiket paiment pain painful painfully paining painless pains painsath paint painted
  paintees painting paints paiper pair paired pairh pairon pairs paisa paise paithiyakar paithiyam paitiyam paity paiyan paiyanu paiyanukku paiyila paiyn pak
  paka pakad pakadiye pakadiyega pakadna pakadne pakadni pakadte pakadun pakadunga pakadungi pakage pakam pakana pakao pakariye pakarta pakarte pakarti pakathu
  pakathula pakau pakda pakdana pakdao pakdaun pakde pakdega pakdegi pakden pakdenge pakdi pakdo pakdoge pakdogi pakdoon pakdu paket paking pakka pakkaa
  pakkaaji pakkam pakkama pakkamaa pakkame pakkamum pakkathil pakkathilirundhu pakkathla pakkaththu pakkathu pakkathukku pakkathula pakkathulaa pakkathulae
  pakkathule pakkattu pakke pakkee pakki pakkii pakkng pakkum pakne pakoda pakode pakoras pakro pala palan palang palat palatna palaya pale palla palms pals
  palto pament pan pana panala panam panamum pananum panatha panathai panathaiyum panaththa panch panchh pandigai pandraanga pandradhu pandrathu pandrathukku
  pandreenga pandreengala pandren pandriya pandrom pane paneer panel panga pange pani panic panicky panidunga paniduven panina panineenga paninen panitten
  panittu panitu paniyaram pankha pankhaa panlaam panlam panlama panm pann panna pannaa pannaadha pannaadhe pannaadheenga pannaadhinga pannaama pannaanum
  pannaar pannaaru pannaatha pannaatheenga pannaathinga pannachu pannadhe pannadheenga pannadhinga pannadhu pannadhukku pannadhum pannadhunaala pannaen pannal
  pannala pannalaam pannalaama pannalaamaa pannalae pannalama pannalamaa pannalamae pannalaye pannale pannalum pannam pannama pannamaatten pannamudiyathu
  pannanga pannangannu pannannum pannanum pannanumaa pannanumnu pannapo pannaporen pannas pannata pannath pannatheenga pannathinga pannattum pannattuma
  pannattumaa pannattunga pannava pannavaichu pannavaikka pannavaikkiren pannavaikkunga pannavaippen pannave pannavenum pannavillai panneenga pannen pannena
  pannendu pannenga panni pannida pannidaadhe pannidala pannidalaam pannidalaama pannidalaamaa pannidalam pannidanum pannidaren pannidava pannidavaa pannidhuven
  pannidng pannidren pannidrom pannidu panniduchu pannidum pannidunga panniduren panniduva panniduvaan panniduvaanga panniduvaangala panniduvaaraam panniduvanga
  panniduvar panniduvaru panniduveengala panniduven panniduvingala panniduvom pannidven pannikaren pannikiren pannikittu pannikka pannikkalaam pannikkaren
  pannikkiren pannikkitten pannikkonga pannikkuvaan panniko pannikonga pannin pannina panninaa panninaal panninaan panninaang panninaanga panninaangala
  panninaargal panninaaru panninadhu panninaen panninanga pannineenga panninen panninga pannininga panninom panninome pannip pannipaaru pannipaarunga
  pannipakren pannipen pannippaanga pannippu panniraan panniraanga panniralam pannirandu panniren pannirendu pannirlaam panniroam panniru pannirukaanga
  pannirukaaru pannirukaen pannirukanga pannirukeenga pannirukeengala pannirukeengalaa panniruken pannirukka pannirukkaanga pannirukkaangala pannirukkaangalaa
  pannirukkalaame pannirukkan pannirukkanum pannirukkeenga pannirukkeengala pannirukken pannirukkenga pannirukkinga pannirukkingala pannirukkiya pannirukkom
  pannirukku pannirukkum pannirukom pannirundha pannirundhaa pannirundhaan pannirundhaanga pannirundhaar pannirundhadhu pannirundhaen pannirundhen pannirundhom
  pannirunga panniruppanga panniruven pannita pannitaan pannitaanga pannitaaru pannitaen pannitan pannitanga pannitaru pannite panniteen panniteenga
  panniteengala panniteengalaa panniten panniting pannitinga pannitingala pannitiya pannitiyae pannitom pannitta pannittaang pannittaanga pannittan pannittanga
  pannitteenga pannitten pannittom pannittu pannittunga pannitu pannituven panniyacha panniyachu panniyum pannom pannradha pannradhu pannradhudhaan pannradhukku
  pannraen pannreenga pannren pannriya pannrom pannu pannuchu pannudhu pannugiren pannum pannumbodhe pannumbodhu pannumbothu pannunga pannungae pannungal
  pannungalen pannuraan pannuraanga pannuraen pannuram pannuranga pannurean pannuren pannuroam pannuva pannuvaa pannuvaal pannuvaan pannuvaanga pannuvaangala
  pannuvaar pannuvaaraam pannuvaen pannuvanga pannuvean pannuveenga pannuveengala pannuveengalaa pannuven pannuvenu pannuvia pannuvinga pannuviya pannuviyae
  pannuvn pannuvom panra panraan panraanga panraangala panraaru panradha panradhaa panradhu panradhukku panradhula panraen panre panreenga panreengala
  panreengalaa panren panrennu panringa panriya panrom pans pant pantry pantrys pants panunga panuven pany pao paoge paogi paon papa papad paper papers pappa
  papper papr par paragraphs parakhna parakho paranoid paranthiduchu parava paravaala paravaale paravaalla paravaayilla paravaayillae paravaayille paravailla
  paravaillaya paravala paravalla paravayilla paravayille parcel parcelah parcelai parceling parcels parcelu parcelum parched parchi parda parde pardon
  pardoning pareeksha parent pareshaan pareshaani pareshan pareshanee pareshani parikkira pariksha parimaarinaanga parivaar parivaarh parivaarik parka parked
  parking parkka parks parotta parpom parsal parsala parsalai parsalla parsau parsel parsl parso parsom parson parsonn part partha parthaa parthn parthtu parthu
  parthuttu parthutu partial participate particular partly partner party paru parunga parungale parungalen parungl paruppu paruppum paryapt pasand pasandh
  pasandida pasanga pasangalayum pasangaloda pasangalukku pasangalum paseena pasi pasikkala pasikkama pasikkave pasikku pasikkudha pasikkudhu pasikkum
  pasikkuthu pasikuthu pasiya pasiyoda pasnd pass passage passbook passbooks passed passenger passes passing passionate passive passport password passwords past
  pasta paste pastes pat pata pataa patak pataka patake pataki patakna patako patam patame patase patch patches patchy pate patee patey patha pathadhu pathala
  patharai pathe pathen pathetic pathi pathil pathimoonu pathinaalu pathinaaru pathinanju pathinettu pathinezhu pathinonnu pathirama pathiramaa pathiv pathivu
  pathiya pathodu paths paththirama paththonbathu paththu pathu pathukku pathukonga pathunaal pathuttu pati patience patiencee patient patiently patients patla
  patle patli patnee patni patnii patri patrol pats patta pattaasu pattadhum pattam patte patted patten pattern patthu patti pattu paudhe paudhon paun paunga
  paungi pause paused pauses pavement pay paya payaa payaah payalukku payan payanam payanathukku payanum payasam payday paye payega payegi payement payenge payi
  paying payir payirchi payment payments paymentu paynam paynow payr payroll pays payse paytm payyan payyanuku pazaya pazhagala pazhaiya pazhaiyadhu pazhakkam
  pazham pazhamum pazhasu pazhatha pazhaya pazhayae pazhuthuruchu pch pcha pchaas pchas pckge pckng pdf pdh pdhv pdikka pdikttu pdkm pdm pdng pdusa pdvn pe
  peaceful peacefully peanuts peas pecha peche pechu peculiar pedon pee peeche peechhe peel peeled peeling peels peena peenaa peene peephole peete peeungi
  pehchaanne pehchana pehchanna pehchanta pehen pehenke pehenne pehenni pehla pehle pehley pehli pehne peithathu peiyudhu pej pement pen penalty pencil pencils
  pending pens pension people pepar pepper pepr per peraiyum peran percent percentage perceptible perceptive perfect perfection perfectly perform performance
  performer perhaps period peripheral perishable periya periyamma periyappa periyavanga periyavangalukku periyavar permanent permanently permission permissions
  permit permitted persists person personal personality personally persuasive perugattum perukku perukkum perum perunaen perunen perunthanga perusa perusaagudhu
  perusaana perusu peruvaanga peruveenga peruveergal peruven peruvom pes pesa pesaadha pesaadhe pesaadheenga pesaadinga pesadhe pesadhinga pesala pesalaam
  pesama pesamaattaanga pesanum pesap pesara pesareenga pesatheenga pesathinga pesattum pesave pese peshgi pesi pesidren pesiduven pesikittu pesikonga pesina
  pesinaalum pesinaan pesinaanga pesinaaru pesinadhu pesinaen pesinan pesinathu pesineenga pesinen pesinom pesirukkalaam pesitaan pesitaanga pesitaen pesitan
  pesitinga pesitten pesittom pesittu pesitu pesky peslaam pesra pesraan pesraanga pesradhu pesran pesranga pesreenga pesren pesrom pest pestering pesu pesudhu
  pesumbodhu pesung pesunga pesura pesuraa pesuraanga pesuradhai pesuradhe pesuradhu pesuradhukku pesuraen pesuren pesuringa pesurom pesuva pesuvaan pesuvaanga
  pesuvaen pesuvan pesuvanga pesuveenga pesuveengalaa pesuven pesuvennu pesuvinga pesuvom pet petals petraai petraan petraanga petraar petreenga petren petrol
  petrom pets petti pettiyila petty peydhu peynja peyudha peyya peyyala peyyattum peyyudhu peyyumbodhu pgm phaad phail phaila phaink phal phans phansa phansaa
  phansi phanskar phansna phanss pharmacist phas phasna phaso phat phata phati pheeka pheeki phele phenk phenka phenke phenkega phenkegi phenken phenki phenkiye
  phenkiyega phenkna phenko phenkoge phenkogi phenkoon phenkta phenkte phenkti phenkun phenkunga phenkungi phent phin phir phirse phisal phislan phle phli phn
  phncha phnk phon phone phoned phonei phonepe phones photo photocopy photogenic photos phr phree phri phuhar phul physical physically physics physio
  physiotherapy pi pic piche pichhe pichhle pichhli pichli pick picked pickle picks pickup picnic pics picture pictures picturesque pidich pidicha pidichaa
  pidichadhu pidichadhula pidichchu pidichen pidichirucha pidichiruk pidichirukku pidichiruku pidichirukunga pidichu pidikala pidikka pidikkadhu pidikkala
  pidikkanum pidikkum pidikkuma pidikum pidipadale pidiyunga pie piece pieces pies pig pigeon pigs pii piijiye pijiye pila pilakkudhu pilan pilaya pile piled
  piling pill pillaikku pilload pilloada pillod pillodu pillow pillows pills pin pina pinaa pinadi pinbu pinch pincode ping pinged pings pinn pinna pinnaadi
  pinnaadiyum pinnadi pinnadii pinnadiye pinnalae pinned pinpakkam pinpuram pins pipe pipes pirachanai pirachchanai pirachinai piragu piragudan piragudhaan
  piragudhan piragum piraguthaan piraguthan pirakkum piraku pirakum pirich pirichchu pirichu pirinjiduchu piriyum pirpaadu pirpagal pisaiyara pita pitaa pitah
  pitaji pitch pite pithu piti piyare piye piyenge piyengi piyo piyunga piyungi pizhaiya pizhiyama pizza pkk pkkm pkm pkt plaan place placed placement places
  placing plain plainly plan plans plant planter plants plaster plastic plate plates platform platonic plausible play played player playful playlist plays pleas
  pleasant pleasantly please pleaseji pleasing pleats plees pleez plenty plij pln plot pls plss plug plugged plumber plumbing plus plya plz plzz pm pn pna pnai
  pnam pnanga pnathai png pni pnittom pnkha pnl pnn pnndha pnninga pnnla pnnlm pnnm pnnthng pnntnga pnnttng pnntu pnnunga pnp pnren pnrn pnrom pntn pnuven po
  poachu poad poaduthu poan poana poanen poatta pocha pochchu poche pochhne pochi pochu pochunnu pocket pockets pod poda podaadha podaadheenga podaama
  podaatheenga podaathing podaathinga podachollunga podadha podadhe podadheenga podakoodadhu podala podalaam podalama podama podanum podanuma podanumaa
  podanumna podaporen podaradhu podaren podathinga podattum podattuma podave podcastt poddhinga podha podhaadhu podhadhu podhhum podhum podhuma podhumaa
  podhumda podhumdi podhumunga podi podkaast podkast podkest podra podraanga podraangala podradhu podreenga podren podu podudhu podum poduma podumbodhu podung
  podunga poduren poduthu poduvaa poduvaanga poduveengala poduvein poduven poduviya poem poetic poga pogaadha pogaadheenga pogaadhu pogaama pogaathu pogaatinga
  pogadheenga pogadhinga pogadhu pogakoodadhu pogala pogalaam pogalam pogalama pogalamnu pogama poganum poganuma poganumaa pogara pogaradhu pogarathukku pogaren
  pogatheeng pogatheenga pogattum pogattuma pogava pogave poge pogganum poghuthu pogiren pogu pogud pogudhu pogum poguma pogumbodhe pogumbodhu pogumo pogura
  poguthu poh poha pohum pohuncha poi poidaama poidalaam poidalam poidanum poidanuma poidathe poidattum poidhuven poidlaam poidu poiducha poiduchu poiduchuna
  poidudhu poidum poidunga poiduvaanga poiduvaen poiduven poiduvom poii point pointed pointing pointless points pointy poirucha poiruchu poirukaan poirukkaan
  poirukkaaru poirukken poirukkinga poirukkiya poirukkiyaa poirukkom poirukku poiruku poirundha poirundhaan poirundhadhaal poirundhen poiruppaen poiruppom
  poiruvaen poiruven poisonous poitaan poitaanga poitaaru poitan poiteenga poiten poitiya poitom poitrukku poitta poittaanga poittara poitte poitten poittu
  poitu poiya poiyaa poiyirundhen poiyitu poiyyaa poka poke pokkuvarathu pokkvaradhu pokkvarath pokkvaraththu pokkvarathu pokum pokuvarathu pol pola polam
  polave polaye policy polite politely politics pollen pollution polythene pona ponaa ponaalum ponaan ponaanga ponaaya ponadhukku ponadhum ponadhunaala ponae
  ponaen ponai ponaththum ponathum ponay ponch poncho pondatti poneenga ponen ponga pongal pongappa pongiduchu pongumbodhu ponirukken ponla ponle ponna ponnen
  ponnu ponnukku ponnum ponom poo pooch poocha pooche poochh poochha poochhenge poochhna poochho poochhtay poochiye poochiyega poochke poochna poochne poocho
  poochoge poochogi poochta poochte poochti poochun poochunga poochungi pooda poojai poojaikku pook pools poonaiya poonga poor poora pooraa pooray poore pooree
  poori poorly poorom pootina pootinaan pootinaanga pootineenga pootinen pootiruntha pootitaan pootitaanga pootitten pootiya pootiyachu pootiyirukku
  pootiyirundha pootiyiruntha poottinaan poottinaanga poottineenga poottinen poottirukku poottitaan poottitaanga poottitten poottiya poottiyirukku
  poottiyiruntha poottu poottura poottuvaanga poottuvanga pootu pootunga pootuvaanga pootuvanga pop popped pops popular por pora poraa poradhilla poradhillai
  poradhille poradhudhaan poradhukku poraen porappa porathuk porathukku porathuku poravanga porch pore poreen poreenga poren poringa poriya poriyal poriyalum
  porl porom poroom porridge portable portal porthi porthittu portion portrait porukka porul porulai porule porulgal porulgalai porull porullai porulu porum
  poruma porumai porumaiya porumaiyaa porumaiyum porumayaa porumiya porunga poruppa poruppaa poruppoda poruppu poruthadhe poruthirunga poruthu poruthukkonga
  poruthuko poruthukonga porvaiya poses position positions positive possibilities possibility possible possibly postal posted posting postman postpone postponed
  postponing posts posture pot pota potaachu potaama potacha potachu potad potadhe potadhu potadhunaala potathu potato potatoes poten pothaadha pothum pothumaa
  pothumda pothumunga pothunga poti potirukaan potirukkanga potirukkinga potiya potrukaanga potrukanga potrukkaanga potrukkaangalaa potrukkaangalo potrukkeenga
  potrukken potrukku pots potta pottaa pottaachu pottaalum pottaanga pottacha pottachchu pottachu pottadhu pottadhukku pottadu pottah pottan pottanga pottathu
  potteenga potten pottena potteno potti pottirukanga pottirukeenga pottirukinga pottirukkaanga pottirukkanga pottirukkinga pottirukku pottirundhen pottitu
  pottn pottu pottudunga pottukko pottum potturukanga pottutaangalam pottuten pottuttaen pottutten pottuttu pottuven potu potuteenga potuten potutu pouch
  pounding pour poured pouring pova povaa povaan povaanga povaen poven povinga povom powder power powered powerful powerfula powerless powers poy poydalam
  poydunga poyi poyidalam poyidlaam poyidu poyiduchchu poyiduchu poyidunga poyiduvaen poyiduven poyiru poyirukken poyirukku poyiruku poyirunden poyirundhaen
  poyirundhen poyirundhom poyirunthen poyitein poyitenn poyittain poyitten poyittu poyitu poyttu poyy poyya pozhuthu praais prachanai prachinai prachinay
  practical practice practiced practised practising praised pranaam pranaamji pranam pranamji prane prani prapt prasadam pratinidhi prayer prcel prchn prchna
  prcl prcss pre precious precise prefer preferably preference preferred prefers pregnant preheat prep prepaid preparation preparations prepare prepared
  prepares preps prescribed prescription present presentation presently presents press pressing pressure pressuring pretend pretended pretends pretty prevent
  previous previously prgdhan prgu pric price prices pricey prichu principal print printed printer prints prior priorities priority privacy private privately
  prize prk prmy prng prnglen prnjkng probability probable probably problem problems procedure procedures proceed proceeding proces process processed
  procrastination prodakt produce product production products professional professionally proficient profile profit program programme progress project projector
  projects promise promised promises promising promo promos promotion promotional prompt promptly proof proper properly proposal proses protect protecting
  protection protective protects protein proud proudly prove proved proves provide provided provides providing proving provision prs prshan prshni prth prtha
  prthkku prthuttu prudent prulai prvar prvyll prys psae psand psdnga pse pslm psnd psng psura psychic pt pta ptaa ptchu pte pth ptha pthi pthiya pthla pthm
  pthma pthttu pthu pti ptm ptn ptni ptrama ptta ptti pttrkkng pttu pttyrntha ptu publicly publish puch pucha puchenge puchh puchha puchhe puchhi puchhna puchho
  puchhte puchi puchiye puchna pucho puchoge puchogi puchta puchte puchti puchun puchunga puchungi pudavai puddle puddles pudhiya pudhu pudhusa pudhusaa pudhusu
  pudicha pudichaa pudichiko pudichirukku pudichiruku pudichirundha pudichirundhuchu pudichu pudikala pudikka pudikkadha pudikkala pudikkudhu pudikkum pudikkuma
  pudina pudippaangala pudu pudusa pudusu puffed pugaar pugaarai pugar pugarai pugaray pugare pugrai puhri puk pukaar pukarai puking pukking pulaav pulaavh
  pulaaw pulao pulav pulichirucha pulichirukku pulippa pull pulled pulls pulse pump pumpkin pumps punch punching punctual punctuality punctuation puncture
  punishment punnagaiyum pup pupils puppy pura puraa puraana puraane puranaa purandu purane puranee purani purany purappadu puray purchase pure purifier purila
  purinjadha purinjadhu purinjanga purinjathu purinjchukonga purinjen purinjidha purinjiduchu purinjidum purinjika purinjikala purinjikka purinjikko
  purinjikonga purinjirukkalam purinjirukku purinjirundha purinjirundhadhu purinjirundhanga purinjirundheenga purinjirundhen purinjirundhom purinjirundhuchu
  purinjom purinju purinjucha purinjuchu purinjukitta purinjukittan purinjukittanga purinjukitteenga purinjukitten purinjukittom purinjukittu purinjukka
  purinjukkanum purinjukko purinjukkoonga purinjukonga purinjuthu puriya puriyaadha puriyadhaa puriyadhu puriyal puriyala puriyalai puriyalana puriyalaya
  puriyale puriyara puriyathu puriyava puriyavainga puriyave puriyaveinga puriyavillai puriyenga puriyengala puriylla puriyud puriyudha puriyudhu puriyum
  puriyuma puriyumaa puriyumo puriyura puriyuthu purpose purposeful purse push pushed pushes pushing put puthandu puthiya puthuchu puthusa puthusu putiya puts
  putting puttiyiruntha puttu puuch puucha puuchte puuri puzzle puzzling pya pyaar pyaara pyaare pyaarey pyaari pyaas pyaaz pyara pyaray pyare pyari pydlm
  pyduven pymnt pyn pyrku pysa qabool qr qty quack quacks quagmire quagmires quail quails quaint quaintest qualification qualifications qualified qualifier
  qualifiers qualifies qualify qualities quality quantified quantifies quantify quantity quarrel quarreled quarreling quarrels quarrelsome quarter quartered
  quartering quarterly quash quasi qubool quench queried queries query querying quest question questionable questionably questioner questionnaire questionnaires
  questions quests queue queued queues queuing quibble quibbles quibbling quick quicka quicken quicker quickest quickie quickies quickly quickness quiet quieten
  quieter quietest quieting quietly quietness quilt quilted quilter quilting quilts quintet quintets quintuple quintuples quintuplet quintuplets quip quips
  quirk quirkier quirkiest quirkiness quirks quirky quit quite quiver quivered quivering quivers quiz quizzes quorum quota quotable quotas quotation quotations
  quote quoted quotes quotient quotients r raah raasam raasta raastaa raastay raaste raastey raat raatbhar raath raathiri raathirila raaththiri raato raaton
  raatri raazi rab rabbit race raced races racing rack racket rackets racks racy rad radd raddh raddi radiantly radical radically radio radios radius ragi
  raging rah raha rahaa rahat rahate rahe rahee rahega rahegaa rahege rahegee rahegi rahen rahenge rahengey rahengi rahey rahi rahii rahiye rahiyeh rahna rahne
  raho rahogay rahoge rahogey rahogi rahoh rahta rahte rahti rahun rahunga rahungi raidi rail railing rain raincoat raincoats rained rainforests rainier
  rainiest rainily rainproof rains rainy raise raised raises raising raisins rait raita raitt rajma rakam rakh rakha rakhaa rakham rakhay rakhe rakhega rakhegaa
  rakhegi rakhein rakhen rakhenge rakhengey rakhengi rakhey rakhha rakhhega rakhie rakhiye rakhiyega rakhkar rakhna rakhne rakhney rakhni rakho rakhoge rakhogi
  rakhoon rakhta rakhte rakhti rakhun rakhunga rakhungi rakhva rakhvaa rakhvaana rakhwa rakhwana rakhwanaa rakhwaya rakkha rakkhega rakm ran rancid random
  randomly rang range ranged rangeen ranges rangin ranging rank ranked rankings rankle ranks rap rape rapid rapidly raqam raqm rare rarely rasaam rasam raseedu
  raseethu raseetu rash rashes rashly rasithu rasm rasoi raspy rassam rasta rastaa rastae raste rat rate rates rather rathiri raththiri raththu rathu rating
  ratings ratio ration rational rationally ratios rato raton ratri rats rattle rattled rattles rattling rattu ratty ravaana ravenous ravishing ravivaar ravivar
  raw rawaana rawana rays razamandi rcv rcvr rdd rdy re reach reachable reaching react reaction reactions read readable reader readily reading readings reads
  ready readya readyu real realised realises realising realistic realistically realities reality realize realized realizes realizing really reallyy rear
  rearrange reason reasonable reasonably reasoned reasoning reassuring reassuringly reattempt rebate rebellious reboot rebooting receipt receipts receiv
  receivable receive received receiver recent recently reception recess recever recharge recheck reched recieve recieved reciever recieves recieving recipe
  recipes recipient recipt recivd reckless recklessly reckon recognise recognised recognises recognising recognizable recognize recognized recognizes
  recognizing recommend recommends reconsider record recording recordings records recover recovered recovery recreational recurrent recurring recyclable red
  redder reddest reddish redeliver redi rediya rediyaa reds reduce reduced reducing reduction reductions redy reevyu ref refand refer reference references
  refers refill reflect reflected reflecting reflection reflections reflects refrain refresh refreshing refreshingly refrigerator refrigerators refs refund
  refundd refunded refundu refuse refused refusing regards region regional regionally regions register registers regret regretful regrets regrettable
  regrettably regular regularity regularly reh rehata rehearsal rehearsals reheated rehke rehna rehnaa rehne rehney rehoge rehogi reht rehta rehte rehtey rehti
  rehunga reimburse reimbursement reject relatable related relation relations relationship relative relatives relax relaxation relaxed release relentless
  relentlessly relevant relevantly reliable reliably relied relief relies relieved relieving religion religions religious reluctant reluctantly rely remain
  remains remarkable remarkably remember remind reminder remix remot remote remotely remove removed removing rendai rendarai rendayiram rendu rendukku rendum
  renew renewable renewal reng rent rental rented rents reopen reorder rep repack repaint repair repairman repairu repay repeat repeated repeatedly repetitive
  repetitively rephrase replace replacement replacements replay replayed reply replyu report reporter reports reportt representative repulsive repulsively reqst
  request require required requst reschedule rescheduled rescheduling rescued reseal researcher reseever reseive resend resentful resentfully reservation
  reservations reserve reserved reservedly reset resident resign resignation resigned resilient resolute resolutely resolution resolve resolved resolving
  resourceful resourcefully respect respectable respectably respectful respectfully respecting respects respond responds response responses responsibility
  responsible responsibly rest restart restate restaurants rested restful restfully resting restless restlessly restore restored rests result results resume ret
  retail retarn retest rethink retire retired retirement retiring retract retried retry return returnable returned returnn reunion reveal revealed revealing
  reverent reverently reversal reverse reversed reversible reversibly review revise revised revising revision revisions revisit revived revolutionary reward
  rewards rewrite rfnd rfrsh rgt rha rhaa rhe rhee rhega rhegaa rhegi rhey rhi rhiye rhna rhne rho rhoge rhogi rhyme rhythmic ri ribbon ribbons rice rich richer
  richly rid ridden ridding riddle riddles ride rider riders rideru rides ridiculous ridiculously riding rifresh rifreshh rifund right righta righteous
  righteously rightful rightfully rightji rightly rightmost righto rights rightu rigid rigidly riksha rimainder rimot rin ring ringer ringh ringing rings
  ringtone ringu rinse rinsed rip ripe ripely ripen riper ripest ripoart riport rise risen rises rishtedaar rishtedar rising risiver risk riskiest riskily risks
  risky ritarn rite rituals rivers rivyu riwaayat rka rkh rkha rkhdo rkhe rkhega rkhge rkhi rkhkar rkhkr rkhna rkhne rkhta rkhwa rkhwana rki rkm rkta rly rmb
  rmndr rmt rn rnd rndu rng rngin ro roads roadu roak roam roaming roast roasting roasts rob robbed robbing robot robs robust robustly rocked rockiest rocking
  rocks rod rode rofl roj rok roka roke rokenge roki rokiye rokkam rokna rokne roko rokta rokte roktham rokti rokunga rokungi role roles roll rolled rolling
  rolls romantic romantically romanticize romanticized romanticizes romanticizing romba rombaa rombave rompa rona rooba roof rook rookha rooki rookta room
  roomily rooml roomla roommate roommates rooms roomu roomy root roots rope ropes roses rosily roster rosy rota rotate rotating roti rotiyan rotten rough rougha
  rougher roughest roughly roughness round rounded rounder roundest roundly rounds route router routes routine row rowdily rowdy rowed rowing rows roya royally
  roz rozana rozroz rprt rs rsam rsd rsta rste rstrt rsty rth rthiri rto rtrn rtturn rturn rub rubbed rubber rubbing rubbish rubs rude rudely rudeness rug
  ruined ruk ruka rukaa ruke rukee rukega rukegi rukenge rukengi rukh rukhna rukho ruki rukiay rukie rukiye rukk rukkar rukna rukne ruko rukoon rukta rukte
  rukti rukunga rukungi rule ruled ruler rulers rules ruling rum rumbling rumla rumour run runaround rung runner runners runnier runniest runnily running runny
  runs rupaya rupaye rupee rupees rupiya rural rurally rush rushed rushes rushing rusiyaga rust rustic rustically rustiest rustily rusty ruthless ruthlessly
  ruum rvivar rwana ryt sa saa saab saadam saadamum saadham saadharanama saadhathukku saadhe saadhiyam saaf saajha saal saalaiyila saale saalon saam saamaan
  saaman saamanum saambaar saambar saami saamne saamney saans saapadu saapaduu saapattukku saapattuku saapda saapdala saapdalaam saapdalam saapdara saapdidu
  saapdradhukku saapdren saapdu saapdum saapdunga saapduraan saapduraanga saapduraen saapduren saapduvaanga saapduvaen saapduven saaph saapida saapidaama
  saapidanum saapidriyaa saapidu saapidugiren saapidum saapidunga saapidungal saapiduraanga saapiduraen saapiduren saapiduvaanga saapiduvaen saapiduven saapiten
  saapittaanga saapittadhu saapittaen saapittargal saapitten saapittirundhen saapittom saapittu saappaattukku saappadu saappatukku saappitten saapta saaptaacha
  saaptaachu saaptaan saaptaangala saaptacha saaptadhu saaptadhukku saaptanga saaptara saaptaya saapten saaptingala saaptirundhen saaptiya saaptom saapttu
  saaptu saaptukaren saaptukitte saaptuten saaptutom saaptuttu saar saara saare saaree saari saarj saaru saas saat saath saatham saathidu saathidunga
  saathirundhuchu saathittu saathiyirundhadhu saathumbodhu saathunga saatom saaton saavi saaviya saaviyai saayandhiram saayangaalam saayangaalathula
  saayangaalum saayangalam saayankaalam saayankalam saayunga saayura sab sabar sabb sabh sabhi sabka sabke sabki sabko sabne sabney sabr sabse sabun sabzi sac
  sach sacha sachchi sache sachh sachha sachhi sachii sachmuch sack sacks sacrifice sad sada sadak sadasy sadasya sadde sadder sade sadham sadhe sadi sadly
  sadness sadsath sadya saev saevai saf safai safal safar safe safely safer safety saffar sagattum sahaayata sahab sahaita sahamat sahayata sahaytaa sahee sahi
  sahih sahiha sahiya sahmat sahmati said sail sailandla sailantl sailantla sailed sailentla sailing sails saintis sair sais saisu saisz saithi saiz sajaya
  sajha sajhaa saka sakaa sake sakega sakegaa sakegi sakeh sakein saken sakenge sakga sakho saki sakkarai sakna saknge sako sakoge sakogey sakta saktay sakte
  sakti sakun sakunga sakungi sala salaad salaah salaam salaamji salad saladh salah salam salamalaikum salamat salary sale sales sali salichitten saline salippu
  salt salty samaadhaan samaalichaan samaan samacharam samadhaan samadhaanapadutha samadhan samae samai samaichom samaichukkalam samaikka samaikkalaam
  samaikkaren samaikkira samaj samajh samajhiye samajhiyega samajhiyye samajhkar samajhna samajhne samajho samajhta samajhtaa samajhtay samajhte samajhti
  samajhunga samajta samajte samajti samalichitten samalichukonga samalikka samalikkiraar samalikkiren samalippen saman samapt samasia samasiya samasya samasyaa
  samay samayal samayam samayh sambalam sambandhame sambar sambars sambhaal sambhaalta sambhaalte sambhal sambhala sambhalega sambhalengi sambhali sambhaliye
  sambhalke sambhalna sambhalne sambhalni sambhalte sambhalun sambhavna sambhaw same samet samj samjha samjhaa samjhaana samjhaane samjhaaye samjhaiye samjhana
  samjhao samjhaoge samjhaogi samjhata samjhate samjhati samjhau samjhaun samjhaunga samjhaungi samjhauta samjhaya samjhaye samjhayega samjhayegi samjhayenge
  samjhayi samjhe samjhi samjhiye samjhna samjho samjhta samjhte samjhti samjhun samjta samjte samjti sammathikkiren samnay samne samosas samose samparak
  samparkh sampatti sample sandai sandals sandesh sandeshh sandhaikku sandhegam sandhegamaa sandhichaan sandhichaanga sandhichaen sandhicheenga sandhichidu
  sandhichidunga sandhichinga sandhichirukken sandhichirukkinga sandhichirukkom sandhichom sandhikka sandhikkaren sandhikkuren sandhippaen sandhippom sandhosham
  sandhoshama sandhoshamum sandwich sang saniyan sanjh sankranti sannata santhosham santhoshama sao sapadu sapda sapdacha sapdalam sapdu saphar saport sappaadu
  sappadu sappattukku sappitten sappy sapta saptaacha saptaachu saptaara sapteengala sapten saptingala saptiya sar sarak sarcasm sarcastic sardi sardonic sare
  saree sargi sari sarii saripaarththu saritthan sariy sariya sariyaa sariyaaga sariyaakku sariyaan sariyaana sariyaanadhu sariyakku sariyana sariyanaa sariyila
  sariyilla sariyillai sariyillay sariyille sarj sarjar sarjer sarkkarai sarry sarvis sasta saste sasti sasur sasural sat sata sataa sataah sataana sataaye
  satahattar satai sataiye satana satao sataoge satate sataunga sataungi sataya sath satham sathama sathamla sathh sathiyama sathm saththam satisfaction
  satisfied satisfy satni sato satrah satta sattais sattam sattanve sattar sattasi sattavan sattni saturday satyanash sau sauce saukariyamaa sauna saunpna
  saupna savaal savaari save saved saver saverae savere saves saving savings saw sawaal sawaalon sawal sawere sawri say sayad sayangalam sayin saying sayngalam
  says sbh sbko scale scam scammed scan scanner scarce scared scary scattered scedule scene scenes scenic sch schedule schedules scholarship school schoolku
  schoollendhu schoolo schoolon schools schoolukku schooluku sciences scientific scissors scn scolukku scool scooter scope scorching score scratch scratched
  scratches scratchy screan screen screenn screens screenshot screenshots scren screw screwdriver screws script scrn scroll sdha sdhe sdsy se seal sealed seam
  search searching seas season seasonal seat seating seats sec second secondary seconds secret secrets secs section sections secure secured securely securiti
  security securitykaaran securitykaran securty sedd see seed seedha seedhaa seedhe seedhi seedhiyan seedhiyo seedhiyon seedi seeds seeing seek seekh seekha
  seekhiye seekiram seekirama seekirame seekkiram seekkirama seekkiramaa seekram seel seem seemantham seemed seeming seems seen seep seer sees seet seeti
  sehamat sehat sehmati sehne sehra sei seidhi seidhigal seidhu seidhudu seidhudunga seigiren seinga seinja seira seiradhu seiradhukku seiren seitha seithen
  seithi seithu seithukonga seiv seivaanga seivadhu seiveenga seiveengala seiven seiy seiya seiyaadha seiyaadhe seiyaadheenga seiyala seiyalaam seiyalaama
  seiyalaamnu seiyalae seiyalama seiyalamaa seiyanum seiyareengalaa seiyaren seiyattum seiyattunga seiyavum seiyirukanga seiyiruken seiyitaen seiyiten
  seiyradhaa seiyren seiyu seiyum seiyunga seiyungal seiyuvanga seiyuveenga seiyuvom seiyya seiyyaadheenga sek sekne sekoge sekunga sekungi sekyooriti sekyuriti
  sel selact selakt selavu selavukku selct seldom select selected selection self selfie selfish sell sellect seller selling sells sellunga selv selves sem sema
  semester seminar semippu semma semmaya semolina sencha senchu send sended sender sendin sending sendng sendrappo sendru sends sendunga senior senj senja
  senjaa senjaanga senjaaru senjachu senjadha senjadhaiye senjadhu senjadhum senjanga senjchu senjen senjidalaam senjidu senjidunga senjiduven senjiduvom
  senjikkalaam senjirukka senjirukkanga senjirukken senjirukkom senjirundhaanga senjitta senjittanga senjitten senjittirukkanga senjittirukken senjittirukkom
  senjittom senjittu senjiya senjom senju senjuttu sense senses sensible sensibly sensitive sensor sensory sent sentence sentences sentimental sentt senzhu
  separate separately seperate sequel sequence sera serala seralaam seralaiye serama seramaatten seranum serave seri serial serialu serida seridaa series serii
  seringa serious seriously seriouslyy serippa seriya seriyaa seriyaagala seriyaakku seriyaana seriyal serkanum serkka serkkaadheenga serkkala serkkalaam serndh
  serndha serndhaachu serndhadhum serndhen serndhirukku serndhiya serndhom serndhu serndhuchu serndhudhu serndhuduchu serndhukala serndhukaren serndhutaanga
  serndu sernthu serra serth serthidu serthirukkaangala serthirukkeenga serthirukken serthirukkingala serththu serthu serthudunga serthukkalaamaa serthukko
  serthuten serthuvidu seru serum seruma serunga seruppu seruven servant serve served server serves service serviced serviece serving servis servs session
  sessions set sethirukku seththu sethu setil setle sets sett settil setting settings settl settle settled settlement settling setup sev sevai sevay sevei seven
  sevens seventeen seventy several sew sewing sex sexes sexy sey seya seyala seyalaam seyalpadala seyatheenga seydhu seydhuvidunga seyradhula seyunga seyy seyya
  seyyadheenga seyyadinga seyyala seyyalaam seyyalae seyyalai seyyalama seyyalaye seyyama seyyamaatten seyyanum seyyara seyyaradhu seyyarathukku seyyaren
  seyyathe seyyatheenga seyyathinga seyyattum seyyattuma seyyattunga seyyavaikka seyyavaikkalaam seyyavaikkavum seyyavaikkiranga seyyavaippanga seyyavaippen
  seyyavaippom seyyavey seyyavillai seyyi seyyiranga seyyireenga seyyiren seyyirom seyyu seyyudhu seyyum seyyung seyyunga seyyungal seyyuvanga seyyuveenga
  seyyuven seyyuvom shaadee shaadi shaam shaandaar shaant shaar shaayad shabash shabby shabd shade shades shadhi shadi shadiyon shadows shaer shahar shahr shair
  shak shake shaken shakes shaking shaky shall shallow shallowly shameful shameless shamil shaml shandaar shanivaar shanivar shaniwaar shaniwar shant shape
  shapes sharam shararat share shareable shared shares sharjar sharm sharp sharply shawl shayad shayd shdi she sheck shed shedyul sheer sheet sheets shehar
  sheher shehron shek shelf shell shes sheyar shft shi shift shiftd shifted shifting shifts shiftt shikayaat shikayat shine shines shipment shipped shipping
  ships shipt shirt shirts shit shitty shivering shmti shnivar shnt shock shocked shocking shoe shoes shone shook shoot shooting shoots shop shopkeeper shopla
  shopping shoppings shops shor short shorta shortage shorter shortly shorts shot shots should shoulder shouldnt shouldve shout shouting shouts show showed
  shower showing shown shows shr shru sht shud shukravaar shukravar shukrawaar shukria shukriya shukriyaa shukriyaah shukrvar shukrwar shulk shulka shulkh
  shuroo shuru shuruaat shut shuts shutter shutting shy shyd si sibling siblings sick sickah sicker sickly side sides sideways sidha sidhaa sidhe sidhey
  sidhiyan sidi sieve sift sighs sight sights sign signal signalilla signals signature signboard signed significant signin signs sikiramaa sikke sikkiram
  sikkiramaa sikku sil sila silai silant silar silara silarai silaroda silarukku silence silences silent silentla silently sillarai sillaraiya sillrai silly
  silsila silwaani silwana sim similar similarly simmer simple simpler simplify simply sinc since sincere sincerely sing singing single sings sinik sink sinna
  sinnaa sinnadhaa sinnatha sip sir siramama siramamaa siramapadren sirappa sirappu sirf siricha sirichaanga sirichaar sirichanga sirichitte sirichittu
  sirichitu sirichukitte sirichukitten sirichuten sirichutte siridhu sirikkalaam sirikkira sirikkudhu sirikkum sirippu siriya siriyal sirjee sirji sirr siru
  sirunga sirusu sis sistam sistem sister sit sith sits sitting situation situations sivappa six sixes sixteen sixty size sized sizes ska skaan skan sken skenge
  sketchbook skga skies skill skilled skills skin skinny skins skip skipping skirt skkrm skl skn sko skoge skool skreen skta skte skuul skys slaat slah slam
  slash slat slct sld slect sleep sleeper sleepiness sleeping sleeps sleepy sleet sleeve sleeves slept slice slices slick slide slides sliding slight slightly
  slim slimy slip slipped slipper slippers slippery slipping slips sll sllm sllr sllttn sllu sllv slnt slntla sloat sloot slope sloped slot slott slow slowdown
  slowed slower slowest slowly slr slreenga slren slrnga slrthu slt sluggish slushy slv small smaller smallest smbr smell smelled smelling smells smelly smelt
  smh smile smiled smiles smiley smiling smjh smjha smjhiye smjho smjhta smjhte smjhti smm smn smne smog smoke smokes smoky smooth smootha smoother smoothly sms
  smses smsya smudged smvar smy snack snacks snai snail snapped snbhav snch sndesh sne sneezing snjen snjn snk snn snndhai snng snooze snoring snow snowfall
  snowy snug so soak soaked soaking soap soaps soch socha sochay soche sochh sochhe sochi sochiye sochiyega sochna sochne socho sochta sochte sochti sochunga
  sociable social socially societies societyme sock socket socks sodhapal sodhappalukku sodhicha sodhichan sodhichanga sodhichen sodhichirukken sodhichittu
  sodhichom sodhichu sodhikala sodhikka sodhikkala sodhikkavillai sodhikkiren sodhikkura sodhikkureenga sodhikuren soenge sofa soft softa soften softer softly
  softness sogam sogama soggy soiye soja sojao sol solah solave sold sole solid solidly solidunga solitten soll solla sollaadeenga sollaadha sollaadheenga
  sollaama sollaathinga solladha solladheenga sollala sollalaam sollalaamaa sollalae sollalama sollalaye sollam sollama sollamaa sollanum sollanuma sollanumaa
  sollanumla sollareengala sollaren sollatheeng sollatheenga sollathinga sollathng sollattum sollavae sollavay sollave sollavum solle solli sollidala
  sollidalaam sollidu sollidung sollidunga solliduren solliduvaanga solliduvaen solliduvanga solliduven sollinaen solliru solliruka sollirukaan sollirukaanga
  sollirukaen sollirukanga sollirukeenga solliruken sollirukinga sollirukka sollirukkaan sollirukkanum sollirukken sollirukkom sollirukku sollirukom
  sollirundhen sollirunga sollit sollita sollitaan sollitaanga sollitaen sollitan sollitanga solliteenga sollitein solliten sollitinga sollitom sollittan
  sollitten sollittu sollitu solliyaachu sollng sollra sollraa sollraan sollraanga sollraaru sollradha sollradhu sollran sollranga sollrathu sollreenga
  sollreengala sollreengale sollren sollriya sollrom sollu solludhu sollum sollumbodhu sollunga sollungal sollungale sollungaleenga sollungalein sollungalen
  solluraen sollureengalaa solluren solluringa solluroam solluthu solluu solluva solluvaan solluvaanga solluvaaru solluvaen solluvan solluvanga solluve
  solluveenga solluveengala solluveengalaa solluven solluvinga solluvom solo solra solraan solraanga solraaru solradha solradhellam solradhu solraen solran
  solranga solrathu solre solreeng solreenga solreengala solreengalaa solreengale solren solrenge solringa solringala solriya solrom solu solunga solungalen
  solution soluva soluvaan soluvaanga soluvan soluvanga solve solved solven some somebody someday somehow someone someones something somethings sometime
  sometimes somewhat somewhere somvaar somvar somwaar somwar son sonathai sonay sondhakaaranga sondhakaarar soneenga song songs sonna sonnaa sonnaalum sonnaan
  sonnaanga sonnaar sonnaaru sonnadha sonnadhai sonnadhu sonnadukku sonnaen sonnalum sonnan sonnang sonnanga sonnaru sonnath sonnatha sonnathae sonnathai sonne
  sonneenga sonneengala sonneengale sonnen sonnenga sonnennga sonninga sonniya sonnom sons soo soochna sooda soodaa soodaagudhu soodaana soodana soodu sooji
  sookh sookhi soon soone sooner soonest soonish soothing soozhnjathu soozhnjirukku soozhnthirukku sore soree soreness sorha sorhe sorhi sorri sorrie sorries
  sorry sorryda sorryji sorrynga sorryy sort sorta sorted sorts soru soruguchu sorugudhu sorv sorva sorvaa sory sota sote sothappal sothikkiren sothikkuraanga
  sothikuren soti sottitte sottudhu sou souch sought sound sounded sounding sounds soup soups sour source sources sourer southward sow sowkariyama soya soye
  soyi soyiye space spaces spacing spacious spam spamming spammy spanner spare sparse speak speaker speaking speaks special specialist speciality specific
  specifically specify spectacles speed speeda speeds speedy spell spelling spellings spells spend spending spends spent spices spicier spicy spill spilled
  spills spin spinach spinner spinners spirit spirits splashed splashing splashy splendid split splits splitting spoil spoiled spoiling spoke spoken spooky
  spoon spoonful spoons sport sports spot spotless spots spotted sppdu spport spray spread spreading spreads spreadsheet spreadsheets sprinkle sptkku sptn
  squares squashed squeak squeaked squeaking squeaks squeals srf sriyilla srkshit srl srndhu srsly srthu srv srvce srvis srvs sry srylla sryna sryy sta stable
  stacked staff staffed stage stages staging stain stained stains stair staircase stairs stairway stale staler stand standards standing stands stare staring
  stars start starting startle startling starts stash statas statement states station stationary stationery stations statues status statusu stay stayed stays
  steady steal steam steamer steams steel steep steering step stepped stepping steps steshan stetas stew sthi stick sticker sticks sticky stiff stiffly
  stiffness still stingy stirring stitch stitched stitches stitching stock stomach stomp stood stool stop stopp stopped stopping stops storage store storeroom
  stories storms stormy story storybooks stove straight straighta straightaway straightforward strain stranded strange stranger strategy straw stray streets
  strength stress stressed stressful stretch stretched strict strike strikes strings strip stroller strong stronga stronger strongly structured struggle
  struggled struggling sts stts stubborn stubbornly stuck stucka stuckk student studied study stuff stuffing stuffy stump stunning stunt stupid stupidity sturdy
  style stylish sub subah subahen subahh subh subject submission submit subsciption subscribe subscribed subscripshan subscription subskripshan substitute
  subtitle subtitles subtle subtotal suburban succeed succeeding succeeds success successful successfully such suck sucked sucking sucks sud suda sudden
  suddenly sudhaar sudhaariye sudhaarungi sudhra sudu sududhu suffer suffering sufficient sugama sugar sugary suggest suggesting suggestion suggestions suggests
  suhn sui suit suitable suitcase suited suiting suits sukha sukhaaye sukhaye sukhe sukhha sukhi sukhne sukriya sulabama sulabamaa sulabamaavum sulabham
  sulapama sulaya suljha sum sumaara summa summaa summah summary summon sums suna sunaa sunaai sunaane sunai sunana sunao sunayee sunayi sunburn sundal sunday
  sune sunege sunenge suni suniye suniyega sunkar sunke sunkr sunn sunna sunne suno sunoge sunogi sunoji suns sunstroke sunta suntay sunte sunteh suntei suntey
  sunti sunu sununga sunungi sunwa sup super superaa superb superu supervising supervisor suport supper supplier supply support supporting supportive supports
  suppose supposed supposing surakshit surakshith sure sureji surely surelyy surface surgery surname surplus surprise surprised surprises surprising
  surprisingly surrendered surround surukkamaavum surundu survey survive suspect suspense suspenseful suspicion suspicious sust sustainable susti suthala sutham
  suthama suthanumaa suthi suthikitte suthinaalum suthitu suththa suththi suthuchu suthudhah suthudhu suthum suthumbodhu sutti suttuttu suvaar suvai suvar
  suvarai suvich suvidha sveekaar sveekar svich svikar swaad swaal swad swadisht swagatam swal swap sweat sweater sweating sweaty sweep sweet sweeter sweets
  swelling swich swift swikar swing swings swipe switch switchboard switched switches switching swollen swtch syllabus symbol symmetrical symptom symptoms sync
  synthetic syrup systam system systematic systm syy syyl taach taaki taal taala taale taali taaliyan taamatham taana taandi taane taang taaoo taapman taar
  taareekh taata taatha taau taaza tab tabh tabhee tabhi tabiat tabiyat tabiyyat table tables tablet tabtak tacky taco tacos tactful tactile tadava tadavai
  tadavaiyum tadka tag tags tahu tai tailor tailoring taim taintees taip taiyaar taiyaari taiyar taiyari tak take taked taken takes takin taking takiye takkar
  takleef takng takraya tal talaivali talash talent talented taley talk talkative talked talking talks tall tallay talle talleh taller talli tally tamadathukku
  tamasha tamatar tambi tamper tandi tandoori tang tanga tangg tangible tangkar tangle tangna taniya tank tanki tanks tanni taoo tap tapak tapakna tapakne
  tapakti tape tapes tapp tappa tapped tapping tappu taps taqat taraf tarah tarala tardy tareef tareeka tareeke tareekh tareeqa tarha tarik tarika tarikh tariqa
  tarso tarz task tasks tast taste tastebuds tasted tasteless tastes tastier tastily tasting tasty tasveer tatha tau tauba taught taunt tavaraana tavaru tawa
  tax taxes taxi taxis tay tayaar tayar tayari tayavusenju taye tayyaari tayyar tayyari tbh tbhi tc tday tea teach teacher teaching teachr team teams teamwork
  tear tearing tears teas techer technical technically technician technique ted tedha tedi teej teek teekha teekhe teekhi teem teen teenage teeno teenon tees
  teesra teesray teesre teesree teesri teeth teevee teevi teeviyila teis tekst telepathy television tell tellin telling tells temper temperature tempered
  template temple temporarily temporary ten tenant tend tender tenderly tennis tens tense tensed tension tensn tent tents tera teraa terah teray tere teree
  terey teri terii teriyudu teriyum teriyuthu term terminate termination terms terrace terrible terribly terrific terrified terrifying terrifyingly tesht test
  tested testing testla tests testt tetta texst text textbook texted texting texts textu textum texture textured texxt tey teyri tez tha thaa thaadiye thaaen
  thaagam thaak thaali thaamadam thaamadhama thaamadhamaa thaamadhathukku thaamatham thaamathathukku thaamathathuku thaan thaanave thaandala thaandi thaandudhu
  thaang thaanga thaangaama thaangala thaangale thaangave thaap thaaralama thaaren thaarengala thaarunga thaarungal thaatha thaathaa thaazhpaal thab thadava
  thadavaa thadavai thadavaiyum thadavi thadi thadu thadukka thadukkadheenga thadukkalaam thadukkattum thadukkavaikka thadukkavaikkunga thadukkiraanga
  thadukkiranga thadukkiren thadukkunga thadukkuven thadumaaruven thadunga thaduthaanga thaduthanga thaduthen thaduththu thaduthu thadvi thaen thaga thagam
  thagaval thagi thagna thago thagundha thahro thahru thaichiduven thaila thaili thair thairiyam thak thaka thakaan thakan thake thakgaya thakgayi thaki thakk
  thakkali thakne thala thalaavali thalai thalaithil thalaivali thalaivar thalaivi thalaivli thalam thalamilirundhu thalamla thalamukku thalarnjirukku
  thalathula thalavali thali thall thalla thalladheenga thalli thallipogum thallippochu thallureenga thama thamadham thamathukku thambhi thambi thambiyum thamne
  than thand thanda thandaa thandaanga thandanga thande thandeenga thandhaa thandhaal thandhaan thandhaanga thandhaen thandheenga thandhen thandhinga
  thandhirukken thandhirukkinga thandhirukkom thandhuchu thandhudu thandhudunga thandhuduven thandhunga thandhurunga thandhuttu thandi thandii thanduten thanga
  thangachi thangitten thangs thangu thani thanithaniya thanithaniyaa thaniya thaniyaa thaniyum thank thankful thankfully thankless thanks thanku thankyou
  thanni thanthaai thanthaal thanthaan thanthaanga thanthaar thanthathu thantheenga thantheergal thanx thap thappa thappaa thappaana thappagum thappana
  thappikka thappu thappukku thara tharaama tharaanga tharal tharala tharalaama tharalama tharanum tharanuma thararen tharathu tharattuma tharavaa tharavum
  thare thareengala tharen tharenra tharivingala tharla tharom tharpozhudhu tharraen tharren tharriyaa tharu tharum tharunga tharuren tharuvaai tharuvaal
  tharuvaanga tharuvaen tharuvan tharuvanga tharuvar tharuveenga tharuveengala tharuveergal tharuven tharuvengala tharuvinga tharuvingala tharuviyaa tharuvom
  tharvaanga tharvingla that thatha thathi thatll thats thattaama thatti thattinadhukku thattinanga thattu thatturen thavaraa thavaraaga thavaraana thavarai
  thavarana thavaru thavirkka thavirthen thavirthudren thavirthudunga thavru thaw thay thayaar thayaara thayangama thayar thayara thayaraa thayavsnju thayavu
  thayavuseidhu thayavuseithu thayavusenchu thayavusenju thayavuseythu thayen thayir thayiru thayirum thayvuseithu thazha thdi thdrnu the theatre theatrics
  theda thedaadha thedala thedanum thedavillai thedhi thedi thedicha thedichan thedichanga thedichen thedichom thedikala thedikireenga thedikittu thedikka
  thedikkiren thedikkittu thedikkondirukken thedikkonga thedikura thedikuraanga thedikuren thedina thedinaan thedinanga thedineenga thedinen thedinom theditten
  thedittu thediyachu thedugiren thedum thedunga thedura theduraanga theduran theduranga thedureenga thedureengalo theduren thee theek theekthaak theen
  theendhuduchu theeni theerndhiduthu theerndhuduchu theerndhudum theerndhupochu theerndhuvidudhu theernthidum theernthuduthu theerudhe theerudhu theervu
  theerwu theevi thehar theharna thehriye thehro their theirs theliva thelivaa them theme themselves then thenga thenks theoretical therapy there thereafter
  therefore therere theres therila therinja therinjaalum therinjadhu therinjadhum therinjanga therinjathu therinjen therinjenna therinjiduchu therinjikalaam
  therinjikiten therinjikkanum therinjirucha therinjirukku therinjirukkum therinjiruku therinjirundha therinjirundhadhu therinjirundhanga therinjirundheenga
  therinjirundheengala therinjirundhen therinjirundhiya therinjirundhom therinjirundhuchu therinjom therinjomaa therinju therinjucha therinjuchu therinjuka
  therinjukalama therinjukanum therinjukiten therinjukitta therinjukittan therinjukittanga therinjukitteenga therinjukitten therinjukittom therinjukka
  therinjukkanum therinjukko therinjukonga therinjuthu therinjuttu therium therivichidunga therivikka therivikkavum therivikkiren theriviyunga theriyaadhu
  theriyaama theriyadha theriyadhaa theriyadhe theriyadhu theriyala theriyalai theriyalaiya theriyalaiye theriyalana theriyalaya theriyalaye theriyale
  theriyaleiye theriyali theriyam theriyama theriyanum theriyappaduthunga theriyathu theriyave theriyavillai theriyavillaya theriyen theriyenga theriyengala
  theriyengalaa theriyenuma theriyirukku theriyirukuthu theriyl theriyom theriyomaa theriyra theriyud theriyudha theriyudhe theriyudhu theriyum theriyuma
  theriyumaa theriyumae theriyumgala theriyumla theriyumnga theriyumo theriyunga theriyura theriyuthu therla thermometer therv thervu these thethi thethiya
  thetta thevai thevaillai thevaiya thevaiyaana thevaiyana thevaiye thevaiyilla thevaiyille thevala thevayilla they theyll theyre theyve thgai thhe thi thick
  thicker thickness thideernu thidirnu thie thii thik thikk thikthak thin thinam thinamum thinarinen thing thingal thingamajig thingitten things thingy think
  thinking thinks thinnai thinner thira thirakam thirakama thirakkaama thirakkal thirakkala thirakkam thirakkama thirakkaren thirakkira thirakkiren thirakku
  thirakkum thirakkumbodhu thirakkura thirakne thirandaanga thirandha thirandhaa thirandhaal thirandhaan thirandhaanga thirandhanga thirandheenga thirandheergal
  thirandhen thirandhidum thirandhirukeenga thirandhirukkaan thirandhirukkaanga thirandhirukken thirandhirukku thirandhirukkum thirandhirundhaan
  thirandhirundhanga thirandhirundheenga thirandhirundhen thirandhu thirandhuduven thirandhuduvom thiranth thiranthu thirappaal thirappaan thirappaanga
  thirappanga thirappeenga thirappeergal thirappen third thirdly thiriyama thiriyum thirpt thirst thirsty thirteen thirty thirugaigalai thirumba thirumbak
  thirumbanum thirumbanuma thirumbanumaa thirumbaren thirumbat thirumbath thirumbi thirumbidu thirumbiduvaanga thirumbiduven thirumbiduvom thirumbina
  thirumbinaa thirumbinaan thirumbinen thirumbip thirumbipona thirumbirukkum thirumbitu thirumbna thirumbu thirumbuma thirumbunga thirumbuvaan thirumbuvaar
  thirumbuven thirumpak thirumpath thirumpip thirumpunga thirupi thirupik thirupith thiruppa thiruppam thiruppathoda thiruppathukku thiruppathula thiruppi
  thiruppich thiruppik thiruppit thiruppith thiruppithu thiruppunga thirupunga thirutha thiruvizha this thitam thittadheenga thittam thittitu thittu thk thlli
  thlva thmbi thn thnd thnda thndi thng thnk thnks thnni thnudu thnx tho thoasai thoda thodakkathula thodanga thodangapogudhu thodangiduchu thodangiyirundhen
  thodarave thodarbu thodarndhu thodarnthu thodarp thodarpu thodarudhu thodarveengalaa thode thodi thogai thogaila thogaiya thogaiyai thogay thogaya thogayai
  thokar thokna thol thola tholachanga tholachen tholachirukken tholachitaan tholachitanga tholachiten tholachittaanga tholachitten tholai tholaichen
  tholaichirukken tholaichitaan tholaichitaanga tholaidhu tholaindhaan tholaindhaanga tholaindhanga tholaindhen tholaindhirukku tholaindhirundhaa
  tholaindhirundhadhu tholaindhu tholaindhuten tholaindhuttaan tholaindhuttaanga tholaindhuttaen tholainja tholaipesi tholaivil tholaiya tholaiyudhu tholaiyum
  tholanjirucha tholl tholla thollai thollay thollaya tholvinna tholvinnu tholvinu thonala thonda thondaikku thondaravu thondharavu thondinen thonichu thonnooru
  thonnuru thonnuthu thontharav thontharavu thonthravu thonuchu thonud thonudhu thonudu thonuthu thoo thook thookam thookathai thookathula thooki thookittu
  thookka thookkam thookkatha thookki thookkuraanga thool thoonga thoongala thoongalaam thoongale thoongama thoonganum thoongaporen thoongara thoongaren
  thoongave thoongidudhu thoongiduren thoongiduveeno thoongiduven thoongina thoonginaan thoonginaanga thoonginaargal thoonginaen thoonginen thoonginom
  thoongiranga thoongirundhaan thoongirundhaanga thoongirundhaen thoongirundhen thoongitaanga thoongiten thoongitiya thoongittaanga thoongittaaru thoongitten
  thoongittirundhen thoongittu thoongitu thoongituen thoongiyadhu thoongiyathu thoongu thoongudhu thoongum thoongumbodhu thoonguna thoongunen thoongunga
  thoongungal thoongura thoonguraan thoonguraanga thoonguraen thoonguren thoonguthu thoonguvaanga thoonguvaen thoonguven thoonguvom thoora thooral thoorathula
  thoorudhu thoosi thoppi thoranam thorandhirukku thorandhu thorandhutaru thorappaanga thoroughly thosai those thottadhe thottathula thotti thottu though
  thought thoughtful thoughts thousand thozhan thozhi thppa thrandhu thread threat threats three threshold threw thrice thrilled thriller thrilling thriving
  thriyama thriym thrkka thrkkla thrl thrmba thrn throat throats through throughout throw throwing thrown throws thru thrv thrythu thth ththi thtm thu
  thudaichen thuk thukam thukkam thuli thuliyaa thullu thumb thumbs thummal thummitte thunderstorm thuni thunigal thuram thursday thuruvi thus thvr thvrana thx
  thyr thyra ti ticher tick ticket ticketing tickets ticks tideernu tidied tidily tidy tidya tie tied ties tiffin tight tighten tightened tightly tihattar tii
  tiin tik tikana tiket tikett tikket tile tiles till time timeless timelines timely timer times timetable timid timing timings tin tinon tins tiny tiohar tip
  tips tirakka tirakkala tirakkama tiranthu tirasi tire tired tireder tiredness tiredu tirelessly tires tiresome tiring tirpan tirsath tirumba tirumbak
  tirumbath tirumbi tirumbina tirumbip tirumbunga tirupi tiruppi tiruppik tiruppith tiruppunga tiryanve tisre tisree tisrey tisri tissue tissues title titles
  tivi tivil tivila tiviyil tiviyila tkt tlle tlvli tmbi tmhara tmhari tmrow tmrw tnd tng tnon tnx to toast toasts tod toda today todays toddler tode todenge
  todi todiye todna todo todta todte todti todunga todungi toe toes togai togaiya together toggled toh token tokri tol told tolerance tolerant tolerate
  toleration toll tollai tollaya tolne tomato tomorow tomorrow tomorrows ton tone tongue tongues tonight tonights tontharavu too took tookkam tookn tool toolbox
  tools toom toone toot toota tootaa toote tootenge tooth toothbrush tooti tootna tootta tootte tootti tootungi top topic topics topmost topside topup torch
  tore torn tortoise torture toss tossed tossing total totally touch touched touching touchwood tough tour tournament toward towards towel towels town towns
  toxic toy toys tq traai track tracked tracker trackin tracking trackng tracks tractor traded trades trading traditional traditionally traen traffic traffik
  tragic tragically trah trai traii trail trailer train trained trains trak transact transaction transfar transfer transferred transferring transfers transferu
  transfr transit translate translated translates transparent transpher trap traph trash travel traveling travelled travelling travellingla travellingu travels
  tray trays trckng tre treat treating treatment treats trees trein tremendous tremendously tren trendy trf trh tri trial trick tricky tried tries trika trikh
  trimmed trip triple tripping trips trivial trkkla trn trnd trnsfr trnt trolley trophy tropical trouble troubles troublesome troubling trpk trpng trpt trucks
  true truly truppi trust trusting trusts trustworthy truth truthful truthfully truths try trye tryin trying tryna trypannaan trypannaanga trypanneenga
  trypannen trypanninen trypannu trypannura trypannuvaanga trypannuvanga trypanra tst tta tth ttm ttyl tu tub tube tubes tubs tuck tucked tue tuesday tuesdays
  tuition tuitions tujh tujhe tujhko tujhse tuk tukda tum tumara tumbler tumh tumhaara tumhaari tumhara tumharae tumharey tumhari tumhariy tumhe tumhen tumhey
  tumheyn tumko tumkoji tummies tummy tumne tumse tumsey tuna tunay tune tuney tung tuni turant turent turmeric turn turnaround turned turning turns tut tuta
  tutaa tution tutorial tuut tv tvee tvila tviyil tviyila tvl tvla tvyla twelve twenty twice twin twins twist twisted twists two txn txt ty tyar tyari tyep
  tying tym tyme tyohaar tyohar tyoharh typ type typed typical typically typing typo tyre tysm u ubaal ubal ubalta uchchi uchchineram uchhal ud uda udaas udaasi
  udachanga udachen udachuten udai udaichen udaiyala udaiyudhu udal udambu udambum udampu udan udanae udane udaoge udavi udd udhaar udhar udharh udhavi
  udhavikku udhaviyaala udhr udhvi udmb udmbu udne udr uf uff uffo ugh ugly uh uhh ukkaarndhaan ukkaarndhaanga ukkaarndhaen ukkaarndhen ukkaarndhirundhaan
  ukkaarndhirundhaanga ukkaarndhirundhaen ukkaarndhirundhen ukkaarndhom ukkaarndhu ukkaaru ukkaarum ukkaarunga ukkaarungal ukkaaruvaan ukkaaruvaanga ukkaaruvaen
  ukkaaruven ukkaaruvom ukkandhadhunaala ukkandhen ukkandhirukeenga ukkandhirukkala ukkandhirukken ukkandhirundhen ukkandhu ukkara ukkarala ukkarndhen ukkaru
  ukkarunga ulajh ularavaikka ulat uljhan uljhi ull ulla ullaa ulladhayum ullae ullam ullanga ullaye ulle ulleye ullil ullila ullile ullirundhu ullu ullukku
  ulta ultaa ulte ulti ultimately um umbrella umda umeed umeedein umm umpire un unable unacceptable unadhu unai unak unakkaaga unakku unaku unala unale
  unanswered unasi unathu unattended unattractive unavailable unavoidable unaware unbalanced unbearable unbelievable unbelievably unblock uncertain unchaas
  unchanged unchi unclaimed uncle unclear uncleji unclog uncomfortable uncomfortably uncommon uncommonly unconditional unconscious uncontrolled unconvincing
  uncool uncovered uncreative uncrowded unda undaa undaakkinadhukku undamaged undelivered undependable under undercharge underfoot underground underneath
  underpaid underpay undersized understand understandable understandably understanding understood understudy undertake undertaking underway underwear
  underweight undid undies undo undoes undoing undone undoubtedly uneasily uneducated unemployed unequal unequally unequipped unethical uneven unevenly
  unexpected unexpectedly unfair unfairly unfairness unfaithful unfamiliar unfazed unfilled unfinished unfit unfocused unfold unfolded unfolding unfolds
  unfollowed unfollowing unforgettable unfortunate unfortunately unfriend unfriended unfriending unfriendly unfriends unfun unfunny ung unga ungada ungakita
  ungakitt ungakitta ungal ungala ungalaal ungalaala ungalaale ungalae ungalai ungalaikku ungalal ungalala ungalale ungalathu ungale ungalidam ungalitta
  ungalkitta ungalkku ungalku ungallukku ungaloda ungalodadhu ungaludaiya ungaludaya ungalukaga ungalukkaga ungalukku ungaluku ungga ungitta ungkitta ungktt
  ungli ungliyan ungliyon unglk ungludaiya ungludaya ungoda ungrateful ungudaya unhappily unhappiness unhappy unhe unhealthily unhealthy unheard unhein
  unhelpful unhelpfully unhone unidam uniform uniformity uniformly uniforms unimportant unimpressed unimpressive uninstall unintended unintentional
  unintentionally uninterested uninterrupted uninvited union unions unique uniquely uniqueness unit unite united unites uniting units unitta universally
  universes universities unjust unk unka unke unki unkind unkindly unkindness unkitta unknowingly unknown unknowns unko unless unlike unlikeliest unlikely
  unlimited unlinked unloaded unlock unlockable unlocked unlocking unluckier unluckiest unluckily unlucky unma unmai unmaiya unmaiyaa unmaiyaana unmaiyaava
  unmaiyaave unmaiyana unmatched unmatching unmein unmotivated unmute unn unna unnaala unnai unnakku unnaku unnala unnale unnecessary unnidam unnis unnitta
  unnoda unnu unnudaiya unnudaiyadha unnudaya unoda unofficial unopened unoriginal unpack unpacked unpaid unpleasant unpleasantly unpleasantness unplug
  unplugged unplugging unplugs unpopular unpopularity unpredictable unpredictably unprepared unprofessional unprofessionalism unprofessionally unreachable
  unread unreaded unready unreal unreasonable unrelated unreliability unreliable unreliably unresolved unripe unsafe unsath unsatisfied unse unseal unsealed
  unsent unsettled unskilled unspoken unstable unsteady unstuck unstylish unsub unsubcribe unsubscrib unsubscribe unsubscribed unsubscribee unsubskribe
  unsuccessful unsuitable unsure unsustainable untalented untalis untidy until untis unto untouched untrue unudaiya unudaya unusable unused unusual unusually
  unusualness unwanted unwelcome unwell unwilling unwillingly unwillingness unwind unwise unwisely unzip unzips up upaar upalabdh upar upari uparse uparwala
  upbeat upcoming upd updaet update updated updet updettu updte uper upgrade uphill upi upkaar uplab uplabdh uplabdha uplifting upload upma upon uppu upr
  upright ups upset upsets upsetting upshot upside upstairs uptime upto uptown upward upwardly upwards ur uram uramum uravinar uravu urge urged urgency urgent
  urgently urges urging urinal urinals urine urth urudhi urudhiya urudi urugi uruthala uruthi uruthudhu uruvakka uruvakkalaam uruvakkattum uruvakken uruvakki
  uruvakkina uruvakkinen uruvakkiraan uruvakkiraanga uruvakkiren uruvakkiya uruvakku uruvakkunga uruvappen us usage usay use used useful usefully usefulness
  useless uselessly uselessness uselessu user users uses usey ushnam usi using uska uskaa uske uski usko usme usmein usmey usne uspe uss usse usseh ussey ussi
  usual usually uswaqt uta utaar utaare utaaren utaarenge utaaroge utaarogi utaarun utaarunga utaarungi utaarwaunga utana utar utara utarati utare utarega
  utaregi utari utariye utarna utarne utaro utarta utarte utarti utarunga utarungi utarwa utarwaya utensil utensils uth utha uthaa uthaana uthaao uthaiye
  uthaiyega uthana uthane uthao uthaoge uthaogi uthar uthata uthate uthati uthaun uthaunga uthaungi uthavi uthaya uthaye uthayega uthayegi uthayenge uthayi uthe
  uthen uthenge uthengi uthey uthh uthhe uthi uthie uthiye uthiyega uthja uthjao uthkar uthke uthna uthnaa uthne utho uthoon uthta uthte uthti uthun uthunga
  uthungi uthvi uthwa uthwaungi utilities utility utkaarndhaan utkaarndhaanga utkaarndhen utkaarndhu utkaaru utkaarunga utkaaruvaanga utkaaruven utkarunga
  utmost utna utni utopian utr utrega utregi utrenge utro utter utterance utterances utterly utters uttha uttr uyarama uyira uzhaippukku va vaa vaada vaadagai
  vaadi vaadikkaiyaalar vaadikkaiyaalargal vaaen vaah vaaippugal vaaiyaala vaakkuruthi vaala vaale vaanam vaang vaanga vaangaadheenga vaangach vaangala
  vaangalaam vaangalaama vaangalam vaangama vaanganum vaanganuma vaanganunga vaangaren vaangattum vaangattumaa vaangattunga vaangave vaangi vaangidren vaangidu
  vaangidunga vaangiduvaanga vaangiduvaen vaangiduven vaangiduvom vaangikalaam vaangikaren vaangikiren vaangikittaan vaangikittaanga vaangikittom vaangikittu
  vaangikka vaangikkalaam vaangikkanum vaangikkaren vaangikkiren vaangikkitaen vaangikkitten vaangikko vaangikkollungal vaangikkolva vaangikkonga vaangikkum
  vaangiko vaangikollunga vaangikong vaangikonga vaangikren vaangina vaanginaa vaanginaai vaanginaal vaanginaan vaanginaanga vaanginaar vaanginaargal
  vaanginadha vaanginadhaa vaanginadhu vaanginadhukku vaanginadhuku vaanginaen vaanginanga vaanginar vaangineenga vaangineergal vaanginen vaanginom vaanginomaa
  vaangippaan vaangippaanga vaangirukkaan vaangirukkaru vaangirukken vaangirukkinga vaangirukkom vaangiten vaangitt vaangittaanga vaangitten vaangittu vaangitu
  vaangiya vaangiyaachu vaangiyachu vaangiyen vaangiyirukaen vaangiyirukanga vaangiyirukkanga vaangiyirukken vaangiyirukkom vaangiyirukku vaangiyirundhaal
  vaangiyirundhaan vaangiyirundhaanga vaangiyirundhaen vaangiyirundhen vaangiyom vaangradhilla vaangrom vaangu vaangudhu vaangum vaangumbod vaangumbodhu
  vaangumbodu vaangumbothu vaangunaanga vaangunaen vaangunen vaangung vaangunga vaangungal vaangununga vaangura vaanguraanga vaanguraaru vaanguradha vaanguradhu
  vaanguradhukku vaanguraen vaanguranga vaangureenga vaanguren vaanguvaai vaanguvaal vaanguvaan vaanguvaanga vaanguvaar vaanguvaen vaanguvanga vaanguveenga
  vaanguveengala vaanguveergal vaanguven vaanguvom vaapas vaapsi vaar vaara vaaram vaaramum vaarangal vaarathula vaaripottuchu vaarthai vaarthaigal
  vaarthaigalai vaarthaigalukku vaarthaiye vaasal vaasalai vaasalil vaasalilirundhu vaasall vaasalla vaasalpadi vaasalu vaasalukku vaasaluku vaasanai vaasanay
  vaasicha vaasichu vaasikka vaasikkave vaasikkavum vaati vaay vaaya vaayadaichu vaazhgiraanga vaazhkaila vaazhkaiyil vaazhkiraar vaazhkiraen vaazhkiren
  vaazhkudhu vaazhnthaan vaazhnthaanga vaazhnthadhu vaazhnthaen vaazhnthargal vaazhnthathu vaazhnthen vaazhnthiru vaazhnthirundhaen vaazhnthirundhen vaazhnthom
  vaazhraanga vaazhren vaazhthukkal vaazhthuren vaazhu vaazhum vaazhunga vaazhuvaanga vaazhuvaen vaazhuven vaazhuvom vacant vacate vacated vacates vacating
  vacation vacations vacchu vaccinate vaccinates vaccination vaccine vacha vachaa vachachen vachadhum vachcha vachchen vachchidungaa vachchu vachchuttu
  vachchutu vachen vachenu vachhen vachidung vachidunga vachidungaa vachikko vachirukaanga vachirukeenga vachirukeengala vachiruken vachirukka vachirukkeenga
  vachirukken vachirukkiya vachirukkom vachirukku vachirundhadhu vachitten vachittu vachu vachukardhu vachukiren vachukko vachukonga vachuten vachuttu vachutu
  vacillate vacillated vacillates vacillating vacuum vacuums vadai vadhantiya vadi vadikka vaen vague vaguely vaguer vah vahaan vahan vahi vahin vai vaik vaika
  vaikadheenga vaikka vaikkaama vaikkadheenga vaikkadhing vaikkadhinga vaikkalaam vaikkaradhu vaikkathinga vaikkattuma vaikkireengalaa vaikkiren vaikkunga
  vaikkuraen vain vainga vainly vaisa vaise vait vaithirundhen vaithiyar vaiyng vaiynga vaiyung vaiyunga vajah vakka vakt vala valadhu valaikappu
  valaikkadheenga valaikkama valama valandhurum valapakamm valapakkam valappakam valappakkam valathu vali valichadhu valichiduchu valid validity validly
  valikdhu valikka valikkiradhu valikkudhu valikkuthu valikudhu valikuthu valiya valiyila valleys valuable valuables valued values valuing valve van vanakam
  vanakkam vanakkamnga vanakkamunga vanakkanga vandaa vandalize vandalized vandalizes vandalizing vandapo vandathu vandathum vandh vandha vandhaa vandhaachu
  vandhaal vandhaalum vandhaan vandhaanga vandhacha vandhachu vandhadha vandhadhaala vandhadhaga vandhadhe vandhadhu vandhadhukku vandhadhum vandhadhunaala
  vandhadum vandhaen vandhanga vandhapo vandhappa vandhappo vandhatha vandhathae vandhathu vandhavanga vandhavangalukku vandhavar vandhavudan vandheenga
  vandheengala vandheengalaa vandheengana vandhen vandhidu vandhiduchu vandhinga vandhirucha vandhiruchu vandhirukeenga vandhirukka vandhirukkaan
  vandhirukkaanga vandhirukkanum vandhirukkeenga vandhirukken vandhirukkinga vandhirukkom vandhirukku vandhirukkumo vandhiruku vandhirundha vandhirundhaanga
  vandhirundhuchu vandhirunga vandhiruppaen vandhiruppanga vandhiya vandhom vandhu vandhuch vandhucha vandhuchaa vandhuchchu vandhuchu vandhuchuna vandhuchunu
  vandhudanum vandhudhu vandhudhuchu vandhudren vandhudu vandhuducha vandhuduchu vandhudum vandhudunga vandhuduren vandhuduvaanga vandhuduveenga vandhuduven
  vandhuduvingala vandhukkuren vandhuko vandhunga vandhuru vandhuruchu vandhurukku vandhurum vandhurung vandhurunga vandhuruvaen vandhuruvaru vandhuruven
  vandhuta vandhutaa vandhutaanga vandhutaen vandhuteenga vandhuten vandhutiya vandhutta vandhuttaanga vandhuttaaru vandhuttan vandhuttanga vandhutte vandhutten
  vandhuttu vandhuttup vandhutu vandi vandruven vandthm vandu vanducha vanduchaa vanduchchu vanduchu vanduduchu vanduduven vandurunga vanduruvan vanduruven
  vandut vandutta vanduttaa vanduttu vandutuvan vang vanga vangattuma vangi vangiduvaangala vangiduven vangikaren vangikka vangikkaren vangikkattum vangikkiren
  vangikonga vangina vangittu vangitu vangradhu vangumbodhu vangumbodu vangunga vanillas vanish vanishing vanities vanity vannir vanquish vans vanta vanth
  vantha vanthaa vanthaan vanthachu vanthadhum vanthaen vanthanga vanthangalam vanthappo vanthathu vanthathum vantheenga vanthidu vanthinga vanthirukken
  vanthirukkinga vanthirukkom vanthirukku vanthirunga vanthiruppaen vanthom vanthu vanthucha vanthuchaa vanthuchu vanthudu vanthuduven vanthuko vanthunga
  vanthuru vanthuruven vanthuta vanthutaen vanthuten vanthutta vanthuttaa vanthutten vanthuttu vapas vapis vapsi var vara varaadha varaadheenga varaadhu
  varaadinga varaama varaar varaathe varach varachchu varachh varachollunga varachu varadheenga varadhu varai varaikkum varaikum varala varalaam varalaama
  varalaamaa varalaamnu varalae varalaiya varalaiye varalama varalannu varalanu varalaya varalaye varale varalennu varalnnu varalnu varam varama varamaaten
  varamaatten varamaten varamatten varamudiyadhu varamudiyalana varamudiyama varamudiyathu varamudiyuma varanda varanga varanum varanumaa varanumnu varatheenga
  varathu varathukku varathukulla varattum varattuma varav varava varavae varavanga varave varavey varavo varay vare vareenga varen varennga variable variant
  variants varied varies varieties variety varikkum varikum various variya varla varlaam varlam varnaa varom varomnga varr varra varraanga varradha varradhillai
  varradhu varradhukku varradhukulla varradhunaala varraen varrathilla varrathukku varrathukkulla varrathuku varrathukulla varrean varreengala varreengalaa
  varren varrenga varrengala varringala varringla varriya varthaya varu varudangal varudha varudhaa varudho varudhu varudu varum varuma varumaa varumaam
  varumaanam varumbodhu varumbodu varumbothu varumm varumnnu varumnu varumo varunga varusha varushamum varushathula varutham varuthama varuthapadren varuthu
  varuva varuvaa varuvaan varuvaang varuvaanga varuvaar varuvaara varuvaaraa varuvaaru varuvaen varuvan varuvanga varuvaru varuveen varuveengala varuveengalaa
  varuven varuvena varuvennu varuviya varuviyaa varuvom varvang vary vasadhi vasadhiya vasadiya vasal vasalla vasalu vasalukku vasanai vasathiya vasatiya vasool
  vasooli vast vasthiya vastly vastness vat vathangiduchu vats vatti vault vaulted vaulting vaults vay vayal vayalukku vayasaagudhu vayasaana vayasu vayir
  vayiru vayithukku vayitukku vayru vayunga vayvastha vazhal vazhi vazhia vazhil vazhimozhigiren vazhiya vazhiyila vazhiyl vazhiyudhu vaziyila vch vchirkken
  vchn vchtt vdl vdng vdo vdu ve veal veanumna vecha vechaa vechacha vechachen vechachu vechadhu vechadhukku vechaen vechanga vechchu vechchudunga vechchunga
  vecheenga vechen vechenaa vechennu vechenu vechida vechidaadheenga vechidaatheenga vechidu vechiduvaangala vechiduven vechiduvingala vechikala vechikalaam
  vechikaren vechikitten vechikittu vechikkanum vechiko vechikonga vechinga vechiru vechirukeenga vechirukeengala vechiruken vechirukkaanga vechirukkeenga
  vechirukken vechirukkom vechiteenga vechittaanga vechitten vechittu vechitu vechom vechu vechudalaama vechudunga vechukalama vechukaren vechukka
  vechukkalaamaa vechukkalama vechukkanum vechukkaren vechukko vechukkonga vechuko vechukonga vechuppaen vechurukaanga vechuruken vechurukka vechurukkaanga
  vechurukken vechurukkiya vechurukkom vechurundha vechurunga vechuruppen vechutaanga vechuten vechutiya vechuttaanga vechuttu vechutu vedikka vedikkara veedio
  veedla veedoda veedula veekam veelaiya veenagudhu veenam veendiya veered veers veesinadhu veesitu veesuchu veesudhu veesum veetil veetila veetildan
  veetildhaan veetiley veetileyae veetileye veetileyey veetilirukkaanga veetilirundhu veetilirunthu veetilthaan veetilthan veetin veetkaaranga veetkaarar
  veetkulla veetl veetla veetlaa veetlae veetlaye veetlayum veetle veetlendhu veetlerundhu veetleye veetltan veettai veettil veettila veettile veettilirundhu
  veettilirunthu veettin veettoda veettu veettukaar veettukaarang veettukaaranga veettukaarar veettukaarranga veettukarar veettukku veettukkulla veettuku
  veettukulla veettula veettulae veettule veetu veetuk veetukaaranga veetukaarar veetukarar veetukkaarar veetukkaranga veetukku veetukkulla veetuku veetukulla
  veetukum veetul veetuladhan veetulatan veetulathan veetuleye veetultan veg vegam vegama vegamaa vegan vegans vegara vegetable vegetables vegetarian
  vegetarians vegetation veggie veggies vehicle vehicles veikka veil veiled veiling veils vein veinga veins veiyil vekka vekkadheenga vekkalaama vekkalayaam
  vekkanuma vekkava vela velai velaia velaikku velaiku velailaam velailae velaiya velaiyaa velaiyala velaiye velaiyil velaiyila velaiykku velaiyla velaiyoda
  velaiyum velakku velay velaya velayil velayila velicham velichama velila veliy veliya veliyae veliye veliyerangu veliyil veliyila veliyilae veliyile
  veliyilirundhu veliyirundhu vellam velvet velvets vena venaam venaamnu venam venama venamnga venamnu venamunga venave vend venda vendaam vendaamnu vendaamunga
  vendam vendamna vendamnga vendamnu vendave vended vendhiya vendi vendia vendikkiren vending vendiya vendiyadha vendiyadhaa vendiyadhaayiduchu vendiyadhu
  vendiyirukku vendiyirukkumo vendiyiruku vendor vends vendum vendumaa vendumnu veneer venneer vennir vent vented ventilate ventilated ventilating vents venture
  ventured ventures venturing venue venues venum venuma venumaa venumaam venumga venumla venumn venumna venumnaa venumnaalum venumnae venumnu venumo venunga
  veppen ver vera veraa verandah veraya verb verbal verbalize verbalized verbalizes verbalizing verbally verbose verbs verdict verdicts verification verified
  verifies verify versatile verse versed verses version versions versus vertical veru verum verumai verupethadhe verupethura veruppu very veshti vessel vessels
  vest vested vesting vests vestu vet vetan veteran vetkama veto vetoed vetoes vets vetted vetti vettiya vettukku vex vexed vexes vexing veyil veyilum veyit via
  vibaram vibe vibed vibes vibing vibrant vibrantly vibrate vibrated vibrates vibrating vibration vibrations vice vices vichar vicious viciously victim
  victimhood victimize victimized victimizes victimizing victims victories victorious victoriously vid vida vidaadhe vidaadheenga vidaama vidaatheenga
  vidadheenga vidala vidalaam vidalai vidale vidama vidamaaten vidanum vidathe vidatheenga vidattum vidattunga vidavaa vidavum video videochatted videos
  videotaped videotaping videyo vidhaiyum vidham vidio vidiyal vidiyarkaala vidiyarkaalaila vidiyarkaalaile vidiyo vidradhu vidren vidriya vidu viduda vidudi
  vidunga vidungal vidupattirukku viduren viduvaanga viduvanga viduveengala viduven viduvom viewed viewer viewpoint views vigil vigilance vigilant vigils vigor
  vigorous vigorously vikkala vikkalaam vikkanum vikkattum vikkiren vikkrom vikkunga vikkuraanga vikkuraen vikkuranga vila vilage vilagi vilai vilaikku vilaiya
  vilaiyaadinom vilaiyaatta vilaiyaattu vilakam vilakkam vilakki vilakkina vilakkinaan vilakkinaanga vilakkinadhukku vilakkinaen vilakkinen vilakkitta
  vilakkittaan vilakkittaanga vilakkittaen vilakkittom vilakku vilakkunga vilakkura vilakkuraanga vilakkuraen vilakkuranga vilakkuren vilakkuvaanga vilakkuvaen
  vilakkuvanga vilakkuven vilamb vilangaadhu vilangala vilay vilaya vilayaadalaam vilayaadina vilayaadinaanga vilayaadittu vilayaadura village villager villain
  villainous villains vilu vinadi vinadigal vine vinegar vinegars vines vintage vinyl violate violation violations violence violent violently violets violin
  violins vippaan vippaanga vippaen vippen vippom virka virtual virtually virtuous viru virumbala virumburen virundhaali virundhaaliga virundhinar virundhula
  viruppam viruppathukku virus visa visaarichitu visaarikka visas vishayam vishayangal vishayatha vishayathai vishayathe vishayathukku vishayathula vishaym
  vishraam vishyam visibility visible visibly vision visions visit visiting visitor visitors visits visual visualize visualized visualizes visualizing visually
  visuals vital vitally vithaal vithaan vithaanga vithaen vithanga vithen vithirukaen vithirukanga vithirukken vithirukkom vithirundhaan vithirundhaanga
  vithirundhaen vithirundhen vithom vithu vitil vitila vitru vitt vitta vittaa vittaanga vittanga vitten vittirukkaanga vittirukkanga vittirukken vittirukkom
  vittirundhaa vittom vittu vittudaadheenga vittudaatheenga vittudu vittudunga vittula vittura vittuten vittuttu vittutu vitu vivadham vivah vivaram vivarichu
  vivaringa vivasayam vivasayi vivid vividly vivran viyarvai vizha vizhala vizhichirundhom vizhu vizhudhu vizhundha vizhundhaal vizhundhaan vizhundhaanga
  vizhundhana vizhundhanga vizhundheenga vizhundheergal vizhundhen vizhundhirukken vizhundhirukku vizhundhirundhaan vizhundhirundhadhu vizhundhirundhanga
  vizhundhirundhen vizhundhu vizhundhuchu vizhundhum vizhundhute vizhura vizhuraanga vizhuranga vizhurom vizhuvaan vizhuvaanga vizhuvanga vizhuveenga vizhuven
  vkkthng vla vlai vlaiya vlakkam vle vli vliye vliyil vlk vlog vlogs vlpkkm vly vlya vlyla vnd vnda vndam vndha vndhn vndhppo vndhrk vndhrng vndhrven vndhu
  vndiyrkku vndm vndmnu vndthm vndthu vndtta vndtten vndy vng vngkren vngnga vnm vnmna vnmnu vo vocal vocally voh voice voiced voices voicing voltage volume
  voluntarily voluntary volunteer volunteers vomit vomiting vomits vote voted votes voting vouch voucher vow vowed vowing vows vra vrai vrd vrdnga vrkkm vrl
  vrly vrm vrmn vrna vrngla vrnm vroom vrooms vrrn vrrthk vrrthkll vruma vrumbodhu vrv vrvng vshym vsl vslk vsll vsnai vsythai vtlye vttkku vttklla vttl vttltan
  vttu vtu vu vulnerable vvran vvrm vyakti vyast vyastt vyavastha vyavasthaa vyavstha vyawastha vye vyl vyng wa waada waah waahh waala waale waali waalon waapas
  wacky wadaa wage wah waha wahaan wahan wahh wahi wahin wahiyaat wahiyat wahji wahwah waisa waise waist waists wait waited waiter waitin waiting waitng
  waitress waits waitu waitunga waja wajah wajh wake wakes waketime waking wakt wala wale wali walk walked walker walking walks wall wallet wallets wallpaper
  walls walon wander wandered wandering wanna want wanted wanting wants wao waow wapas wapasi wapis wapp wapsee wapsi waqt waqth waqtpar waqtpe waqtse war ward
  warden wardrobe wardrobes warehouse warm warmer warmest warmly warmth warmup warna warned warning warnings warranty wars wary was wash washbasin washed washer
  washes washing wasnt wassup waste wasted wastes wasting watch watched watching watchman watchmanji watered watering waterlogging watermelon waters watery wave
  waved waves waving way ways wda we weak weaker weakest weakly weakness wealth wealthy wear wearing wears weather web webpages webs website websites wed
  wedding weddings wedged wednesday wednesdays weed weeds week weekday weekend weekly weeks weigh weighed weighing weighs weight weightless weights weird
  welcome welcomed welcomeji welcomes welcoming welcum welfare well wells went were werent wesa western westward wet wetter weve wha whaan whale whales what
  whatever whats whatsapp whatsoever wheel wheels when whenever where whereas wheres whereupon wherever wherevers whether which whichever while whin whip whips
  whisker whiskey whiskies whisper whispered whispering whistle whistling white whites whn who whoa whoever whole wholeness wholesale wholl whom whos whose why
  whys wi wicket wickets wide widea widely wider wides widest widow widows width widths wife wifi wiggles wil wild wildfire wildlife wildly will willing
  willingness wills win wind window windows windproof winds windy wing wink winks winner winners winning wins wipe wiped wiper wipes wiping wire wired wireless
  wires wiring wise wisely wish wished wishes wishful wishing witch with withdraw withdrawal withdrawing withdrawn within without witness witted witty wives wjh
  wknd wla wle wnt wo wobble wobbles wobbling wobbly woh wohi woke woken wolf wolves woman won wonderful wonderfully wondering wonders wont wooden wool woolly
  word wording words wordy wore work workable workday worked worker workers workin working workla workload workout workouts workplace works worksheets workshop
  worktime world worlds worm worms worn worried worriedly worries worry worrying worse worsen worsens worst worth worthless would wouldnt wouldve wound wounds
  wow woww wps wrap wrapped wrapper wrapping wraps wrench wrinkles wrist wrists write writer writes writing writings written wrna wrong wronga wrongly wrongs
  wrote wtf wud wyd y ya yaa yaad yaadein yaadgaar yaadgar yaadh yaah yaar yaara yaarachu yaarachum yaarai yaaraiyaavadhu yaaraiyum yaaravadhu yaaravathu
  yaarayavadhu yaarayum yaarenum yaarh yaaridam yaarji yaarkita yaarkitta yaaro yaaroda yaarodathu yaaroo yaarr yaaru yaarudaiya yaarudan yaarudhu yaarukkavadhu
  yaarukku yaarukkum yaarum yaarumae yaarume yaarumeh yaaruna yaarunnu yaarunu yacht yachting yachts yad yadd yadi yaen yah yaha yahaan yahan yahi yahin yai yak
  yakeen yakked yaks yall yank yanked yankee yanking yanks yantra yap yapped yapper yapping yappy yaps yar yaraavadhu yarachu yaravadhu yaravathu yards yarkitta
  yarn yarns yaro yaroda yaroo yarr yaru yarum yarume yas yass yawn yawned yawning yawns yay yayy yday ye yea yeah yean year yearbook yearlong yearly yearn
  yearning yearns years yeast yeasts yeasty yedhaavadhu yedhellam yedho yedhukku yedhum yeh yehi yell yelled yelling yellow yellowing yellowish yellows yells
  yelp yelped yelps yemathura yen yena yenaal yenda yendi yenga yengae yengay yenn yenna yennaala yep yepper yera yerala yeralaam yeranum yerave yeri yeriduche
  yeriduchu yeridunga yerina yeritu yerkanave yerkanawe yerumbodhu yerunga yes yesh yespls yess yessir yesterday yesteryear yet yethanai yethavadhu yethavathu
  yethitten yetho yethuku yethunga yevlo yey yha yhaan yhn yield yielding yields yikes yip yipped yippee yippy yips yo yoghurt yoghurts yogic yogis yogurt
  yogurts yoink yoke yoked yokes yoking yolk yolks yon yonder yore yos yosana yosi yosichen yosichitten yosichittu yosichitu yosichu yosikka yosikkalaama
  yosikkalam yosikkama yosikkanum yosikkiren yosippen yosippom you youll young younger youngest youngster your youre yours yourself yourselves youse youthful
  youthfully youthfulness youths youve yov yowl yowled yowls yowza yowzers yoyo yoyos yr yrm yuck yuckier yuckiest yucky yum yummie yummier yummies yummily
  yummy yummylicious yup yupie yuppie yuppy yupz yw zabardast zabardasti zakhm zamane zaraa zariye zaroor zaroorat zaroori zarur zarurat zaruree zaruri zero
  zikr zimmedari zindagi zip zipper zone zor zroorat zruri zubaan zyaada zyada zyadaatar
`;

const HINDI = `
  अंक अंग अंगूर अंग्रेजी अंडा अंत अंततः अंतिम अंदर अंदर् अंदाजा अंधेरा अंपायर अकडने अकडू अकसर अकसर् अकाउंट अकाउंट् अकाउण्ट अकाउन्ट अकेला अकेली अकेले अकेले्
  अक्शर अक्षर अक्सर अक्सर् अखबार अखरोट अगर अगला अगली अगले अग्रीड अग्ले अचछी अचानक अचार अचे अच्छ अच्छा अच्छाजी अच्छि अच्छी अच्छे अछा अछी अजि अजिब अजी अजीं अजीब
  अटक अटकता अटकती अटकते अटकना अटकने अटका अटकि अटकी अटकीं अटके अटेंडन्स अटेंडेंस अटेम्प्ट अटेम्प्टेड अटैच अटैचमेंट अट्का अट्ठाईस अट्ठानवे अट्ठावन अट्ठासी अठहत्तर
  अठारह अडतालीस अडतीस अडवांस अडसठ अड्डे अतः अतिरिक्त अतीत अदरक अदायगी अदालत अधिक अधिकतम अधिकारी अधुरा अधुरी अधुरे अधूरा अधूरि अधूरी अधूरीं अधूरे अध्यापक
  अध्यापक् अध्याय अनअवेलेबल अनइंटरेस्टेड अनइंस्टॉल अनखुला अनचाहा अनजाने अनडिलीवरड अनडिलीवर्ड अनपिन अनपेड अनपैक्ड अनफॉलो अनफ्रेंड अनबॉक्स अनबॉक्सिंग अनब्लॉक
  अनम्यूट अनरीचेबल अनरीड अनलिंक अनलॉक अनलोड अनसबस्क्राइब अनसब्सक्राइब अनसब्सक्राईब अनसील अनसील्ड अनिश्चित अनुपलब्ध अनुपस्थिति अनुभव अनुभव् अनुमति अनुमान
  अनुमानित अनुमोदन अनुरोध अनुवाद अनुवादक अनेक अन्दर अन्न्य अन्य अन्य् अपग्रेड अपटाइम अपडेट अपडेटस अपडेटिड अपडेटेड अपडेटेड् अपडेट् अपडेट्स अपणे अपना अपनाऊंगा
  अपनाने अपनि अपनी अपने अपरान्ह अपराहन अपराह्न अपलोड अपाइंटमेंट अपार्टमेंट अपूर्ण अपॉइंटमेंट अपॉइंटमेंट् अपॉइंटमेन्ट अपॉइन्टमेंट अपॉलजी अपॉलजीज अप्डेट अप्रूव
  अप्रूवल अप्रूव्ड अप्लाई अफसूस अफसॉस अफसोस अफसोस् अफोर्ड अब अबतक अबसे अब् अभिनेता अभिनेत्री अभियान अभी अभीअभी अभीतक अभीभी अभीसे अभ्यस्त अभ्यास अमरूद अमाउंट
  अमाउण्ट अमाउन्ट अरे अरेंजमेंट अरेय अरेवाह अर्जेंट अर्जेंसी अर्थ अर्ध अलग अलमरी अलमारी अलमारीं अलर्ट अलर्ट्स अलविदा अलारम अलार्म अलाव अलावा अल्ग अल्टरनेट
  अल्मारी अवकाश अवधि अवश्य अवेलेबल अवेलेबिलिटी असंतुष्ट असंभव असपताल असफल असफलता असमिया असली असाइनमेंट असाइनमेन्ट असाइन्मेंट अस्पताल अस्लि अस्वीकार अस्सी आ आं
  आंकडे आंखमिचौली आंखें आंटि आंटी आंटीजी आंधी आंशिक आंसर आइ आइं आइए आइएगा आइएगी आइकन आइटम आइटम्स आइटेम आइडिया आइडेंटिटी आइये आइयेगा आइयो आइल आई आईआरएल आईए आईएगा
  आईएमएचओ आईएमओ आईटम आईडिया आईडी आईडीके आईना आउटगोइंग आउटबॉक्स आउटलेट आऊं आऊंगा आऊंगी आए आएं आएंगी आएंगे आएगा आएगी आएगें आओ आओगी आओगे आकर आकार आखरी आखिर आखिरी
  आखीर आगंतुक आगमन आगया आगे आगें आज आजकल आजके आजको आजपर आजभर आजभी आजमाता आजमाने आजमें आजसे आजही आजा आज् आज्या आटे आठ आठवां आठो आठों आठौं आता आति आतिशबाजी आती
  आतीं आते आत्मविश्वास आदमी आदमीं आदर आदाब आधा आधि आधी आधुनिक आधे आधें आधो आधों आनलाइन आनलाईन आना आने आनें आन्टी आप आपका आपकि आपकी आपके आपको आपने आपनें आपलोग
  आपसे आपात आप् आप्का आप्शन आप्सन आभार आभारजी आमदनी आय आयगा आयगी आयडिया आया आयी आयीं आये आयें आयेंगी आयेंगे आयेगा आयेगी आयेगे आरआईपी आरओएफएल आरक्षण आरटीएस आरहा
  आरही आरहे आराम आरामदायक आरामदेह आरामसे आर्काइव्ड आर्डर आलू आवागमन आवाज आवेदन आवो आश्चर्य आश्वासन आसपास आसमान आसां आसान आसानी आसान् आह आहट आहा इंक इंकार इंकार्
  इंजीनियर इंजेक्शन इंटरकॉम इंटरनेट इंटरव्यू इंटरसिटी इंटरेस्ट इंटरेस्टेड इंडिया इंतजाम इंतजार इंद्रधनुष इंपोर्ट इंश्योरेंस इंसल्ट इंसल्ट् इंसान इंसानि इंसानी
  इंस्टॉल इंस्ट्रक्शन इंस्ट्रक्शन्स इक इकट्ठा इकठ्ठा इकतालीस इकतीस इकसठ इकहत्तर इक्कीस इक्यानवे इक्यावन इक्यासी इग्नोर इच्छित इजाजत इतना इतनि इतनी इतने इत्तनी
  इत्ता इत्र इधर इधर् इनकमिंग इनका इनकार इनकी इनके इनकॉग्निटो इनको इनट्रांजिट इनतक इनपर इनपे इनबॉक्स इनमें इनवाइट इनवॉइस इनसान इनसानी इनसे इनहें इनहोने इनाम इन्
  इन्कार इन्तजार इन्फेक्शन इन्वर्टर इन्वेंटरी इन्सल्ट इन्सान इन्सानी इन्ही इन्हीं इन्हे इन्हें इन्हों इन्होंने इमरजेंसी इमारत इमेज इमोजी इम्तिहान इम्युनिटी
  इरादह इरादा इराधा इलाज इलेक्ट्रिक इलेक्ट्रीशियन इलेक्ट्रॉनिक इवनिंग इस इसका इसकि इसकी इसके इसको इसतक इसने इसपर इसपे इसबार इसमे इसमें इसलिए इसलिये इसलीये इससे
  इसि इसी इसीलिए इसे इस्तेमाल इस्स इस्से ईंधन ईएमआई ईकॉमर्स ईटीए ईद ईमानदारी ईमेल ईयरफोन ईवेबिल ईसिम उंगलियां उकसाना उखड उच्चारण उठ उठकर उठता उठती उठते उठना
  उठवा उठा उठाइए उठाइएगा उठाइया उठाइये उठाइयेगा उठाई उठाईए उठाऊंगा उठाऊंगी उठाए उठाएगा उठाएगी उठाओ उठाओगी उठाओगे उठाता उठाती उठाते उठाना उठाने उठाया उठिए उठिये
  उठी उठे उठें उठेंगी उठेंगे उठो उठ् उठ्ना उड उडिया उतना उतर उतरता उतरती उतरते उतरना उतरा उतरिए उतरिये उतरी उतरूंगा उतरूंगी उतरे उतरेंगी उतरेंगे उतरेगा उतरेगी
  उतरो उतार उतारता उतारती उतारते उतारना उतारने उतारा उतारिए उतारिये उतारी उतारे उतारो उतार् उत्तर उत्तरपुस्तिका उत्तर् उत्रा उत्साह उत्सुकता उदास उधर उधर् उधार
  उन उनका उनकी उनके उनको उनचास उनतक उनतालीस उनतीस उनपर उनपे उनमें उनसठ उनसे उनहत्तर उनहें उनहोने उन् उन्नीस उन्यासी उन्ही उन्हीं उन्हे उन्हें उन्हों उन्होंने
  उपन्यास उपमा उपर उपरांत उपलबध उपलब्ध उपलब्ध् उपवास उपहार उपाय उप्पर उफ उफ्फ उबल उबलने उबला उमस उमीद उम्मिद उम्मीद उलझ उलझी उलटा उलटे उल्टा उल्टी उल्टे उल्लू
  उस उसका उसकी उसके उसको उसतक उसने उसपर उसपे उसबार उसमे उसमें उसलिए उससे उसी उसीलिए उसे उसें उस् उस्स उस्से ऊंचाई ऊंची ऊंचे ऊटपटांग ऊपर ऊफ ऊबा ऋण एंजॉय एंटर
  एंटीवायरस एंट्री एंट्रीपास एंड एंडिंग एएम एएसएपी एक एकऔर एकदफा एकदम एकबार एकसमान एकाग्रता एक् एक्चुअली एक्जैक्टली एक्टिंग एक्टिविटी एक्शन एक्स एक्सएल
  एक्सक्यूज एक्सक्यूजमी एक्सक्यूजमीजी एक्सचेंज एक्सट्रा एक्सपायरी एक्सपोजर एक्सिट एक्सेल एक्सेस एक्सेसिबिलिटी एक्स्ट्रा एग्जाम एग्जैक्टली एग्री एजेंट एजेंट्
  एजेंडा एजेण्ट एजेन्ट एडजस्ट एडमिट एडमिन एडमिशन एडवांस्ड एडाप्टर एडिट एड्रस एड्रेस एड्रेस्स एड्स एनवीएम एपिसोड एप्लिकेशन एफवाईआई एब्सोल्यूटली एमआरपी एयर एरर
  एरिया एलओएल एलर्जी एलसीडी एल्बम एसआरवाई एसएमएच एसएमएस एसएमएस् एसी एस्केलेटकरो एस्टिमेटेड ऐतराज ऐप ऐप् ऐप्स ऐसा ऐसी ऐसे ऐसें ऑटो ऑटोमेटिक ऑटोमेटेड ऑटोमैटिक
  ऑडिट ऑडियो ऑन ऑनलाइन ऑनलाईन ऑपरेटर ऑपरेशन ऑप्शन ऑप्सन ऑफ ऑफर ऑफर् ऑफर्स ऑफलाइन ऑफिस ऑफीस ऑर ऑरिजिनल ऑर्डर ऑर्डरिंग ऑर्डर्स ऑलराइट ऑसम ओए ओएमजी ओएमडब्ल्यू
  ओएलईडी ओके ओकेके ओकेजी ओकेय ओकेयजी ओकेय्य ओकेसर ओकै ओक्लॉक ओटीटी ओटीपी ओट्स ओपनिंग ओपीडी ओर ओरत ओरिएंटेशन ओरिजिनल ओर् ओले ओवर ओवरफ्लो ओह ओहहो ओहो ओह्ह और औरएक
  औरकुछ औरकोई औरत कंघी कंटाल कंटेंट कंटेंट्स कंडीशन कंधा कंपकंपी कंपनि कंपनी कंपनीं कंपास कंप्लीट कंप्लीटेड कंफर्म कंबल कंबोपैक कंसाइनमेंटआईडी कंसाइनमेंटनंबर
  कंसाइनमेंटस्लिप कंही कइ कई कक्षा कचरा कचरे कचौडी कच्चा कच्ची कच्चे कजिन्स कट कटते कटर कटाक्ष कटिंग कटे कटोती कटोरी कटौती कट् कठिन कठीन कठोर कडवा कडवी कडवे कडा
  कडाही कतई कतार कदाचित कद्दू कद्दूकस कनफर्म कनेकसन कनेक्ट कनेक्टिंग कनेक्टिविटी कनेक्टेड कनेक्ट् कनेक्शन कनेक्सन कन्नड कन्फरमेशन कन्फर्म कन्फर्मेशन कन्फर्मेसन
  कन्फर्म्ड कन्फ्यूज कन्फ्यूजन कन्वर्जन कप कपडा कपडे कपडों कपाट कप्तान कब कबतक कबसे कब् कब्ज कभ कभार कभि कभी कभीं कभीकभी कभीनी कभीभी कम कमजोर कमजोरी कमर कमरि
  कमरे कमरें कमसेकम कमाई कमाना कमाल कमिटमेंट कमिशन कमी कमीन कमीशन कमेंट कमेंटरी कम् कम्पनसेशन कम्पनी कम्प्लीट कम्प्लेंट कम्म कम्युनिकेशन कया कयी कर करके करगे
  करता करती करते करदिया करदी करदे करदो करना करनाा करनि करनी करनीं करने करपाई करपाए करपाया करपायी करमचारी करमुक्त करयोग्य करर करलिए करलिया करली करवा करवाइए
  करवाइया करवाइये करवाई करवाईए करवाए करवाएं करवाएगा करवाएगी करवाओ करवाओगे करवाता करवाती करवाते करवाना करवाने करवानें करवाय करवाया करसका करसकी करसके करा कराइए
  कराई कराएं कराओ कराता कराना कराने करानें कराया करिए करिएगा करियर करिये करियेगा करीए करीब करु करुं करुंगा करुंगी करूं करूंगा करूंगी करे करें करेंगी करेंगे
  करेंगें करेंसी करेक्ट करेक्शन करेगा करेगी करो करोगा करोगी करोगे कर् कर्ज कर्ते कर्ना कर्मचारि कर्मचारी कल कलका कलकी कलके कलको कलतक कलपर कलभर कलभी कलम कलमिला
  कलमें कलर कलाकार कलीक कलेक्ट कलेक्टेड कलेक्ट् कलेश कवर कवरेज कव्वाली कश्मीरी कस कसने कसरत कसवा कसावट कस्टमर कस्टमर् कस्टमाइज कस्टमाइज्ड कह कहता कहति कहती
  कहतीं कहते कहना कहने कहा कहां कहांतक कहानी कहानीं कहाॅ कहिं कहिए कहिये कही कहीं कहींं कहूं कहूंगा कहूंगी कहे कहें कहेंगा कहेंगी कहेंगे कहेगा कहेगी कहो कहों
  कहोगी कहोगे कहौ कह् का कांच कांटा कांटैक्ट काइंड काइंडली काका कागज कागजात काट काटकर काटते काटना काटा काढा कानून कानों कापी काफी काम कामकाज कामचोर कार कारड
  कारण कारन कार्ट कार्टन कार्ड कार्बोहाइड्रेट कार्यक्रम कार्रवाई काल काले कालेज काश काहे कि किंतु किए किऐ किचकिच किजिए किजिये कितना कितनि कितनी कितने कितनें
  किताब किताबें किताब् कित्ना कित्नी किधर किनारे किफायत किफायती किया किये किरदार किराने किराया किरायेदार किलो किशमिश किश्त किस किसका किसकी किसके किसकें किसकेपास
  किसको किसने किसलिए किसी किसे किसें किस् किस्का किस्के किस्को किस्त की कीं कीए कीचड कीचेन कीजिए कीजिएगा कीजिये कीजियेगा कीजीए कीतना कीबोर्ड कीमत कीमती कील
  कीवर्ड कीस कीसका कीसे कु कुंडा कुंडी कुच कुच्छ कुछ कुछेक कुछ् कुत्ते कुदरत कुनकुनी कुरकुरा कुरिअर कुरियर कुरियर् कुर्ता कुर्सियां कुर्सी कुल कुलर कुशन कुशनिंग
  कूछ कूद कूपन कूरियर कूल कूलर कृपया कृप्या के कें केक केन्सल केबल केबिल केबुल केमरा केयर केवल केश केशबैक केस केसा केसी केसे कैंची कैंपेन कैंसल कैंसलेशन कैंसल्ड
  कैंसिल कैंसिलेशन कैन्सल कैप्शन कैप्सूल कैफेटेरिया कैबल कैबिन कैमरा कैमेरा कैलंडर कैलकुलेटर कैलेंडर कैलैण्डर कैलोरी कैश कैशबेक कैशबैक कैशलेस कैश् कैस कैसा कैसी
  कैसीं कैसे कैसें कॉन्टेक्ट कॉन्टैक्ट कॉन्टैक्टलेस कॉन्टैक्ट्स कॉन्ट्रास्ट कॉन्फ्रेंस कॉपी कॉफी कॉमिक कॉमेडी कॉरिडोर कॉर्नफ्लेक्स कॉल कॉलिंग कॉलिज कॉलेज कॉल्
  कॉल्स को कोंकणी कोइ कोई कोईना कोच कोचिंग कोटेशन कोड कोड् कोन कोनसा कोना कोने कोपी कोफ्ते कोर्स कोल कोशिश कोशिशें कोशिश् कोशिस कोशीश कोहरा कौन कौनसा कौनसी
  कौनसे कौल क्य क्या क्युकी क्यू क्यूं क्यूंकि क्यूंकी क्यूअर क्यूआर क्यूर क्यो क्यों क्योंकि क्योंकी क्रम क्रिकेट क्रिसमस क्रेडिट क्रेडिटेड क्रैक्ड क्रैश क्रॉप
  क्लाइंट क्लाइमैक्स क्लास क्लास् क्लास्स क्लिक क्लिक् क्लिनिक क्लिप क्लिपबोर्ड क्लिप्स क्लियर क्लियरिंग क्लियरेंस क्लीनअप क्लेम क्लैंप क्लोज क्वांटिटी क्विक
  क्विज क्वेरी क्षण क्षमाप्रार्थी खटखटाना खटर खट्टा खट्टी खट्टे खडा खडी खडे खतम खतरनाक खत्म खफा खबर खबरें खयाल खरचा खराब खराब् खराभ खरिद खरिदता खरिदती खरिदते
  खरिदना खरिदने खरिदवा खरिदारी खरीद खरीदता खरीदति खरीदती खरीदते खरीददार खरीदना खरीदने खरीदनें खरीदवा खरीदवाना खरीदा खरीदार खरीदारी खरीदिए खरीदिएगा खरीदिएगी
  खरीदिये खरीदियेगा खरीदियेगी खरीदी खरीदूं खरीदूंगा खरीदूंगी खरीदे खरीदेंगी खरीदेंगे खरीदोगी खरीदोगे खरीद्ता खरीद्ना खरोंच खर्च खर्चना खर्चा खलल खा खां खांसी
  खाइए खाइये खाई खाऊंगा खाऊंगी खाए खाओ खाकर खाणा खाता खातिरदारी खाती खाते खानपान खाना खाने खामोश खाया खायी खाय्या खालि खाली खाश खास खासा खासी खाॅ खिंच खिंचवाए
  खिंचाई खिचडी खिझाना खिटपिट खिडकी खिन्च खिर खिलाडी खिलौने खिसक खींच खीज खीर खीरा खीऱ खुद खुब खुरदरा खुरदरी खुरदरे खुराक खुल खुलकर खुलता खुलती खुलते खुलना खुलने
  खुलवाना खुला खुलासा खुलि खुलिए खुलिये खुली खुलूंगा खुलूंगी खुले खुलेंगे खुलेगा खुलेगी खुलो खुलोगी खुलोगे खुल्ला खुल्ले खुल्लें खुश खुशियों खुश् खुुद खूद खून
  खूब खूबसूरत खूब् खूभ खूल खूला खूली खूले खूश खेप खेल खेलता खेलते खैर खो खोई खोए खोओ खोज खोजता खोजती खोजते खोजना खोजा खोजिए खोजिये खोजी खोजे खोजो खोता खोती खोते
  खोना खोने खोया खोये खोल खोलकर खोलता खोलती खोलते खोलना खोलनि खोलने खोलनें खोला खोलिए खोलिएगा खोलिएगी खोलिये खोलियेगा खोलियेगी खोली खोलूं खोलूंगा खोलूंगी खोले
  खोलें खोलेंगे खोलेगा खोलेगी खोलो खोलोगी खोलोगे खोल् ख्याल गंदा गंदी गंदे गंभीरता गइ गइं गई गईं गए गऐ गजब गज्ब गडगडाहट गडबड गडबडा गणना गणित गति गदा गदे गधा गधे
  गन्दा गन्दे गपशप गप्पें गमला गया गयाा गयि गयी गयीं गये गर गरज गरजे गरबे गरम गरमाने गरमी गरारा गर्म गर्मि गर्मी गलत गलति गलती गलियारा गलियों गहने गहरा गहरी
  गहरे गांठें गांव गाइड गाएब गाजर गाड गाडी गाना गाने गायक गायब गायब् गाया गायिका गारंटी गारड गार्ड गार्डकोदेना गिटार गिन गिनकर गिनती गिनने गिफ्ट गिफ्ट्स गिर
  गिरता गिरती गिरते गिरना गिरने गिरफ्तारी गिरा गिरां गिरिए गिरिये गिरी गिरूं गिरे गिरें गिरेंगे गिरेगा गिरेगी गिरो गिरोगी गिरोगे गिर् गिला गिलाफ गिलास गिले गीजर
  गीर गीरा गीला गीली गीले गुजराती गुजिया गुड गुणवत्ता गुनगुनाने गुब्बारे गुम गुम्म गुरुवार गुरुवार् गुरूवार गुसा गुस्सा गुस्से गूंज गूगल गूम गेंद गेट गेटपररखना
  गेटों गेट् गेम गेस्ट गैजेट गैट गैरमौजूदगी गैस गोपनीयता गोभी गौर ग्यरह ग्या ग्यारह ग्यारहवां ग्यारहवीं ग्यारहवे ग्राउंड ग्राफ ग्राहक ग्रिल ग्रुप ग्रेट ग्रेटर
  ग्रेड ग्रेवी ग्लिच घंटा घंटी घंटे घंटें घंटों घटना घटने घटा घटिया घटी घडी घण्टा घन्टा घन्टि घन्टी घन्टे घबडाहट घबराया घबराहट घर घरर घरवाला घरवाली घरवाले
  घरवालों घरेलू घरों घर् घऱ घसीटना घाव घास घिस घी घुटना घुमा घुमाते घुमाने घुली घुस घुसता घुसती घुसते घुसना घुसा घुसिए घुसी घुसे घुसो घूम घूमकर घूमना घूमने घूमे
  घोषणा चकर चक्कर चक्क्र चखा चटकने चटाई चढ चढकर चढता चढती चढते चढना चढा चढाई चढिए चढिये चढी चढूंगा चढूंगी चढे चढेंगी चढेंगे चढेगा चढेगी चढो चप्पल चमक चमकी
  चमकीला चम्मच चयन चर्चा चल चलकर चलता चलति चलती चलतीं चलते चलतें चलना चलने चलरी चला चलाकर चलिए चली चलीं चलीए चलीये चलूंगा चलूंगी चले चलेगा चलो चलौ चल् चल्ता
  चल्ना चवालीस चहाता चहाते चहिए चहिये चाइ चाच चाचा चाचाजी चाचि चाची चाचीजी चादर चाबी चाभी चाय चायपत्ती चायी चार चारज चारजर चारो चारों चारौं चार्ज चार्जर चार्जर्
  चार्जिंग चार्जेबल चार्ट चालाक चालान चालीस चालु चालू चाह चाहता चाहति चाहती चाहते चाहना चाहनी चाहने चाहा चाहिए चाहिएगा चाहिये चाहियें चाही चाहूं चाहूंगा चाहूंगी
  चाहे चाहें चाहेंगी चाहेंगे चाहेगा चाहेगी चाहो चाहोगी चाहोगे चाह्ता चाह्ते चिंता चिंतित चिकना चिकनी चिकने चिट चिट्ट चिट्ठी चिढ चिढता चिढती चिढते चिढना चिढा
  चिढाइए चिढाइये चिढाऊं चिढाऊंगा चिढाएं चिढाओ चिढाना चिढाया चिढायें चिढी चिढे चिप चिपक चिपकना चिपका चिपकू चिपकेगी चिपचिपा चिप्स चिल चिल्लर चिह्न चीज चीजें चीजों
  चीट चीट् चीनी चुकता चुकती चुकते चुका चुकाई चुकाए चुकाओ चुकाना चुकाया चुकि चुकी चुकीं चुके चुकें चुकौती चुटकुला चुन चुनकर चुनता चुनती चुनते चुनना चुनने चुना
  चुनाव चुनिए चुनिये चुनी चुने चुनें चुनेंगे चुनेगा चुनेगी चुनो चुन् चुप चुप्पी चुभ चुराना चुस्त चूका चूकी चूके चून चूना चूल्हा चेंज चेंज् चेंज्ड चेक चेकअप चेकप
  चेकबुक चेकिंग चेक्क चेट चेतावनी चेन चेनज चेन्ज चैक चैट चैटबॉट चैटिंग चैट् चैन चैनल चैप्टर चोक चोट चौंतीस चौंसठ चौकिदार चौकीदार चौके चौखट चौडा चौडाई चौडी चौडे
  चौथ चौथा चौदह चौबीस चौबीसों चौरानवे चौरासी चौवन चौहत्तर छः छःवां छक्के छठा छठी छठीं छठे छठों छत छतरी छत्तीस छप्पन छब्बीस छलक छलका छह छह् छाए छाछ छाता छाती
  छात्र छात्रवृत्ति छात्रों छिछोरा छिपा छियानवे छियालीस छियासठ छियासी छिलके छिहत्तर छीलते छुट छुटि छुटे छुट्टा छुट्टियां छुट्टी छुट्टे छुपा छूट छूटते छूटा छूटी
  छूटे छूट् छूट्टे छूना छे छेडछाड छेडना छेह छोटा छोटि छोटी छोटे छोट्टी छोड छोडकर छोडता छोडती छोडते छोडना छोडने छोडा छोडिए छोडिये छोडी छोडे छोडें छोडेंगे छोडेगा
  छोडेगी छोडो छोडोगी छोडोगे जंक जंचा जगह जगाह जना जनाब जन्मदिन जब जबकि जबरदस्त जभ जम जमा जमाइए जमाइये जमाई जमाओ जमाता जमाती जमाते जमाना जमाने जमाया जमाव जमाॅ
  जमी जरा जरुरत जरुरी जरूर जरूरजी जरूरत जरूरी जरूुरी जलद जलदि जलदी जलने जलभराव जलवायु जल्द जल्दी जवाब जवाबदार जवाबी जवाब् जश्न जस जहां जा जांंच जांच जांचता
  जांचती जांचते जांचना जांचा जांचिए जांचिये जांची जांचे जांचो जांचोगे जाइए जाइएगा जाइएगी जाइये जाइयो जाईए जाउं जाउंगा जाउंगी जाऊं जाऊंगा जाऊंगी जाए जाएं जाएंगी
  जाएंगे जाएगा जाएगी जाएगे जाओ जाओगी जाओगे जाकर जाग जागकर जागता जागती जागते जागना जागने जागा जागिए जागिये जागी जागीं जागे जागो जाग् जाच जाता जाताॅ जाति जाती
  जातीं जाते जातें जात्रा जादा जानकारि जानकारी जानता जानति जानती जानते जानतें जानना जानने जाना जानिए जानिये जानूं जानूंगा जानूंगी जाने जानें जानेंगे जानेगा
  जानेगी जानेदो जानो जानोगी जानोगे जान्ता जान्ती जाम जाय जायगा जायगी जायिए जाये जायें जायेंगी जायेंगे जायेगा जायेगी जायोगे जारी जाली जावो जि जिए जिक्र जितना
  जितनी जितने जित्ना जिद्दी जिधर जिस जिसका जिसकी जिसके जिसको जिसने जिससे जिसे जिस्को जी जीं जीआईएफ जीएन जीएम जीएल जीएसटी जीजा जीजी जीतना जीता जीती जीते जीना
  जीन्स जीपीएस जीपे जीरा जीसको जुकाम जुट जुड जुडता जुडने जुडा जुराब जुर्माना जुलूस जूठा जूते जेब जेसा जेसी जेसै जेस्चर जैकेट जैसा जैसि जैसी जैसे जैसै जो जोड
  जोडकर जोडता जोडती जोडते जोडना जोडने जोडा जोडिए जोडिये जोडी जोडें जोडेंगे जोडो जोडोगे जोर जौ ज्यादा ज्यादातर झंझट झंडी झट झटके झटकों झडता झपकने झपकी झमाझम
  झल्लाना झाडी झाडू झुंझलाहट झुठ झूट झूठ झूठा झूठी झूठे झूम टंकी टइट टइम टच टचस्क्रीन टप टपक टपकती टपकन टमाटर टर्न टर्म्स टलती टली टहलना टांगखिंचाई टांगने टाइट
  टाइट् टाइप टाइपिंग टाइपो टाइम टाइमिंग टाईट टाईप टाईम टायप टाल टालते टालना टास्क टिकट टिकटिंग टिकवा टिचर टिप टिप्पणी टिफिन टिवी टीका टीक्यू टीचर टीजर टीटीवाईएल
  टीबीएच टीम टीवाई टीवि टीवी टुट टुटा टुट्टा टू टूट टूटता टूटती टूटते टूटना टूटने टूटा टूटी टूटे टूटेंगे टूटेगा टूटेगी टूटोगी टूटोगे टूट् टूथपेस्ट टूल्स टेंशन
  टेकअवे टेककेयर टेक्नीशियन टेक्सचर टेक्सट टेक्सटिंग टेक्स्ट टेक्स्टिंग टेक्स्ट् टेक्स्ट्स टेन्शन टेप टेपिंग टेबल टेम्पर्ड टेम्पलेट टेस्ट टेस्ट् टैक्स टैक्सी
  टैग टैप टैब टैबलेट टैम टैरिफ टॉगल टॉर्च टॉस टोक टोकन टोकरी टोटल टोन टोपी टोलफ्री टोस्ट ट्यूटोरियल ट्यूशन ट्रांजिट ट्रांजैक्शन ट्रांसपोर्टर ट्रांसफर ट्रांस्फर
  ट्राइ ट्राई ट्रान्सफर ट्राय ट्रिप ट्रू ट्रेंडिंग ट्रेन ट्रेनं ट्रेनिंग ट्रेलर ट्रैकिंंग ट्रैकिंग ट्रैकिग ट्रैक्टर ट्रैन ट्रैवलिंग ट्रॉफी ट्रॉली ट्विस्ट ठंड
  ठंडक ठंडा ठंडि ठंडी ठंडे ठण्डा ठण्डी ठहरना ठहरो ठाक ठिक ठिठुरना ठीक ठीकठाक ठीक् ठुकरा डन डबल डबिंग डब्ल्यूटीएफ डर डरावना डस्टबिन डांस डाइमेंशन डाउट डाउन डाक
  डाकिया डाक्टर डाक्टर् डाटा डायग्राम डायल डायलिंग डायलॉग डार्क डाल डालकर डालता डालती डालते डालना डालने डालनें डाला डालिए डालिएगा डालिये डाली डालूं डालूंगा
  डालूंगी डाले डालें डालेंगी डालेंगे डालेगा डालेगी डालो डालोगी डालोगे डाल् डाल्ना डाल्ने डिक्टेशन डिक्लेरेशन डिग्री डिटेल डिटेल् डिटेल्स डिटैल डिनर डिपॉजिट
  डिफॉल्ट डिबा डिब्बा डिब्बी डिब्बे डिब्बें डिब्बों डिलिवर डिलिवरि डिलिवरी डिलीट डिलीटेड डिलीवर डिलीवरी डिलीवर् डिलीवर्ड डिलीवऱी डिले डिलेड डिवाइस डिविडेंड
  डिसकाउंट डिसलाइक डिसेबल डिस्क डिस्कनेक्ट डिस्काउंट डिस्काउन्ट डिस्क्रिप्शन डिस्चार्ज डिस्टर्ब डिस्टर्बेंस डिस्ट्रिब्यूशन डिस्ट्रीब्यूटर डिस्पेंसर डिस्पैच
  डिस्पैचर डिस्पैच्ड डिस्प्ले डीएम डीटेल डीपी डील डुप्लिकेट डुप्लीकेट डू डेंट डेंटेड डेट डेटा डेडलाइन डेढ डेबिट डेबिटेड डेली डेवलपर डेस्क डेस्कटॉप डेस्टिनेशन
  डैड डैडी डैमेज डैमेज्ड डैशबोर्ड डॉक डॉक्टर डॉक्यूमेंट डॉक्यूमेंटेशन डॉक्यूमेंट्री डॉक्स डॉलर डोर डोरबेल ड्युटी ड्यू ड्यूटी ड्राइंग ड्राइव ड्राइवर ड्राईवर
  ड्राफ्ट ड्राफ्टेड ड्रामा ड्रेसिंग ड्रेसिङ ड्रेसिन्ग ड्रॉइंग ड्रॉप ड्रॉपऑफ ढककर ढक्कण ढक्कन ढाइ ढाई ढिली ढीठ ढीला ढीलि ढीली ढीलीं ढूंढ ढूंढता ढूंढती ढूंढते
  ढूंढना ढूंढनी ढूंढने ढूंढा ढूंढिए ढूंढिये ढूंढी ढूंढे ढूंढो ढूढना ढोल ढोलक तंग तंगी तंग् तंज तक तकरार तकिया तकिये तक् तत्काल तत्पर तनख्वाह तनाव तन्ग तपिश
  तफ्तीश तब तबकी तबके तबला तबियत तबीअत तबीयत तभि तभी तभीं तमिल तय तयार तयारी तरकीब तरफ तरफ् तरफ्फ तरबूज तरल तरह तरहा तरह् तरिका तरीका तरीके तल तला तले तल्ला
  तल्ले तल्लें तवे तस तस्वीरें तह ताई ताउ ताऊ ताऊजी ताक ताकि ताजगी ताजा ताजे ताना ताने ताप तापमान ताबडतोड तार तारिख तारीक तारीख तारीखें तारीफ तारे तार् ताला
  तालियां तावू तितलियां तिन तिनों तिरपन तिरसठ तिरानवे तिरासी तिरे तिसरी तिसरे तिहत्तर तीखा तीन तीनं तीनो तीनों तीनौ तीस तीसरा तीसरी तीसरीं तीसरे तीसरें तीसरो
  तीसरों तु तुझे तुने तुम तुमको तुमने तुमसे तुमहारा तुमहारी तुम् तुम्हारा तुम्हारी तुम्हारीं तुम्हारे तुम्हे तुम्है तुरंत तुरत तुरन्त तू तूने तूफान तूफानी तृतीय
  तेईस तेज तेजी तेयार तेरह तेरा तेरि तेरी तेरीं तेरे तेरें तेल तेलुगु तैंतालीस तैंतीस तैय तैयार तैयारी तैयारीं तो तोड तोडता तोडती तोडते तोडना तोडने तोडा तोडिए
  तोडिये तोडी तोडूं तोडूंगा तोडूंगी तोडे तोडें तोडेंगे तोडेगा तोडेगी तोडो तोडोगी तोडोगे तोभी तोहफा तौलिया त्योहार त्यौहार त्रुटि त्वचा थंबनेल थक थककर थका थकाऊ
  थकान थकावट थकी थके थक् थमने थर्मल थर्माकोल थर्मामीटर था थां थाम थामता थामती थामते थामना थामा थामिए थामिये थामी थामूं थामे थामें थामेंगे थामेगा थामेगी थामो
  थामोगी थामोगे थाली थि थिरकने थी थीं थीम थे थें थेंक्स थेरेपी थेे थैंकफुल थैंकयू थैंक्यू थैंक्यूजी थैंक्स थैंक्सजी थैन्क्स थैला थैली थोडा थोडी थोडे थ्रिलर दखल
  दखलंदाजी दफा दफ्तर दब दबता दबा दबाइए दबाइये दबाई दबाऊं दबाए दबाएं दबाएगा दबाएगी दबाओ दबाओगी दबाओगे दबाता दबाती दबाते दबाना दबाने दबाया दबाये दबायें दम दमा दर
  दरज दरद दरवाजा दरवाजे दरवाजें दरवाजेपररखना दरवाजों दरार दर्ज दर्जी दर्द दर्शक दवा दवाई दवाओं दश दशक दशों दस दसवां दसो दसों दसौ दस्त दस्ताने दस्तावेज दस्स दही
  दांत दांतों दांम दाईं दाखिल दाखिला दाढी दादा दादि दादी दादीजी दान दाम दाम् दालान दावत दावात दि दिए दिक्कत दिक्कत् दिख दिखता दिखते दिखने दिखा दिखां दिखाइ
  दिखाइए दिखाइये दिखाई दिखाईए दिखाए दिखाओ दिखाता दिखाती दिखाते दिखाना दिखाया दिखायी दिखि दिखी दिखे दिखेगा दिख्ता दिगी दिजिए दिजिएगा दिजिये दिजियेगा दिदी दिन
  दिनभर दिनांक दिनो दिनों दिन् दिमाक दिमाग दिया दिये दिल दिलचस्पी दिलवा दिलवाना दिलाइए दिलाना दिवाली दिहाडी दी दीं दीए दीख दीखता दीखा दीखी दीखेगा दीजिए दीजिएगा
  दीजिये दीजियेगा दीजियो दीजें दीदी दीन दीये दीलवा दीवार दीवाली दु दुं दुंगा दुंगी दुकान दुकानदार दुखने दुगुना दुनिया दुपट्टा दुपहर दुपहरिया दुपहरों दुबरा
  दुबारा दुर दुर्घटना दुसरा दुसरी दुसरे दू दूं दूंगा दूंगी दूज दूजा दूजी दूजे दूध दूबार दूबारा दूर दूरस्थ दूरी दूसर दूसरा दूसरी दूसरीं दूसरे दूसरें दूसरो दूसरों
  दृश्य दॅ दे दें देंगी देंगे देंगें देकर देख देखकर देखता देखति देखती देखते देखना देखनी देखने देखभाल देखा देखि देखिए देखिएगा देखिये देखी देखीं देखीए देखूं
  देखूंगा देखूंगी देखे देखें देखेंगे देखेगे देखेगें देखो देखोगी देखोगे देखौ देख् देख्कर देख्ता देख्ते देगा देगी देगे देटा देता देति देती देते देना देनाा देनी
  देने देनें देय देर देरी देरीसेमिला देवनागरी देवर देश दैनिक दो दों दोंनों दोगी दोगुना दोगुनी दोगे दोगें दोदफा दोनो दोनों दोनौं दोपहर दोपहरिया दोपहरियो
  दोपहरियों दोपहरी दोपहरो दोपहरों दोबरा दोबार दोबारा दोमर्तबा दोरान दोश्त दोस्त दोस्तजी दोस्ती दोस्तो दोस्तों दोस्तौं दोस्त् दोहरा दोो दौ दौड दौडकर दौडता दौडती
  दौडते दौडना दौडा दौडिए दौडिये दौडी दौडे दौडो दौरान दौरान् द्वारा धडकन धडका धन धनिया धन्यवाद धन्यवादजी धारी धार्मिक धिक्कार धिमी धिरे धीमा धीमि धीमी धीमे धीरे
  धुंध धुंधला धुआं धुन धुनें धुप धुल धुलाई धूंप धूप धूम्रपान धूल धैर्य धो धोकर धोकर् धोका धोकेर धोखा धोते धोना धोने ध्यान नंबर नइ नइया नई नउ नए नऐ नकद नकदि नकदी
  नकल नकली नक्शा नगद नजदिक नजदीक नजर नजारे नतीजा ननद नन्हे नब्बे नम नमक नमकीन नमस्कार नमस्ते नमस्तेजी नमाक नमि नमी नम्बर नया नये नरम नरस नराज नर्स नल नव
  नवरात्रि नवासी नवीनतम नहाने नहि नही नहीं नहींजी ना नां नांम नाइट नाइस नाकाम नागरिक नाच नाजुक नाट नाटक नाणि नातिन नाती नाना नानि नानी नानीजी नाप नापना नापसंद
  नापा नाम नामंजूर नामुमकिन नामोनिशान नाम् नारंगी नाराज नालायक नाली नाश्ते नि निंद निकम्म निकम्मा निकल निकलकर निकलता निकलती निकलते निकलतें निकलना निकलने निकलवा
  निकला निकली निकलूंगा निकले निकलें निकलो निकल्ते निकल्ला निकाल निकालकर निकालता निकालती निकालते निकालना निकालनी निकालने निकालनें निकाला निकालिए निकालिये निकाली
  निकाले निकालेंगे निकालेगा निकालेगी निकालो निकालोगी निकालोगे निकाल् निकासी निक्लो निखरेगा निगरानी निचे निजता निन्यानवे निपटा निपटाऊं निपटाऊंगी निबंध निभा निभाओ
  निभाने निमंत्रण नियम नियमों नियाम निराशाजनक निर्देश निर्देशक निर्माता निवेदन निवेश निश्चित नी नींद नींदू नींबू नीकल नीकलते नीकलना नीकला नीकली नीकलो नीकाल
  नीकालकर नीकालने नीचा नीचे नीचें नीन्द नीली नीाइस नुकसान नुकसानदेह नुस्खा नूडल्स नून ने नेक्सट नेक्स्ट नेट नेटवर्क नेता नेबर नेवर नेविगेट नेविगेशन नॉट
  नॉटआउटफॉरडिलीवरी नॉप नॉर्मल नॉर्मली नो नोकझोंक नोजल नोट नोटस नोटिफ नोटिफिकेशन नोटिफिकेशन्स नोटिफिकेसन नोटिस नोटेड नोटों नोट्ज नोट्स नौ नौकरानी नौकरी नौवां
  नौवीं नौवे न्याय न्यूनतम न्योते पंखा पंगा पंच पंचानवे पंद्रह पकड पकडता पकडती पकडते पकडना पकडने पकडा पकडिए पकडिये पकडी पकडे पकडें पकडेंगे पकडेगा पकडेगी पकडो
  पकडोगी पकडोगे पका पकाते पकाना पकी पकौडा पकौडे पक्का पक्कि पक्की पक्के पखवाडा पगार पचपन पचहत्तर पचाश पचास पचासवां पचासवीं पचासवे पचासी पचासो पचासों पचास्
  पच्चीस पटकथा पटर पटाखा पटाखे पट्टी पड पडता पडती पडते पडना पडने पडा पडी पडूंगा पडे पडेंगे पडेगा पडेगी पडोस पडोसन पडोसियों पडोसी पडोसीकोदेना पढ पढना पढने पढा
  पढाई पढी पढूंगी पतनी पतला पतली पतले पता पति पती पते पतें पत्ता पत्ते पत्तों पत्नि पत्नी पत्रकार पनीर पन्खा पपीता पया पर परंतु परंपरा परखने परछाईं परत परफेक्ट
  परफॉर्मेंस परमिशन परसना परसेंट परसो परसों परसौ पराठा पराठे परिचित परिणाम परिभाषा परिवहन परिवार परीक्षक परीक्षा परीवार परेशर परेशान परेशानी परेशान् परेसान
  परेसानी पर् पर्चा पर्ची पर्दा पर्याप्त पर्यावरण पर्स पर्सन पर्सनल पऱ पल पलट पलटा पलभर पलान पल्स पसंद पसंदीदा पसंद् पसन्द पसीना पहचान पहचानपत्र पहचानेंगे पहनकर
  पहनाएंगे पहने पहरेदार पहला पहली पहलीं पहले पहलेे पहलो पहलों पहाट पहाड पहिली पहुंच पहुंचकर पहुंचता पहुंचती पहुंचते पहुंचना पहुंचने पहुंचा पहुंचाइए पहुंचाना
  पहुंचाने पहुंचाया पहुंचिए पहुंची पहुंचूं पहुंचूंगा पहुंचूंगी पहुंचे पहुंचेंगी पहुंचेंगे पहुंचेगा पहुंचेगी पहुंचो पहुच पहुचा पहुची पहुचे पहेल पहेली पहेले पा
  पांच पांचवां पांचो पांचों पाइए पाइप पाई पाउंड पाउडर पाऊं पाऊंगा पाऊंगी पाए पाएं पाएंगी पाएंगे पाएगा पाएगी पाओ पाओगी पाओगे पागल पागी पाच पाचं पाठ पाठ्यक्रम
  पाडकास्ट पाता पाति पाती पातीं पाते पातें पात्ती पाना पानी पाने पानें पाप पापड पापा पापाजी पाप्पा पायगा पाया पायां पायि पायी पाये पायें पायेंगी पायेंगे पायेगा
  पायेगी पायोगे पार पारिवारिक पार्ट पार्टियल पार्टी पार्सल पार्सल्स पालक पाली पावर पावरप्ले पासकी पासकोड पासबुक पासवर्ड पास्ता पि पिंग पिंच पिकअप पिछला पिछली
  पिछले पिछे पिता पिताजी पिन पिनकोड पिना पियारे पियो पिसी पिस्ता पी पीं पीऊंगा पीऊंगी पीएनजी पीएफपी पीएम पीएलएस पीएलजेड पीओडी पीकर पीछा पीछे पीछें पीजिए पीजिये
  पीडीएफ पीता पीती पीते पीन पीना पीने पीय पीया पीरियड पुछ पुछते पुछना पुछा पुछ् पुनः पुरा पुरान पुराना पुरानि पुरानी पुरानीं पुराने पुरे पुलाऊ पुलाओ पुलाव
  पुलाव् पुलिया पुष्टि पुस्तक पुुरा पूंजी पूछ पूछता पूछती पूछते पूछतें पूछना पूछने पूछा पूछिए पूछिये पूछी पूछूं पूछूंगा पूछूंगी पूछे पूछें पूछेंगी पूछेंगे
  पूछेगा पूछेगी पूछो पूछोगी पूछोगे पूछ् पूरा पूराना पूरानी पूरी पूरे पूर्ण पूर्वानुमान पूर्वाह्न पॅकेज पॅकेट पे पेंट पेंटिंग पेंडिंग पेंशन पेंसिल पेक पेचकस पेज
  पेज्ज पेटी पेटीएम पेड पेन पेपर पेपरलेस पेपर् पेमंट पेमेंट पेमेन्ट पेयर पेयरिंग पेर पेसा पेसे पेस्ट पेहली पै पैंट पैंतालीस पैंतीस पैंसठ पैक पैकट पैकिंग पैकेज
  पैकेज् पैकेट पैकेट् पैक्ड पैच पैटर्न पैडिंग पैनल पैर पैरों पैशा पैसा पैसे पैसें पैसेज पैहला पॉइंट्स पॉज पॉडकास्ट पॉडकास्ट् पॉपअप पॉपकॉर्न पॉलिसी पॉसिबल पोंछने
  पोछा पोटली पोता पोती पोर्टल पोर्ट्रेट पोषक पोस्टपोन पोस्टबॉक्स पोस्टमैन पोस्टर पोस्टल पौधा पौधे पौधों पौने प्याज प्यार प्यारे प्यारें प्यास प्रक्रिया प्रणाम
  प्रति प्रतिक्रिया प्रतिनिधि प्रतिनिधी प्रतिनीधि प्रतिशत प्रथम प्रदर्शन प्रमाणपत्र प्रमोकोड प्रमोशन प्रमोशनल प्रयास प्रयोग प्रशिक्षण प्रश्नपत्र प्रसाद प्रस्तुत
  प्रस्थान प्राइवेसी प्राइस प्राईस प्रात प्रातः प्राप्त प्राप्तकर्ता प्रायोरिटी प्रिंट प्रिंटआउट प्रिंटर प्रिंसिपल प्रिय प्रिस्क्रिप्शन प्रीपेड प्रीमियम प्रूफ
  प्रेजेंटेशन प्रेडिक्शन प्रेफर्ड प्रेशर प्रेशर् प्रेषक प्रैक्टिकल प्रॉब्लम प्रॉमिस्ड प्रोग्राम प्रोजेक्ट प्रोजेक्टर प्रोटीन प्रोडक्ट प्रोफाइल प्रोमो प्रोसेस
  प्रोसेसर प्रोसेसिंग प्लंजर प्लंबर प्लग प्लान प्लानिंग प्लान् प्लास्टर प्लिज प्लीज प्लेट प्लेन प्लेलिस्ट प्लेसमेंट फंड फंडिंग फंस फंसता फंसती फंसते फंसना फंसने
  फंसा फंसिए फंसिये फंसी फंसे फंसो फजीहत फटना फटा फटाफट फन फनी फन्सा फरश फरी फरेबी फर्श फलाहार फस फसल फाइन फाइनल फाइनली फाइनाल फाइनेंशियल फाइनेंस फाइबर फाइल
  फाइलें फाइल्स फाईनल फायदे फालतू फालतूपन फास्ट फास्टेस्ट फिंगर फिक्स फिजिक्स फिट फिटिंग फिटिंग् फिट्टिंग फिडबैक फिर फिरी फिर् फिलम फिलर फिलहाल फिल्म फिल्मी
  फिल्म् फिसलन फीका फीके फीटिंग फीड फीडबाक फीडबेक फीडबैक फीर फीलिंग फील्डिंग फीस फुर्तीला फुर्तीली फुर्तीले फुर्सत फुल फुलझडी फुल्के फुहारों फूटा फूफा फूलती
  फूलते फूलने फूलों फेंक फेंकता फेंकती फेंकते फेंकना फेंकने फेंका फेंकिए फेंकिये फेंकी फेंके फेंकेंगे फेंकेगा फेंकेगी फेंको फेंकोगी फेंकोगे फेंक् फेंटते फेक
  फेयर फेरे फेल फेल्ड फेसला फैक्स फैन फैमिली फैल फैले फैसला फैसले फॉन्ट फॉरवर्ड फॉरवर्डिंग फॉरवर्डेड फॉर्म फॉर्मूला फॉलो फॉलोअप फोकस फोटू फोटो फोडकर फोन फोनपे
  फोम फोल्डर फौरन फ्रि फ्रिज फ्री फ्रीज फ्रेंचाइज फ्रेंड फ्रेश फ्रैजाइल फ्रॉक फ्रॉड फ्रोजन फ्लश फ्लेवर फ्लैश फ्लॉप फ्लोट फ्लोर फ्लोर् फ्लोर्स फ्लौर बंगाली बंद
  बंदा बंदी बंदे बंधन बंधवाई बकचोदी बकवास बकवासिया बकाया बकायादार बक्से बग बगल बगैर बचची बचत बचना बचा बचां बचाइए बचाइये बचाई बचाऊं बचाए बचाओ बचाकर बचाता बचाती
  बचाते बचाना बचाने बचाया बचि बची बचीं बचे बचों बच्चा बच्चि बच्ची बच्चे बच्चें बच्चो बच्चों बच्चौं बच्छा बछी बज बजट बजट् बजता बजते बजतें बजा बजाए बजाकर बजाना
  बजाय बजाये बजे बजेे बज्ज बट बटण बटन बटर बटाना बटुआ बट्न बडा बडी बडे बढ बढकर बढते बढने बढा बढाइए बढाओ बढाकर बढिया बढी बढो बत बतना बता बताइ बताइए बताइएगा बताइये
  बताइयेगा बताई बताईए बताऊं बताऊंगा बताऊंगी बताए बताएं बताएंगी बताएंगे बताएगा बताएगी बताओ बताओगी बताओगे बताणा बताता बताती बताते बताना बताने बताय बताया बतायी
  बताये बतायें बतायेंगी बतायेंगे बताव बतावोगे बत्तीस बदतमीज बददिमाग बदन बदबू बदल बदलकर बदलणे बदलता बदलती बदलते बदलना बदलनी बदलने बदलनें बदलवा बदला बदलाव बदली
  बदलूं बदलूंगा बदलूंगी बदले बदलेंगी बदलेंगे बदलो बदलोगे बदल् बदल्कर बद्लने बद्ला बद्ले बधाई बन बनं बनटे बनता बनति बनती बनते बनना बनने बनवा बनवाइए बनवाइये बनवाओ
  बनवाना बना बनाइए बनाइये बनाई बनाईं बनाऊं बनाऊंगा बनाऊंगी बनाए बनाएंगे बनाएगा बनाएगी बनाओ बनाओगी बनाओगे बनाकर बनाता बनाती बनाते बनातें बनाना बनानी बनाने बनाया
  बनायां बनायाॅ बनायी बनाये बनिए बनिएगा बनिये बनियेगा बनी बनूं बनूंगा बनूंगी बने बनें बनेंगी बनेंगे बनेगा बनेगि बनेगी बनै बनो बनोगी बनोगे बन्ता बन्ती बन्ते बन्द
  बन्ना बबल बयालीस बयासी बरतन बरसते बरसात बरसी बराबर बरेक बर्तन बर्त्तन बर्फ बल्क बल्ब बल्ला बल्लेबाज बल्लेबाजी बवाल बस बस् बस्स बहण बहत्तर बहन बहनजी बहना बहस
  बहाना बहार् बहुत बहुत् बहूत बहोत बांट बांटकर बांटते बांटने बांटी बांधकर बांसुरी बाइक बाई बाईं बाईस बाकि बाकी बाक्स बाजार बाजी बाट बाढ बात बातचीत बाताओ बातें
  बातों बात् बात्त बाथरूम बाद बादलो बादलों बादलौं बादाम बाद् बानवे बाप बापरे बाय बायजी बायबाय बायोलॉजी बार बारकोड बारह बारहवां बारहवीं बारहवे बारात बारिश बारिस
  बारी बारीश बारे बालक बालकनी बालटि बालिका बाल्टी बावन बास बासठ बाहर बाहरी बाहर् बाहाना बाहार बिक्री बिखर बिखरे बिखेर बिगड बिगडी बिगडेगा बिगाड बिच बिछाना बिजलि
  बिजली बिजी बिना बिबी बिरयानी बिल बिलकुल बिलकूल बिलिंग बिल् बिल्कल बिल्कुल बिवी बिस बिस्तर बीआरबी बीच बीच् बीज बीट बीटा बीत बीता बीन्स बीप बीबी बीमा बीमारी बील
  बीवी बीस बीसवां बीसवीं बीसवे बीसो बीसों बुंद बुआ बुक बुकमार्क बुकिंग बुक्ड बुखार बुझा बुझी बुद्धवार बुधवार बुधवार् बुरा बुरी बुरे बुरें बुलवा बुला बुलाएं
  बुलाओगे बुलाना बुल्की बुल्ला बूंद बूंदाबांदी बूंदें बूआ बूट बून्द बूरि बूरे बूला बूस्टर बेंच बेइज्जत बेइज्जती बेकार बेकारपन बेकिंग बेच बेचता बेचति बेचती बेचते
  बेचतें बेचना बेचा बेचिए बेचिएगा बेचिये बेचियेगा बेची बेचूं बेचूंगा बेचूंगी बेचे बेचेंगी बेचेंगे बेचैन बेचो बेचोगी बेचोगे बेच् बेच्ता बेटरी बेटा बेटि बेटी बेटॅ
  बेटे बेटें बेठ बेठकर बेठना बेठा बेठी बेठे बेड बेतुका बेयरिंग बेरोजगारी बेवकूफ बेसन बेसमेंट बेसिक बेस्ट बेहतर बेहतरीन बेहद बेहाल बेह्तर बैंक बैंकिंग बैकअप
  बैकग्राउंड बैकस्पेस बैग बैच बैज बैटर बैटरी बैठ बैठक बैठकर बैठता बैठती बैठते बैठना बैठा बैठि बैठिए बैठिये बैठी बैठीं बैठे बैठें बैठेगा बैठो बैठ् बैठ्ना बैथी
  बैलेंस बॉक्स बॉट बॉय बॉस बोक्स बोटल बोतल बोतलें बोतल् बोत्ल बोनस बोय बोर बोरियत बोर्डिंग बोल बोलता बोलति बोलती बोलते बोलतें बोलना बोलने बोला बोलि बोलिए बोलिये
  बोली बोलीं बोलूं बोलूंगा बोलूंगी बोले बोलें बोलेंगी बोलेंगे बोलेंगें बोलेंगै बोलेगा बोलेगी बोलै बोलो बोलोगी बोलोगे बोलौ बोल्ट बोल्ता बोल्ती बोल्ते बोल्ना
  बौछार बौछारें ब्याज ब्याह ब्रंच ब्रदर ब्रश ब्रांच ब्राइटनेस ब्राउज ब्राउजर ब्रीफिंग ब्रेक ब्रेकिंग ब्रेक् ब्रेड ब्रॉडकास्ट ब्रॉडबैंड ब्रो ब्लूटूथ ब्लॉकर ब्लॉग
  भइया भई भईया भगवान भटक भटकना भटका भडकाना भत्ता भयानक भय्या भर भरकर भरते भरना भरनी भरने भरा भरी भरूंगी भरे भरोसा भरोसेमंद भर् भर्ती भऱ भला भविष्य भाइ भाई भाईजी
  भाए भाग भागते भागदौड भागो भाग्य भाडा भाता भाती भाते भाप भाभी भाय भाया भायी भार भारि भारी भाव भाषण भाषा भि भिंडी भिगो भिगौ भिजवा भिजवाई भिजवाए भिजवाएंगे
  भिजवाएगा भिजवाएगी भिजवाना भिजवाया भिजवाये भिजवायेंगे भितर भित्तर भिनसारे भी भीं भीगना भीगो भीड भीतर भुख भुगतान भुना भुल भुलना भूक भूख भूगोल भूल भूलं भूलकर
  भूलता भूलती भूलते भूलना भूलिए भूलिये भूलो भूल् भेंटना भेज भेजकर भेजता भेजति भेजती भेजतीं भेजते भेजना भेजने भेजवा भेजा भेजि भेजिए भेजिये भेजियो भेजी भेजीं
  भेजीए भेजूं भेजूंगा भेजूंगी भेजे भेजें भेजेंगी भेजेंगे भेजेंगें भेजेगा भेजेगी भेजै भेजो भेजोगी भेजोगे भेजोगै भेजौ भैजो भैया भोजपुरी भोर मंगलवार मंगलसूत्र
  मंगळवार मंगवा मंगवाई मंगवाए मंगवाओ मंगवाना मंगवानी मंगवाय मंगवाया मंगा मंगाई मंगाए मंगाओ मंगाना मंगाय मंगाया मंजिल मंजिलों मंजील मंजूर मंजूरी मंत्री मंथली मइ
  मकई मकां मकाण मकान मक्कार मगर मगर् मचाया मच्छर मजदूरी मजबूत मजबूरी मजा मजाक मजेदार मटन मटर मण मणिपुरी मत मतदाता मतदान मतपत्र मतलब मतलबी मतली मदत मदद मददगार
  मदद् मधुमेह मध्यरात्रि मध्यान्ह मध्याह्न मन मनपसंद मना मनां मन् ममा ममी मम्मा मम्मि मम्मी मरजी मरद मरमत मरम्त मरम्मत मरम्मत् मरहम मराठी मर्जी मर्तबा मर्द
  मलयालम मशगूल मशरूम मशीन मसरूफ मसाले मसूडा मस्त महंगा महंगाई महंगापन महंगी महंगे महक महसुस महसूस महिने महिला महीना महीने महीनें महीनेभर महीनों महोदय महोदया मा
  मां मांं मांग मांगकर मांगता मांगती मांगते मांगना मांगने मांगा मांगिए मांगी मांगूं मांगूंगा मांगूंगी मांगें मांगेंगे मांगो माइक माइक्रोफोन माता माताजी मात्र
  मात्रा मानकर मानता मानती मानते मानना मानव मानसून माना मानां मानिए मानिये मानी मानु मानो मानौ मान्य माप मापना माफ माफी माफ् मामला मामा मामाजी मामि मामी मामीं
  मामीजी मायबैड मारे मारेंगे मार्कर मार्केट मार्केटप्लेस मार्केटिंग मार्केटिग मार्केटींग मार्क्स मार्जिन माल मालिक माली मालुम मालूम मालूम् मास मासिक मास्क माहौल
  मिक्सर मिटाएं मिटिंग मिटींग मिट्टी मिठाई मिनट मिनटों मिनिट मिनिट्स मिनिमम मिर्च मिल मिलकर मिलता मिलति मिलती मिलते मिलना मिलने मिलनें मिलवा मिलवाइए मिलवाएंगे
  मिलवाना मिलवाया मिला मिलाइए मिलाइये मिलाईए मिलाए मिलाएं मिलाओ मिलाकर मिलाता मिलाती मिलाते मिलाना मिलाया मिलिए मिली मिलूं मिलूंगा मिलूंगी मिले मिलें मिलेंगी
  मिलेंगे मिलेंगें मिलेगा मिलेगी मिलेगे मिलो मिलोगी मिलोगे मिल् मिल्टी मिल्ता मिल्ते मिल्ल मिल्ला मिस मिसमैच मिसिंग मिसेज मिस्टर मिस्ड मिस्त्री मिस्स मीटर
  मीटिंग मीठा मीठी मीठे मीडियम मीडिया मीनट मीम मील मीलता मीलती मीलते मीलना मीलने मीला मीलें मीलेंगे मीस मुकदमा मुकर मुकाबला मुजे मुझकु मुझको मुझसे मुझसें मुझे
  मुड मुडकर मुडती मुडते मुडना मुडा मुडिए मुद्दत मुद्दा मुद्रा मुनाफा मुफ्त मुमकिन मुमकिन् मुमकीन मुम्किन मुलाकात मुलाकाती मुलायम मुशकिल मुश्किल मुश्कील मुसीबत
  मुस्कुरा मूड मूर्ख मूलधन मूल्य मूल्यांकन मूवमेंट मूविंग मे में मेंं मेंबरशिप मेंशन मेच मेज मेडिकल मेडिसिन मेन्यू मेमोरी मेरा मेरिट मेरी मेरीं मेरे मेरेको मेल
  मेसेज मेसेजिंग मेसेजेस मेहंदी मेहनत मेहमान मेहमानों मेहरबानी मै मैं मैंं मैंने मैकेनिक मैक्सिमम मैग्निफायर मैच मैचिंग मैच् मैडम मैथ्स मैदा मैनिफेस्ट मैनुअल
  मैने मैनें मैनेजर मैनेे मैम मैल मैला मैसेंजर मैसेज मैसेजिंग मैसेजींग मैसेजेस मैसेज् मॉडेम मॉर्निंग मोजे मोटर मोटा मोटे मोड मोडों मोबाइल मोबाईल मोबिल मोलभाव
  मोसम मोसी मोहलत मोहल्ला मौका मौज मौजूद मौजूदा मौशि मौसम मौसम् मौसा मौसी म्म म्यूजिक म्यूट यदि यस यससर यह यहा यहां यहांपर यहांसे यहीं या यातायात यात्रा यात्री
  याद याददाश्त यादें याद् याद्द यार यार् यू यूज यूजर यूपीआई ये येस योजना रंगिन रंगीन रंगोली रइट रक रकना रकम रकम् रक्त रक्षा रख रखकर रखता रखति रखती रखते रखना
  रखनि रखनी रखने रखनें रखवा रखवाएं रखवाओ रखवाना रखवाया रखा रखि रखिए रखिएगा रखिये रखियेगा रखी रखीए रखीएगा रखू रखूं रखूंगा रखूंगी रखे रखें रखेंगा रखेंगी रखेंगे
  रखेंगें रखेगा रखेगी रखै रखो रखोगी रखोगे रख् रख्कर रख्ता रख्ती रख्ना रजिस्टर रजिस्टर्ड रजिस्ट्रेशन रटा रद रदद रद्द रद्दी रद्दीकरण रन रन्गीन रफ रफ्तार रवाणा
  रवाना रविबार रविवार रवीवार रसीद रसोइया रस्ता रस्म रह रहकर रहत रहता रहति रहती रहते रहतें रहना रहने रहा रहि रहिए रहिये रही रहीं रहीए रहुंगी रहूं रहूंगा रहूंगि
  रहूंगी रहे रहें रहेंगी रहेंगे रहेंगें रहेगा रहेगि रहेगी रहेगीं रहेगे रहो रहोगी रहोगे रह् रह्ती रह्ना रह्ने रांग राइट राइड राइडर राईट राउटर राखियां राजनीति
  राजस्थानी राज्य रात रातभर रातभऱ रातो रातों रातौं रात् रात्त रात्रि रात्री रामराम राशन रासता रास्ता रास्ते राह राहत् राहा रिंगटोन रिअल रिएक्शन रिकवरी
  रिकॉर्डिंग रिक्त रिक्विसट रिक्वेस्ट रिक्वेस्टेड रिक्वेस्ट् रिक्वेस्ट्ट रिचार्ज रिजल्ट रिजेक्ट रिजेक्शन रिटरन रिटर्न रिटर्नेड रिटर्न् रिदम रिपिकअप रिपीट रिपेयर
  रिपैक रिपैकिंग रिपोट रिपोर्ट रिपोर्टिंग रिपोर्टेड रिपोर्ट् रिप्लाई रिप्लेसमेंट रिप्लेस्ड रिफंड रिफंडेड रिफंडेबल रिफण्ड रिफ्यूज रिफ्यूज्ड रिफ्रेश रिफ्रैश
  रिमाइंड रिमाइंडर रिमाइण्डर रिमार्क रिमार्क्स रिमूव रियल रियलिटी रियली रियाल रिलीज रिलैक्स रिवर्स रिवर्सल रिवाज रिविजन रिवु रिवॉर्ड रिव्यु रिव्यू रिश्ता
  रिश्तेदार रिश्तेदारों रिसा रिसाव रिसिव रिसिवर रिसीप्ट रिसीव रिसीवर रिसीविंग रिसीवेर रिसीव्ड रिसेट रिसेप्शनिस्ट रिस्की रिस्केड्यूल रिस्टार्ट रिस्टोर रिहर्सल
  रीअटेम्प्ट रीऑर्डर रीकनेक्ट रीकन्सिडर रीकलेक्ट रीकॉल रीक्वेस्ट रीच रीचार्ज रीच्ड रीटर्न रीट्राई रीड रीडर रीडायरेक्ट रीडिंग रीति रीथिंक रीपीट रीपैक्ड रीपोस्ट
  रीप्लाई रीफंड रीफ्रेश रीबुक रीबुकिंग रीमाइंडर रीमिक्स रीयल रीरन रीरूट रीरूटेड रील रीलोड रीशिप रीशेड्यूल रीसायकल रीसील्ड रीसेंड रीसेट रीस्टारट रीस्टार्ट
  रीस्टोर रुक रुककर रुकता रुकती रुकते रुकना रुकने रुका रुकावट रुकिए रुकिये रुकी रुकूं रुकूंगा रुकूंगी रुके रुकें रुकेंगे रुकेगा रुकेगी रुको रुकोगी रुकोगे रुक्
  रुपए रुपया रुपये रुपियों रूक रूकता रूका रूकी रूट रूटमैप रूटिंग रूटीन रे रें रेजोल्यूशन रेट रेटिंग रेडि रेडी रेनकोट रेफरेंस रेय रेल रेलिंग रेसिपी रेस्पॉन्ड
  रेस्पॉन्स रै रैंक रैट रैपर रैपिंग रैम रॉन्ग रो रोक रोककर रोकड रोकता रोकती रोकते रोकना रोकनी रोका रोकिए रोकिये रोकी रोकीए रोकूं रोके रोकें रोकेंगे रोको रोक्
  रोख रोज रोजगार रोजाना रोटियां रोटी रोटेशन रोड रोना रोमांच रोमिंग रोल रोस्टर रौक लंच लंच् लंबा लंबाई लंबि लंबित लंबी लंबे लक्षण लग लगता लगति लगती लगते लगतें
  लगना लगने लगभग लगवा लगवाने लगा लगाइए लगाओगे लगाकर लगातार लगाते लगाना लगानी लगाने लगाया लगि लगी लगीं लगे लगें लगेंगे लगेगा लगेगी लगेज लग्ता लग्ती लग्ने लडका
  लडके लडकों लना लन्च लपेटने लपेटा लफंगा लफडा लम्बि लम्बी लम्हा लहंगे लहसुन लहसून ला लां लाइ लाइए लाइक लाइट लाइटिंग लाइट् लाइन लाइब लाइया लाइये लाइव लाइसेंस लाई
  लाईए लाईट लाईव लाऊं लाऊंगा लाऊंगी लाए लाएं लाएंगी लाएंगे लाएगा लाएगी लाओ लाकर लागत लागिन लागू लाजवाब लाजिमी लाता लाती लाते लाना लाने लापता लाभ लायक लाया लायी
  लाये लायेंगे लार्ज लाव लास्ट लि लिंक लिंक् लिए लिकेज लिक्विड लिख लिखकर लिखता लिखती लिखते लिखना लिखने लिखा लिखावट लिखि लिखिए लिखिये लिखी लिखीं लिखूं लिखूंगा
  लिखूंगी लिखे लिखें लिखेंगी लिखेंगे लिखो लिखोगी लिखोगे लिख् लिगी लिजिए लिजिये लिते लिना लिने लिन्क लिफट लिफाफा लिफ्ट लिफ्ट् लिमिट लिया लिये लिरिक्स लिष्ट लिस्ट
  लिस्टिंग लिस्ट् ली लीं लींक लीकेज लीक्ड लीख लीखी लीजिए लीजिएगा लीजिये लीजीये लीने लीया लुंगी लुच्चा लू लूं लूंगा लूंगि लूंगी ले लें लेंगी लेंगे लेंगें लेंस
  लेकर लेकर् लेकिन लेकीन लेक्चर लेखक लेगा लेगी लेगे लेगें लेजर लेट लेटना लेटरबॉक्स लेटेस्ट लेट् लेत लेता लेती लेते लेतें लेनदेन लेना लेनाा लेने लेफट लेफ्ट
  लेफ्ट् लेबल लेवल लेवेल लैंडमार्क लैंडलाइन लैंडस्केप लैग लैट लैपटॉप लॉक लॉकर लॉक्ड लॉग लॉगआउट लॉगइन लॉगबुक लॉगिन लॉजिस्टिक लॉन्चर लॉबी लॉयल्टी लॉस लोकतंत्र
  लोकल लोकेशन लोकेसन लोकैशन लोग लोगिन लोगी लोगे लोगें लोगो लोगों लोगोंं लोगौं लोट लोटपोट लोटा लोटाने लोड लोन लोल लोल्ज लोहडी लौकी लौट लौटकर लौटता लौटती लौटते
  लौटना लौटने लौटा लौटाओ लौटाना लौटाने लौटिए लौटिये लौटी लौटूंगा लौटूंगी लौटे लौटेंगी लौटेंगे लौटेगा लौटेगी लौटो लौट् वकत वक्त वक्त् वजन वजह वज्ह वयस्त वरना
  वर्क वर्कफ्लो वर्जन वर्णमाला वर्तनी वर्तमान वर्ना वर्शन वर्ष वसा वसूली वस्तु वह वहा वहां वहि वहिं वही वहीं वा वाइफ वाइब्रेट वाइब्रेशन वाईफाई वाउचर वाओ वाकई
  वाक्य वादक वादा वाद्य वाधा वापस वापसि वापसी वापस्स वापिस वायरल वायरलेस वायरस वायरिंग वारंटी वार्ड वार्षिक वाला वाली वाले वालें वालों वाल्व वाव वास्तविक वास्ते
  वाह वाहन वाहवाही वाहियात विंग विंडो विकल्प विकेंड विकेट विक्रेता विजिट विजेट विज्ञापन विटामिन विडियो वित्त विदड्रॉल विदाई विद्यार्थी विधानसभा विनम्रता विपक्ष
  विफलता विभाग विलंब विवरण विवरन विवर्ण विवाद विशेष विशेषज्ञ विश्लेषण विषय वीकएंड वीकेंड वीकेन्ड वीडिओ वीडियो वीडीयो वीपीएन वे वेज वेट वेटर वेटेड वेतन वेबसाइट
  वेबसीरीज वेबिल वेरिफाइ वेरिफाइड वेरिफाई वेरिफिकेशन वेल वेसा वैकल्पिक वैकेंसी वैन वैरिएंट वैलिड वैलिडिटी वैल्यू वैसा वैसी वैसे वॉइस वॉक वॉचमैन वॉलपेपर वॉलेट
  वॉल्यूम वॉव वॉशर वो वोट व्यंग्य व्यंजन व्यक्ति व्यक्तिगत व्यय व्यवधान व्यवस्ता व्यवस्था व्यसत व्यस्त व्याकरण व्रत व्हाइटबोर्ड शख्स शख्सियत शटडाउन शनिबार
  शनिवार शनीवार शब्द शब्दकोश शब्दों शर्ट शर्मनाक शर्माकर शहद शहर शहर् शहेर शांंत शांत शाइद शादि शादी शानदार शान्त शान्दार शाबाश शाम शामिल शामील शामों शाम् शायद
  शायद् शार्पनर शावर शिकायत शिकायात शिकायात् शिप शिपमेंट शिपिंग शिफ्ट शिष्टाचार शीट शीर्षक शुकवार शुक्रवार शुक्रिया शुक्रीया शुगर शुभकामना शुरु शुरुआत शुरू शुलक
  शुल्क शूक्रवार शून्य शेअर शेडुल शेड्युल शेड्यूल शेयर शेयरिंग शेयर् शेल्फ शैम्पू शॉ शॉप शॉर्टकट शो शोहर शौ शौक शौहर श्रीमान संकेत संक्रमण संक्रमित संग संझा
  संडे संतरा संतुष्ट संतोषजनक संदर्भ संदिग्ध संदेश संपरक संपर्क संपादन संपादित संभल संभल् संभळ संभव संभवतः संभाल संभालकर संभालने संभालेगा संवाद संसद संस्कृत सक
  सकता सकती सकते सकना सकने सका सकि सकी सकूं सकूंगा सकूंगी सकूल सके सकें सकेंगी सकेंगे सकेंगें सकेगा सकेगी सकेगे सकेगें सको सकोगी सकोगे सक्ता सक्ती सक्ते सक्सेस
  सख्त सगाई सच सचमुच सचमें सच् सच्च सच्चा सच्ची सच्चे सजा सजावट सजेस्ट सडक सडकें सडसठ सतश्रीअकाल सतहत्तर सता सताइए सताइये सताऊं सताऊंगा सताऊंगी सताएं सताओ सताता
  सताती सताते सताना सताया सतायें सत्तर सत्ता सत्ताईस सत्तानवे सत्तावन सत्तासी सत्यानाश सत्यापन सत्रह सदसय सदस्य सदी सदेश सनस्क्रीन सन्देश सपोट सपोर्ट सपोर्ट्
  सप्ताह सप्लाई सप्लायर सफर सफल सफाईवाला सब सबका सबकी सबकुछ सबके सबको सबटाइटल सबने सबनें सबपर सबमिट सबमें सबसे सबेरे सब् सब्जियां सब्जी सब्जेक्ट सब्र सब्सक्राइब
  सब्सक्रिप्शन सब्सक्रिप्सन सब्स्क्रिप्शन सभ सभी समज समजता समजती समजते समजना समजाया समजो समझ समझता समझति समझती समझते समझदारी समझना समझने समझा समझाइए समझाइये
  समझाई समझाईं समझाए समझाएं समझाओ समझाता समझाती समझाते समझाना समझाया समझायां समझायी समझाये समझायें समझिए समझिएगा समझिये समझी समझीए समझूं समझूंगा समझूंगी समझे
  समझें समझेंगे समझेगा समझेगी समझो समझोगी समझोगे समझौ समझ् समझ्ता समझ्ती समझ्ते समभल समय समयपरमिला समयसीमा समय् समसया समस्या समाचार समाज समाधान समान समारोह
  समीक्षा समीप समे समेट समेटणे समेटने समेटनें समेटने् समेटीं समेटे समेट् समेत समैय सम्पर्क सम्भल सम्भव सम्मान सम्माननीय सर सरकाने सरकास्टिक सरजी सरल सर्च सर्जन
  सर्जरी सर्टिफिकेट सर्दियों सर्दी सर्वर सर्विंग सर्विस सर्विसिंग सर्वीस सर्वे सलात सलाद सलाम सलामत सलाह सलाह् सवा सवारी सवाल सविच सवेरा सवेरे सवेरें सस्ता
  सस्तापन सस्ती सस्ते सस्पेंस सहकर्मी सहमत सहमति सहमती सहमत्त सहायता सहि सहित सही सहेली सह्मति सा सांझ सांस साइज साइजिंग साइड साइनिंग साइलन्ट साइलेंट साइलेंस
  साइलेन्ट साईलेंट साक्षात्कार साजा साझा साठ साडी साढे सात सातवां सातो सातों सातौं सात् साथ साथमें साथसे साथ् साध साधारण साप साप्ताहिक साफ साफसफाई साबुत साबुन
  सामने सामान सामान् सामान्य साम्नै सारा सारि सारी सारे सारें साल साला साली साले सालों सावधान सावधानियां साहब साहबजी सिंक सिक्का सिक्के सिखा सिखाना सिग्नल सिट
  सिटकनी सिटकॉम सितार सिधा सिधे सिन सिन्क सिम सिर सिरका सिरप सिरफ सिरेमिक सिर्फ सिर्फ् सिलाई सिलिंडर सिलेक्ट सिलेबस सिसटम सिस्टम सिस्टर सिस्टेम सी सींक सीओडी
  सीक्वल सीखना सीखने सीजन सीट सीटबेल्ट सीट् सीठ सीढियां सीढियों सीढी सीधा सीधी सीधे सीधें सीन सीयू सीरियल सीरियस सीरियसली सीरीज सील सीलन सीलबंद सीलिंग सील्ड
  सीसी सुंन सुकून सुकूनदेह सुखा सुखाना सुझाओ सुझाव सुणा सुधार सुधारता सुधारना सुधार् सुन सुनकर सुनणे सुनता सुनती सुनते सुनना सुनने सुननें सुनने् सुना सुनाइ
  सुनाई सुनाकर सुनाया सुनायी सुनिए सुनिये सुनी सुनीए सुनूं सुने सुनें सुनेंगी सुनेंगे सुनो सुनोगी सुनोगे सुन्ते सुप सुपरफास्ट सुबह सुबह् सुबाह सुब्ह सुरक्शित
  सुरक्षा सुरक्षित सुरक्षीत सुलझाना सुवाल सुविधा सुस्त सुस्ती सू सूखा सूखी सूखे सूचना सूचनाएं सूचित सूची सूज सूजन सूट सूटकेस सूत्र सून सूनकर सूनने सूप से सें
  सेंक सेंककर सेंकेंगे सेंटीमीटर सेंड सेंडर सेंडिंग सेंसर सेकंड सेक्टर सेक्रेटरी सेक्शन सेट सेटअप सेटलमेंट सेटल्ड सेटिंग सेटिंग्स सेटिङ सेटींग सेफ सेब सेम
  सेमिनार सेमेस्टर सेल सेलर सेलेक्ट सेल्फी सेल्स सेव सेवइयां सेवा सेविंग सेव् सेव्ड सेशन सेहत सेहतमंद सेे सैंडल सैंतालीस सैंतीस सैकडा सैकडे सैकडों सैचुरेशन
  सैनिटाइजर सैर सैलरी सॉकेट सॉफ्ट सॉरी सॉरीजी सॉरीसर सॉर्ट सॉर्टिंग सॉर्टेड सॉल्यूशन सॉल्व सॉस सो सोइ सोई सोए सोच सोचकर सोचता सोचति सोचती सोचते सोचतें सोचना
  सोचने सोचा सोचिए सोचिये सोची सोचूं सोचे सोचेंगे सोचेगा सोचेगी सोचो सोच् सोच्ता सोच्ती सोता सोती सोते सोने सोनें सोफा सोफे सोमबार सोमवार सोया सोयी सोय्या सोरी
  सोलह सोसाइटी सोसायटी सौ सौंपा सौंपें सौदा सौरि स्कुल स्कूल स्केल स्कैन स्कैनर स्कैनिंग स्कैम स्कॉलरशिप स्कोर स्क्रीन स्क्रीनशॉट स्क्रू स्क्रैच स्क्रैच्ड
  स्क्रॉल स्क्रोल स्टक स्टक्ड स्टाफ स्टिकर स्टूडेंट स्टूल स्टेटमेंट स्टेटस स्टेप स्टेयर स्टेयर्स स्टेशन स्टैंडअप स्टैंडर्ड स्टैंप स्टैटस स्टैम्प स्टैम्पिंग
  स्टॉक स्टॉप स्टॉपेज स्टोरेज स्ट्रीम स्ट्रीमिंग स्ट्रेच स्थिति स्नैक्स स्पीकर स्पीच स्पीड स्पेयर स्पेलिंग स्पेशल स्पेशलिस्ट स्पैम स्पैमी स्पॉट स्प्रेडशीट स्मूद
  स्मॉल स्लाइड स्लाइडर स्लाइड्स स्लाट स्लिप स्लॉट स्लो स्लोट स्लोमो स्लोली स्वच्छ स्वाइप स्वागतम स्विकार स्विच स्विचऑफ स्विच्च स्वीकार स्वीकारेगा स्वीकार् स्वीच
  स्वेटर स्वैप हं हंड्रेड हंसते हंसना हंसा हंसी हजार हजारो हजारों हज्जार हटवा हटा हटाइएगा हटाएं हटाकर हटाके हटाते हटाने हटो हडल हद हफता हफते हफ्ता हफ्ते हफ्तें
  हफ्तेभर हफ्तों हब्ब हम हमको हमने हमला हमसे हमारा हमारी हमारे हमारें हमे हमें हमेशा हमेेशा हमैं हम् हम्म हर हरएक हरकोई हरगिज हररोज हरामी हरियाली हरी हर्ज हल
  हलका हलदी हलवा हल् हल्का हल्दि हल्दी हवा हवाले हसबैंड हस्तांतरण हस्ताक्षर हा हां हांजी हांथ हाईकॉन्ट्रास्ट हाजिर हात हाथ हाथोंहाथ हानि हामी हाय हायजी हायरे
  हायहाय हार हारमोनियम हार्डड्राइव हालत हालांकि हाह हाहा हाहाहा हि हिं हिंदी हिट हिम हिम्मत हिलता हिलने हिसा हिसाब हिसाब् हिस्सा हिस्से ही हीी हु हुं हुआ हुई
  हुईं हुए हुक हुक्म हुजूर हुते हुनर हुना हुने हुयी हुये हुवा हुवे हू हूं हूंगा हूंगी हूंह हे हें हेंग हेंडल हेडफोन हेडलाइंस हेय हेरान हेलो हेवी है हैं हैंं
  हैंग हैंड हैंडल हैंडलिंग हैकर हैकिंग हैजी हैण्डल हैन हैना हैरान हैरान् हैलो हैलोजी हैशटैग हॉटस्पॉट हॉर्न हॉस्पिटल हो हों होंगा होंगी होंगे होइए होईए होऊं
  होऊंगा होऊंगी होकर होगई होगए होगया होगयी होगा होगि होगी होगे होणी होता होति होती होते होतें होना होनां होनि होनी होने होन्गे होमपेज होमवर्क होमस्क्रीन होली
  होल्ड होश हौ ह्म्म
`;

const TAMIL = `
  ஃபங்ஷனில் ஃபங்ஷனுக்கு ஃபங்ஷனை ஃபங்ஷன் ஃபங்ஷன்ல ஃபங்ஷன்லதான் ஃபர்ஸ்ட் ஃபார் ஃபார்மட்டில் ஃபார்ம்ல ஃபார்வர்டு ஃபார்வர்ட் ஃபாலோ ஃபாஸ்டா ஃபிராடா ஃபிரிட்ஜ் ஃபிரியா
  ஃபிரைடே ஃபில்டர் ஃபிளாட் ஃபிளாட்டுல ஃபிளாஸ்க்ல ஃபிஷிங் ஃபீவர் ஃபீஸ் ஃபுல் ஃபுல்லா ஃபெயிலானான் ஃபெயிலானேன் ஃபெயிலாயிட்டாங்க ஃபெயிலாயிட்டான் ஃபெயிலாயிட்டேன்
  ஃபெயில் ஃபெயில்னு ஃபேக் ஃபேக்கா ஃபேக்டரிக்குள்ள ஃபேக்டரில ஃபேன ஃபேன் ஃபேன்ல ஃபைனல் ஃபைனா ஃபைலை ஃபைல் ஃபைல்ல ஃபோட்டோ ஃபோந் ஃபோனுக்கு ஃபோனோட ஃபோன் ஃபோன்பே
  ஃபோன்ல ஃபோம் ஃபோல்டர் ஃபோல்டர்ல ஃப்யூல் ஃப்யூஸ் ஃப்ரம் ஃப்ராட் ஃப்ரிட்ஜ் ஃப்ரிட்ஜ்ல ஃப்ரீ ஃப்ரீயா ஃப்ரெஷா ஃப்ரெஷ்ஷா ஃப்ரைட் ஃப்ரைஸ் ஃப்ளஷ் ஃப்ளோருக்கு ஃப்ளோர்
  ஃப்ளோர்ல ஃப்ளோர்லதானா அகலமா அகலம் அக்க அக்கம் அக்கம்பக்கத்தவர் அக்கம்பக்கத்தார் அக்கம்பக்கத்து அக்கம்பக்கத்துல அக்கம்பக்கமா அக்கம்பக்கம் அக்கறை அக்கறைக்கு
  அக்கறையா அக்கவுண்டுக்கு அக்கவுண்ட் அக்கவுண்ட்ல அக்கா அக்காகிட்ட அக்காக்கள் அக்காக்கு அக்காங்க அக்காதான் அக்காவ அக்காவா அக்காவிடம் அக்காவுக்கு அக்காவும்
  அக்காவை அக்காவோட அக்கோ அக்செப்ட் அங் அங்க அங்கதான் அங்கன அங்கனயே அங்கருந்து அங்கிட்டு அங்கிருந்து அங்கிருந்தேன் அங்கீகரி அங்கீகாரம் அங்கு அங்கெ அங்கே
  அங்கேதான் அங்கேயே அங்ஙே அசதியா அசத்தலா அசத்தினாங்க அசந்து அசந்துட்டாங்க அசரல அசாத்தியமா அசாத்தியமானது அசாத்தியம் அசிங்கப்படுத்தாத அசிங்கப்படுத்தாதீங்க
  அசிங்கப்படுத்திட்டான் அசிங்கப்படுத்தினான் அசிங்கப்படுத்து அசிங்கமா அசுத்தமா அசைச்சாத்தான் அசைன்மெண்ட் அசைன்மென்ட் அசைன்மென்ட்டை அசையாம அசௌகரியமா
  அச்சடிச்சிருக்கும் அச்செழுத்து அச்சோ அஜெண்டா அஞ்ச அஞ்சரை அஞ்சரைக்கு அஞ்சா அஞ்சால அஞ்சால் அஞ்சாவது அஞ்சு அஞ்சுக்கு அஞ்சுதான் அஞ்சும் அஞ்சுல அஞ்சை அஞ்சையும்
  அஞ்சோட அட அடக்குங்க அடங்கப்பா அடங்கல அடங்கிடுச்சு அடங்கினதும் அடங்குச்சு அடங்குற அடட அடடா அடடே அடப்பாவமே அடப்பாவி அடப்பாவிகளா அடம் அடம்பிடிக்குது அடரஸ் அடா
  அடிகடி அடிகுது அடிக்க அடிக்கடி அடிக்கடீ அடிக்கட்டும் அடிக்கணும் அடிக்கத் அடிக்கப் அடிக்கறதுக்கு அடிக்கல அடிக்கலாமில்ல அடிக்கவே அடிக்காதீங்க அடிக்காதே அடிக்காம
  அடிக்கிது அடிக்கிற அடிக்கிறதால அடிக்கிறதுக்கு அடிக்குத அடிக்குதாம் அடிக்குது அடிக்குதுங்க அடிக்குதுல்ல அடிக்கும் அடிக்கும்னு அடிக்கும்போதே அடிக்கோடிடுங்க
  அடிங்க அடிங்கள் அடிசா அடிச்ச அடிச்சத அடிச்சதால அடிச்சது அடிச்சதுக்குப் அடிச்சதும் அடிச்சா அடிச்சாங்க அடிச்சாரு அடிச்சி அடிச்சிட்டீங்க அடிச்சிட்டு
  அடிச்சிருக்கீங்கன்னு அடிச்சிருங்க அடிச்சிருந்தா அடிச்சிருவோம் அடிச்சீங்க அடிச்சீங்களா அடிச்சு அடிச்சுக்க அடிச்சுட்டு அடிச்சுட்டுப் அடிச்சுப் அடிச்சும்
  அடிச்சேன் அடித்தா அடிபட்ட அடிபட்டதால அடிபம்புக்கு அடிப்பக்கம் அடிப்படையிலிருந்து அடிப்பேனுங்க அடியா அடியில அடியிலதான் அடியில் அடீங்க அடுக்கி அடுக்கினா
  அடுக்குங்க அடுக்குற அடுக்குறது அடுத அடுத்த அடுத்தடுத்த அடுத்ததா அடுத்தது அடுத்ததுல அடுத்தவங்க அடுத்தவன் அடுத்தவரு அடுத்தவர் அடுத்தவள் அடுத்தாப்புல அடுத்து
  அடுபை அடுப்ப அடுப்பங்கரையில அடுப்படிப் அடுப்பு அடுப்புக்கான அடுப்புமேல அடுப்புல அடுப்பை அடுப்பைப் அடுப்போட அடேங்கப்பா அடேய் அடை அடைகிறேன் அடைக்கல அடைச்ச
  அடைச்சிருக்கு அடைச்சிருக்கேன் அடைச்சிருப்போம்ல அடைச்சு அடைஞ்ச அடைஞ்சதும் அடைஞ்சிருக்கு அடைஞ்சிருக்குமோ அடைஞ்சு அடைந்தான் அடைந்தேன் அடைந்தோம் அடைப்பு அடைமழையால
  அடையாத அடையாள அடையாளத்தை அடையாளம் அடைவான் அட் அட்சரம் அட்ஜஸ்ட் அட்டகாசம் அட்டாச்மென்ட் அட்டூழியம் அட்டெண்டன்ஸ் அட்டென்ட் அட்டென்ஷன் அட்டெம்ப்ட் அட்டை
  அட்டைப்பெட்டி அட்மின் அட்மிஷனுக்கு அட்மிஷன் அட்ரசுல அட்ரஸ அட்ரஸா அட்ரஸே அட்ரஸை அட்ரஸ் அட்ரஸ்தானா அட்ரஸ்ல அட்ரஸ்ல் அட்ராசிட்டி அட்ரெஸ் அட்வான்ஸைத் அட்வான்ஸ்
  அட்வைஸ் அணுகாதீங்க அணுகு அணுகுமுறை அணுப்ப அணைக்கணுமா அணைச்சிடுங்க அணைச்சிடுவியா அணைச்சிட்டேன் அணைச்சிரு அணைச்சு அணைச்சுட்டேனா அணைச்சுப்போட்டு அணைஞ்சதும்
  அணைஞ்சிடுச்சு அணைஞ்சிடுது அண்டை அண்டைவீடு அண்டைவீட்டார் அண்ட் அண்ணங்க அண்ணண் அண்ணனா அண்ணனிடம் அண்ணனுக்கு அண்ணனும் அண்ணனே அண்ணனை அண்ணனோட அண்ணன் அண்ணன்கள்
  அண்ணன்கிட்ட அண்ணன்தான் அண்ணாகிட்ட அண்ணாங்க அண்ணாவ அண்ணி அண்ணியும் அண்ணே அண்ணை அண்னன் அண்னே அத அதக் அதனால அதனாலே அதனால் அதனால்தான் அதனாள் அதனுடைய அதன் அதன்படி
  அதன்படியே அதற்கான அதற்கு அதவிடு அதான அதானே அதான் அதால அதாவது அதிக அதிகப்படியா அதிகப்பிரசங்கி அதிகம அதிகமா அதிகமாச்சு அதிகமான அதிகமானா அதிகமாம் அதிகமாயிடுச்சு
  அதிகமில்லையே அதிகம் அதிகம்தான் அதிகம்னா அதிகம்னாலும் அதிகம்னு அதிகாரப்பூர்வ அதிகாரப்பூர்வமா அதிகாரமா அதிகாலை அதிகாலையில அதிசயம்னு அதிடம் அதிரசம்
  அதிர்ந்துருக்குமே அதிர்ஷ்டம் அதிலிருந்து அதிலே அதில் அதீகம் அது அதுகிட்ட அதுக்க அதுக்கப்பறம் அதுக்கப்புரம் அதுக்கப்புறம அதுக்கப்புறம் அதுக்காக அதுக்கான
  அதுக்கிட்ட அதுக்கு அதுக்குக் அதுக்குச் அதுக்குத் அதுக்குப அதுக்குப் அதுக்கும் அதுக்குள அதுக்குள் அதுக்குள்ள அதுக்குள்ளே அதுக்கென்ன அதுக்கென்னங்க அதுக்கெல்லாம்
  அதுக்கே அதுக்கேத்த அதுக்கேற்ப அதுக்கொரு அதுதாண் அதுதான் அதுல அதுலே அதுல்ல அதுள் அதுவரை அதுவரைகும் அதுவரைக்கும அதுவரைக்கும் அதுவரைங்க அதுவா அதுவும் அதுவே அதெ
  அதெலாம் அதெல்லாம அதெல்லாம் அதே அதேதான் அதேமாதிரி அதேய் அதை அதைக் அதைக்கொண்டு அதைச் அதைதான் அதைத்தான் அதையாவது அதையும் அதையே அதைவச்சு அதைவிட அதைவிடு அதோ அதோட
  அதோடு அதோடே அத்தனை அத்தனையும் அத்தை அத்தைகள் அத்தைக்கு அத்தைதான் அத்தையும் அத்தையை அத்தையோட அநத அநியாயத்துக்கு அநியாயம் அந்த அந்தக அந்தக் அந்தச் அந்தத்
  அந்தந்த அந்தப அந்தப் அந்தப்பக்கம் அந்தி அந்திப் அந்த் அந்நேரம் அனலா அனல் அனா அனுசரிச்சுப் அனுப அனுபவம் அனுபவம்டா அனுபிடுங்க அனுபின அனுபினா அனுபுற அனுப்ப
  அனுப்பச் அனுப்பட்டுமா அனுப்பணும் அனுப்பணும்னு அனுப்பப்பட்டது அனுப்பமாட்டாங்க அனுப்பமாட்டான் அனுப்பமாட்டேன் அனுப்பற அனுப்பறதா அனுப்பறதுக்கு அனுப்பறா
  அனுப்பறாங்க அனுப்பறான் அனுப்பறார் அனுப்பறீங்க அனுப்பறீர்கள் அனுப்பறேன் அனுப்பறேன்ல அனுப்பறோம் அனுப்பல அனுப்பலாமா அனுப்பலாம் அனுப்பலை அனுப்பலையா அனுப்பலையே
  அனுப்பலையேப்பா அனுப்பவும் அனுப்பவே அனுப்பாத அனுப்பாதிங்க அனுப்பாதீ அனுப்பாதீங் அனுப்பாதீங்க அனுப்பாதீங்கப்பா அனுப்பாதே அனுப்பாம அனுப்பாமல் அனுப்பி
  அனுப்பிக்கிட்டே அனுப்பிக்கொடு அனுப்பிக்கொடுங்க அனுப்பிக்கோ அனுப்பிச்சாங்க அனுப்பிச்சார் அனுப்பிச்சீங்க அனுப்பிச்சீர்கள் அனுப்பிச்சு அனுப்பிச்சேன்
  அனுப்பிச்சோம் அனுப்பிடறேனே அனுப்பிடறேன் அனுப்பிடலாமே அனுப்பிடலாம் அனுப்பிடாதீங்க அனுப்பிடு அனுப்பிடுங்க அனுப்பிடுங்கள அனுப்பிடுதேன் அனுப்பிடுறேன்
  அனுப்பிடுவாங்க அனுப்பிடுவாங்கன்னு அனுப்பிடுவேன் அனுப்பிட்டன் அனுப்பிட்டா அனுப்பிட்டாங்க அனுப்பிட்டான் அனுப்பிட்டாரு அனுப்பிட்டீங்க அனுப்பிட்டீங்கன்னா
  அனுப்பிட்டீங்களா அனுப்பிட்டீங்களே அனுப்பிட்டு அனுப்பிட்டேண் அனுப்பிட்டேன் அனுப்பிட்டோம் அனுப்பிட்டோம்னு அனுப்பின அனுப்பினதா அனுப்பினது அனுப்பினதுக்கான
  அனுப்பினதும் அனுப்பினன் அனுப்பினா அனுப்பினாங்க அனுப்பினாங்கன்னு அனுப்பினான் அனுப்பினாய் அனுப்பினார் அனுப்பினாலும் அனுப்பினாள் அனுப்பினியா அனுப்பினீங்க
  அனுப்பினீர்கள் அனுப்பினு அனுப்பினேன அனுப்பினேன் அனுப்பினேன்னு அனுப்பினோம் அனுப்பிய அனுப்பியவர்கிட்ட அனுப்பியாச்சு அனுப்பியிருகாங்க அனுப்பியிருக்கன்க
  அனுப்பியிருக்கா அனுப்பியிருக்காங்க அனுப்பியிருக்காங்களா அனுப்பியிருக்கான் அனுப்பியிருக்காரு அனுப்பியிருக்கீங்க அனுப்பியிருக்கேன் அனுப்பியிருக்கோம்
  அனுப்பியிருந்தேன் அனுப்பியிருப்பது அனுப்பிருக்காங்க அனுப்பிருக்கீங்க அனுப்பிவச்சாங்க அனுப்பிவச்சேன் அனுப்பிவிடச்சொல் அனுப்பிவிடவா அனுப்பிவிடு அனுப்பிவிடுங்க
  அனுப்பிவிடுங்கள் அனுப்பிவிட்டு அனுப்பிவை அனுப்பிவைக்க அனுப்பிவைக்கிறேன் அனுப்பிவைக்குங்க அனுப்பிவைத்தாங்க அனுப்பிவைத்தேன் அனுப்பிவையுங்க அனுப்பிவையுங்கள்
  அனுப்பீ அனுப்பு அனுப்புகிறாங்க அனுப்புகிறான் அனுப்புகிறார் அனுப்புகிறீங்க அனுப்புகிறீர்கள் அனுப்புகிறேன் அனுப்புகிறோம் அனுப்புகை அனுப்புங்க அனுப்புங்கன்னு
  அனுப்புங்கய்யா அனுப்புங்கள அனுப்புங்களேன் அனுப்புங்கள் அனுப்புச்சு அனுப்புட்டேன் அனுப்புதல் அனுப்புநர் அனுப்புன அனுப்புனதுக்கான அனுப்புனதுதானுங்களா அனுப்புனதை
  அனுப்புனா அனுப்புனாங்க அனுப்புனீங்க அனுப்புனீங்களா அனுப்புனேன் அனுப்புன்க அனுப்புன்னு அனுப்பும் அனுப்பும்போது அனுப்புர அனுப்புரு அனுப்புற அனுப்புறத அனுப்புறது
  அனுப்புறதுக்கு அனுப்புறதை அனுப்புறவங்கள அனுப்புறா அனுப்புறாங்க அனுப்புறான் அனுப்புறார் அனுப்புறீங்க அனுப்புறீங்களா அனுப்புறீர்கள் அனுப்புறேன அனுப்புறேனே
  அனுப்புறேன் அனுப்புறேன்னு அனுப்புறேன்பா அனுப்புறேன்ல அனுப்புறேம்பா அனுப்புறோம் அனுப்புறோம்னு அனுப்புவதற்கு அனுப்புவதை அனுப்புவா அனுப்புவாங்க அனுப்புவான்
  அனுப்புவாய் அனுப்புவார் அனுப்புவாள் அனுப்புவியா அனுப்புவீங்க அனுப்புவீங்களா அனுப்புவீர்கள் அனுப்புவேனே அனுப்புவேன் அனுப்புவோம் அனுப்புவோம்னு அனுப்பூ அனுப்பேன்
  அனுப்ப் அனுமதி அனைத்து அனைத்தும் அனைவருமே அனைவரும் அன் அன்அவெய்லபிள் அன்இன்ஸ்டால் அன்சப்ஸ்கிரைப் அன்செண்ட் அன்னன் அன்னிக்கு அன்னே அன்னைக்கு அன்னைக்கே அன்பா
  அன்பான அன்பிளாக் அன்பும் அன்லோடிங் அபார்ட்மெண்ட் அபிப்பிராயம் அப் அப்டியே அப்டேட அப்டேட் அப்டேட்டு அப்டேட்டும் அப்டேட்டை அப்ப அப்பங்க அப்படி அப்படிச்
  அப்படித்தானா அப்படித்தான் அப்படின்னா அப்படின்னு அப்படிப் அப்படிய அப்படியா அப்படியிருக்கலாம் அப்படியெ அப்படியெல்லாம் அப்படியே அப்படியேதானே அப்படியொரு அப்பதான்
  அப்பத்தான் அப்பப்ப அப்பப்பா அப்பப்போ அப்பறமா அப்பறம் அப்பளம் அப்பவரை அப்பவும் அப்பவே அப்பா அப்பாகிட்ட அப்பாக்கள் அப்பாக்கு அப்பாங்க அப்பாடா அப்பாடி அப்பாட்ட
  அப்பாதான் அப்பாயின்ட்மெண்டுக்கு அப்பாயின்ட்மெண்ட் அப்பாயின்ட்மென்ட் அப்பாயின்ட்மென்ட்டை அப்பாயின்மென்ட் அப்பார்ட்மெண்ட் அப்பார்ட்மெண்ட்ல அப்பால அப்பாவ அப்பாவா
  அப்பாவிடம் அப்பாவுக்கு அப்பாவும் அப்பாவை அப்பாவைக் அப்பாவோட அப்பாா அப்புச்சிக்கு அப்புரம் அப்புறம அப்புறமா அப்புறமும் அப்புறம் அப்புறம்தான் அப்போ அப்போதான்
  அப்போதிலிருந்து அப்போதே அப்போதைக்கு அப்போனா அப்ரூவலுக்காக அப்ரூவல் அப்றமா அப்லோட் அப்ளிகேஷன்ல அப்ளை அமலுக்கு அமவுண்ட் அமவுண்ட்ட அமா அமாவுக்கு அமுக்குனாலும்
  அமுங்கமாட்டேங்குது அமைஞ்சிருக்கு அமைஞ்சுது அமைதி அமைதிக்காக அமைதியா அமைதியாக அமைதியான அமைதியும் அமைதியை அமைதியைக் அமைதீயா அமையட்டும் அமையும் அமௌண்டுக்கு
  அமௌண்டை அமௌண்ட் அமௌண்ட்டா அமௌண்ட்டு அமௌண்ட்டும் அமௌண்ட்டையும் அமௌண்ட்டோட அமௌண்ட்ல அமௌன்ட் அமௌன்ட்டும் அம்பத அம்பது அம்பதுக்கு அம்பதுல அம்பயர் அம்ம அம்மங்க
  அம்மா அம்மாகிட்ட அம்மாக்கள் அம்மாக்கு அம்மாங்க அம்மாடி அம்மாட்ட அம்மாட்டி அம்மாதான் அம்மாயிக்கு அம்மாவ அம்மாவா அம்மாவிடம் அம்மாவுக்க அம்மாவுக்கு அம்மாவும்
  அம்மாவே அம்மாவை அம்மாவோட அம்மா்கள் அம்மியும் அம்ம்மா அயலார் அயல்வீடு அயிடி அய்டி அய்யய்யோ அய்யா அய்யோ அர அரசியல் அரட்டை அரிசி அரிசிதானே அரிசியைக் அரிப்பு
  அரியர் அரிவாளை அருகில அருகிலேயே அருகில் அருகே அருமை அருமையா அருமையான அரே அரை அரைகுறையா அரைக்க அரைக்கு அரைச்ச அரைச்சு அரைமணி அரைய அரையா அரையால் அரையில அரையும்
  அரையை அரையையும் அரையோட அர்த்தத்தைச் அர்த்தம் அறிக்கை அறிந்தான் அறிந்தார்கள் அறிந்தாள் அறிந்தீர்கள் அறிந்தேன் அறிந்தோம் அறிமுக அறிய அறியும் அறியேன் அறியோம்
  அறிவிக்கல அறிவிச்சாங்க அறிவிச்சாங்களா அறிவிச்சாரு அறிவிப்பு அறிவிப்பும் அறிவிப்போன்னு அறிவில்ல அறிவுகெட்ட அறிவேன் அறிவோம் அறுந்திருக்கு அறுந்திருச்சு
  அறுந்துபோச்சாம் அறுந்துருச்சு அறுபது அறுவடைக்கு அறை அறையில அறையிலேயே அலங்கரிச்சாச்சா அலங்கரிச்சிருந்தாங்க அலங்காரத்துக்கு அலங்காரம் அலங்காரம்தான் அலங்காரம்னு
  அலசி அலசிடுங்க அலச்சியமா அலட்சியத்துக்காக அலட்சியத்துக்கு அலட்சியத்தை அலட்சியப்படுத்தாதே அலட்சியம அலட்சியமா அலட்சியம் அலப்பறைக்கு அலமாரி அலமாரிக்குள்ள
  அலமாரியை அலமாரில அலய அலர்ஜி அலர்ஜியால அலர்ட் அலர்ட்டை அலவு அலாரம அலாரம் அலாராம் அலுத்துடுச்சு அலுத்துட்டீங்க அலுத்துட்டேன் அலுத்துப் அலுத்துப்போச்சு
  அலுத்துப்போனேன்பா அலுப்பா அலுப்பு அலுவலக அலுவலகத்திலிருந்து அலுவலகத்தில் அலுவலகத்துக்கு அலுவலகத்துல அலுவலகம் அலைச்சல் அலைஞ்சது அலைஞ்சுட்டிருந்தேன்
  அலைஞ்சுருக்க அலைஞ்சேன் அலைப்பு அலைய அலையணும் அலையறதுக்கு அலையவிடாதீங்க அலையா அல்லது அளக்கிறதுல அளந்தது அளந்து அளவ அளவா அளவு அளவுக்கி அளவுக்கு அளவுதானா
  அளவுதான் அளைய அள்ளி அழகா அழகான அழகாயிடுச்சு அழாத அழாதீங்க அழாதே அழிச்சேன் அழுக்காயிட்டானுக அழுக்கு அழுதாங்க அழுதுக்கிட்டே அழுதுட்டிருக்காங்க அழுதுட்டே அழுத்த
  அழுத்தணும் அழுத்தத்துக்கு அழுத்தம் அழுத்தற அழுத்தறாங்க அழுத்தறீங்க அழுத்தறேன் அழுத்தறோம் அழுத்தலாம் அழுத்தவே அழுத்தாத அழுத்தாம அழுத்தாமலே அழுத்தி
  அழுத்திக்கிட்டிருக்கேன் அழுத்திட்டாங்க அழுத்திட்டீங்க அழுத்திட்டேன் அழுத்திட்டோம் அழுத்தின அழுத்தினா அழுத்தினாங்க அழுத்தினாலும் அழுத்தினீங்க அழுத்தினேன்
  அழுத்தினோம் அழுத்தியது அழுத்து அழுத்துகிறது அழுத்துங்க அழுத்துது அழுத்துற அழுத்துறாங்க அழுத்துறாங்களே அழுத்துறீங்க அழுத்துறேன் அழுத்துறோம் அழைக்க அழைக்கல
  அழைக்கவே அழைக்காதீங்க அழைக்கிறேன் அழைச்சாங்க அழைச்சு அழைச்சுட்டு அழைச்சேன் அழைபு அழைப்பிதழ் அழைப்பு அழைப்புக்கு அழைப்பும் அழைப்பே அழைப்பை அழையுங்க அழையுங்கள்
  அவ அவகாசம் அவகிட்ட அவகிட்டயே அவஙக அவங்க அவங்ககிட்ட அவங்கதான் அவங்கனு அவங்கலுக்கு அவங்களால அவங்களிடமிருந்து அவங்களிடம் அவங்களுக்காக அவங்களுக்கு அவங்களே அவங்களை
  அவங்களைத்தான் அவங்களையும் அவங்களோட அவங்களோடவே அவங்கள்க்கு அவங்கிட்ட அவங்கெல்லாம் அவங்கோட அவசர அவசரக் அவசரத்துக்கு அவசரத்துல அவசரப்படாம அவசரப்படுத்தாதீங்க
  அவசரப்படுத்தினா அவசரப்படுத்துற அவசரப்படுத்துறாங்க அவசரப்படுத்துறாங்களே அவசரப்படுத்துறீங்களே அவசரமா அவசரமில்லன்னா அவசரமில்லை அவசரம் அவசரம்னு அவசியமா அவசியமில்ல
  அவசியமில்லங்க அவசியமில்லை அவசியம் அவண் அவதிப்படணும் அவதிப்படுறேன் அவந் அவன அவனால அவனிடமிருந்து அவனிடம் அவனுகு அவனுக்க அவனுக்கு அவனுடைய அவனை அவனைக் அவனைத்தான்
  அவனோட அவனோடே அவன் அவன்க அவன்கிட் அவன்கிட்ட அவன்கிட்டே அவன்கிட்டேயே அவன்தான் அவமானப்படுத்தாத அவமானப்படுத்தாதீங்க அவமானப்படுத்திட்டாங்க அவமானப்படுத்திட்டான்
  அவமானப்படுத்தினாங்க அவமானப்படுத்தினான் அவமானப்படுத்து அவரால அவராவது அவரிடமிருந்து அவரிடம் அவரு அவருகு அவருக்க அவருக்கு அவருடைய அவரே அவரை அவரைக் அவரைத்தான்
  அவரைப் அவரோட அவரோடே அவர் அவர்களிடம் அவர்களுடைய அவர்களோட அவர்கள் அவர்கிட் அவர்கிட்ட அவர்கிட்டே அவர்ட்ட அவர்தான் அவலோட அவல் அவள அவளால அவளிடமிருந்து அவளிடம்
  அவளுகு அவளுக்காக அவளுக்கு அவளுடைய அவளே அவளை அவளைத்தான் அவளோட அவளோடே அவள் அவள்கிட்ட அவள்தான் அவஸ்தை அவுட் அவுட்கோயிங் அவுட்டேட்டட் அவுட்புட் அவுத்துப்
  அவெய்லபிள் அவே அவை அவைகள் அவைதான் அவையெல்லாம் அவ்ர் அவ்ளோ அவ்ளோதான் அவ்வப்போ அவ்வப்போது அவ்வளவா அவ்வளவு அவ்வளவுதான் ஆ ஆஃப ஆஃபரும் ஆஃபரெல்லாம் ஆஃபரை ஆஃபர்
  ஆஃபீஸ் ஆஃப் ஆஃப்டர் ஆஃப்பர் ஆஃப்பு ஆஃப்ல ஆஃப்லைன் ஆஃப்லைன்ல ஆஃர் ஆக ஆகட்டும் ஆகணும் ஆகறேன் ஆகல ஆகலன்னா ஆகலப்பா ஆகலாம் ஆகலே ஆகலை ஆகலைனா ஆகலையா ஆகலையே ஆகல்ல
  ஆகவா ஆகவில்லை ஆகவே ஆகா ஆகாததுக்கு ஆகாதா ஆகாது ஆகாதுங்க ஆகாதே ஆகாம ஆகிக்கிட்டே ஆகிடுசு ஆகிடுச்சு ஆகிடுச்சுப்பா ஆகிடுமோ ஆகிடும் ஆகிடும்போல ஆகிடுவேன் ஆகிட்டாங்க
  ஆகிட்டான் ஆகிட்டீங்களே ஆகிட்டேன் ஆகியிருக்காங்க ஆகியிருக்கான் ஆகியிருக்கிறது ஆகியிருக்கிறான் ஆகியிருக்கிறாய் ஆகியிருக்கிறார்கள் ஆகியிருக்கிறாள்
  ஆகியிருக்கிறீர்கள் ஆகியிருக்கிறேன் ஆகியிருக்கிறோம் ஆகியிருக்கீங்க ஆகியிருக்கு ஆகியிருக்கும் ஆகியிருக்கேன் ஆகியிருக்கோம் ஆகியிருப்பாங்க ஆகியிருப்பான்
  ஆகியிருப்பீர்கள் ஆகியிருப்பேன் ஆகியிருப்போம் ஆகிறது ஆகிறான் ஆகிறாய் ஆகிறார்கள் ஆகிறாள் ஆகிறீங்க ஆகிறீர்கள் ஆகிறே ஆகிறேன் ஆகிறோம் ஆகுத ஆகுது ஆகுதுங்க ஆகுதுன்னு
  ஆகும ஆகுமா ஆகுமாம் ஆகுமுன்னே ஆகும் ஆகும்னு ஆகுற ஆகுறதுக்கு ஆகுறதே ஆகுறா ஆகுறாங்க ஆகுறான் ஆகுறீங்க ஆகுறே ஆகுறேன் ஆகுறோம் ஆகூம் ஆக்கும் ஆக்டிவேட் ஆசிரியர்
  ஆசீர்வதிச்சுட்டுப் ஆசை ஆசைதான் ஆசைப்பட்டதெல்லாம் ஆசைப்பட்டேன் ஆசையா ஆசையெல்லாம் ஆச்ச ஆச்சரியப்படாதீங்க ஆச்சரியமா ஆச்சா ஆச்சான்னு ஆச்சு ஆச்சுன்னு ஆச்சூ ஆட ஆடக்
  ஆடிக்கிட்டிருக்கு ஆடியோ ஆடுதா ஆடுது ஆடுதுக ஆடுதே ஆடுறத ஆடுறாங்க ஆட்களுக்கு ஆட்களை ஆட்களோட ஆட்கள் ஆட்டமே ஆட்டம் ஆட்டிக்கிட்டு ஆட்டும்போது ஆட்டுறேன் ஆட்டோ
  ஆட்டோக்காரன்னா ஆட்டோக்காரர் ஆட்டோமெசேஜ் ஆட்டோமேட்டிக்கா ஆட்டோவை ஆணி ஆணுக்கு ஆணை ஆணோட ஆண் ஆண்கள் ஆண்டு ஆண்டுக்கு ஆதரவு ஆதரவும் ஆதரிக்கிறேன் ஆதாரம் ஆத்தாடி
  ஆத்திரமா ஆத்திரம் ஆன ஆனதா ஆனதால ஆனதால் ஆனது ஆனதுக்கு ஆனதுன்னு ஆனதும் ஆனா ஆனாங்க ஆனான் ஆனாய் ஆனார்கள் ஆனாலும் ஆனால் ஆனாள் ஆனீங்க ஆனீங்கன்னு ஆனீர்கள் ஆனேன்
  ஆனோம் ஆன் ஆன்சரை ஆன்ட்டி ஆன்னா ஆன்னு ஆன்லயின் ஆன்லயின்ல ஆன்லைன ஆன்லைனில் ஆன்லைன் ஆன்லைன்ல ஆன்லைன்லதானே ஆன்லைன்லயும் ஆன்லைன்லே ஆபர் ஆபிசுக்கு ஆபிஸ் ஆபிஸ்ல
  ஆபீசு ஆபீசுக்கு ஆபீசுல ஆபீஸால ஆபீஸில ஆபீஸிலிருந்து ஆபீஸில் ஆபீஸுக்கு ஆபீஸை ஆபீஸ் ஆபீஸ்க்கு ஆபீஸ்தான் ஆபீஸ்ல ஆபீஸ்லதான் ஆபீஸ்லிருந்து ஆபீஸ்லே ஆபீஸ்லேர்ந்து ஆப்
  ஆப்பர் ஆப்பிலயும் ஆப்பு ஆப்புல ஆப்பை ஆப்ஷன் ஆப்ஷன்தான் ஆமா ஆமாங்க ஆமாங்கய்யா ஆமாங்கோ ஆமாடா ஆமாடி ஆமானா ஆமாப்பா ஆமாம் ஆமாம்மா ஆமாம்ல ஆமை ஆம் ஆம்தான் ஆம்னா
  ஆம்பளை ஆம்பளைகள் ஆம்பளைக்கு ஆம்பளையை ஆம்பளையோட ஆம்புலன்ஸ் ஆம்லெட் ஆயிடுசு ஆயிடுச்ச ஆயிடுச்சா ஆயிடுச்சு ஆயிடுச்சுன்னு ஆயிடுச்சூ ஆயிடுச்சே ஆயிடும் ஆயிடுவேன்
  ஆயிட்டாங்க ஆயிட்டான் ஆயிட்டேன் ஆயினும் ஆயிப்போச்சு ஆயிர ஆயிரத்தால் ஆயிரத்தில் ஆயிரத்து ஆயிரத்துக்கு ஆயிரத்துல ஆயிரத்தை ஆயிரத்தையும் ஆயிரத்தோட ஆயிரமா ஆயிரமும்
  ஆயிரம் ஆயிரம்தான் ஆயிருக்காங்க ஆயிருக்கு ஆயிருக்கேன் ஆயிருச்சு ஆயிருச்சே ஆயிருது ஆயிருமோ ஆய்ஞ்சு ஆரம்பத்திலிருந்து ஆரம்பத்திலேயே ஆரம்பத்துலயே ஆரம்பமே ஆரம்பம்
  ஆரம்பி ஆரம்பிக்கணும் ஆரம்பிக்கணும்னா ஆரம்பிக்கறதுக்கு ஆரம்பிக்கறப்ப ஆரம்பிக்கலன்னா ஆரம்பிக்கலாம் ஆரம்பிக்கலைன்னா ஆரம்பிக்காதீங்க ஆரம்பிக்கிறதுக்கு
  ஆரம்பிக்கிறதுக்குள்ள ஆரம்பிக்கிறதுன்னே ஆரம்பிக்கிறீங்க ஆரம்பிக்கிறேன் ஆரம்பிக்கிறோம் ஆரம்பிக்குது ஆரம்பிக்குமாம் ஆரம்பிக்கும் ஆரம்பிக்கும்னு ஆரம்பிங்க
  ஆரம்பிங்கோ ஆரம்பிச்சது ஆரம்பிச்சதும் ஆரம்பிச்சாங்க ஆரம்பிச்சாச்சு ஆரம்பிச்சாலே ஆரம்பிச்சிடுச்சு ஆரம்பிச்சிருக்கு ஆரம்பிச்சிருக்கேன் ஆரம்பிச்சிருங்க
  ஆரம்பிச்சிருச்சு ஆரம்பிச்சீங்க ஆரம்பிச்சுடலாம் ஆரம்பிச்சுடுச்சு ஆரம்பிச்சுட்டாங்க ஆரம்பிச்சுது ஆரம்பிச்சுருவோம் ஆரம்பிச்சேன் ஆரம்பிச்சோம் ஆரம்பிப்பாங்க
  ஆரம்பிப்பேன் ஆரம்பிப்போம் ஆரு ஆரூ ஆரோக்கியமாவும் ஆர்கைவ் ஆர்டர ஆர்டரா ஆர்டரும் ஆர்டரே ஆர்டரை ஆர்டரைச் ஆர்டரையும் ஆர்டர் ஆர்டர்கள் ஆர்டர்னு ஆர்டர்ல ஆர்டர்லே
  ஆர்டர்ல் ஆர்டெர் ஆர்ட்டரை ஆர்ட்டர் ஆர்வம் ஆற ஆறட்டும் ஆறரை ஆறவச்சு ஆறவிட்டுப் ஆறா ஆறாம் ஆறால ஆறால் ஆறாவது ஆறிடுச்சு ஆறினதும் ஆறில் ஆறு ஆறுக்கு ஆறுக்கே ஆறுதல்
  ஆறுதான் ஆறும் ஆறுறதுக்கு ஆறுறதுக்குள்ள ஆறுல ஆறை ஆறையும் ஆறோட ஆலு ஆளவிடு ஆளா ஆளாக்கிடாதீங்க ஆளிடம் ஆளில்ல ஆளில்லேன்னா ஆளு ஆளுகிட்ட ஆளுகு ஆளுக்காக ஆளுக்கு
  ஆளுங்க ஆளும் ஆளூ ஆளே ஆளை ஆளைக் ஆளைச் ஆளைப் ஆளையே ஆளைவிடு ஆளோட ஆள் ஆள்கள் ஆள்கிட்ட ஆள்தான் ஆழமா ஆழு ஆழ் ஆவாங்க ஆவான் ஆவாய் ஆவார்கள் ஆவாள் ஆவி ஆவீங்க ஆவீர்கள்
  ஆவுமோ ஆவேன் ஆவோம் ஆஸ்பத்திரி ஆஸ்பத்திரிக்கு ஆஸ்பத்திரிக்குப் ஆஸ்பத்திரியில் ஆஸ்பத்திரில ஆஹா ஆஹ் இங்க இங்கதான் இங்கன இங்கயே இங்கருந்து இங்கிட்டு இங்கிருந்து
  இங்கிருந்தே இங்கில்ல இங்குள்ள இங்கெ இங்கே இங்கேக்கு இங்கேதான் இங்கேயே இங்கேய் இங்க் இசைக்கருவிகள் இசைஞ்சு இஞ்சி இடக்க இடக்கால இடது இடதுகையில இடதுபக்கம
  இடதுபக்கம் இடதுபுறம் இடதுல இடத்த இடத்திலேயே இடத்துக்கு இடத்துக்குக் இடத்துல இடத்துள் இடத்தை இடத்தைக் இடத்தோட இடபக்கம் இடப்பக்கம இடப்பக்கம் இடப்புறம் இடம
  இடமெல்லாம் இடமே இடம் இடறாம இடி இடிச்சதுல இடியாப்பம் இடைஞ்சலா இடையில இடையூறில்லாம இடையூறு இட்லி இட்லிக்கு இட்லிதான் இட்லியும் இட்லியோட இட்லீ இணி இணைச்சாலும்
  இணைச்சு இணைஞ்சிருக்கு இணைப்பு இணைய இணையத்தையே இணையம் இண்டக்ஷன் இண்டர்காம் இண்டர்காம்ல இண்டர்வல் இண்டர்வியூக்கு இத இதனால இதனால் இதனுடைய இதனை இதனோடு இதன் இதப்
  இதமா இதய் இதற்கு இதவச்சு இதான் இதால இதில இதிலே இதில் இது இதுகிட்ட இதுக்க இதுக்கப்புறம் இதுக்காக இதுக்கான இதுக்கி இதுக்கு இதுக்குப் இதுக்குமேல இதுக்கும்
  இதுக்குள்ள இதுக்கெல்லாம் இதுக்கே இதுதான் இதுல இதுலே இதுள இதுவரை இதுவரைக்கும் இதுவல்ல இதுவல்லப்பா இதுவா இதுவும் இதுவே இதெ இதென்ன இதெல்லாம இதெல்லாம் இதே இதேய்
  இதை இதைக் இதைக்கொண்டு இதைச் இதைதான் இதைத் இதைத்தான் இதைப் இதைப்பத்தி இதையே இதைவிட இதோ இதோட இதோடு இதோட் இத்தன இத்தனே இத்தனை இத்துக்கு இத்துடன் இத்துல இத்தே
  இத்தோட இநத இந்த இந்தக இந்தக் இந்தச் இந்தத் இந்தந்த இந்தப் இந்தப்பக்கம் இந்தா இந்தியா இந்த் இந்நேரம் இனி இனிக்கு இனிப்பா இனிப்பு இனிப்பை இனிமே இனிமேய் இனிமேல
  இனிமேலாவது இனிமேல் இனிமேள் இனிமையா இனியும் இனிஷியேட் இனீ இனும் இனொரு இன்கமிங் இன்கம்ப்ளீட் இன்சு இன்டர்காம் இன்டர்காம்ல இன்டர்நெட் இன்டர்நெட்ல இன்டர்னல்
  இன்டர்வலுக்கு இன்டர்வியூக்குப் இன்டர்வெல் இன்ட்ரஸ்ட் இன்ட்ரோ இன்னி இன்னிக்கி இன்னிக்கு இன்னிக்கும் இன்னு இன்னுமா இன்னும் இன்னூம் இன்னைக்கி இன்னைக்கு
  இன்னைக்குத்தான் இன்னைக்கும் இன்னைக்குள்ள இன்னைக்கே இன்னையிலிருந்து இன்னொண்ணு இன்னொன்ன இன்னொன்னு இன்னொன்று இன்னொன்றும் இன்னொர இன்னொரு இன்னொறு இன்னோரு இன்பாக்ஸ்
  இன்ரு இன்ற இன்று இன்றே இன்றைக்கு இன்றைக்குள்ள இன்றைக்கே இன்றைய இன்வாய்ஸ் இன்வாய்ஸ்ல இன்விடேஷன் இன்வெர்ட்டரும் இன்வெர்ட்டர் இன்வைட்டை இன்ஸ்டால் இப்ப இப்படி
  இப்படிக் இப்படிச் இப்படித்தானா இப்படித்தான் இப்படித்தான்னு இப்படின்னா இப்படியா இப்படியெல்லாம் இப்படியே இப்படியொரு இப்படீ இப்பதாண் இப்பதான இப்பதான் இப்பத்தான
  இப்பத்தான் இப்பவரை இப்பவாவது இப்பவும் இப்பவெ இப்பவே இப்பாலயே இப்பிடி இப்பொழுது இப்போ இப்போதான் இப்போதிகு இப்போது இப்போதுதான் இப்போதைக்கு இப்போவே இப்போவ் இமேஜ்
  இமைக்காம இம்சை இம்புட்டு இம்முறை இயங்குதே இயந்திரம் இயலல இயலாது இயலாதுங்க இயலாதுப்பா இயல்பா இரட்டை இரட்டையா இரண்டரை இரண்டா இரண்டாமது இரண்டாம் இரண்டால இரண்டால்
  இரண்டாவதா இரண்டாவதாக இரண்டாவது இரண்டிலிருந்து இரண்டிலும் இரண்டில் இரண்டு இரண்டுக்கு இரண்டுக்கும் இரண்டுதான் இரண்டுமுறை இரண்டுமே இரண்டும் இரண்டுல இரண்டை
  இரண்டையும் இரண்டோட இரண்டோடு இரன்டு இரவ இரவிலிருந்து இரவிலே இரவிலேயே இரவில் இரவில்தான் இரவு இரவுக்கு இரவுக்குள் இரவுல இராத்திரி இரிக்குது இரு இருக இருகு
  இருகுது இருகும் இருகோம் இருக்க இருக்கக்கூடாது இருக்கட்டும இருக்கட்டும் இருக்கண இருக்கணும் இருக்கணும்னா இருக்கணும்னு இருக்கதுக்கே இருக்கத்தான் இருக்கனும்
  இருக்கனூம் இருக்கன் இருக்கப் இருக்கப்போறியா இருக்கற இருக்கறது இருக்கறதுல இருக்கறவரைக்கும் இருக்கறா இருக்கறாங்க இருக்கறான் இருக்கறாள் இருக்கறீங்க இருக்கறேன்
  இருக்கறோம் இருக்கலங்க இருக்கலா இருக்கலாம இருக்கலாம் இருக்கவங்க இருக்கவுக இருக்கவே இருக்கா இருக்காஆ இருக்காங்க இருக்காங்களா இருக்காங்களான்னு இருக்காங்களே
  இருக்காதீங்க இருக்காது இருக்காதே இருக்கானு இருக்கான் இருக்கான்க இருக்கான்ன இருக்கான்னா இருக்கான்னு இருக்காம இருக்காம் இருக்காம்னு இருக்கார இருக்காரு இருக்காரூ
  இருக்கார் இருக்காறு இருக்காள் இருக்கிங்க இருக்கிங்களா இருக்கியா இருக்கிர இருக்கிற இருக்கிறச்ச இருக்கிறத இருக்கிறதா இருக்கிறது இருக்கிறதுக்கு இருக்கிறதுன்னா
  இருக்கிறதுன்னு இருக்கிறதெல்லாம் இருக்கிறதை இருக்கிறதைவிட இருக்கிறதோட இருக்கிறவங்க இருக்கிறவங்ககிட்ட இருக்கிறவர்கிட்ட இருக்கிறா இருக்கிறாங்க இருக்கிறான்
  இருக்கிறாய் இருக்கிறார் இருக்கிறார்கள் இருக்கிறாள் இருக்கிறீங்க இருக்கிறீங்களா இருக்கிறீர்களா இருக்கிறீர்கள் இருக்கிறேன் இருக்கிறோம் இருக்கிற் இருக்கீங
  இருக்கீங்க இருக்கீங்கன்னு இருக்கீங்கலா இருக்கீங்களா இருக்கீங்களே இருக்கு இருக்குங்க இருக்குங்களா இருக்குடா இருக்குத இருக்குதா இருக்குதானு இருக்குதானே
  இருக்குதான்னு இருக்குதாம் இருக்குது இருக்குதுங்க இருக்குதுங்களா இருக்குதுன்னு இருக்குதுப்பா இருக்குதுய்யா இருக்குதுல்ல இருக்குதே இருக்குதேப்பா இருக்குதோ
  இருக்குனு இருக்குன்ன இருக்குன்னு இருக்குன்னே இருக்குப்பா இருக்குமா இருக்குமாம் இருக்குமே இருக்குமோ இருக்குமோன்னு இருக்கும் இருக்கும்னு இருக்கும்போதே
  இருக்கும்ல இருக்குய்யா இருக்குற இருக்குறதுக்கு இருக்குறதுதான் இருக்குறவங்கள இருக்குறா இருக்குறாங்க இருக்குறான் இருக்குறாள் இருக்குறீங்க இருக்குறேன்
  இருக்குறோம் இருக்குல்ல இருக்கூம் இருக்கே இருக்கேண் இருக்கேன இருக்கேன் இருக்கேன்னு இருக்கேம்பா இருக்கையில இருக்கோம இருக்கோம் இருக்க்க இருக்க்கா இருங்க
  இருங்கண்ணா இருங்கண்ணே இருங்கன்னு இருங்கப்பா இருங்கம்மா இருங்கள் இருங்கு இருங்கோ இருடா இருடி இருட்டறதுக்குள் இருட்டிடுச்சு இருட்டுல இருண்டிருக்கு இருதடவை
  இருநூறு இருந்த இருந்ததா இருந்ததாம் இருந்ததால இருந்ததாலே இருந்ததால் இருந்ததால்தான் இருந்ததாள் இருந்தது இருந்ததுங்க இருந்ததுங்கோ இருந்ததுனால இருந்ததுன்னு
  இருந்ததே இருந்தன் இருந்தன்க இருந்தப்ப இருந்தப்போ இருந்தவங்க இருந்தா இருந்தாங்க இருந்தான் இருந்தான்க இருந்தாய் இருந்தாரு இருந்தார் இருந்தார்கள் இருந்தாலு
  இருந்தாலும் இருந்தால் இருந்தாளும் இருந்தாள் இருந்தியா இருந்திருக்காங்க இருந்திருக்கான் இருந்திருக்கிறான் இருந்திருக்கிறாய் இருந்திருக்கிறார்கள்
  இருந்திருக்கிறாள் இருந்திருக்கிறீர்கள் இருந்திருக்கிறேன் இருந்திருக்கிறோம் இருந்திருக்கீங்க இருந்திருக்கு இருந்திருக்கும் இருந்திருக்கேன் இருந்திருக்கோம்
  இருந்திருந்தா இருந்திருந்தேன் இருந்திருப்பாங்க இருந்திருப்பான் இருந்திருப்பாய் இருந்திருப்பார்கள் இருந்திருப்பாள் இருந்திருப்பீங்க இருந்திருப்பீர்கள்
  இருந்திருப்பேன் இருந்திருப்போம் இருந்தீங்க இருந்தீங்களா இருந்தீர்கள் இருந்து இருந்துக்கிறேன் இருந்துக்கோங்க இருந்துச்சா இருந்துச்சாம்பா இருந்துச்சு
  இருந்துச்சுங்க இருந்துச்சுன்னா இருந்துட்டுப் இருந்துட்டேன் இருந்துது இருந்தும் இருந்துராதீங்க இருந்துருங்க இருந்தூ இருந்தே இருந்தேண் இருந்தேன இருந்தேனுங்க
  இருந்தேன் இருந்தோம் இருந்த்து இருன்க இருன்தது இருன்தா இருபத இருபதா இருபதில் இருபது இருபதுக்கு இருபதுதான் இருபதும் இருபதுல இருபதை இருபதையும் இருபதோட
  இருபத்திரெண்டு இருபத்தொன்னு இருபத்தொன்று இருபாங்க இருபாரு இருபேன் இருப்ப இருப்பது இருப்பதை இருப்பா இருப்பாங் இருப்பாங்க இருப்பாங்கன்னு இருப்பாண் இருப்பான
  இருப்பான் இருப்பான்க இருப்பாய் இருப்பார இருப்பாரு இருப்பாருல்ல இருப்பார் இருப்பார்கள் இருப்பாள் இருப்பியா இருப்பீங்க இருப்பீங்களா இருப்பீர்கள் இருப்பேங்க
  இருப்பேன இருப்பேனுங்க இருப்பேனே இருப்பேன் இருப்பேன்னு இருப்போம் இருமல இருமல் இருமள் இருமுறை இருமுறைதான் இருமுறையா இருய்யா இருவது இருவருக்கு இருவருடன் இருவருமே
  இருவரும் இருவரை இருவரையும் இருவரோட இருவரோடும் இருவர்கிட்ட இரூ இறக்க இறக்கட்டுமா இறக்கணும் இறக்கம் இறக்கற இறக்கறாங்க இறக்கறான் இறக்கறேன் இறக்கறோம் இறக்கி
  இறக்கினாங்க இறக்கினான் இறக்கினேன் இறக்கினோம் இறக்கிறாங்க இறக்கிறான் இறக்கிறேன் இறக்கிறோம் இறக்கிவிட்டுட்டாங்க இறக்கு இறக்குங்க இறக்குங்கள் இறக்குற இறக்குறாங்க
  இறக்குறான் இறக்குறேன் இறக்குறோம் இறங்கணுமா இறங்கணும் இறங்கமுடியுமா இறங்கலன்னாலும் இறங்கலாமா இறங்கலாம் இறங்காதா இறங்காதீங்க இறங்காம இறங்கி இறங்கிக்கிறேன்
  இறங்கிக்கோங்க இறங்கிடுச்சுங்கோ இறங்கிடுச்சுப்பா இறங்கிடுது இறங்கிடுறேன் இறங்கிட்டா இறங்கிட்டாங்க இறங்கிட்டான் இறங்கிட்டிருந்தார் இறங்கிட்டிருந்தேனாம்
  இறங்கிட்டீங்க இறங்கிட்டேன் இறங்கிட்டோம் இறங்கினதும் இறங்கினப்போ இறங்கினா இறங்கினாங்க இறங்கினான் இறங்கினீங்க இறங்கினேன் இறங்கினோம் இறங்கிப் இறங்கியதும்
  இறங்கிருங்க இறங்கு இறங்குங்க இறங்குங்களேன் இறங்குனதும் இறங்குனவுடனே இறங்கும்போது இறங்குற இறங்குறா இறங்குறாங்க இறங்குறான் இறங்குறீங்க இறங்குறேன் இறங்குறோம்
  இறங்குவாங்க இறங்குவான் இறங்குவீங்க இறங்குவேன் இறங்குவோம் இறுக்கமா இறுக்கித்தர்றீங்களா இறுக்கினா இறுக்கிவிடணும் இறுக்குங்க இறுக்குனா இறுதி இறுதிக்கு இறுதியில
  இலகு இலக்கம் இலக்கம்தானான்னு இலக்கு இலவச இலவசமா இலவசம் இலவசம்தானே இலாம இலிருந்து இலை இலையில இலையெல்லாம் இலைல இல்ல இல்லங் இல்லங்க இல்லங்கா இல்லங்கோ இல்லடா
  இல்லடி இல்லதான் இல்லன இல்லனா இல்லனு இல்லன்ன இல்லன்னா இல்லன்னு இல்லபா இல்லப்ப இல்லப்பா இல்லம்மா இல்லயா இல்லயே இல்லய் இல்லவே இல்லவேயில்லை இல்லா இல்லாடி
  இல்லாட்டி இல்லாட்டியும் இல்லாட்டீ இல்லாத இல்லாததால இல்லாததால் இல்லாதது இல்லாததை இல்லாதப்ப இல்லாதவங்க இல்லாதி இல்லாம இல்லாமதான் இல்லாமலே இல்லாமல் இல்லாமே
  இல்லாம் இல்லிங்க இல்லியே இல்லீங் இல்லீங்க இல்லீங்கண்ணா இல்லீங்களா இல்லே இல்லேன்னா இல்லேன்னு இல்லை இல்லைங் இல்லைங்க இல்லைனா இல்லைன்னு இல்லையா இல்லையான்னு
  இல்லையாம் இல்லையினாலும் இல்லையென்றா இல்லையே இல்லையோ இல்லைையே இளை இழ இழக்க இழக்கற இழக்கறாங்க இழக்கறீங்க இழக்கறேன் இழக்கறோம் இழக்கிறாங்க இழக்கிறீங்க இழக்கிறேன்
  இழக்கிறோம் இழக்குற இழக்குறாங்க இழக்குறீங்க இழக்குறேன் இழக்குறோம் இழந்த இழந்தது இழந்தாங்க இழந்தீங்க இழந்தேன் இழந்தோம் இழப்புக்கு இழப்பை இழுக்க இழுக்கச்
  இழுக்கறாங்க இழுக்கறீங்க இழுக்காதீங்க இழுக்கிறீங்க இழுக்குது இழுக்கும்போது இழுக்குறது இழுத்தடிக்கிறீங்களே இழுத்தடிச்சா இழுத்து இழுத்துக்கிட்டே இழுத்துட்டாங்க
  இழுத்துட்டீங்க இழுத்துப் இழுப்பாங்க இழுவையா இவங்க இவங்ககிட்ட இவங்கதான் இவங்கள இவங்களுக்கு இவங்களை இவங்களோட இவங்கள் இவங்கோட இவனுக்கு இவனை இவனோட இவன் இவன்க
  இவன்கிட்ட இவருக்கு இவரை இவரோட இவர் இவர்கள் இவர்கிட்ட இவளவு இவளுக்கு இவளை இவளோட இவள் இவள்கிட்ட இவை இவைகள் இவைதான் இவையெல்லாம் இவ்ளவு இவ்ளோ இவ்ளோதான் இவ்வலவு
  இவ்வளவு இவ்வளவுதானே இவ்வளவுதான் இவ்வளவுன்னு இஷ்டப்படி இஷ்டமில்லதான் இஷ்டம் ஈசிய ஈசியா ஈடாகாதுங்க ஈடிஏ ஈடு ஈடே ஈமெயில் ஈரம ஈரமா ஈரம் ஈரம்மா ஈறமா ஈவினிங் ஈஸி
  ஈஸியா ஈஸியாயிடுச்சு ஈஸியாயிருக்கு ஈஸீயா உக்காந்தா உக்காந்தாச்சா உக்காந்திருக்க உக்காந்திருக்கியே உக்காந்திருக்கு உக்காந்திருக்கேன் உக்காந்திருங்க
  உக்காந்திருந்தான் உக்காந்திருப்பார் உக்காந்து உக்காந்துக்கலாம் உக்கார உக்கார்ந்திருங்க உஙக உங்க உங்ககிட உங்ககிட்ட உங்ககிட்டே உங்ககீட்ட உங்ககூட உங்கக்கிட்ட
  உங்கக்கு உங்கது உங்கள உங்களால உங்களாலே உங்களால் உங்களால்தான் உங்களிடம் உங்களுக்காக உங்களுக்கு உங்களுக்குக் உங்களுக்குத்தான் உங்களுக்கே உங்களுடைய உங்களுடையது
  உங்களை உங்களைய உங்களோட உங்களோடது உங்களோடதுதானா உங்கள் உங்கள்கிட்ட உங்கள்ட்ட உங்கள்ளுக்கு உங்கிட்ட உங்க் உசிர உசிரை உசுர உச்சி உடன உடனடியா உடனடியாக உடனே உடன்
  உடன்பாடு உடன்பு உடம்ப உடம்பு உடம்புக்கு உடம்புக்குள்ள உடம்பும் உடம்பூ உடம்பெல்லாம் உடம்பே உடம்பை உடுத்திக்கிட்டு உடை உடைக்க உடைக்கணும் உடைக்கமுடியுமா
  உடைக்கமுடியும் உடைக்கற உடைக்கறாங்க உடைக்கறீங்க உடைக்கறேன் உடைக்கறோம் உடைக்கலாம் உடைக்கவேண்டும் உடைக்கிற உடைக்கிறது உடைக்கிறாங்க உடைக்கிறீங்க உடைக்கிறேன்
  உடைக்கிறோம் உடைக்குது உடைக்குற உடைக்குறாங்க உடைக்குறீங்க உடைக்குறேன் உடைக்குறோம் உடைச்சு உடைஞ்ச உடைஞ்சதால உடைஞ்சது உடைஞ்சாங்க உடைஞ்சாச்சு உடைஞ்சிடுச்சு
  உடைஞ்சிடும் உடைஞ்சிருக்க உடைஞ்சிருக்கா உடைஞ்சிருக்கு உடைஞ்சிருச்சு உடைஞ்சிருந்தது உடைஞ்சிருந்தா உடைஞ்சிருந்துச்சு உடைஞ்சீங்க உடைஞ்சு உடைஞ்சுடுச்சு உடைஞ்சேன்
  உடைஞ்சோம் உடைத்த உடைத்தாங்க உடைத்தீங்க உடைத்தேன் உடைத்தோம் உடைந்த உடைந்தது உடைந்தாங்க உடைந்திருக்கிறது உடைந்தீங்க உடைந்துபோச்சு உடைந்தேன் உடைந்தோம்
  உடையக்கூடிய உடையற உடையாம உடையுது உடையுற உட்கார உட்காரறா உட்காரறாங்க உட்காரறான் உட்காரறாள் உட்காரறீங்க உட்காரறேன் உட்காரறோம் உட்காரலாமா உட்காராதீங்க உட்காரு
  உட்காருங்க உட்காருங்கடா உட்காருங்கடி உட்காருங்கண்ணா உட்காருங்கப்பா உட்காருங்கம்மா உட்காருங்கோ உட்காருடா உட்காருடி உட்காருது உட்காரும் உட்காருவா உட்காருவாங்க
  உட்காருவான் உட்காருவாள் உட்காருவீங்க உட்காருவேன் உட்காருவோம் உட்கார் உட்கார்கிறா உட்கார்கிறாங்க உட்கார்கிறான் உட்கார்கிறார் உட்கார்கிறாள் உட்கார்கிறீங்க
  உட்கார்கிறேன் உட்கார்கிறோம் உட்கார்ந்த உட்கார்ந்தது உட்கார்ந்தா உட்கார்ந்தாங்க உட்கார்ந்தான் உட்கார்ந்தார் உட்கார்ந்தாள் உட்கார்ந்திருக்கணும்
  உட்கார்ந்திருக்காங்க உட்கார்ந்திருக்கு உட்கார்ந்திருக்கேன் உட்கார்ந்திருக்கோம் உட்கார்ந்திருந்தப்போ உட்கார்ந்திருந்தேன் உட்கார்ந்தீங்க உட்கார்ந்து
  உட்கார்ந்துட்டாங்க உட்கார்ந்துட்டேன் உட்கார்ந்துட்டோம் உட்கார்ந்தேன் உட்கார்ந்தோம் உட்கார்றது உட்கார்றா உட்கார்றாங்க உட்கார்றான் உட்கார்றாள் உட்கார்றீங்க
  உட்கார்றேன் உட்கார்றோம் உட்பட உணர்ச்சியா உணர்ந்துட்டேன் உணர்ந்தேன் உணவு உணவுக்கு உணவே உணவை உண் உண்டா உண்மை உண்மைதான் உண்மையா உண்மையான உண்மையான்னு உண்மையில
  உண்மையிலேயே உண்மையென்று உதவ உதவறீங்களா உதவல உதவி உதவிக்கு உதவிக்குக்கூட உதவினதுக்கு உதவியா உதவியாளர் உதவியும் உதவியை உதவியைக் உதவீ உதவுங்க உதவுங்கப்பா உதவும்
  உதவும்னு உதவுறியா உதவுறேன் உதாரணத்தோட உதாரணம் உத்தேசமே உத்தேசம் உனக்க உனக்காக உனக்கு உனக்குத் உனக்குத்தான் உனக்கும் உனக்கே உனது உன் உன்கிட்ட உன்கூட உன்ன
  உன்னால உன்னாலே உன்னால் உன்னால்தான் உன்னிடம் உன்னுடைய உன்னை உன்னைய உன்னோட உன்னோடது உபயோகிக்கவே உபயோகிச்ச உப்ப உப்பா உப்பு உப்புமா உப்புமாவுக்கு உப்புமாவுல
  உப்பே உம் உம்மேல உயரத்துக்கு உயரமா உயர்ந்த உயிரை உர உரத்த உரம் உரிக்கவே உரிக்கிற உரிக்கும்போது உரிக்கும்போதே உரிச்சா உரிஞ்சு உரிமையாளரிடம் உருதி உருப்படியா
  உருளைக்கிழங்கு உருளைக்கிழங்கை உருவாகாது உருவி உரையாட உரையாடலை உரையாடலைப் உறவினர் உறவினர்கள் உறவுக்காரங்க உறுதி உறுதிப்படுத்தப்பட்ட உறுதிப்படுத்தல்
  உறுதிப்படுத்திக்கோ உறுதிப்படுத்திடுங்க உறுதிப்படுத்திட்டு உறுதிப்படுத்தின உறுதிப்படுத்துங்க உறுதிப்படுத்துற உறுதிப்படுத்துறேன் உறுதியா உறுதியான உறுதியில்லை
  உறுத்திக்கிட்டே உறை உறையை உற்சாகம் உலகப் உலரா உலர்ந்த உலர்ந்துடுச்சு உலாத்திட்டு உல்ல உல்லே உளறல் உளறாத உளறுற உளைச்சல் உள்பக்கம் உள்ல உள்ள உள்ளடக்கத்தை
  உள்ளடக்கம் உள்ளதான் உள்ளப்பக்கமா உள்ளம் உள்ளியா உள்ளிருந்த உள்ளுக்குள்ள உள்ளுக்குள்ளே உள்ளூர உள்ளே உள்ளேதான் உஷ்ணமோ ஊகமா ஊகிக்காதீங்க ஊகிச்சு ஊசி ஊஞ்சல்
  ஊட்டிவிடு ஊட்டுறேன் ஊதி ஊத்த ஊத்தப் ஊத்தப்பம் ஊத்தலாமா ஊத்தலாம்னு ஊத்தாம ஊத்தி ஊத்திக் ஊத்திக்கிட்டு ஊத்தித் ஊத்தினா ஊத்தினேன் ஊத்திப் ஊத்து ஊத்துதுங்க
  ஊத்தும்போது ஊத்துவோம் ஊத்தேன் ஊரிலிருந்து ஊரில் ஊரு ஊருக்கு ஊருக்குப் ஊரை ஊரைவிட்டு ஊர் ஊர்ந்துதான் ஊர்ல ஊர்லதான் ஊர்வலத்துக்கு ஊர்வலம் ஊற ஊறுகாயை ஊறுகாய்
  ஊறுன ஊழியர் ஊழியர்களுக்கு ஊழியர்கிட்ட எக்கச்சக்கமா எக்ஸாமிலிருந்து எக்ஸாமில் எக்ஸாமுக்கு எக்ஸாமை எக்ஸாம் எக்ஸாம்ல எக்ஸிட் எக்ஸ்கியூஸ் எக்ஸ்சேஞ்சுக்கு
  எக்ஸ்சேஞ்ச் எக்ஸ்டரா எக்ஸ்ட்ர எக்ஸ்ட்ரா எக்ஸ்ரே எங்க எங்கங்க எங்கடா எங்கடி எங்கண்ணு எங்கதான் எங்கனு எங்கன்னு எங்கப்பா எங்கம்மா எங்கய எங்கயாச்சும் எங்கயாவது
  எங்கயிருந்து எங்கயும் எங்கயோ எங்கருந்து எங்கள எங்களக்கு எங்களால எங்களால் எங்களிடம் எங்களுக்க எங்களுக்கு எங்களுக்கும் எங்களுக்கே எங்களுடைய எங்களை எங்களைத்
  எங்களைப் எங்களோட எங்களோடது எங்கள் எங்கள்கிட்ட எங்கவரைக்கும் எங்காச்சும் எங்காவது எங்கிட்ட எங்கியோ எங்கிருந்து எங்குமே எங்கும் எங்கெ எங்கெங்க எங்கெங்கயோ
  எங்கெல்லாம் எங்கே எங்கேனு எங்கேன்னு எங்கேயாச்சும் எங்கேயாவது எங்கேயிருந்து எங்கேயுமே எங்கேயும் எங்கேயோ எங்கோ எங்க் எங்ஙே எச்சரிக்கை எடத்துல எடம் எடு எடுக
  எடுக்க எடுக்கக் எடுக்கச் எடுக்கணுமா எடுக்கணும் எடுக்கனும் எடுக்கமாட்டாங்க எடுக்கமாட்டான் எடுக்கமாட்டேன் எடுக்கற எடுக்கறது எடுக்கறதுக்கு எடுக்கறப்ப எடுக்கறா
  எடுக்கறாங்க எடுக்கறான் எடுக்கறார் எடுக்கறாள் எடுக்கறீங்க எடுக்கறீர்கள் எடுக்கறேன் எடுக்கறோம் எடுக்கல எடுக்கலன்னா எடுக்கலன்னு எடுக்கலாமா எடுக்கலாம்
  எடுக்கலாம்னு எடுக்கலை எடுக்கலைன்னு எடுக்கலையே எடுக்கல்ல எடுக்கவில்லை எடுக்கவே எடுக்கவேண்டும் எடுக்காதப்பா எடுக்காதீங்க எடுக்காதே எடுக்காம எடுக்காமல் எடுக்கிற
  எடுக்கிறது எடுக்கிறதுக்கு எடுக்கிறதுக்குள்ள எடுக்கிறதை எடுக்கிறா எடுக்கிறாங்க எடுக்கிறான் எடுக்கிறார் எடுக்கிறார்கள் எடுக்கிறாள் எடுக்கிறியா எடுக்கிறீங்க
  எடுக்கிறீங்களா எடுக்கிறீர்கள் எடுக்கிறேன் எடுக்கிறோம் எடுக்கு எடுக்குது எடுக்கும் எடுக்குற எடுக்குறதுக்கு எடுக்குறப்ப எடுக்குறா எடுக்குறாங்க எடுக்குறான்
  எடுக்குறார் எடுக்குறாள் எடுக்குறியா எடுக்குறீங்க எடுக்குறீங்களா எடுக்குறீர்கள் எடுக்குறேன் எடுக்குறோம் எடுங்க எடுங்கள எடுங்கள் எடுதா எடுது எடுதுட்டு எடுத்த
  எடுத்ததால எடுத்தது எடுத்ததுக்கப்புறம் எடுத்ததும் எடுத்தப்புறம் எடுத்தப்போ எடுத்தா எடுத்தாங்க எடுத்தாச்சா எடுத்தாச்சு எடுத்தாச்சுன்னு எடுத்தாதான் எடுத்தாந்தா
  எடுத்தாந்து எடுத்தான் எடுத்தாய் எடுத்தார் எடுத்தாள் எடுத்திடு எடுத்திடுங்க எடுத்திட்டு எடுத்தியா எடுத்திரலாம்னு எடுத்திருக்கலாம் எடுத்திருக்காங்க
  எடுத்திருக்கான் எடுத்திருக்கு எடுத்திருக்கேன் எடுத்திருந்தா எடுத்திருந்தேன் எடுத்தீங்க எடுத்தீங்களா எடுத்தீர்கள் எடுத்து எடுத்துகிட்டேன் எடுத்துகோ
  எடுத்துகோங்க எடுத்துக் எடுத்துக்க எடுத்துக்கங்க எடுத்துக்கணும் எடுத்துக்கப் எடுத்துக்கப்பா எடுத்துக்கறதுதான் எடுத்துக்கறீங்களா எடுத்துக்கறேன் எடுத்துக்கல
  எடுத்துக்கலாமா எடுத்துக்கலாமுங்க எடுத்துக்கலாம் எடுத்துக்கலாம்னு எடுத்துக்கலையா எடுத்துக்காதீங்க எடுத்துக்காம எடுத்துக்கிடுதேன் எடுத்துக்கிட்டன்
  எடுத்துக்கிட்டா எடுத்துக்கிட்டாங்க எடுத்துக்கிட்டாங்களா எடுத்துக்கிட்டான் எடுத்துக்கிட்டார் எடுத்துக்கிட்டியா எடுத்துக்கிட்டீங்க எடுத்துக்கிட்டீங்களா
  எடுத்துக்கிட்டீர்கள் எடுத்துக்கிட்டு எடுத்துக்கிட்டேன எடுத்துக்கிட்டேன் எடுத்துக்கிட்டேன்ங்க எடுத்துக்கிட்டோம் எடுத்துக்கிறீகளா எடுத்துக்கிறேன் எடுத்துக்குங்க
  எடுத்துக்குது எடுத்துக்குறேன் எடுத்துக்குவாங்க எடுத்துக்குவீங்களா எடுத்துக்குவேன் எடுத்துக்குவோம் எடுத்துக்கொ எடுத்துக்கொடுங்க எடுத்துக்கொள்
  எடுத்துக்கொள்கிறேன் எடுத்துக்கொள்ள எடுத்துக்கொள்ளுங்கள் எடுத்துக்கோ எடுத்துக்கோங் எடுத்துக்கோங்க எடுத்துக்கோப்பா எடுத்துக்கோம்மா எடுத்துச் எடுத்துடு
  எடுத்துடுங்க எடுத்துடுவாங்க எடுத்துடுவேன் எடுத்துட்ட எடுத்துட்டன் எடுத்துட்டா எடுத்துட்டாங்க எடுத்துட்டான் எடுத்துட்டாரு எடுத்துட்டார் எடுத்துட்டியா
  எடுத்துட்டிருக்கேன் எடுத்துட்டிருந்தேன் எடுத்துட்டீங்க எடுத்துட்டு எடுத்துட்டுக் எடுத்துட்டுப் எடுத்துட்டேன எடுத்துட்டேன் எடுத்துட்டோமே எடுத்துட்டோம்
  எடுத்துத் எடுத்துப் எடுத்துப்பாங்க எடுத்துப்பேன் எடுத்துப்போம் எடுத்துருங்க எடுத்துருங்கப்பா எடுத்துரைக்க எடுத்துவச்சா எடுத்துவந்தா எடுத்துவந்தாங்க
  எடுத்துவந்தான் எடுத்துவந்துட்டேன் எடுத்துவந்தேன் எடுத்துவந்தோம் எடுத்துவருவாங்க எடுத்துவருவேன் எடுத்துவர்றேன் எடுத்துவர்றோம் எடுத்துவா எடுத்துவாங்க எடுத்துவை
  எடுத்துவைக்கட்டுமா எடுத்துவைங்க எடுத்துவைப்பாங்க எடுத்துவைம்மா எடுத்தேண் எடுத்தேன எடுத்தேன் எடுத்தோம் எடுப்பா எடுப்பாங்க எடுப்பான் எடுப்பாய் எடுப்பார்
  எடுப்பாள் எடுப்பீங்க எடுப்பீங்களா எடுப்பீர்கள் எடுப்பேன் எடுப்போம் எடை எடைய எட்ட எட்டரை எட்டல எட்டா எட்டாதுங்க எட்டாம் எட்டால எட்டால் எட்டாவது எட்டிப் எட்டில்
  எட்டு எட்டுக்கு எட்டுதான் எட்டும் எட்டுல எட்டை எட்டையும் எட்டோட எட்த எட்து எண் எண்டு எண்ணங்கள் எண்ணமே எண்ணம் எண்ணி எண்ணிக் எண்ணிக்கப்பா எண்ணிக்கை
  எண்ணிக்கையைவிட எண்ணிப் எண்ணு எண்ணுக்கு எண்ணும்போது எண்ணுல எண்ணெய் எண்ணை எண்பது எத எதனால எதனால் எதற்கு எதாச்சு எதாச்சும் எதால எதாவது எதிராப்புல எதிரே எதிர்
  எதிர்த்த எதிர்பாக்குற எதிர்பாத்த எதிர்பாத்தா எதிர்பார்க்கப்படும் எதிர்பார்க்கல எதிர்பார்க்கலை எதிர்பார்க்கவே எதிர்பார்த்ததைவிட எதிர்பார்த்தேன் எதிர்பார்ப்பே
  எதிர்ப்பக்கம் எதிர்வீடு எதிர்வீட்டுக்கு எதிர்வீட்டுல எதில எதிலாச்சும் எதிலாவது எதிலிருந்து எதிலுமே எது எதுகு எதுக்காக எதுக்காச்சும் எதுக்காவது எதுக்கு
  எதுக்குன்னு எதுக்குமே எதுக்கூ எதுடைய எதுனால எதுனாவது எதுன்னு எதுன்னே எதுப்பா எதுல எதுவானாலும் எதுவாவது எதுவும எதுவுமில்ல எதுவுமே எதுவும் எதுவூம் எதுவோ
  எதெல்லாம் எதை எதையும் எதையோ எதோ எதோட எத்தணை எத்தன எத்தனாவது எத்தனை எத்தனைக்கு எத்தனைக்கும் எத்தனையாவது எத்தனையோ எத்தன்ன எந்த எந்தது எந்தத் எந்தப் எந்தவிதமான
  எந்தா எந்திரிக்க எந்திரிக்கவே எந்திரிச்சு எந்தெந்த எந்தெந்தப் எந்நேரமும் எனககு எனகாக எனகும் எனக்க எனக்காக எனக்காக் எனக்கான எனக்கானது எனக்கில்ல எனக்கு எனக்குக்
  எனக்குச் எனக்குத் எனக்குத்தான் எனக்குன்னு எனக்குப் எனக்கும எனக்குமே எனக்கும் எனக்கென்ன எனக்கென்னவோ எனக்கே எனக்கொரு எனக்க்கு எனங்க எனதா எனது எனனால எனனென்ன
  எனர்ஜி எனவே எனைக் என் என்க என்கிட் என்கிட்ட என்கிட்டயும் என்கிட்டிருந்து என்கிட்டே என்கூட என்ட்ரி என்ண என்ன என்னங் என்னங்க என்னங்கப்பா என்னங்கம்மா என்னங்கறது
  என்னடா என்னடி என்னதான் என்னது என்னத்த என்னத்தச் என்னத்தை என்னனு என்னன்ணு என்னன்ன என்னன்னா என்னன்னு என்னப்பா என்னமா என்னம்மா என்னய்யா என்னவோ என்னா என்னாச்சு
  என்னாச்சுன்னு என்னாச்சும் என்னான்னு என்னால என்னாலே என்னாலேயே என்னால் என்னால்தான் என்னாள என்னாவது என்னிடமிருந்து என்னிடம் என்னு என்னுடைய என்னுடையது என்னென
  என்னென்ன என்னெல்லாம் என்னே என்னை என்னைக் என்னைச் என்னைப் என்னைய என்னையும் என்னையே என்னோட என்னோடது என்னோடதுங்க என்னோடய என்னோடயது என்னோடே என்பது என்ரு என்ற
  என்றாச்சு என்றாலும் என்றால் என்று என்றும் என்வலப்ல எபவும் எபிசோடு எபிசோட் எப்டி எப்ப எப்பங்க எப்படி எப்படிங்க எப்படிச் எப்படிடா எப்படிடி எப்படித் எப்படித்தான்
  எப்படிப் எப்படிம்மா எப்படியாச்சு எப்படியாச்சும் எப்படியாவது எப்படியிருக்கு எப்படியிருந்தாலும் எப்படியும் எப்படியெல்லாம் எப்படியோ எப்படிலே எப்படீ எப்பதான்
  எப்பத்தான் எப்பத்திலிருந்து எப்பப் எப்பவம் எப்பவரை எப்பவரைக்கும் எப்பவாச்சும் எப்பவாவது எப்பவுமே எப்பவும் எப்பவோ எப்பாச்சும் எப்பிடி எப்பூடி எப்பொழுது எப்போ
  எப்போதான் எப்போதாவது எப்போது எப்போதுமே எப்போதும் எப்போதெல்லாம் எப்போன்னு எப்போயும் எப்போலிருந்து எப்போவ எப்போவாச்சும் எப்போவாவது எப்போவும் எம்புள்ள எரர்
  எரிசலா எரிச்சல எரிச்சலா எரிச்சலுக்கு எரிச்சலூட்டாத எரிச்சலூட்டாதீங்க எரிச்சலூட்டு எரிச்சலூட்டுறதை எரிச்சல் எரிச்சல்தான் எரிச்சளா எரிஞ்சதும் எரிஞ்சா எரிஞ்சு
  எரிஞ்சுது எரியல எரியலீங்க எரியலையே எரியவே எரியுது எரியுதுங்க எரியுதுன்னு எரியுறாப்புல எறங்கி எறங்கிக்கங்க எறங்கியாச்சு எறி எறிகிறாங்க எறிகிறான் எறிகிறார்
  எறிகிறேன் எறிகிறோம் எறிங்க எறிஞ்ச எறிஞ்சா எறிஞ்சாங்க எறிஞ்சான் எறிஞ்சார் எறிஞ்சீங்க எறிஞ்சுட்டாங்க எறிஞ்சுட்டேன் எறிஞ்சேன் எறிஞ்சோம் எறிந்தாங்க எறிந்தான்
  எறிந்தார்கள் எறிந்தேன் எறிந்தோம் எறிய எறியணும் எறியற எறியறேன் எறியல எறியலாம் எறியலை எறியவில்லை எறியாதீங்க எறியாதே எறியாமல் எறியுங்க எறியுங்கள் எறியுற
  எறியுறாங்க எறியுறேன் எறிவாங்க எறிவான் எறிவார் எறிவீங்க எறிவேன் எறிவோம் எலக்ட்ரானிக் எலக்ட்ரீஷியன எலக்ட்ரீஷியனுக்கு எலக்ட்ரீஷியனை எலக்ட்ரீஷியன் எலாம் எலுத்து
  எலுந்து எலுமிச்சை எலெக்ட்ரீஷியனுக்கு எலே எல்ல எல்லா எல்லாத்தயும் எல்லாத்திலும் எல்லாத்துக்கும் எல்லாத்துலயும் எல்லாத்தையுமே எல்லாத்தையும் எல்லாம எல்லாமே
  எல்லாம் எல்லாருக்கும் எல்லாரும எல்லாருமே எல்லாரும் எல்லாரூம் எல்லாரையும் எல்லாரோட எல்லார்கிட்டயும் எல்லோருக்கும் எல்லோருமே எல்லோரும் எல்லோரையும் எளிதா எளிது
  எளிமையா எளிய எளுதி எளுத்து எள்ளா எழ எழந்து எழு எழுத எழுதச் எழுதணும் எழுதத் எழுதறது எழுதறதுலயும் எழுதறாங்க எழுதறீங்க எழுதறேன் எழுதறோம் எழுதல எழுதலை எழுதவில்லை
  எழுதவும் எழுதாதீங்க எழுதாதே எழுதாம எழுதாமல் எழுதி எழுதிக் எழுதிக்கங்க எழுதிக்கணும் எழுதிக்கோ எழுதிடுங்க எழுதிடுவேன் எழுதிட்டீங்க எழுதிட்டு எழுதிட்டேன்
  எழுதிட்டோம் எழுதித் எழுதின எழுதினா எழுதினாங்க எழுதினான் எழுதினார்கள் எழுதினீங்க எழுதினீர்கள் எழுதினேன் எழுதினோம் எழுதிப் எழுதிப்புட்டாங்க எழுதிய
  எழுதியிருக்கலாம் எழுதியிருக்காங்களே எழுதியிருக்கிறது எழுதியிருந்தேன் எழுதிவச்சேன் எழுதிவை எழுதீ எழுது எழுதுகிறான் எழுதுகிறார்கள் எழுதுகிறீர்கள் எழுதுகிறேன்
  எழுதுகிறோம் எழுதுங்க எழுதுங்கப்பா எழுதுங்களேன் எழுதுங்கள் எழுதுங்கோ எழுதுனது எழுதுற எழுதுறதுக்குப் எழுதுறா எழுதுறாங்க எழுதுறான் எழுதுறீங்க எழுதுறீங்களே
  எழுதுறேன் எழுதுறோம் எழுதுவாங்க எழுதுவான் எழுதுவீங்க எழுதுவேன் எழுதுவோம் எழுத்தில எழுத்து எழுத்துகள் எழுத்துக் எழுத்துப் எழுத்துல எழுத்தெல்லாம் எழுந்த
  எழுந்ததும் எழுந்தாலும் எழுந்தியா எழுந்திரு எழுந்திருக்கா எழுந்திருக்காங்க எழுந்திருக்கான் எழுந்திருக்காள் எழுந்திருக்கிறாங்க எழுந்திருக்கிறான்
  எழுந்திருக்கிறார் எழுந்திருக்கிறாள் எழுந்திருக்கிறீங்க எழுந்திருக்கிறேன் எழுந்திருக்கிறோம் எழுந்திருக்கீங்க எழுந்திருக்குது எழுந்திருக்கேன் எழுந்திருக்கோம்
  எழுந்திருங்க எழுந்திருங்கப்பா எழுந்திருங்கம்மா எழுந்திருங்கோ எழுந்திருடா எழுந்திருடி எழுந்திருந்தது எழுந்திருந்தா எழுந்திருந்தாங்க எழுந்திருந்தான்
  எழுந்திருந்தார் எழுந்திருந்தாள் எழுந்திருந்தீங்க எழுந்திருந்தேன் எழுந்திருந்தோம் எழுந்திருப்பேனா எழுந்திருப்பேன் எழுந்திருவா எழுந்திருவாங்க எழுந்திருவான்
  எழுந்திருவாள் எழுந்திருவீங்க எழுந்திருவேன் எழுந்திருவோம் எழுந்து எழுந்துகிட்டேன் எழுந்துட்டா எழுந்துட்டாங்க எழுந்துட்டான் எழுந்துட்டாள் எழுந்துட்டேன்
  எழுந்துட்டோம் எழுந்துருவேன் எழுபது எழுப்பாம எழுப்பி எழுப்பிடாதீங்கப்பா எழுப்பிடுங்க எழுப்பிடுச்சு எழுப்பினதுக்கு எழுப்பிவிடுங்க எழுப்புங்க எவனாவது எவனும்
  எவராவது எவரும் எவளாவது எவ்ளவு எவ்ளவுன்னு எவ்ளவோ எவ்ளோ எவ்ளோதான் எவ்வளவ எவ்வளவு எவ்வளவுனு எவ்வளவுன்ன எவ்வளவுன்னு எவ்வளவோ எவ்வளோ எஸ்எம்எஸ் எஸ்எம்எஸ்ல எஸ்டிமேட்
  ஏஐயா ஏங்க ஏசி ஏசிப்போட்டாலும் ஏஜெண்டுகிட்ட ஏஜென்ட் ஏஜென்ட்டிடம் ஏஜென்ட்டு ஏஜென்ட்டுக்கு ஏடிஎம்மிலிருந்து ஏடிஎம்முக்குப் ஏடிஎம்ல ஏணி ஏண் ஏண்டி ஏதாச்சு
  ஏதாச்சும் ஏதாவது ஏதாவுது ஏது ஏதும் ஏதோ ஏத்த ஏத்தாதீங்க ஏத்தி ஏத்திக்கலாமா ஏத்திட்டு ஏத்தினா ஏத்தினாங்க ஏத்திப்புட்டீங்க ஏத்திவிடு ஏத்துக்க ஏத்துக்கணும்
  ஏத்துக்கமாட்டேன் ஏத்துக்கறேன் ஏத்துக்கலன்னா ஏத்துக்கவே ஏத்துக்கிட்டாங்க ஏத்துக்கிட்டேன் ஏத்துக்கிறதுக்கு ஏத்துக்கிறேன் ஏத்துக்கோங்க ஏத்துங்க ஏத்துனதும்
  ஏத்துறதுக்கு ஏத்துறீங்க ஏனுங்க ஏனெனில் ஏனென்றால் ஏன் ஏன்டா ஏன்டி ஏன்னா ஏமாத்த ஏமாத்தமாட்டான் ஏமாத்தமாட்டேன் ஏமாத்தல ஏமாத்தலாம்னு ஏமாத்தலை ஏமாத்தாத
  ஏமாத்தாதீங்க ஏமாத்தாதே ஏமாத்திக்கிட்டான் ஏமாத்திடுச்சே ஏமாத்திட்டாங்க ஏமாத்திட்டான் ஏமாத்திட்டேன் ஏமாத்தினது ஏமாத்தினா ஏமாத்தினாங்க ஏமாத்தினான் ஏமாத்தினீங்க
  ஏமாத்தினேன் ஏமாத்தினோம் ஏமாத்து ஏமாத்துக்காரன் ஏமாத்துங்க ஏமாத்துற ஏமாத்துறதுக்குத்தானோ ஏமாத்துறா ஏமாத்துறாங்க ஏமாத்துறாங்கன்னு ஏமாத்துறாங்களா ஏமாத்துறான்
  ஏமாத்துறீங்க ஏமாத்துறேன் ஏமாத்துவாங்க ஏமாத்துவான் ஏமாத்துவேன் ஏமாந்துட்டாங்க ஏமாந்துட்டான் ஏமாந்துட்டேன் ஏமாந்துருவோம்னு ஏமாற்ற ஏமாற்றமா ஏமாற்றம்தான் ஏமாற்றாத
  ஏமாற்றாதீங்க ஏமாற்றிட்டான் ஏமாற்றினாங்க ஏமாற்றினான் ஏமாற்று ஏமாற்றுறேன் ஏமாற்றுவாங்க ஏமாளி ஏம்பா ஏம்ப்பா ஏம்மா ஏய் ஏரியா ஏரியாவும் ஏர்கனவே ஏர்பாடு ஏர்பிளேன்
  ஏற ஏறணும் ஏறமுடியுமா ஏறல ஏறலன்னா ஏறலப்பா ஏறலாமா ஏறலையே ஏறவே ஏறாது ஏறாம ஏறி ஏறிக்கலாம் ஏறிக்குவியா ஏறிக்கோ ஏறிடுச்சா ஏறிடுச்சு ஏறிட்டா ஏறிட்டாங்க ஏறிட்டான்
  ஏறிட்டியா ஏறிட்டீங்க ஏறிட்டு ஏறிட்டேன் ஏறிட்டோம் ஏறின ஏறினதும் ஏறினா ஏறினாங்க ஏறினான் ஏறினீங்க ஏறினேன் ஏறினோம் ஏறிப்போச்சு ஏறியாச்சு ஏறியிருக்கு
  ஏறியிருந்துச்சு ஏறியே ஏறு ஏறுங்க ஏறுங்கண்ணே ஏறுது ஏறுன ஏறுனவுடனே ஏறுனா ஏறுமாம் ஏறும்னு ஏறும்போது ஏறுற ஏறுறா ஏறுறாங்க ஏறுறான் ஏறுறீங்க ஏறுறேன் ஏறுறோம் ஏறுவாங்க
  ஏறுவான் ஏறுவீங்க ஏறுவேன் ஏறுவோம் ஏற்க ஏற்கனவெ ஏற்கனவே ஏற்கனே ஏற்காம ஏற்கிறீங்களா ஏற்கிறேன் ஏற்கெனவே ஏற்ப ஏற்பாட ஏற்பாடு ஏற்பாடும் ஏற்பாடுல ஏற்பாட்டுக்கு
  ஏற்றம் ஏற்றினாங்க ஏற்றுக்க ஏலு ஏலே ஏழ ஏழரை ஏழா ஏழாக ஏழாம் ஏழால ஏழால் ஏழாவது ஏழில் ஏழு ஏழுக்கு ஏழுக்குத்தான் ஏழுக்குப் ஏழுதான் ஏழும் ஏழுல ஏழை ஏழையும் ஏழோட ஐடம்
  ஐடி ஐடிய ஐடியா ஐடியாவ ஐடியாவாம் ஐடியாவுக்கு ஐடியாவை ஐடீ ஐடீயா ஐட்டத்த ஐட்டன் ஐட்டம ஐட்டம் ஐநூறு ஐந்தரை ஐந்தா ஐந்தாம் ஐந்தால ஐந்தால் ஐந்தாவது ஐந்தில் ஐந்து
  ஐந்துக்கப்புறம் ஐந்துக்கு ஐந்துக்குப் ஐந்துதான் ஐந்தும் ஐந்துல ஐந்தை ஐந்தையும் ஐந்தோட ஐந்தோடு ஐன்து ஐம்பதா ஐம்பதில் ஐம்பது ஐம்பதுக்கு ஐம்பதும் ஐம்பதுல ஐம்பதை
  ஐம்பதையும் ஐம்பதோட ஐம்பத்தொன்று ஐயா ஐயையோ ஐயோ ஐய்யா ஐஸ் ஒக்காந்து ஒக்காந்துக்கோங்க ஒடஞ்சதை ஒடஞ்சிருக்கு ஒடைஞ்சு ஒட்ட ஒட்டணும்னு ஒட்டலையே ஒட்டி ஒட்டினாப்ல
  ஒட்டிய ஒட்டியிருக்கிற ஒட்டியிருக்குதா ஒட்டியிருக்குதான்னு ஒட்டியிருந்துதா ஒட்டியே ஒட்டுங்க ஒட்டுறதுக்கு ஒண்ண ஒண்ணரை ஒண்ணா ஒண்ணாக் ஒண்ணால ஒண்ணாவது ஒண்ணில ஒண்ணு
  ஒண்ணுக்கு ஒண்ணுதானா ஒண்ணுதான் ஒண்ணுமே ஒண்ணும் ஒண்ணுல ஒண்ணூம் ஒண்ணே ஒண்ணை ஒண்ணையும் ஒண்ணொண்ணா ஒண்ணோட ஒண்னு ஒண்னும் ஒதுக்க ஒதுக்கி ஒதுக்கிடலாமா ஒதுக்கியதுக்கு
  ஒதுக்குனதுக்கு ஒதுங்கி ஒதுங்கிக்கங்க ஒதுங்கிக்கிறேனே ஒதுங்கு ஒதுங்குங்க ஒத்தடம் ஒத்தாசை ஒத்தி ஒத்து ஒத்துக்க ஒத்துக்கமாட்டேன் ஒத்துக்கறேன் ஒத்துக்கல
  ஒத்துக்கலாம் ஒத்துக்கலை ஒத்துக்கவில்லை ஒத்துக்கவே ஒத்துக்காது ஒத்துக்கிட்டாங்க ஒத்துக்கிட்டு ஒத்துக்கிட்டேன் ஒத்துக்கிறேன் ஒத்துக்குறேன் ஒத்துக்கோங்க
  ஒத்துப்போகல ஒத்துப்போகலையே ஒத்துப்போகவில்லை ஒத்துப்போறேன் ஒத்துழைக்கல ஒத்துழைச்சாங்க ஒத்துவரலியே ஒத்துவரலையே ஒத்துவராது ஒத்துவராதுய்யா ஒன்ன ஒன்னரை ஒன்னா
  ஒன்னால ஒன்னாவது ஒன்னில ஒன்னு ஒன்னுக்கு ஒன்னுதான் ஒன்னுமில்ல ஒன்னுமே ஒன்னும் ஒன்னுல ஒன்னே ஒன்னையும் ஒன்னோட ஒன்பதரை ஒன்பதா ஒன்பதாம் ஒன்பதால ஒன்பதால் ஒன்பதாவது
  ஒன்பதில் ஒன்பது ஒன்பதுக்கு ஒன்பதுதான் ஒன்பதும் ஒன்பதுல ஒன்பதை ஒன்பதையும் ஒன்பதோட ஒன்றரை ஒன்றாக ஒன்றாய் ஒன்றால் ஒன்றாவது ஒன்றின் ஒன்றில் ஒன்று ஒன்றுக்கு
  ஒன்றுமில்லை ஒன்றுமே ஒன்றும் ஒன்றே ஒன்றேகால் ஒன்றேமுக்கால் ஒன்றை ஒன்றோடு ஒபன் ஒப்படைக்கட்டும் ஒப்படைக்கலாம் ஒப்படைக்கிறாராம் ஒப்படைங்க ஒப்படைச்சா
  ஒப்படைச்சிடலாம் ஒப்படைச்சிடுங்க ஒப்படைச்சிட்டு ஒப்படைச்சிருங்க ஒப்படைச்சுடுங்க ஒப்படைச்சுட்டு ஒப்படைச்சுட்டுப் ஒப்படைச்சுட்டேன் ஒப்படைச்சுருங்க ஒப்படைப்பேன்
  ஒப்பந்தம் ஒப்பன் ஒப்புக்கறேன் ஒப்புதலோட ஒப்புதல் ஒம்பத ஒம்பதா ஒம்பதால ஒம்பதால் ஒம்பது ஒம்பதுக்கு ஒம்பதுதான் ஒம்பதுல ஒம்பதை ஒம்பதையும் ஒம்பதோட ஒரிஜினலா ஒரு
  ஒருகா ஒருக்க ஒருக்கா ஒருதடவை ஒருதரம் ஒருதர் ஒருத்தன் ஒருத்தர ஒருத்தரே ஒருத்தரை ஒருத்தரையும் ஒருத்தரையொருத்தர் ஒருத்தரோட ஒருத்தர் ஒருத்தர்கிட்ட ஒருத்தி
  ஒருத்திதான் ஒருநாளும் ஒருநாள் ஒருநேரம் ஒருபோதும் ஒருமணி ஒருமுரை ஒருமுற ஒருமுறை ஒருமுறையாவது ஒருவராவது ஒருவர் ஒருவாட்டி ஒருவாட்டியா ஒருவேளை ஒரே ஒரேயடியாக ஒரேய்
  ஒறு ஒறே ஒலி ஒலிக்க ஒலிக்குதுங்க ஒலிச்சதும் ஒலியா ஒளிஞ்சிருக்கு ஒளுங்கா ஒழுக ஒழுகறதைக் ஒழுகலே ஒழுகிட்டு ஒழுகிட்டே ஒழுகுது ஒழுகுதுன்னு ஒழுகுதே ஒழுகுற
  ஒழுகுறதுக்கு ஒழுகுறதை ஒழுங்க ஒழுங்கா ஒழுங்கான ஒழுங்கு ஒழுங்குபடுத்தி ஒவ்வல ஒவ்வொண்ணா ஒவ்வொரு ஒவ்வொருத்தருக்கும் ஒவ்வொருத்தரும் ஒவ்வொரும் ஒவ்வொறு ஓகி ஓகெ ஓகே
  ஓகேங்க ஓகேதான் ஓகேன்னு ஓகேப்பா ஓகேம்மா ஓகேவா ஓகேவான்னு ஓக்கே ஓஞ்சிருக்கு ஓட ஓடறா ஓடறாங்க ஓடறான் ஓடறாள் ஓடறீங்க ஓடறேன் ஓடறோம் ஓடல ஓடலன்னா ஓடவே ஓடாம ஓடி
  ஓடிக்கிட்டிருக்கு ஓடிக்கிட்டிருந்தது ஓடிக்கிட்டிருந்தேன் ஓடிக்கிட்டே ஓடிச்சு ஓடிடாதீங்க ஓடிடில ஓடிட்டாங்க ஓடிட்டாரு ஓடிட்டிருக்கு ஓடிட்டு ஓடிட்டே ஓடிட்டேன்
  ஓடிட்டோம் ஓடித்தான் ஓடின ஓடினதால ஓடினது ஓடினப்போ ஓடினா ஓடினாங்க ஓடினான் ஓடினார் ஓடினாலும் ஓடினாள் ஓடினீங்க ஓடினேன் ஓடினேன்பா ஓடினோம் ஓடிபி ஓடிபீ ஓடிப்
  ஓடிப்போச்சு ஓடியாந்துடு ஓடியாந்துர்றேன் ஓடியாறேன் ஓடியிருந்தேன் ஓடிரும் ஓடிவந்துட்டான் ஓடு ஓடுகிறா ஓடுகிறாங்க ஓடுகிறான் ஓடுகிறார் ஓடுகிறாள் ஓடுகிறீங்க
  ஓடுகிறேன் ஓடுகிறோம் ஓடுங்க ஓடுங்கப்பா ஓடுங்கம்மா ஓடுங்கோ ஓடுச்சு ஓடுடா ஓடுடி ஓடுதா ஓடுது ஓடுதுன்னு ஓடுனதுல ஓடும் ஓடும்போது ஓடுற ஓடுறதை ஓடுறா ஓடுறாங்க ஓடுறான்
  ஓடுறாள் ஓடுறீங்க ஓடுறேன் ஓடுறோம் ஓடுவா ஓடுவாங்க ஓடுவான் ஓடுவாள் ஓடுவீங்க ஓடுவேன் ஓடுவோம் ஓட்ட ஓட்டணும் ஓட்டம் ஓட்டிக்கிட்டு ஓட்டிட்டு ஓட்டினதால ஓட்டிபி ஓட்டு
  ஓட்டுங்கப்பா ஓட்டுநர் ஓட்டுறான் ஓட்டுறேன் ஓனரு ஓனர் ஓனர்ட்ட ஓபன் ஓபி ஓப்பன் ஓயப்போறதில்ல ஓயமாட்டேன் ஓயவே ஓயாம ஓய்வ ஓய்வா ஓய்வு ஓய்வுக்குப் ஓய்வுதான்
  ஓய்வுபெற்ற ஓய்வுல ஓய்வெடு ஓய்வெடுக்க ஓய்வெடுக்கச் ஓய்வெடுக்கட்டும் ஓய்வெடுக்கணும் ஓய்வெடுக்கப் ஓய்வெடுக்கறேன் ஓய்வெடுக்கலாம்னு ஓய்வெடுக்கிறேன் ஓய்வெடுங்க
  ஓய்வெடுத்தா ஓய்வெடுத்தாங்க ஓய்வெடுத்துக்கப்பா ஓய்வெடுத்துக்கோ ஓய்வெடுத்துட்டு ஓய்வெடுத்துப் ஓய்வெடுத்தேன் ஓய்வெடுப்பாங்க ஓய்வெடுப்பேன்ங்க ஓய்வே ஓரத்து ஓரத்துல
  ஓரம ஓரமா ஓரமே ஓரம் ஓரளவு ஓரியன்டேஷன் ஓறமா ஓல்டு ஓவரா ஓவரு ஓவர் ஓவர்டைம் ஓவர்பண்ணாத ஓவர்ல ஓஹோ கசக்குது கசப்பா கசிகிறதால கசிஞ்சது கசிஞ்சிடுச்சு கசிஞ்சிருக்கு
  கசிஞ்சு கசியாது கசியுது கசியுமே கசிவு கச்சேரியில கஞ்சி கஞ்சியில கஞ்சீ கடக்கவே கடந்து கடந்துச்சு கடந்துடுச்சு கடனா கடனாக கடயில கடற்கரையோரம் கடற்காத்து கடலை
  கடவுளே கடிகாரம் கடிக்குது கடிச்சிடுச்சு கடினமா கடினமான கடினம் கடுகு கடுப்ப கடுப்பா கடுப்பாக கடுப்பாகுது கடுப்பாயிடுச்சு கடுப்பாயிட்டாங்க கடுப்பாயிட்டான்
  கடுப்பாயிட்டேன் கடுப்பு கடுப்பேத்தாத கடுப்பேத்தாதீங்க கடுப்பேத்தாதே கடுப்பேத்திட்ட கடுப்பேத்திட்டாங்க கடுப்பேத்திட்டான் கடுப்பேத்துற கடுப்பேத்துறா
  கடுப்பேத்துறாங்க கடுப்பேத்துறான் கடுப்பேத்துறீங்க கடுப்பேத்துறேன் கடும் கடே கடேசி கடை கடைகள்ல கடைகு கடைக்காரியம் கடைக்கி கடைக்கு கடைக்குக் கடைக்குப் கடைசி
  கடைசிக்கு கடைசியா கடைசியில கடைசியிலதானே கடைசியில் கடைசில கடைசிலே கடைசில் கடைத்தான் கடையா கடையில கடையிலதான் கடையிலிருந்து கடையிலே கடையில் கடையை கடைய் கடைல
  கடைஸி கட் கட்ட கட்டடத்துக்குப் கட்டடத்தைச் கட்டணத்துக்கு கட்டணத்துல கட்டணத்தை கட்டணத்தையும் கட்டணத்தோட கட்டணமா கட்டணமும் கட்டணம் கட்டணுமா கட்டணும் கட்டணும்னா
  கட்டணும்னு கட்டனம கட்டனம் கட்டனும் கட்டப் கட்டமாட்டேன் கட்டறேனே கட்டறேன் கட்டல கட்டலாமா கட்டலாமுங்களா கட்டலை கட்டவில்லை கட்டவே கட்டாதீங்க கட்டாயப்படுத்தாதீங்க
  கட்டாயப்படுத்துனா கட்டாயமா கட்டாயம் கட்டி கட்டிக் கட்டிக்கிட்டு கட்டிக்கிட்டுப் கட்டிங் கட்டிடம் கட்டிடுறேன் கட்டிட்டன் கட்டிட்டாங்க கட்டிட்டீங்க
  கட்டிட்டீங்களா கட்டிட்டு கட்டிட்டேன கட்டிட்டேன் கட்டிட்டோம் கட்டின கட்டினதுக்கப்புறம் கட்டினதுக்கான கட்டினா கட்டினாங்க கட்டினான் கட்டினீங்க கட்டினு கட்டினேன்
  கட்டினேன்னு கட்டினோம் கட்டிய கட்டியதை கட்டியாச்சு கட்டியாச்சுன்னு கட்டியிருக்கு கட்டியிருக்கேன் கட்டில் கட்டில்ல கட்டு கட்டுக்குள்ள கட்டுங்க கட்டுங்கள் கட்டுன
  கட்டுனேன் கட்டுனோம் கட்டுப்படி கட்டுப்படுத்திக்கிறேன் கட்டுப்படுறேன் கட்டுப்பாட்டை கட்டுமானம் கட்டுற கட்டுறதுக்கு கட்டுறீங்க கட்டுறேன் கட்டுறோம் கட்டுவேன்
  கட்டுவோம் கட்டூ கட்டையைத் கணகுல கணக்கல கணக்கா கணக்கிடுங்க கணக்கிட்டேன் கணக்கிலிருந்து கணக்கில் கணக்கு கணக்குக்காக கணக்குக்கு கணக்குதான் கணக்குப் கணக்குப்படி
  கணக்குல கணக்குள் கணக்கெல்லாம் கணக்கை கணக்கையும் கணக்கோட கணவனா கணவனிடம் கணவனுக்கு கணவனும் கணவனை கணவனோட கணவன் கணவன்தான் கணவர் கணவர்கள் கணவர்கிட்ட கண் கண்கண்ணாடி
  கண்காணிப்பு கண்டக்டர் கண்டிச்சேன் கண்டிபா கண்டிப்ப கண்டிப்பா கண்டிப்பாக கண்டிப்பாங்க கண்டிஷனுக்கு கண்டிஷன் கண்டிஷன்ல கண்டீப்பா கண்டு கண்டுக்காத கண்டுக்காதீங்க
  கண்டுக்காதே கண்டுபிடி கண்டுபிடிக்க கண்டுபிடிக்கல கண்டுபிடிக்கலை கண்டுபிடிக்கவில்லை கண்டுபிடிக்கிற கண்டுபிடிக்கிறது கண்டுபிடிக்கிறாங்க கண்டுபிடிக்கிறான்
  கண்டுபிடிக்கிறியளே கண்டுபிடிக்கிறீங்க கண்டுபிடிக்கிறேன் கண்டுபிடிக்கிறோம் கண்டுபிடிங்க கண்டுபிடிச்சதும் கண்டுபிடிச்சா கண்டுபிடிச்சாங்க கண்டுபிடிச்சான்
  கண்டுபிடிச்சிட்டியா கண்டுபிடிச்சியா கண்டுபிடிச்சிருக்கேன் கண்டுபிடிச்சீங்க கண்டுபிடிச்சீங்களா கண்டுபிடிச்சு கண்டுபிடிச்சேன் கண்டுபிடிச்சோம் கண்டுபிடித்தான்
  கண்டுபிடித்தார்கள் கண்டுபிடித்தேன் கண்டுபிடித்தோம் கண்டெய்னர்தான் கண்டேன் கண்ணயர்ந்தா கண்ணயர்ந்துட்டேன் கண்ணயர்ந்தேன் கண்ணாடி கண்ணாடியத் கண்ணாடியா கண்ணாடியில
  கண்ணாடியை கண்ணாடியைத் கண்ணாடீ கண்ணாமூச்சி கண்ணுக்கு கண்ணுக்குத் கண்ணுக்குப் கண்ணுக்கே கண்ணுல கண்ணுல் கண்ணுள் கண்ணெல்லாம் கண்ணே கண்ணை கண்ணைக் கண்ணைச் கண்னாடி
  கண்னுல கதவ கதவண்டை கதவத் கதவா கதவின் கதவில கதவிலிருந்து கதவிலேயே கதவு கதவுகு கதவுக்கருகே கதவுக்கிட்ட கதவுக்கு கதவுக்குப் கதவுக்குள்ள கதவுக்குள்ளே கதவுக்கூ
  கதவுக்கே கதவுச்சாவி கதவுதான் கதவுத் கதவுப்பக்கம் கதவுல கதவுலதான் கதவெல்லாம் கதவை கதவைச் கதவைத் கதவைத்த கதவோட கதவோரத்துல கதவோரம் கதெ கதை கதைகள் கதைதான் கதைய
  கதையவிட கதையாக்க கதையில கதையெல்லாம் கதையைக் கதையைச் கதையோ கத்த கத்தாத கத்தாதீங்க கத்தாதே கத்தாம கத்தி கத்திட்டேன் கத்தினா கத்தினாரு கத்தினோம் கத்தியைத்
  கத்திரி கத்திரிக்காய் கத்துக்கிட்ட கத்துக்கிட்டப்போ கத்துக்கிட்டிருக்காங்க கத்துக்கிட்டிருக்கான் கத்துக்குது கத்துக்கோங்க கனக்கு கனக்குது கனமழைக்கு கனமா கனமான
  கனமாயிடுச்சு கனம் கனவுகள் கனவுல கனெக்ட் கனெக்ஷன் கன்ஃபர்மேஷனை கன்ஃபர்மேஷன் கன்ஃபர்ம் கன்ஃபர்ம்னு கன்ஃபார்ம் கன்ஃப்யூஸ் கன்பர்ம் கன்பியூஷன் கன்ப்யூஷன்
  கன்ப்யூஸிங்கா கபடமா கப் கப்சா கப்புல கமகமக்குதே கமகமன்னு கமி கமிட் கமிட்மென்ட் கமெண்ட்ல கம்பனி கம்பி கம்பெணி கம்பெனி கம்பெனிக்கிட்ட கம்பெனிக்கு கம்பெனிக்குப்
  கம்பெனிக்கே கம்பெனியா கம்பெனியோட கம்ப்யூட்டர் கம்ப்ளீட் கம்ப்ளெயிண்ட் கம்ப்ளெயின்ட் கம்ப்ளைன்ட் கம்மி கம்மிக்கு கம்மிதான் கம்மிய கம்மியா கம்மியாஅ கம்மியாச்சு
  கம்மீ கம்யா கயித்தோட கயிறு கய் கரகரன்னு கரகரப்பா கரகரப்புக்கு கரகரப்பும் கரண்ட கரண்டி கரண்டிதான் கரண்டே கரண்ட் கரண்ட்டு கருக்கறதுக்குள்ள கருக்கல்ல கருத்து
  கருத்துக்கிட்டு கருத்துட்டு கருத்தையும் கருப்பா கருப்பாயிருச்சு கருப்புக் கருவேப்பிலை கரெக்டா கரெக்டு கரெக்டுதான் கரெக்ட் கரெக்ட்டுதான் கரெக்ட்னு கரெக்ஷனுக்கு
  கரெண்ட் கரைச்சு கரைஞ்சு கறக்கப் கறண்ட் கறி கறை கற்பனை கலகலப்பாயிடுது கலக்குதுல்ல கலங்கலா கலந்து கலந்துக்க கலந்துக்கல கலந்துக்கலாம் கலந்துக்கிட்டா கலந்துவிடு
  கலரு கலருக்கு கலரை கலர் கலர்னு கலர்ப் கலர்ல கலவையா கலைக்காதீங்க கலைஞ்சு கலையல கல்யாண கல்யாணதுக்கு கல்யாணத்தில் கல்யாணத்துக்க கல்யாணத்துக்கு கல்யாணத்துல
  கல்யாணத்தை கல்யாணப் கல்யாணம் கல்யாணம்தான் கல்யான கல்யானத்துக்கு கல்லாக்கிட்டு கல்லு கல்லூரிக்கு கல்லூரியிலிருந்து கல்லூரியில் கல்லூரில களத்துல களிச்சு களை
  களைகட்டும் களைச்சிருக்கேன் களைச்சுட்டாங்க களைச்சுப் களைப்பா களைப்பு களைப்புல களைப்பே களையெடுக்க கள்ளத்தனமா கழட்ட கழட்டல கழட்டலை கழட்டாதீங்க கழட்டாதே கழட்டாமல்
  கழட்டி கழட்டிட்டாங்க கழட்டிட்டேன் கழட்டினாங்க கழட்டினான் கழட்டினேன் கழட்டு கழட்டுங்க கழட்டுங்கள் கழட்டுங்கோ கழட்டுறாங்க கழட்டுறேன் கழட்டுவாங்க கழட்டுவேன்
  கழண்டு கழண்டுக்க கழற்ற கழற்றணும் கழற்றற கழற்றறேன் கழற்றல கழற்றலாம் கழற்றலை கழற்றவில்லை கழற்றாதீங்க கழற்றாதே கழற்றாமல் கழற்றி கழற்றிட்டாங்க கழற்றிட்டேன்
  கழற்றினாங்க கழற்றினான் கழற்றினார் கழற்றினேன் கழற்றினோம் கழற்று கழற்றுகிறார் கழற்றுகிறேன் கழற்றுகிறோம் கழற்றுங்க கழற்றுங்கள் கழற்றுற கழற்றுறாங்க கழற்றுறான்
  கழற்றுறேன் கழற்றுவாங்க கழற்றுவேன் கழிக்கக்கூடாது கழிக்காம கழிசடை கழிச்ச கழிச்சி கழிச்சிருங்க கழிச்சு கழிச்சுக்கலாம் கழிச்சுக்கோங்கண்ணா கழிச்சுதான் கழியுது
  கழிவறை கழுத்து கழுவி கழுவிக்கோ கழுவிட்டு கழுவித் கழுவின கழுவினா கழுவுற கவணமா கவனக்குறைவு கவனத்தை கவனம கவனமா கவனமில்லாம கவனமே கவனம் கவனிக்க கவனிக்கணும்
  கவனிக்கணும்பா கவனிக்கல கவனிக்கலை கவனிக்கலைங்க கவனிக்கவே கவனிக்காத கவனிக்காதது கவனிக்காம கவனிக்கிற கவனிக்கிறேன் கவனிங்க கவனிச்சாரு கவனிச்சு கவனிச்சுக்
  கவனிச்சுக்கறேன் கவனிச்சுக்கிட்டதுக்கு கவனிச்சுக்கிறியா கவனிச்சுக்கோ கவனிச்சுக்கோங்க கவனிச்சேன் கவனியுங்க கவர கவரு கவருக்குள்ள கவரை கவரையே கவரோட கவர் கவர்ல
  கவர்லேயே கவலை கவலைப்பட கவலைப்படாத கவலைப்படாதீங்க கவலைப்படாதே கவலைப்படாம கவலையில்லாம கவலையே கவுண்டர்லேயே கவ்வர் கஷ்ட கஷ்டப்படுத்தாத கஷ்டப்படுத்திட்டேன்
  கஷ்டப்படுத்து கஷ்டப்படுறாங்க கஷ்டப்படுறேன் கஷ்டப்படுறோம் கஷ்டப்பட்டா கஷ்டப்பட்டாரு கஷ்டப்பட்டிருக்க கஷ்டம கஷ்டமா கஷ்டமாச்சு கஷ்டமான கஷ்டமாயிடுச்சு
  கஷ்டமாயிருக்கு கஷ்டமாயிருந்துச்சு கஷ்டமில்லீங்க கஷ்டம் கஷ்டம்தான் கஷ்டம்ல கஸ்டமர கஸ்டமரிடம் கஸ்டமருக்கு கஸ்டமரைக் கஸ்டமரையே கஸ்டமர் கஸ்டமர்களுக்கான
  கஸ்டமர்கிட்ட கஸ்டமர்கேர் கஸ்டமா காக காகிதத்துல காகிதத்தை காகிதம் காக்க காச காசய் காசா காசில்ல காசு காசுக்கு காசுக்கும் காசுக்கே காசுதான் காசும் காசுல காசுு
  காசூ காசெல்லாம் காசே காசை காசைக் காசைத் காசையும் காசோட காச்சல் காஞ்சதா காஞ்சிருக்கணும் காஞ்சு காடுங்க காட்சிகள் காட்சிய காட்சியில காட்ட காட்டச் காட்டணுமா
  காட்டணுமாம் காட்டணும் காட்டணும்னு காட்டலாமே காட்டலியே காட்டலையே காட்டாத காட்டாததால காட்டி காட்டிச் காட்டிச்சு காட்டிடுங்க காட்டிடுறேன் காட்டிட்டு காட்டின
  காட்டினது காட்டினதெல்லாம் காட்டினா காட்டினாங்க காட்டினான் காட்டினாரு காட்டினாலும் காட்டினீங்க காட்டினீங்களா காட்டினேன் காட்டினோம் காட்டியிருக்காங்க
  காட்டியிருக்கீங்களா காட்டியும் காட்டிலும் காட்டு காட்டுங்க காட்டுங்கப்பா காட்டுங்களேன் காட்டுங்கள் காட்டுங்கோ காட்டுத காட்டுதா காட்டுது காட்டுதே காட்டுனதைத்
  காட்டுனாங்களா காட்டுன்க காட்டுற காட்டுறது காட்டுறா காட்டுறாங்க காட்டுறான் காட்டுறாய்ங்க காட்டுறாரு காட்டுறீங்க காட்டுறீர்களா காட்டுறேன் காட்டுறோம் காட்டுவாங்க
  காட்டுவாரு காட்டுவீங்களா காட்டுவோம் காணல காணலயே காணலை காணாம காணாமபோ காணாமப் காணாமலே காணாமே காணோம காணோமே காணோம் காணோம்னா காண்டாக்ட் காண்பி காண்பிங்க காதிருக்க
  காதிருங்க காது காதுல காத்திரு காத்திருகேன் காத்திருக்க காத்திருக்கச் காத்திருக்கட்டுமா காத்திருக்கட்டும் காத்திருக்கணும் காத்திருக்கனும் காத்திருக்கப்
  காத்திருக்கறா காத்திருக்கறாங்க காத்திருக்கறான் காத்திருக்கறாள் காத்திருக்கறீங்க காத்திருக்கறேன் காத்திருக்கறோம் காத்திருக்கா காத்திருக்காங்க காத்திருக்காதீங்க
  காத்திருக்கான் காத்திருக்காரு காத்திருக்கார் காத்திருக்கார்னு காத்திருக்காள் காத்திருக்கியா காத்திருக்கிற காத்திருக்கிறது காத்திருக்கிறாங்க காத்திருக்கிறான்
  காத்திருக்கிறார் காத்திருக்கிறாள் காத்திருக்கிறீங்க காத்திருக்கிறேன் காத்திருக்கிறேன்னு காத்திருக்கிறோம் காத்திருக்கீங்க காத்திருக்கு காத்திருக்குது
  காத்திருக்கும் காத்திருக்கேன காத்திருக்கேன் காத்திருக்கோ காத்திருக்கோம் காத்திருங் காத்திருங்க காத்திருங்கடா காத்திருங்கடி காத்திருங்கண்ணா காத்திருங்கப்பா
  காத்திருங்கம்மா காத்திருங்கா காத்திருங்கோ காத்திருடா காத்திருடி காத்திருந்த காத்திருந்ததால காத்திருந்தது காத்திருந்தன் காத்திருந்தப்போ காத்திருந்தா
  காத்திருந்தாங்க காத்திருந்தான் காத்திருந்தாராம் காத்திருந்தார் காத்திருந்தாள் காத்திருந்தியா காத்திருந்திருக்காங்க காத்திருந்திருக்கேன் காத்திருந்திருக்கோம்
  காத்திருந்தீங்க காத்திருந்தீங்களா காத்திருந்து காத்திருந்துகிட்டு காத்திருந்துச்சு காத்திருந்துட்டிருந்தேன் காத்திருந்துட்டு காத்திருந்தும் காத்திருந்தேன
  காத்திருந்தேனா காத்திருந்தேன் காத்திருந்தோம் காத்திருன்க காத்திருப்பா காத்திருப்பாங்க காத்திருப்பான் காத்திருப்பாள் காத்திருப்பியா காத்திருப்பீங்க
  காத்திருப்பு காத்திருப்புக்குப் காத்திருப்பேனுங்க காத்திருப்பேன் காத்திருப்போம் காத்திருய்யா காத்து காத்துகிட்டிருந்தேன் காத்துக்கிட்டிருக்கேன் காத்துக்கிட்டு
  காத்துக்கெடக்கறது காத்துட்டிருக்கேன் காத்துருக்க காத்துருக்கணும் காத்துருக்கேன் காத்துல காத்தூ காத்தே கானம கானாம கானோம் கான்ஃபரன்ஸ் கான்ஃபரன்ஸ்ல கான்ஃபர்ம்
  கான்சலேஷன் கான்சல் கான்டாக்ட் கான்டாக்ட்ல கான்டென்ட் காபி காபிக்கு காபியில காப்பாத்த காப்பாத்தாதது காப்பாத்துச்சு காப்பி காப்பீ காமெடி காமெடிய காமெடியா
  காம்பவுண்டு காம்பவுண்ட் காம்பவுண்ட்ல காம்ப்ளெக்ஸ்ல காய காயத்தை காயப் காயப்போட காயப்போடலாம் காயப்போடாதே காயப்போட்ட காயப்போட்டாச்சு காயப்போட்டிருக்கிற
  காயறதுக்குள்ள காயலன்னா காயாம காயுமா காய் காய்கறி காய்கறிகளை காய்கறியும் காய்சல் காய்ச்சலால காய்ச்சல் காய்ச்சல்னு காய்ச்சல்ல காய்ச்சள் காய்ச்சிட்டா காய்ச்சின
  காய்ச்சியாச்சு காய்ஞ்சிருக்கு காய்ஞ்சிருச்சு காய்ஞ்சுரும் காய்ந்த காரணத்தை காரணம காரணமோ காரணம் காரணம்னு காரனம் காரம காரமா காரம் காராம் காரிடார் கார்டா
  கார்டில் கார்டு கார்டுக்கு கார்டுதான் கார்டும் கார்டுல கார்டை கார்டைத் கார்டோட கார்ட்ட கார்ட்டன் கார்ட்டிடம் கார்ட்டு கார்ட்டுகிட்ட கார்ட்டுக்கு கார்ட்டூன்
  கார்ட்ல கார்னர்ல கார்பார்க் கார்ல காறணம் காறம் காற்றுல காற்றோட கால காலஅவகாசம் காலக்கெடு காலங்காத்தால காலடி காலணியை காலண்டரே காலண்டர் காலண்டர்ல காலம் காலம்பர
  காலம்பற காலர் காலல காலாவதி காலாவதியாகறதுக்கு காலாவதியாகிடும்னு காலாவதியாயிடுச்சு காலி காலிங் காலிங்க காலிங்பெல் காலின் காலிய காலியா காலியாகிடுச்சு காலியாகுது
  காலியாச்சு காலியான காலியாயிடுச்சு காலியாயிடுதுங்க காலியாயிருக்கு காலியாயிருச்சா காலியாயிரும் காலீ காலீயா காலு காலுக்கு காலும் காலே காலேஜிலிருந்து காலேஜில்
  காலேஜுக்கு காலேஜை காலேஜ்ல காலேஜ்லதான் காலேஜ்லிருந்து காலேஜ்லே காலை காலைக்கி காலைக்கு காலைக்குள்ள காலைச் காலைநேரம் காலையில காலையிலயே காலையிலிரிந்து
  காலையிலிருந்து காலையிலிருந்தே காலையிலே காலையிலேயே காலையிலேருந்து காலையிலேர்ந்து காலையில் காலையில்தான் காலைல காலைலதானா காலைலயே காலைலிருந்து காலைலேயே
  காலைலேர்ந்து கால் கால்களிலிருந்து கால்கள் கால்கிட்ட கால்குலேட்டர் கால்பெல் கால்மணி கால்ல கால்லை கால்வலி கால்ஷீட் காளியா காளை காளைக்கு காளையில காளையில் காளைல
  காள் காவக்காரன் காவலரிடம் காவலருக்கு காவலரை காவலரோட காவலர் காவலர்கள் காவலர்கிட்ட காவலாளி காவலாளிகள் காவலாளிக்கு காவலாளியிடம் காவலாளியை காவலாளியோட காவலு
  காவலுக்கு காவல் காவல்கார காவல்காரங்க காவல்காரன் காவல்காரன்கிட்ட காவல்காரரா காவல்காரருக்கு காவல்காரரை காவல்காரரோட காவல்காரர் காவல்காரர்கள் காவல்காரர்கிட்ட
  காவல்கிட்ட காஷ் காஸ்ட்லி காஸ்ட்லியா கிகி கிச்சடி கிச்சன் கிச்சன்ல கிடகுது கிடக்க கிடக்கா கிடக்கு கிடக்குத கிடக்குதா கிடக்குது கிடக்கும் கிடக்குற கிடக்கேன்
  கிடங்கில கிடங்கில் கிடங்குக்கு கிடச்சது கிடச்சா கிடந்தது கிடந்ததுங்க கிடந்துச்சு கிடந்துச்சுங்களா கிடயாது கிடை கிடைகுமா கிடைக்க கிடைக்கட்டும் கிடைக்கணும்
  கிடைக்கறாங்க கிடைக்கறேன் கிடைக்கல கிடைக்கலங்க கிடைக்கலன்னா கிடைக்கலன்னாலும் கிடைக்கலன்னு கிடைக்கலே கிடைக்கலேன்னா கிடைக்கலை கிடைக்கலைன்னா கிடைக்கலைன்னு
  கிடைக்கலையாம் கிடைக்கலையே கிடைக்கல்ல கிடைக்கவில்லை கிடைக்கவே கிடைக்காத கிடைக்காததால கிடைக்காததுக்கான கிடைக்காததுக்கு கிடைக்காது கிடைக்காதுடா கிடைக்காதுன்னு
  கிடைக்காம கிடைக்கிம் கிடைக்கிற கிடைக்கிறது கிடைக்கிறாங்க கிடைக்கிறேன் கிடைக்கில கிடைக்குங்களா கிடைக்குதா கிடைக்குது கிடைக்கும கிடைக்குமா கிடைக்குமான்னு
  கிடைக்கும் கிடைக்கும்னு கிடைக்கும்வரை கிடைக்குறாங்க கிடைக்குறேன் கிடைசது கிடைசதும் கிடைசா கிடைச்ச கிடைச்சதா கிடைச்சதால கிடைச்சது கிடைச்சதுன்னு கிடைச்சதுமே
  கிடைச்சதும் கிடைச்சதைப் கிடைச்சா கிடைச்சாங்க கிடைச்சாச்சு கிடைச்சான் கிடைச்சாரு கிடைச்சார் கிடைச்சிடும் கிடைச்சிடும்னு கிடைச்சிருக்கா கிடைச்சிருக்கு
  கிடைச்சிருச்சு கிடைச்சீங்க கிடைச்சுச்சு கிடைச்சுடுச்சாம் கிடைச்சுடுச்சு கிடைச்சுதா கிடைச்சுது கிடைச்சுரும் கிடைச்சேன் கிடைத்தது கிடைத்தாங்க கிடைத்தான்
  கிடைத்தார் கிடைத்து கிடைத்துவிட்டது கிடைத்தேன் கிடைத்தோம் கிடைப்பாங்க கிடைப்பாரா கிடைப்பார் கிடைப்பேன் கிடையாத கிடையாது கிடையாதுங்க கிடையாதுங்கோ கிடையாதூ
  கிடையாதே கிட் கிட்ட கிட்டக் கிட்டதட்ட கிட்டத்தட்ட கிட்டத்தான் கிட்டத்தில கிட்டத்துல கிட்டயும் கிட்டவே கிட்டே கிணத்துக்கு கிணத்துல கிணற்றைத் கிண்டலா கிண்டல்
  கிண்டிக்கிட்டிருக்காவ கியூஆர் கியூட்டா கிராக் கிராமத்திலிருந்து கிராமத்தில் கிராமத்துக்கு கிராமத்துல கிராமத்தை கிராமம் கிராம் கிரிக்கெட் கிரில் கிரில்ல
  கிரில்லுக்கு கிரீச் கிரீச்சுனு கிரீம் கிரெடிட் கிரேட் கிரேயான் கிரைண்டரை கிறிஸ்துமஸ் கிறீச்சுனு கிறீச்சுன்னு கிலாஸ் கிலிக் கிலோ கில்லாடி கிளப்பி கிளம்ப
  கிளம்பணுமாம் கிளம்பணும் கிளம்பப்போறேன் கிளம்பற கிளம்பறேன் கிளம்பல கிளம்பலன்னா கிளம்பலாமா கிளம்பலாம் கிளம்பலாம்னு கிளம்பலையா கிளம்பவே கிளம்பாதீங்க கிளம்பாம
  கிளம்பி கிளம்பிடாதீங்கப்பா கிளம்பிடு கிளம்பிடுச்சான்னு கிளம்பிடுச்சு கிளம்பிடுவாங்க கிளம்பிடுவேன் கிளம்பிட்டா கிளம்பிட்டாங்க கிளம்பிட்டாங்களா கிளம்பிட்டானாம்
  கிளம்பிட்டான் கிளம்பிட்டாரு கிளம்பிட்டார் கிளம்பிட்டீங்க கிளம்பிட்டீங்களா கிளம்பிட்டேன கிளம்பிட்டேன் கிளம்பிட்டேன்னு கிளம்பிட்டோம் கிளம்பின கிளம்பினதால
  கிளம்பினதுக்கப்புறம் கிளம்பினதுக்கு கிளம்பினப்போ கிளம்பினா கிளம்பினாங்க கிளம்பினாத்தான் கிளம்பினான் கிளம்பினீங்க கிளம்பினேன் கிளம்பினோம் கிளம்பியாச்சா
  கிளம்பியாச்சு கிளம்பியிருந்தா கிளம்பியிருந்தேன் கிளம்பீட்டேன் கிளம்பு கிளம்புங் கிளம்புங்க கிளம்புங்கண்ணே கிளம்புச்சு கிளம்பும்போது கிளம்புற கிளம்புறதுக்கு
  கிளம்புறதுக்குப் கிளம்புறதுக்குள்ள கிளம்புறன் கிளம்புறப்ப கிளம்புறப்போ கிளம்புறா கிளம்புறாங்க கிளம்புறான் கிளம்புறீங்க கிளம்புறேன கிளம்புறேன் கிளம்புறேன்பா
  கிளம்புறோம் கிளம்புவா கிளம்புவாங்க கிளம்புவான் கிளம்புவீங்க கிளம்புவேன் கிளம்புவோம் கிளம்புவோம்பா கிளாசுல கிளார்க் கிளாஷ் கிளாஸிலிருந்து கிளாஸில் கிளாஸுக்காக
  கிளாஸுக்கு கிளாஸை கிளாஸ் கிளாஸ்தான் கிளாஸ்ல கிளாஸ்லதான் கிளாஸ்லே கிளிக் கிளினிக்குக்கு கிளினிக்குப் கிளியரா கிளீனிங் கிளீன் கிளைமாக்ஸ் கிளைம் கிளையன்ட்
  கிளையன்ட்டோட கிளையிலேயே கிளையில் கிழ கிழமை கிழிஞ்ச கிழிஞ்சிருக்கு கிழிஞ்சிருக்குமோ கிழிஞ்சிருந்தது கிழிஞ்சிருந்தா கிழிஞ்சிருந்துச்சு கிழிஞ்சிருப்பது கிழிஞ்சு
  கிழிஞ்சுடுச்சு கிழிஞ்ச்சி கிழியாம கிழே கீ கீசரைத் கீபோர்டு கீபோர்டுல கீபோர்ட்ல கீப்பர கீரை கீரையை கீரையைக் கீறல் கீல் கீள கீளே கீழ கீழத்தளம் கீழத்தான்
  கீழருந்து கீழா கீழிருந்து கீழே கீழேதான் கீழேயே கீழ்தளத்துல கீழ்மாடி கீழ்மாடியில குக்கர் குக்கர்ல குட குடய் குடிக்க குடிக்கச் குடிக்கணும் குடிக்கணும்னு
  குடிக்கறா குடிக்கறாங்க குடிக்கறான் குடிக்கறாள் குடிக்கறீங்க குடிக்கறேன் குடிக்கறோம் குடிக்கல குடிக்கலாமா குடிக்கலாம்னு குடிக்காம குடிக்கிற குடிக்கிறப்போ
  குடிக்கிறா குடிக்கிறாங்க குடிக்கிறான் குடிக்கிறார் குடிக்கிறாள் குடிக்கிறீங்க குடிக்கிறேன் குடிக்கிறோம் குடிக்குது குடிக்கும் குடிங்க குடிங்கண்ணா குடிங்கப்பா
  குடிங்கம்மா குடிங்கோ குடிசா குடிசேன் குடிச்ச குடிச்சதால குடிச்சது குடிச்சதும் குடிச்சன் குடிச்சப்புறம் குடிச்சா குடிச்சாங்க குடிச்சான் குடிச்சார் குடிச்சாள்
  குடிச்சிட்டு குடிச்சிருந்தாங்க குடிச்சிருந்தேன் குடிச்சிருந்தோம் குடிச்சீங்க குடிச்சு குடிச்சுக்கிறேன் குடிச்சுக்கோ குடிச்சுடு குடிச்சுட்டாங்க குடிச்சுட்டாளே
  குடிச்சுட்டிருக்கேன் குடிச்சுட்டு குடிச்சுட்டேன் குடிச்சுட்டோம் குடிச்சுப் குடிச்சேன குடிச்சேன் குடிச்சோம் குடிடா குடிடி குடித்தது குடித்தான் குடித்தார்கள்
  குடித்தாள் குடித்தீங்க குடித்தேன் குடித்தோம் குடிநீரை குடிப்பா குடிப்பாங்க குடிப்பான் குடிப்பாள் குடிப்பீங்க குடிப்பேன் குடிப்போம் குடியிருப்பு
  குடியிருப்புக்கு குடியிருப்புல குடியேறினவங்க குடு குடுக்க குடுக்கச் குடுக்கணும் குடுக்கப் குடுக்கலாமா குடுக்காதீங்க குடுக்காம குடுக்கிறேன் குடுக்குறது
  குடுக்குறாங்களே குடுக்குறீங்களா குடுங்க குடுங்கப்பா குடுங்களேன் குடுங்கள் குடுங்கோ குடுதல் குடுத்த குடுத்ததுன்னு குடுத்தா குடுத்தாங்க குடுத்தாச்சா
  குடுத்தாச்சு குடுத்திடுங்க குடுத்திடுறேன் குடுத்தீங்கன்னா குடுத்து குடுத்துக்கோ குடுத்துடு குடுத்துடுங்க குடுத்துடுறேன் குடுத்துடுவோம் குடுத்துட்டீங்க
  குடுத்துட்டு குடுத்துட்டுப் குடுத்துட்டேனுங்க குடுத்துட்டேன் குடுத்துரு குடுத்துருக்காங்க குடுத்துருங்க குடுத்தேன் குடுன்க குடும்பத்தினர் குடும்பத்துக்கு
  குடும்பத்துல குடும்பத்தோட குடும்பத்தோடே குடும்பமா குடும்பமும் குடும்பம் குடும்மா குடே குடேன் குடை குடைச்சல் குடைய குடையை குட்ஈவ்னிங் குட்டி குட்டிகளும்
  குட்டிகளோட குட்டிக்கு குட்டிங்களையும் குட்டித் குட்டிப் குட்டிப்பையன் குட்டீஸுக்கு குட்டீஸும் குட்டீஸை குட்டீஸ் குட்டையா குட்நைட் குட்மார்னிங் குணமாகுற
  குதிக்கிற குதிச்சாங்க குதிச்சு குதிச்சேன் குத்தின குத்துற குத்துறாங்க குத்துவிளக்குல குனிஞ்சு குனிய குப்பை குப்பைதான் குப்பையில குப்பையை கும்பிட்டு
  கும்பிட்டுட்டு குரச்சு குரல குரலும் குரலே குரல் குரல்ல குரள் குரியர் குருமா குரூப் குரூப்பில குரூப்புல குரை குரைத்தது குற குறஞ்சிருக்கு குறல் குறிக்குதுன்னு
  குறிச்சிட்டாரு குறிச்சிட்டீங்களே குறிச்சிருக்கேன் குறிச்சு குறிச்சுக்கிறேன் குறிச்சேன் குறித்து குறிப்பிட்ட குறிப்பிட்டவருக்கும் குறிப்பு குறிப்புல குறிப்பை
  குறியீடு குறியீட்டை குறுகலா குறுக்க குறுக்கால குறுக்குவழி குறுக்கே குறுஞ்செய்தி குறுஞ்செய்தியா குறை குறைக்க குறைக்கச் குறைக்கணுமாம் குறைக்கணும் குறைக்கப்படாதா
  குறைங்க குறைசு குறைச்சதால குறைச்சா குறைச்சாச்சு குறைச்சாலும் குறைச்சிடு குறைச்சிடுங்க குறைச்சிட்டாங்க குறைச்சிட்டு குறைச்சிருக்கேன் குறைச்சு குறைச்சுக்
  குறைச்சுக்க குறைச்சுக்கம்மா குறைச்சுக்கோ குறைச்சுத் குறைச்சுப் குறைச்சேன் குறைஞ்ச குறைஞ்சதா குறைஞ்சது குறைஞ்சதும் குறைஞ்சிடுச்சு குறைஞ்சிடுச்சுன்னு
  குறைஞ்சிருக்கு குறைஞ்சிருக்கும்னு குறைஞ்சிருச்சு குறைஞ்சிருச்சுன்னு குறைஞ்சிருந்தா குறைஞ்சு குறைஞ்சுடுச்சு குறைஞ்சுட்டதா குறைஞ்சுதா குறைஞ்சுது குறைஞ்சுருக்கு
  குறைத்தால் குறைந்த குறைந்தது குறைப்பு குறைய குறையக் குறையற குறையலன்னா குறையலே குறையலையா குறையவே குறையா குறையாம குறையுது குறையும்னு குறையும்ல குறைவா குறைவு
  குற்ற குலந்தைக்கு குலந்தைங்க குலப்பமா குலம்பு குலவையிடுங்க குலவையிட்டோம் குலாயில குலுக்கினா குளந்தை குளறுபடி குளறுபடிக்கு குளறுபடிக்குப் குளிக்க குளிக்கப்
  குளிச்ச குளிச்சிட்டு குளிச்சுட்டிருந்தேன் குளிச்சேன் குளிப்பாட்டலாம் குளிப்பாட்டி குளிப்பாட்டிட்டு குளியலறையில குளியல் குளிரடிக்குது குளிரவே குளிரா குளிரான
  குளிரு குளிருக்கு குளிரும் குளிர் குளிர்காத்து குளிர்சாதனப் குளிர்ச்சியா குளிர்ந்திருந்தாலும் குளிர்ந்து குளிர்ந்துச்சு குளிர்பெட்டியிலிருந்து குழந்த குழந்தே
  குழந்தை குழந்தைக குழந்தைகளை குழந்தைகளையும் குழந்தைகளோட குழந்தைகள் குழந்தைகு குழந்தைக்காக குழந்தைக்கு குழந்தைக்குச் குழந்தைக்குப் குழந்தைங் குழந்தைங்க
  குழந்தைங்களுக்குக் குழந்தைங்களும் குழந்தைதான் குழந்தைய குழந்தையா குழந்தையிடம் குழந்தையும் குழந்தையை குழந்தையைக் குழந்தையைத் குழந்தையைப் குழந்தையோட
  குழப்பத்துக்கு குழப்பம குழப்பமா குழப்பமாயிடுச்சு குழப்பமாயிடுது குழப்பமும் குழப்பம் குழப்புறதுக்கு குழப்புறீங்களே குழம்ப குழம்பி குழம்பிடுது குழம்பு குழவியும்
  குழாயில குழாயிலிருந்து குழாயில் குழாயைப் குழாய்ல குழுவா குழுவுக்கு குவளை குவளையோட குவாண்டிட்டி குவான்டிட்டி குவாலிட்டி குவாலிட்டிதான் குவிஞ்சிடுது
  குவிஞ்சிருந்த குவெஷ்சன் குஷனையும் குஷன் குஷி குஷிப்படுத்திடுச்சு குஷியா குஷியில கூகுள் கூச கூச்சமா கூட கூடத்தான் கூடவா கூடவே கூடா கூடாதா கூடாதில்ல கூடாது
  கூடாதுய்யா கூடி கூடிட்டுதுங்க கூடினாலும் கூடிப்போச்சு கூடிய கூடியதும் கூடியிருக்கு கூடியிருச்சு கூடிருக்கு கூடுதல கூடுதலா கூடுதலாக கூடுதல் கூடுதல்லா கூடுதள்
  கூடுது கூடும் கூடை கூடையில கூடைல கூட் கூட்ட கூட்டணும் கூட்டத்திலிருந்து கூட்டத்தில் கூட்டத்துக்கு கூட்டத்துல கூட்டத்தை கூட்டத்தைப் கூட்டம கூட்டமா கூட்டம்
  கூட்டறேன் கூட்டல கூட்டலாம் கூட்டலை கூட்டவில்லை கூட்டாதீங்க கூட்டாதே கூட்டாமல் கூட்டி கூட்டிட்டாங்க கூட்டிட்டீங்க கூட்டிட்டு கூட்டிட்டுப் கூட்டிட்டேன்
  கூட்டினாங்க கூட்டினான் கூட்டினார் கூட்டினேன் கூட்டினோம் கூட்டிப் கூட்டியாந்தாங்க கூட்டியிருக்கீங்களான்னு கூட்டு கூட்டுகிறார் கூட்டுகிறேன் கூட்டுங்க
  கூட்டுங்கள் கூட்டுறாங்க கூட்டுறான் கூட்டுறேன் கூட்டுவாங்க கூட்டுவேன் கூட்டுவோம் கூட்தல் கூத்த கூத்து கூபிடாதீங்க கூபிடுங்க கூப்பன் கூப்பிட கூப்பிடச்
  கூப்பிடட்டுமா கூப்பிடணும் கூப்பிடனும் கூப்பிடற கூப்பிடறதுக்கு கூப்பிடறாங்க கூப்பிடறீங்க கூப்பிடறேன் கூப்பிடறோம் கூப்பிடல கூப்பிடலாமா கூப்பிடலாமே கூப்பிடலாம்
  கூப்பிடலாம்ங்க கூப்பிடலாம்னு கூப்பிடவே கூப்பிடாதிங்க கூப்பிடாதீங கூப்பிடாதீங்க கூப்பிடாதே கூப்பிடாம கூப்பிடு கூப்பிடுகிறான் கூப்பிடுகிறார்கள்
  கூப்பிடுகிறீர்கள் கூப்பிடுகிறேன் கூப்பிடுகிறோம் கூப்பிடுங்க கூப்பிடுங்கப்பா கூப்பிடுங்கள கூப்பிடுங்களேன் கூப்பிடுங்கள் கூப்பிடுங்கோ கூப்பிடுற கூப்பிடுறது
  கூப்பிடுறா கூப்பிடுறாங்க கூப்பிடுறான் கூப்பிடுறீங்க கூப்பிடுறீங்களே கூப்பிடுறேன் கூப்பிடுறோம் கூப்பிடுவாங்க கூப்பிடுவான் கூப்பிடுவீங்க கூப்பிடுவேன்
  கூப்பிடுவோம் கூப்பிட்டது கூப்பிட்டதுக்கு கூப்பிட்டப்பத்தான் கூப்பிட்டப்போ கூப்பிட்டா கூப்பிட்டாங்க கூப்பிட்டாச்சா கூப்பிட்டாச்சு கூப்பிட்டான் கூப்பிட்டாயா
  கூப்பிட்டார்கள் கூப்பிட்டாலும் கூப்பிட்டியா கூப்பிட்டிருக்கீங்க கூப்பிட்டிருந்தா கூப்பிட்டீங்க கூப்பிட்டீங்களா கூப்பிட்டீர்கள் கூப்பிட்டு கூப்பிட்டுக்
  கூப்பிட்டுக்கிட்டே கூப்பிட்டுட்டு கூப்பிட்டேன் கூப்பிட்டோம் கூராக்கி கூரியரு கூரியரும் கூரியரை கூரியரைக் கூரியரோட கூரியர் கூரியர்காரர் கூரியர்ல கூரியார்
  கூரையில கூரையிலிருந்து கூறிய கூறுங்க கூறுங்களேன் கூலா கூலி கூலிங் கூலியா கெடக்கு கெடக்குது கெடச்சதும் கெடச்சா கெடச்சுப்போச்சுங்க கெடுக்காதீங்க கெடுக்காம
  கெடுத்து கெடைக்கல கெடைக்குமோ கெடைக்கும் கெடைச்சதும் கெட்ட கெட்டதா கெட்டதான் கெட்டதில்லை கெட்டது கெட்டதுக்கு கெட்டவங்க கெட்டவன் கெட்டவர் கெட்டவள் கெட்டா
  கெட்டாங்க கெட்டிமேளம் கெட்டியா கெட்டிருந்தாங்க கெட்டிருந்தீங்க கெட்டிருந்தேன் கெட்டிருந்தோம் கெட்டீங்க கெட்டுப்போச்சு கெட்டுப்போச்சோ கெட்டேன் கெட்டோம் கென்சல்
  கெய்க்கு கெளப்புதுங்க கெளம்ப கெளம்பிடுச்சு கெளம்பிரலாம் கெளம்புங்க கெளம்புது கெளம்பும்போது கெளம்புறதுக்கே கேக கேகல கேகாதீங்க கேகுது கேக் கேக்க கேக்கணுமா
  கேக்கணும் கேக்கத்தான் கேக்கற கேக்கறது கேக்கறதுக்கு கேக்கறா கேக்கறாங்க கேக்கறான் கேக்கறீங்க கேக்கறேன் கேக்கறோம் கேக்கல கேக்கலன்னா கேக்கலாம் கேக்கலே கேக்கலை
  கேக்கலைங்க கேக்கலைன்னா கேக்கலையே கேக்கல்ல கேக்கவே கேக்காத கேக்காதிங்க கேக்காதீங்க கேக்காதீங்கன்னு கேக்காதீங்கோ கேக்காது கேக்காம கேக்கிறவனே கேக்கிறீங்க
  கேக்கிறேன் கேக்கிறோம் கேக்குத கேக்குதா கேக்குதில்லையா கேக்குது கேக்குதுங்க கேக்குதே கேக்குதேன்னு கேக்குதேப்பா கேக்குற கேக்குறதப் கேக்குறது கேக்குறதுதான்
  கேக்குறதும் கேக்குறதே கேக்குறவங்களோடது கேக்குறவரு கேக்குறா கேக்குறாங்க கேக்குறாங்களே கேக்குறான் கேக்குறியா கேக்குறீங்க கேக்குறீங்களே கேக்குறீர்கள் கேக்குறேன்
  கேக்குறோம் கேசா கேட கேடேன் கேட் கேட்க கேட்கச் கேட்கணும் கேட்கணும்னு கேட்கறதுக்கு கேட்கறீங்களே கேட்கல கேட்கலாமாங்க கேட்கலாமே கேட்கலை கேட்கலையே கேட்கவே கேட்காத
  கேட்காதிங்க கேட்காதீங்க கேட்காதீங்கப்பா கேட்காது கேட்காதே கேட்காம கேட்கிறது கேட்கிறாங்க கேட்கிறான் கேட்கிறார்கள் கேட்கிறாள் கேட்கிறீங்க கேட்கிறீர்கள்
  கேட்கிறேன் கேட்கிறேன்னு கேட்கிறோம் கேட்கு கேட்குது கேட்குதுன்னு கேட்குற கேட்குறதால கேட்குறாங்கன்னா கேட்குறேன் கேட்ச் கேட்ச்ச கேட்ட கேட்டதாச் கேட்டதால
  கேட்டதாலே கேட்டது கேட்டதுக்கு கேட்டதுக்குப் கேட்டதுக்கே கேட்டதுமே கேட்டதும் கேட்டதே கேட்டன் கேட்டப்பவே கேட்டப்புறம் கேட்டப்போ கேட்டவுடன் கேட்டா கேட்டாங்
  கேட்டாங்க கேட்டாங்கன்னு கேட்டாச்சு கேட்டான் கேட்டாயா கேட்டாரு கேட்டார் கேட்டார்கள் கேட்டாலும் கேட்டாலே கேட்டியா கேட்டிருக்கலாமே கேட்டிருக்கலாமேப்பா
  கேட்டிருக்கோம் கேட்டிருந்தேன் கேட்டிருப்பேன் கேட்டிலிருந்து கேட்டில் கேட்டீங்க கேட்டீங்களா கேட்டீங்களே கேட்டீர்கள் கேட்டு கேட்டுக்கறேன் கேட்டுக்கல
  கேட்டுக்கலாம்னு கேட்டுக்கிடுங்க கேட்டுக்கிடுவோம் கேட்டுக்கிட்ட கேட்டுக்கிட்டே கேட்டுக்கிறேன் கேட்டுக்கு கேட்டுக்குங்க கேட்டுக்குள்ள கேட்டுக்கொள்ளுங்கள்
  கேட்டுக்கோ கேட்டுக்கோங்க கேட்டுச்சு கேட்டுட்டாங்க கேட்டுட்டீங்க கேட்டுட்டீங்களே கேட்டுட்டு கேட்டுட்டே கேட்டுட்டேன் கேட்டுட்டோம் கேட்டுது கேட்டுத் கேட்டுப்
  கேட்டுப்பாரு கேட்டுப்புடு கேட்டும் கேட்டுல கேட்டே கேட்டேன கேட்டேனா கேட்டேன் கேட்டை கேட்டைத் கேட்டோட கேட்டோம் கேட்திற கேட்து கேட்பது கேட்பாங்க கேட்பான்
  கேட்பியா கேட்பீங்க கேட்பேன் கேட்போம் கேட்ல கேண்டிட் கேன் கேன்சலாயிடுச்சு கேன்சலேஷன் கேன்சல் கேன்சல்னு கேன்செல் கேன்டீன் கேன்டீன்ல கேன்ஸல் கேபிளை கேபிள் கேப்
  கேப்டன் கேமரா கேமராவுல கேமராவை கேம் கேரண்டி கேரா கேர் கேர்ல கேளு கேளுங்க கேளுங்கப்பா கேளுங்கம்மா கேளுங்களேன் கேளுங்கள் கேளுங்கோ கேளேன் கேள் கேள்வி கேள்விகள்
  கேள்விக்கான கேள்விக்கு கேள்விக்குப் கேள்விக்கெல்லாம் கேள்விப்பட்டேன் கேள்வியா கேள்வியை கேழ்வி கேவலப்படுத்தாத கேவலப்படுத்து கேவலமா கேவலம் கேஷ கேஷா கேஷு
  கேஷுக்கு கேஷும் கேஷோட கேஷ் கேஷ்பேக் கேஷ்ல கேஸ் கை கைஎழுத்து கைகள் கைகு கைகூட கைகொடு கைக்க கைக்கு கைக்குள்ள கைத்தாங்கலா கைபேசிக்கு கைப்பக்கமா கைப்பக்கம்
  கைப்பிடி கைமாத்தா கைமாறுறதுக்கு கைம்மாறு கையாண்டு கையால கையாளாதீங்க கையாளுங்கப்பா கையாளுதல் கையாளுவீங்க கையாள்றதால கையில கையிலதான் கையிலயே கையிலேயே கையில்
  கையிள கையிள் கையுறை கையெலுத்து கையெல்லாம் கையெழுது கையெழுத்த கையெழுத்து கையெழுத்துன்னா கையெழுத்தும் கையை கையைத் கையொப்பம் கையோட கைல கைவிடுங்க கைவிட்டாச்சுப்பா
  கைவிட்டுடலாம் கைவிட்டுப் கொசுக்கடியில கொஞ்ச கொஞ்சபேர் கொஞ்சமா கொஞ்சமாச்சும் கொஞ்சமாவது கொஞ்சமாவதூ கொஞ்சமாவுது கொஞ்சமும் கொஞ்சமே கொஞ்சம் கொஞ்சம்தான் கொஞ்சூண்டு
  கொஞ்ச் கொஞ்ஜம் கொட கொடு கொடுக்க கொடுக்கணுமா கொடுக்கணுமாக்கும் கொடுக்கணும் கொடுக்கணும்னா கொடுக்கனும் கொடுக்கமாட்டாங்க கொடுக்கமாட்டேன் கொடுக்கமுடியுமா
  கொடுக்கமுடியும் கொடுக்கறதுக்கு கொடுக்கறதை கொடுக்கறன் கொடுக்கறா கொடுக்கறாங்க கொடுக்கறான் கொடுக்கறார் கொடுக்கறாள் கொடுக்கறியா கொடுக்கறீங்க கொடுக்கறீங்களா
  கொடுக்கறீர்கள் கொடுக்கறேன் கொடுக்கறோம் கொடுக்கல கொடுக்கலாமா கொடுக்கலாமான்னு கொடுக்கலாமே கொடுக்கலாம் கொடுக்கலை கொடுக்கலையா கொடுக்கவில்லை கொடுக்கவும் கொடுக்கவே
  கொடுக்காத கொடுக்காதிங்க கொடுக்காதீங் கொடுக்காதீங்க கொடுக்காதே கொடுக்காம கொடுக்காம் கொடுக்கிற கொடுக்கிறதா கொடுக்கிறதுக்கு கொடுக்கிறதை கொடுக்கிறன் கொடுக்கிறப்போ
  கொடுக்கிறா கொடுக்கிறாங்க கொடுக்கிறான் கொடுக்கிறாயா கொடுக்கிறார் கொடுக்கிறாள் கொடுக்கிறீங்க கொடுக்கிறீங்களா கொடுக்கிறீர்கள் கொடுக்கிறேன் கொடுக்கிறேன்னு
  கொடுக்கிறோம் கொடுக்குது கொடுக்கும் கொடுக்கும்போது கொடுக்குறதுக்கு கொடுக்குறா கொடுக்குறாங்க கொடுக்குறான் கொடுக்குறார் கொடுக்குறாள் கொடுக்குறியா கொடுக்குறீங்க
  கொடுக்குறீங்களா கொடுக்குறீர்கள் கொடுக்குறேன் கொடுக்குறோம் கொடுங்க கொடுங்கண்ணா கொடுங்கப்பா கொடுங்கம்மா கொடுங்கள கொடுங்களேன் கொடுங்கள் கொடுங்கோ கொடுத்த
  கொடுத்தது கொடுத்ததுக்கான கொடுத்ததுக்கு கொடுத்ததும் கொடுத்ததே கொடுத்ததை கொடுத்தன் கொடுத்தப்பவே கொடுத்தப்போ கொடுத்தா கொடுத்தாங்க கொடுத்தாச்ச கொடுத்தாச்சா
  கொடுத்தாச்சி கொடுத்தாச்சு கொடுத்தான் கொடுத்தான்க கொடுத்தாப் கொடுத்தாய் கொடுத்தார் கொடுத்தார்கள் கொடுத்தாலும் கொடுத்தால் கொடுத்தாள் கொடுத்திடறேன் கொடுத்திடு
  கொடுத்திடுங்க கொடுத்திடுவாங்க கொடுத்தியா கொடுத்திருக்காங்க கொடுத்திருக்காரு கொடுத்திருக்கேன் கொடுத்திருக்கோம் கொடுத்திருங்க கொடுத்தீங்க கொடுத்தீங்கன்னு
  கொடுத்தீங்களா கொடுத்தீர்களா கொடுத்தீர்கள் கொடுத்து கொடுத்துக்கொடு கொடுத்துக்கொடுங்க கொடுத்துக்கொள்ளுங்கள் கொடுத்துக்கோ கொடுத்துச்சு கொடுத்துடறேங்க
  கொடுத்துடறேன் கொடுத்துடலாம் கொடுத்துடு கொடுத்துடுங்க கொடுத்துடுங்களேன் கொடுத்துடுங்கோ கொடுத்துடுறேன் கொடுத்துடுவாங்க கொடுத்துடுவேன் கொடுத்துடுவோம் கொடுத்துட்ட
  கொடுத்துட்டா கொடுத்துட்டாங்க கொடுத்துட்டான் கொடுத்துட்டாரு கொடுத்துட்டார் கொடுத்துட்டியா கொடுத்துட்டீங்க கொடுத்துட்டீங்களா கொடுத்துட்டு கொடுத்துட்டுத்தான்
  கொடுத்துட்டுப் கொடுத்துட்டேன கொடுத்துட்டேன் கொடுத்துட்டோம் கொடுத்துப் கொடுத்துரு கொடுத்துருங்க கொடுத்துருங்கள் கொடுத்துருவாங்க கொடுத்துருவேன் கொடுத்துர்றேன்
  கொடுத்துறேன் கொடுத்துவிடு கொடுத்துவிடுங்கள் கொடுத்துவிட்டேன் கொடுத்தேண் கொடுத்தேன் கொடுத்தோம் கொடுப்ப கொடுப்பது கொடுப்பா கொடுப்பாங்க கொடுப்பான் கொடுப்பாய்
  கொடுப்பார் கொடுப்பாள் கொடுப்பியா கொடுப்பீங்க கொடுப்பீங்களா கொடுப்பீங்களான்னு கொடுப்பீர்கள் கொடுப்பேன் கொடுப்போம் கொடுமை கொடுய்யா கொட்ட கொட்டறேன் கொட்டினான்
  கொட்டினாலும் கொட்டினேன் கொட்டிருச்சு கொட்டு கொட்டுங்க கொட்டுச்சு கொட்டுது கொட்டுனு கொட்டுறேன் கொட்டோ கொண்டாங்க கொண்டாடலாம் கொண்டாட்டமா கொண்டாட்டமே கொண்டாட்டம்
  கொண்டாந்ததும் கொண்டாந்தா கொண்டாந்து கொண்டாந்துரணும் கொண்டான் கொண்டாய் கொண்டார கொண்டாரேன் கொண்டார் கொண்டாற கொண்டாள் கொண்டிருந்தேன் கொண்டீங்க கொண்டீர்கள் கொண்டு
  கொண்டுபோ கொண்டுபோங்க கொண்டுபோனாங்க கொண்டுபோனான் கொண்டுபோனேன் கொண்டுபோயிட்டாங்க கொண்டுபோயிட்டேன் கொண்டுபோய் கொண்டுபோய்ப் கொண்டுபோறதுக்குப் கொண்டுபோறாங்க
  கொண்டுபோறேன் கொண்டுபோறோம் கொண்டுபோவாங்க கொண்டுபோவேன் கொண்டுவந்தா கொண்டுவந்தாங்க கொண்டுவந்தான் கொண்டுவந்தார் கொண்டுவந்தீங்க கொண்டுவந்தீர்கள் கொண்டுவந்து
  கொண்டுவந்துடுங்க கொண்டுவந்துட்டாங்க கொண்டுவந்துட்டேன் கொண்டுவந்துட்டோம் கொண்டுவந்தேன் கொண்டுவந்தோம் கொண்டுவர கொண்டுவரணும் கொண்டுவராதீங்க கொண்டுவரு
  கொண்டுவருகிறேன் கொண்டுவருகிறோம் கொண்டுவருங்க கொண்டுவருங்கள் கொண்டுவருறேன் கொண்டுவருறோம் கொண்டுவருவாங்க கொண்டுவருவீங்க கொண்டுவருவேன் கொண்டுவருவோம் கொண்டுவரேன்
  கொண்டுவர்றாங்க கொண்டுவர்றான் கொண்டுவர்றேன் கொண்டுவர்றோம் கொண்டுவா கொண்டுவாங்க கொண்டுவாருங்கள் கொண்டேன் கொண்டோம் கொதிக்கட்டும் கொதிக்குது கொதிச்ச கொத்தமல்லி
  கொத்து கொன்ச கொன்ஜ கொன்ஜம் கொன்டு கொப்பளிச்சேன் கொரியர் கொறஞ்சிருக்கு கொறஞ்சுதா கொறைச்சுட்டாருப்பா கொல்லாத கொல்லுற கொல்லைப்புறம் கொளுத்துது கொள்றத கொள்றேன்
  கொள்ள கொள்ளல கொள்ளவே கொள்ளாதீங்க கொள்ளாம கொள்ளுங்க கோச்சுல கோடி கோடு கோடும் கோடூ கோட் கோணத்தில கோபப்படற கோபப்படறா கோபப்படறாங்க கோபப்படறான் கோபப்படறேன்
  கோபப்படாத கோபப்படாதீங்க கோபப்படாதே கோபப்படு கோபப்படுற கோபப்படுறா கோபப்படுறாங்க கோபப்படுறான் கோபப்படுறேன் கோபப்படுவாங்க கோபப்படுவான் கோபப்படுவீங்க கோபப்படுவேன்
  கோபப்பட்டா கோபப்பட்டாங்க கோபப்பட்டான் கோபப்பட்டீங்க கோபப்பட்டுட்டாங்க கோபப்பட்டுட்டான் கோபப்பட்டுட்டேன் கோபப்பட்டேன் கோபப்பட்டோம் கோபம கோபமா கோபம் கோபம்னு
  கோப்புகளை கோப்புக்குள்ள கோயிலுக்கு கோயிலுக்குப் கோயில்ல கோரிக்கையை கோரிக்கையைச் கோர்த்துட்டிருந்தேன் கோலம் கோளாறாம் கோளாறு கோவப்படாத கோவப்படாதீங்க கோவப்படு
  கோவப்பட்டதுக்கு கோவப்பட்டாங்க கோவப்பட்டான் கோவப்பட்டேன் கோவம் கோவிச்சுக்காத கோவிலுக்கு க்யுஆர் க்யூஆர க்யூஆர் க்ராஷ் க்ரேஸியா க்ளாஸ்ல க்ளிக் க்ளியரா க்ளீனா
  க்ளீன் க்ளோஸ் க்விஸ் ங்க சக சகிக்கல சக்கரை சங்கடமா சங்கடம் சடங்கு சடங்குல சட்டினி சட்டியில சட்டுனு சட்டை சட்டைக்கு சட்ணி சட்னி சட்னிக்கு சட்னியும் சட்னியோட
  சட்னீ சட்னு சண்டே சண்டைக் சதவீதம் சதவீதம்தான் சத்தங சத்தத்தவிட சத்தத்துல சத்தத்தை சத்தத்தைக் சத்தம சத்தமா சத்தமும் சத்தமே சத்தம் சத்தியமா சந்திக்கணும்
  சந்திக்கறதை சந்திக்கல சந்திக்கலாம் சந்திக்கலாம்னு சந்திக்கலையா சந்திக்கிற சந்திக்கிறாங்க சந்திக்கிறேன் சந்திக்கிறோம் சந்திக்குறாங்க சந்திக்குறேன்
  சந்திக்குறோம் சந்திச்சாங்க சந்திச்சியா சந்திச்சீங்களா சந்திச்சு சந்திச்சுட்டாங்க சந்திச்சுட்டேன் சந்திச்சுட்டோம் சந்திச்சேன் சந்திச்சோம் சந்தித்தாங்க
  சந்தித்தேன் சந்தித்தோம் சந்திப்பாங்க சந்திப்பேன் சந்திப்போமா சந்திப்போம் சந்து சந்துக்குள்ள சந்துல சந்தேகத்தக் சந்தேகத்தைத் சந்தேகமா சந்தேகமே சந்தேகம்
  சந்தேகம்தான் சந்தைக்கு சந்தையில சந்தையிலிருந்து சந்தையில் சந்தோஷத்துக்கு சந்தோஷத்துல சந்தோஷப்படுங்க சந்தோஷமா சந்தோஷமாவும் சந்தோஷமில்ல சந்தோஷமும் சந்தோஷம்
  சந்தோஷம்தான் சனமெல்லாம் சனிக்கிழமை சனிக்கிழமைக்கு சனிக்கிழமையில சன்னல் சபாஷ் சப்பாத்தி சப்பாத்திக்கு சப்போர்ட் சப்போர்ட்டிலிருந்து சப்போர்ட்டுக்கு சப்போர்ட்ல
  சப்மிட் சப்ஸ்கிரிப்ஷன் சப்ஸ்கிரைப் சமதம் சமமா சமயத்துல சமயம் சமயல் சமர்ப்பிக்கிறதுக்குள்ள சமாச்சாரம் சமாதானப்படுத்த சமாதானமானாங்க சமாதானம் சமாளிக்கப்
  சமாளிக்கறேன் சமாளிக்காதீங்க சமாளிக்கிறது சமாளிக்கிறீங்களே சமாளிச்சாச்சு சமாளிச்சுக்கறேன் சமாளிச்சுக்கலாம் சமாளிச்சேன் சமாளிச்சோம் சமாளிப்பு சமீபத்தில்
  சமைக்கிற சமைச்சுக்கலாம் சமையல சமையலறை சமையலறையில சமையலறையிலேயே சமையலுக்கு சமையல் சமையல்காரர் சமையல்ல சமையள் சம் சம்பந்தமில்லப்பா சம்பந்தமே சம்பளக் சம்பளம்
  சம்ப் சம்மதம சம்மதமில்லாம சம்மதமில்லை சம்மதம் சம்மதம்தான் சம்மதம்னு சம்மதிக்க சம்மதிக்கவே சம்மதிக்கிறேன் சம்மதிச்சுட்டேன் சம்மதிச்சேன் சம்மதிப்பேன் சம்மரியில
  சரகு சரக்கு சரக்குல சரக்கை சரணத்தோட சராசரிதான் சராசரியா சரி சரிங்க சரிங்கப்பா சரிங்களா சரிசெய்ய சரிசெய்யுங்க சரிடா சரிடி சரிதாங்க சரிதாண் சரிதான சரிதானா
  சரிதானே சரிதான் சரிதாம் சரிதேன் சரின்னு சரிபண்ண சரிபண்ணணும் சரிபண்ணற சரிபண்ணறாங்க சரிபண்ணறீங்க சரிபண்ணறேன் சரிபண்ணறோம் சரிபண்ணலாம் சரிபண்ணிட்டேன்
  சரிபண்ணிட்டோம் சரிபண்ணினேன் சரிபண்ணினோம் சரிபண்ணுற சரிபண்ணுறாங்க சரிபண்ணுறீங்க சரிபண்ணுறேன் சரிபண்ணுறோம் சரிபாத்துட்டு சரிபாருங்க சரிபாருங்கள சரிபாருன்க
  சரிபார் சரிபார்க்க சரிபார்க்கக் சரிபார்க்கட்டும் சரிபார்க்கலாமா சரிபார்க்கிற சரிபார்க்கிறாங்க சரிபார்க்கிறான் சரிபார்க்கிறீங்க சரிபார்க்கிறேன் சரிபார்க்கிறோம்
  சரிபார்க்கும் சரிபார்த்த சரிபார்த்தப்போ சரிபார்த்தாங்க சரிபார்த்தான் சரிபார்த்தீங்களா சரிபார்த்து சரிபார்த்துக்கறேன் சரிபார்த்துக்கிறேன் சரிபார்த்துக்கோ
  சரிபார்த்துக்கோங்க சரிபார்த்துச் சரிபார்த்துட்டு சரிபார்த்துப் சரிபார்த்தேன் சரிபார்த்தோம் சரிபார்ப்புக்காக சரிப்படலை சரிப்படாது சரிப்படும் சரிப்பா சரிம்மா
  சரிய சரியன சரியல்ல சரியா சரியாக சரியாகத்தான் சரியாகல சரியாகலாம் சரியாகாது சரியாகிடுச்சா சரியாகிடுமா சரியாகிடும் சரியாகிடும்னு சரியாகுமா சரியாகும் சரியாக்க
  சரியாக்கற சரியாக்கிட்டேன் சரியாக்கினேன் சரியாக்குற சரியாச்சு சரியாண சரியாதான் சரியாத்தான் சரியான சரியானதா சரியானது சரியானதுதானா சரியானதுன்னு சரியானதும்
  சரியானதை சரியாப் சரியாயிடுச்சு சரியாயிடுமா சரியாயிடும் சரியாயிடும்னு சரியாயிடுவாங்க சரியாயிடுவீங்க சரியாயிடுவேன் சரியாயிடுவோம் சரியாயிருக்கு சரியாயிருந்தா
  சரியாயிருமா சரியாவே சரியிருக்காது சரியில சரியிலை சரியில்ல சரியில்லங்க சரியில்லன்னு சரியில்லாட்டி சரியில்லாத சரியில்லாததால சரியில்லாம சரியில்லீங்க சரியில்லே
  சரியில்லை சரி்ப்பா சரீ சர்காசம் சர்காஸ்டிக்கா சர்க்கரை சர்டிஃபிகேட் சர்ட்டிஃபிகேட் சர்ப்ரைஸ் சர்வர்கிட்ட சர்விஸ் சர்வீசு சர்வீசே சர்வீஸ சர்வீஸா சர்வீஸு
  சர்வீஸுக்கு சர்வீஸை சர்வீஸ் சர்வீஸ்தானா சறக்கு சறி சற்று சலிச்சிடுச்சு சலிச்சுப் சலிப்பா சலிப்பு சலுகை சலுகைக்கு சலுகையா சலுகையில சலுகையும் சலூனுக்குப் சளி
  சளியால சவாரி சவாரிகள் சவாரிக்கு சவாரியில சவாரில்தான் சவுக்கியமா சவுண்ட் சாஃப்ட்வேர் சாக்கடை சாக்கு சாக்குப்போக்கு சாக்கும் சாக்பீஸ்ல சாக்லேட் சாஞ்ச சாஞ்சதும்
  சாஞ்சிட்டேன் சாட் சாட்டர்டே சாட்டுல சாட்டை சாட்ல சாண்ட்விச் சாதகமாகும்னு சாதத்துக்கு சாதத்தை சாதத்தைச் சாதத்தோட சாதனம் சாதனை சாதனைதான் சாதனையைப் சாதம சாதமும்
  சாதம் சாதாரண சாதாரணமா சாதாவா சாதிக்க சாதிக்குது சாத்தச் சாத்தி சாத்தித்தான் சாத்தினா சாத்தியப்படாது சாத்தியமற்ற சாத்தியமற்றது சாத்தியமல்ல சாத்தியமா
  சாத்தியமானது சாத்தியமில்லாத சாத்தியமில்லை சாத்தியமே சாத்தியம் சாத்தியிருந்தா சாத்து சான்று சாபாடு சாபாட்டுக்கு சாபிட சாப்டா சாப்ட்ட சாப்ட்டேன் சாப்பாடு
  சாப்பாடூ சாப்பாடே சாப்பாட்டு சாப்பாட்டுக்க சாப்பாட்டுக்கப்புறம் சாப்பாட்டுக்காக சாப்பாட்டுக்கு சாப்பாட்டுக்குப் சாப்பாட்டுத் சாப்பாட்டுப் சாப்பாட்டுல
  சாப்பாட்டை சாப்பாட்டோட சாப்பிட சாப்பிடக்கூட சாப்பிடணுமா சாப்பிடணும்னா சாப்பிடப் சாப்பிடறதுக்கு சாப்பிடறதுக்கே சாப்பிடறா சாப்பிடறாங்க சாப்பிடறான் சாப்பிடறாள்
  சாப்பிடறீங்க சாப்பிடறீங்களா சாப்பிடறேன் சாப்பிடறோம் சாப்பிடல சாப்பிடலன்னா சாப்பிடலாமா சாப்பிடலாம் சாப்பிடலாம்னு சாப்பிடலையே சாப்பிடவே சாப்பிடாம சாப்பிடு
  சாப்பிடுகிறா சாப்பிடுகிறாங்க சாப்பிடுகிறான் சாப்பிடுகிறார் சாப்பிடுகிறாள் சாப்பிடுகிறீங்க சாப்பிடுகிறேன் சாப்பிடுகிறோம் சாப்பிடுங்க சாப்பிடுங்கண்ணா
  சாப்பிடுங்கப்பா சாப்பிடுங்கம்மா சாப்பிடுங்கோ சாப்பிடுடா சாப்பிடுடி சாப்பிடுது சாப்பிடுப்பா சாப்பிடும் சாப்பிடுற சாப்பிடுறது சாப்பிடுறதுக்கு சாப்பிடுறதுக்குள்ள
  சாப்பிடுறா சாப்பிடுறாங்க சாப்பிடுறான் சாப்பிடுறாள் சாப்பிடுறீங்க சாப்பிடுறேன் சாப்பிடுறோம் சாப்பிடுவா சாப்பிடுவாங்க சாப்பிடுவானா சாப்பிடுவான் சாப்பிடுவாள்
  சாப்பிடுவீங்க சாப்பிடுவேன் சாப்பிடுவேன்னு சாப்பிடுவோம் சாப்பிட் சாப்பிட்ட சாப்பிட்டது சாப்பிட்டதும் சாப்பிட்டன் சாப்பிட்டா சாப்பிட்டாங்க சாப்பிட்டாங்களான்னு
  சாப்பிட்டாச்சா சாப்பிட்டாச்சு சாப்பிட்டான் சாப்பிட்டார் சாப்பிட்டாலே சாப்பிட்டாள் சாப்பிட்டியா சாப்பிட்டிருந்தாங்க சாப்பிட்டிருந்தேன் சாப்பிட்டிருந்தோம்
  சாப்பிட்டீங்க சாப்பிட்டீங்களா சாப்பிட்டு சாப்பிட்டுக்கப்பா சாப்பிட்டுக்கறேன் சாப்பிட்டுட்டாங்க சாப்பிட்டுட்டு சாப்பிட்டுட்டேன் சாப்பிட்டுட்டோம் சாப்பிட்டுப்
  சாப்பிட்டேன சாப்பிட்டேன் சாப்பிட்டேன்னு சாப்பிட்டோம் சாப்பிட்டோம்ல சாப்பீட சாமன் சாமானு சாமானுக்கு சாமானெல்லாம் சாமானே சாமானை சாமான் சாமான்களை சாமான்தான்
  சாமான்ல சாமிக்கு சாம்பார சாம்பாருக்கு சாம்பாருக்குக் சாம்பாரும் சாம்பார் சாம்பார்ல சாம்பியனா சாயங்கால சாயங்காலத்திலே சாயங்காலத்தில் சாயங்காலத்துக்கு
  சாயங்காலத்துல சாயங்காலமா சாயங்காலம் சாயங்காலம்தான் சாயங்காள சாயங்காளம் சாயந்திரத்துக்கு சாயந்திரம் சாயும்போது சாய்ந்தாலும் சாய்ஸ் சாரல் சாரி சாரிங்க சாரிப்பா
  சாரிம்மா சாரீ சாரே சார் சார்ங்க சார்ச் சார்ஜ சார்ஜர சார்ஜரு சார்ஜரை சார்ஜர் சார்ஜர்தான் சார்ஜர்ல சார்ஜா சார்ஜி சார்ஜிங் சார்ஜில்ல சார்ஜு சார்ஜுக்கு சார்ஜும்
  சார்ஜெர் சார்ஜே சார்ஜை சார்ஜையும் சார்ஜோட சார்ஜ் சார்ஜ்தான் சார்ஜ்ல சார்ட் சார்ட்டிங் சார்ட்டை சாறி சாலடுக்கு சாலையில சாலையோரத்தில் சாவி சாவிக்கு சாவிக்கொத்து
  சாவிய சாவியில்ல சாவியெடுக்கப் சாவியை சாவியைத் சாவியோட சாவில சாவீ சாஸ் சி சிஓடி சிகிச்சை சிகிச்சைப் சிகிச்சையில சிக்க சிக்கலானது சிக்கலாயிரும் சிக்கல் சிக்கி
  சிக்கிக்க சிக்கிக்கற சிக்கிக்கிச்சு சிக்கிக்கிட்டது சிக்கிக்கிறது சிக்கிக்குது சிக்கிக்குற சிக்கிடுச்சு சிக்கிட்டேன் சிக்கின சிக்கினாங்க சிக்கினீங்க
  சிக்கினேன் சிக்கினோம் சிக்கியது சிக்கியிருக்கு சிக்கிரமா சிக்கிருக்கு சிக்சரை சிக்சர் சிக்னலே சிக்னல்ல சிக்ஸ் சிங்க் சிங்க்ல சிசிடிவி சிசிடிவில சிடுசிடுன்னு
  சிட்டு சிதறாது சிதறிக் சிதறுது சித்த சித்தப்பா சித்தப்பாதான் சித்தப்பாவுக்கு சித்தப்பாவும் சித்தப்பாவை சித்தப்பாவோட சித்திக்கு சித்திதான் சித்தியும் சித்தியை
  சித்தியோட சிந்தாம சிந்திடும் சின சினதா சினிமாவுக்கு சின்ன சின்னக் சின்னச் சின்னத சின்னதா சின்னதாக்கு சின்னதாயிடுச்சு சின்னதாயிடும் சின்னது சின்னதுதான் சின்னப்
  சின்னப்புள்ள சின்னவங்க சின்னவங்களுக்கு சின்னவனுக்கு சின்னவன் சின்னவர் சின்னவளுக்கு சின்னவள் சிம் சிம்பிலா சிம்பிள சிம்பிளா சிம்பிளாக்கிச் சிம்பிள்
  சிம்பிள்தானே சிம்பிள்லா சிம்மில் சிம்முல சிம்மையே சிம்ல சிரப்பை சிரமப்படுறேன் சிரமப்படுவாங்க சிரமமா சிரமமாயிடுச்சு சிரமமாயிருக்கு சிரமமில்லாம சிரமம் சிரமம்னா
  சிரிக்க சிரிக்குமே சிரிச்ச சிரிச்சாங்க சிரிச்சிருப்பனே சிரிச்சுக்கிட்டிருந்தோம் சிரிச்சுக்கிட்டும் சிரிச்சுக்கிட்டே சிரிச்சுட்டாரு சிரிச்சுப் சிரிச்சேன்
  சிரிப்ப சிரிப்பா சிரிப்பு சிரிப்பும் சிரிப்பே சிரியல் சிறிது சிறியதிலிருந்து சிறுசு சிறுமிக்கு சிறுவனுக்கு சிறுவனை சிறுவனோட சிறுவன் சிறுவர்கள் சில சிலது
  சிலநேரங்களில் சிலநேரம் சிலபேர் சிலரால் சிலரிடம் சிலருக்கு சிலருடைய சிலரையும் சிலர் சிலவற்றில் சிலவற்றுக்கு சிலவற்றும் சிலவற்றை சிலிண்டர் சில் சில்லபஸ் சில்லரை
  சில்லற சில்லறை சில்லறைகூட சில்லறைக்கு சில்லறைக்குப் சில்லறைய சில்லறையா சில்லறையும் சில்லறையெல்லாம் சில்லறையைப் சில்லறையோட சில்லறைல சில்லுனு சிவப்புல
  சிஸ்டத்துல சிஸ்டத்தை சிஸ்டத்தையும் சிஸ்டமே சிஸ்டம் சிஸ்டம்ல சிஸ்டர் சீகிரமா சீகிரம் சீக்கிரம சீக்கிரமா சீக்கிரமாக சீக்கிரமே சீக்கிரம் சீக்கிரம்னு சீக்கிறம்
  சீட் சீட்டு சீட்டுக்காரங்க சீட்டுக்கு சீட்டுக்குள்ள சீட்டுல சீட்டூ சீட்டைக் சீட்டைப் சீண்டாதீங்க சீனுக்கு சீனுக்கே சீன் சீன்ஸ் சீப்பா சீப்புக்கு சீப்புதான்
  சீப்ல சீமந்தத்துக்கு சீரா சீரியல சீரியலு சீரியல் சீரியல்ல சீரியள் சீரியஸா சீர்செய்ய சீர்வரிசைத் சீல சீலிங்ல சீல் சீள் சுகமா சுகம்தானே சுக்கு
  சுக்குநூறாயிடுச்சுங்கோ சுட சுடச்சுட சுடலாம்னு சுடா சுடுதண்ணி சுடுது சுடுதே சுட்ட சுட்டது சுட்டிப் சுட்டுத் சுட்டுப் சுட்டெரிக்கும் சுத்த சுத்தப் சுத்தமா
  சுத்தம் சுத்தல சுத்தல் சுத்தவே சுத்தாதே சுத்தாம சுத்தி சுத்திக்கிட்டு சுத்திக்கிட்டே சுத்திச்சு சுத்திடுச்சு சுத்திட்டு சுத்தினோம் சுத்திப்
  சுத்தியிருக்காங்களா சுத்திவாங்க சுத்துச்சு சுத்துது சுத்துதுப்பா சுத்துனா சுத்தும்போது சுத்துற சுத்துறாக சுத்துல சுத்துவது சுப்பரா சுமந்து சுமா சுமாரா
  சுமாருக்கு சுமார் சுமுகமா சுமை சும்ம சும்மா சும்மாயிரு சும்மாயிருங்க சும்மாவே சுருக்கமா சுருக்கமில்லாம சுருக்கி சுருட்டி சுறுசுறுப்பா சுறுசுறுப்பான சுற்றி
  சுற்று சுலபம சுலபமா சுலபமான சுலபம் சுள்ளுனு சுழட்டுது சுழலவே சுவருக்குப் சுவரை சுவரோரமா சுவர் சுவர்ல சுவாரசியமா சுவிட்சை சுவிட்ச் சுவை சுவையா சூட சூடா சூடாகி
  சூடாக்கி சூடாதா சூடான சூடானதும் சூடாவே சூடு சூடுபிடிச்சது சூடேறிடுதுல்ல சூட்டுற சூதா சூபரா சூப் சூப்பரா சூப்பரான சூப்பரு சூப்பர் சூப்பர்தான் சூப்பர்வைசரிடம்
  சூப்பர்வைசர் சூப்பர்வைசர்கிட்ட சூப்பறா சூப்புன்னு சூரியாஸ்தமனம் சூரியோதயம் சூழ்நிலை செகண்டுக்கு செகண்ட் செக் செக்கப் செக்கப்புக்காகப் செக்கப்புக்கு செக்கா
  செக்கு செக்குக்கு செக்கும் செக்குல செக்கோட செக்யுரிட்டி செக்யூரிடி செக்யூரிட்டி செக்யூரிட்டிக்காரர் செக்யூரிட்டிக்கு செக்யூரிட்டியிடம் செக்யூரிட்டில செஞ்ச
  செஞ்சது செஞ்சதுக்கு செஞ்சதும் செஞ்சதை செஞ்சன் செஞ்சா செஞ்சாங்க செஞ்சாங்களா செஞ்சாச்சு செஞ்சாச்சுன்னு செஞ்சாண் செஞ்சான் செஞ்சாப் செஞ்சாள் செஞ்சி செஞ்சிடறேன்
  செஞ்சிடலாம் செஞ்சிடு செஞ்சிடுங்க செஞ்சிட்டு செஞ்சிட்டேன் செஞ்சியா செஞ்சிரு செஞ்சிருக்க செஞ்சிருக்கா செஞ்சிருக்காங்க செஞ்சிருக்காங்களா செஞ்சிருக்கான்
  செஞ்சிருக்கீங்க செஞ்சிருக்கு செஞ்சிருக்கேன் செஞ்சிருக்கோம் செஞ்சிருங்க செஞ்சீங்க செஞ்சீர்கள் செஞ்சு செஞ்சுக்கங்க செஞ்சுக்கறேன் செஞ்சுக்கலாம் செஞ்சுக்குவோம்
  செஞ்சுக்கோங்க செஞ்சுச்சு செஞ்சுடலாம் செஞ்சுடுங்க செஞ்சுட்டா செஞ்சுட்டாங்க செஞ்சுட்டான் செஞ்சுட்டியா செஞ்சுட்டீங்க செஞ்சுட்டு செஞ்சுட்டேன் செஞ்சுட்டோம்
  செஞ்சும் செஞ்சுருங்க செஞ்சூ செஞ்சே செஞ்சேன செஞ்சேன் செஞ்சோம் செஞ்சோம்னு செஞ்சோம்ல செடி செடிகள் செடிக்குப் செட் செட்டப்பா செட்டாகாது செட்டாகாதுங்க செட்டாகுது
  செட்டாகும் செட்டாகும்னு செட்டிங் செட்டிங்ஸ் செட்டில செட்டில் செட்டு செட்ல் செண்டருக்கே செண்டர் செண்ட் சென்ஞ்சா சென்றடையும் சென்றது சென்றான் சென்றார்கள்
  சென்றாள் சென்றீர்கள் சென்றேன் சென்றோம் செம செமயா செமஸ்டர் செமையா செம்ம செம்மயா செம்மையா செயலில செயல் செயல்படச் செயல்படுத்திடலாம் செயல்படுவேன் செயல்ல செயுங்க
  செயுது செய் செய்கின்றனர் செய்கின்றான் செய்கின்றாள் செய்கின்றீர்கள் செய்கின்றேன் செய்கின்றோம் செய்கிற செய்கிறது செய்கிறாங்க செய்கிறான் செய்கிறாயா செய்கிறார்கள்
  செய்கிறாள் செய்கிறீங்க செய்கிறீர்கள் செய்கிறேன் செய்கிறோம் செய்ங்க செய்ஞ்சு செய்த செய்ததால செய்தது செய்ததுக்கான செய்ததை செய்தனர் செய்தா செய்தாங்க செய்தாச்சு
  செய்தான் செய்தார் செய்தார்கள் செய்தாள் செய்தி செய்திகளிலிருந்து செய்திகளில் செய்திகளை செய்திகள் செய்திகள்ல செய்திக்கு செய்திக்குப் செய்தியா செய்தியில
  செய்தியில் செய்தியெல்லாம் செய்தியை செய்திருக்கிறார் செய்திருக்கிறார்கள் செய்திருக்கிறீர்கள் செய்திருக்கிறேன் செய்திருக்கிறோம் செய்திருக்கேன் செய்தில செய்தீங்க
  செய்தீங்கன்னு செய்தீங்களாம் செய்தீர்கள் செய்து செய்துட்டு செய்துட்டேன் செய்துவிட்டார் செய்துவிட்டார்கள் செய்துவிட்டீர்கள் செய்துவிட்டேன் செய்துவிட்டோம்
  செய்தேன் செய்தோம் செய்தோம்னு செய்ய செய்யக் செய்யக்கூடாதா செய்யக்கூடாது செய்யச்சொல் செய்யச்சொல்லு செய்யச்சொல்லுங்க செய்யட்டா செய்யட்டும் செய்யணுமா செய்யணுமோ
  செய்யணும் செய்யத் செய்யத்தான் செய்யப் செய்யப்பட்டது செய்யப்போகிறார் செய்யப்போகிறார்கள் செய்யப்போகிறீர்கள் செய்யப்போகிறேன் செய்யப்போகிறோம் செய்யப்போறா
  செய்யப்போறாங்க செய்யப்போறான் செய்யப்போறீங்க செய்யப்போறேன் செய்யப்போறோம் செய்யமாட்டா செய்யமாட்டாங்க செய்யமாட்டான் செய்யமாட்டீங்க செய்யமாட்டேன் செய்யமாட்டோம்
  செய்யமுடிஞ்சது செய்யமுடிஞ்சா செய்யமுடிஞ்சாங்க செய்யமுடிஞ்சான் செய்யமுடிஞ்சேன் செய்யமுடிஞ்சோம் செய்யமுடிந்தது செய்யமுடிந்தான் செய்யமுடிந்தார்கள்
  செய்யமுடிந்தாள் செய்யமுடிந்தேன் செய்யமுடிந்தோம் செய்யமுடியாது செய்யமுடியும் செய்யற செய்யறது செய்யறதுக்கு செய்யறதோட செய்யறா செய்யறாங்க செய்யறான் செய்யறியா
  செய்யறீங்க செய்யறேன் செய்யறோம் செய்யல செய்யலனா செய்யலன்னு செய்யலாமா செய்யலாமில்ல செய்யலாமே செய்யலாம் செய்யலாம்னு செய்யலியே செய்யலே செய்யலை செய்யலையா செய்யலையே
  செய்யல்ல செய்யவில்லை செய்யவே செய்யவேணுமா செய்யவேணும் செய்யவேண்டாம் செய்யவேண்டும் செய்யவைக்க செய்யவைக்கிறேன் செய்யவைக்கிறோம் செய்யவைங்க செய்யவைத்தார்
  செய்யவைத்தேன் செய்யவைப்பேன் செய்யா செய்யாத செய்யாததால செய்யாதது செய்யாததுக்கு செய்யாதிங்க செய்யாதீ செய்யாதீக செய்யாதீங் செய்யாதீங்க செய்யாதீங்கப்பா
  செய்யாதீர்கள் செய்யாதே செய்யாம செய்யாமல் செய்யில செய்யு செய்யுங்க செய்யுங்கப்பா செய்யுங்கம்மா செய்யுங்கள் செய்யுங்கோ செய்யுதான்னு செய்யுது செய்யும் செய்யும்னு
  செய்யும்போது செய்ற செய்றது செய்றா செய்றாங்க செய்றான் செய்றாள் செய்றியா செய்றீங்க செய்றீங்களே செய்றீர்கள் செய்றே செய்றேன் செய்றோம் செய்வது செய்வா செய்வாங்க
  செய்வான் செய்வார்கள் செய்வாள் செய்வி செய்விக்க செய்விக்கணும் செய்விக்கலாம் செய்விக்கிறீங்க செய்விக்கிறேன் செய்விக்கிறோம் செய்வித்தார் செய்வித்தேன்
  செய்விப்பேன் செய்வியா செய்வீங்க செய்வீர்கள் செய்வே செய்வேன் செய்வோம் செரிச்சதும் செரிதானா செருகினதும் செருபு செருப்ப செருப்பு செருப்புல செருப்பெல்லாம்
  செருப்பே செருப்பை செருப்போட செலக்டு செலக்ட் செலவ செலவழிங்க செலவா செலவாகுதே செலவு செலவுக்கான செலவுக்கு செலவுதான் செலவும் செலவுல செலவை செலவைக் செலவையும் செலவோட
  செலுத்த செலுத்தல செலுத்திடறேன் செலுத்திட்டேன் செலுத்தின செலுத்தினா செலுத்திய செலுத்தியாச்சு செலுத்துவேன் செலெக்டு செலெக்ட் செல் செல்கிறான் செல்கிறார்கள்
  செல்கிறாள் செல்கிறீர்கள் செல்கிறேன் செல்கிறோம் செல்போன் செல்போன்ல செல்லாது செல்லுங்க செல்லுது செல்லுல செல்வான் செல்வேன் செல்வோம் செழிச்சு செழிப்பும்
  செவ்வாயன்னிக்கு செவ்வாய்க்கிழமை செவ்வாய்க்கிழமையில செஷன் செஷன்ல சே சேஃப் சேஃப்டி சேகரி சேகரிக்க சேகரிக்கணும் சேகரிக்கல சேகரிக்கலாம் சேகரிக்கலை சேகரிக்கவில்லை
  சேகரிக்காதீங்க சேகரிக்காதே சேகரிக்காமல் சேகரிக்கிறாங்க சேகரிக்கிறான் சேகரிக்கிறார் சேகரிக்கிறீங்க சேகரிக்கிறேன் சேகரிக்கிறோம் சேகரிங்க சேகரிச்சாங்க
  சேகரிச்சான் சேகரிச்சார் சேகரிச்சீங்க சேகரிச்சு சேகரிச்சுக்கிட்டேன் சேகரிச்சுக்கோ சேகரிச்சேன் சேகரிச்சோம் சேகரித்தான் சேகரித்தார்கள் சேகரித்தேன் சேகரித்தோம்
  சேகரிப்பாங்க சேகரிப்பேன் சேகரிப்போம் சேகரியுங்கள் சேக் சேச்சே சேஞ்சு சேஞ்சுக்கு சேஞ்ச் சேட் சேட்டு சேட்டை சேதம சேதமா சேதமாயிடுச்சு சேதமாயிருக்கு சேதமில்லாம
  சேதம் சேத்த சேத்தாங்க சேத்தான் சேத்திடு சேத்திடுங்க சேத்திருக்காங்க சேத்திருக்கேன் சேத்து சேத்துக்காதீங்க சேத்துக்கோ சேத்துடுவாரு சேத்துப் சேத்துருங்க சேத்தே
  சேத்தேன் சேந்ததால சேந்திருக்கே சேந்து சேந்துக்கிறேன் சேந்துபுடுச்சு சேனல் சேனல்ல சேப்பேன் சேமிக்க சேமிச்சு சேமிச்சுக்கறேன் சேமிப்பு சேம் சேர சேரணும்
  சேரப்போறேன் சேரமுடியுமா சேரல சேரலங்க சேரலாமே சேரலாம் சேரலை சேரலையே சேரவே சேரவேண்டிய சேராத சேராததால் சேரு சேருங்க சேருங்கள் சேருமிடம் சேருமுங்க சேரும் சேரும்னு
  சேரும்போது சேருவானாம் சேருவான் சேருவேன் சேருவோம் சேர் சேர்க்க சேர்க்கச் சேர்க்கணுமா சேர்க்கணும் சேர்க்கணும்னு சேர்க்கத் சேர்க்கற சேர்க்கறாங்க சேர்க்கறான்
  சேர்க்கறேன் சேர்க்கறோம் சேர்க்கல சேர்க்கலாம் சேர்க்கலை சேர்க்கலையா சேர்க்கலையே சேர்க்கவில்லை சேர்க்காதீங்க சேர்க்காதே சேர்க்காம சேர்க்காமல் சேர்க்கிற
  சேர்க்கிறாங்க சேர்க்கிறான் சேர்க்கிறார் சேர்க்கிறியா சேர்க்கிறீங்க சேர்க்கிறீங்களா சேர்க்கிறேன் சேர்க்கிறோம் சேர்க்குங்க சேர்க்கும்போது சேர்க்குறேன் சேர்து
  சேர்த்த சேர்த்தா சேர்த்தாங்க சேர்த்தாங்களோ சேர்த்தாச்சா சேர்த்தாச்சு சேர்த்தான் சேர்த்தார் சேர்த்திடுங்க சேர்த்திருக்காங்க சேர்த்திருக்காங்கன்னு
  சேர்த்திருக்காங்களா சேர்த்திருக்காங்களான்னு சேர்த்திருக்கீங்க சேர்த்திருக்கீங்களா சேர்த்திருக்கேன் சேர்த்தீங்க சேர்த்தீங்களோ சேர்த்து சேர்த்துக்
  சேர்த்துக்கலாம் சேர்த்துக்கிட்டியா சேர்த்துக்கிட்டேன் சேர்த்துக்கோ சேர்த்துக்கோங்க சேர்த்துச் சேர்த்துடுங்க சேர்த்துட்டாங்க சேர்த்துட்டீங்களா சேர்த்துட்டேன்
  சேர்த்துத் சேர்த்துத்தான் சேர்த்துப் சேர்த்துருங்க சேர்த்துருங்களேன் சேர்த்துருவான் சேர்த்துவிட சேர்த்தே சேர்த்தேன் சேர்த்தோம் சேர்ந்த சேர்ந்தது சேர்ந்ததும்
  சேர்ந்தா சேர்ந்தாங்க சேர்ந்தாச்சு சேர்ந்தாச்சுடா சேர்ந்தான் சேர்ந்திடுச்சு சேர்ந்திருக்கா சேர்ந்தீங்க சேர்ந்து சேர்ந்துகிட்டு சேர்ந்துச்சு சேர்ந்துச்சுல்ல
  சேர்ந்துடுச்சு சேர்ந்துட்டான் சேர்ந்துட்டுது சேர்ந்துட்டேன் சேர்ந்துட்டோம் சேர்ந்துருச்சு சேர்ந்துருச்சுங்க சேர்ந்துருவீங்க சேர்ந்துருவே சேர்ந்தேன் சேர்ந்தோம்
  சேர்ப்பாங்க சேர்ப்பான் சேர்ப்பார் சேர்ப்பீங்க சேர்ப்பேன் சேர்ப்போம் சேர்றதுக்கு சேர்றா சேர்றாங்க சேர்றான் சேர்றீங்க சேர்றேன் சேர்றோம் சேறா சேவ சேவர் சேவை
  சேவைக்கு சேவைன்னு சேவையிலிருந்து சேவையும் சேவையை சேவையைப் சேவ் சைகை சைக்கிள்ல சைக்கோ சைசு சைடு சைன் சைலண்டா சைலண்டில் சைலண்ட் சைலண்ட்ல சைலண்ட்லதான் சைலண்ட்லே
  சைலன்டில் சைலன்ட் சைலன்ட்ல சைலென்ட்ல சைஸ சைஸுக்கு சைஸுக்குப் சைஸ் சொக்குது சொட்டா சொட்டிக்கிட்டே சொட்டு சொட்டுச்சு சொட்டுது சொட்டும் சொண்ன சொண்னது சொண்னதை
  சொதப்பலை சொதப்புது சொந்தக்காரங்க சொந்தக்காரங்களைப் சொந்தமில்லை சொன சொன்ன சொன்னத சொன்னதால சொன்னதால் சொன்னது சொன்னதுக்கு சொன்னதுக்குப் சொன்னதும் சொன்னதே சொன்னதை
  சொன்னதைக் சொன்னன சொன்னபடி சொன்னபடியே சொன்னவரு சொன்னவர் சொன்னா சொன்னாஅ சொன்னாக சொன்னாங்க சொன்னாங்கப்பா சொன்னாங்கள சொன்னாங்களா சொன்னாங்களே சொன்னாங்கு சொன்னாச்சு
  சொன்னான் சொன்னான்க சொன்னாயா சொன்னாராம் சொன்னாரு சொன்னார் சொன்னார்கள் சொன்னாலும் சொன்னால் சொன்னாவ சொன்னிங்க சொன்னியா சொன்னியே சொன்னீங் சொன்னீங்க சொன்னீங்கனா
  சொன்னீங்கன்னா சொன்னீங்களா சொன்னீங்களே சொன்னீர்கள் சொன்னுட்டு சொன்னுது சொன்னேன சொன்னேனா சொன்னேனே சொன்னேன் சொன்னேன்னு சொன்னேன்ல சொன்னோம் சொருகிப் சொருகியிருக்கு
  சொருகிருங்க சொருகுங்க சொலி சொலு சொலுங்க சொல் சொல்கிற சொல்கிறான் சொல்கிறாயா சொல்கிறார்கள் சொல்கிறாள் சொல்கிறீங்க சொல்கிறீங்களா சொல்கிறீர்கள் சொல்கிறேன்
  சொல்கிறோம் சொல்யூஷன் சொல்ர சொல்ரது சொல்ராங்க சொல்ரேன் சொல்ற சொல்றத சொல்றது சொல்றதுக்கு சொல்றதுக்குத் சொல்றதுக்கும் சொல்றதுன்னு சொல்றதுன்னே சொல்றதும் சொல்றதே
  சொல்றதை சொல்றதைக் சொல்றன சொல்றா சொல்றாங்க சொல்றாங்களா சொல்றான் சொல்றாயா சொல்றாரு சொல்றாளே சொல்றிங்க சொல்றியா சொல்றீங்க சொல்றீங்களா சொல்றீங்களாய்யா சொல்றீங்களே
  சொல்றேண் சொல்றேன சொல்றேனே சொல்றேன் சொல்றேன்டா சொல்றேன்ல சொல்றோம் சொல்ல சொல்லக்கூடாது சொல்லச் சொல்லட்டுமா சொல்லணுமா சொல்லணுமே சொல்லணும் சொல்லணும்னு சொல்லத்
  சொல்லத்தான் சொல்லனும் சொல்லப் சொல்லமாட்டான் சொல்லமாட்டேன் சொல்லற சொல்லறத சொல்லறது சொல்லறா சொல்லறாங்க சொல்லறான் சொல்லறீங்க சொல்லறேன் சொல்லறோம் சொல்லல சொல்லலங்க
  சொல்லலாமா சொல்லலாம் சொல்லலாம்னு சொல்லலீங்களே சொல்லலை சொல்லலைன்னா சொல்லலையே சொல்லவா சொல்லவில்லை சொல்லவெ சொல்லவே சொல்லவேய் சொல்லா சொல்லாத சொல்லாதிங்க சொல்லாதீங்
  சொல்லாதீங்க சொல்லாதீங்கப்பா சொல்லாதே சொல்லாம சொல்லாமலே சொல்லாமல் சொல்லாம் சொல்லி சொல்லிக் சொல்லிக்கிட்டிருக்காரு சொல்லிக்கிட்டிருந்தாங்க சொல்லிக்கிட்டு
  சொல்லிக்குடுங்களேன் சொல்லிக்கேட்டேன் சொல்லிக்கேட்டோம் சொல்லிக்கொடுக்கிறாங்க சொல்லிக்கோ சொல்லிச் சொல்லிட சொல்லிடணும் சொல்லிடறேன் சொல்லிடலாம் சொல்லிடாதீங்க
  சொல்லிடு சொல்லிடுங்க சொல்லிடுங்கள் சொல்லிடுதேன் சொல்லிடுன்க சொல்லிடுரேன் சொல்லிடுறன் சொல்லிடுறேன் சொல்லிடுவேன் சொல்லிட்டன் சொல்லிட்டா சொல்லிட்டாங்க
  சொல்லிட்டான் சொல்லிட்டாரு சொல்லிட்டார் சொல்லிட்டியா சொல்லிட்டீங்க சொல்லிட்டு சொல்லிட்டுப் சொல்லிட்டே சொல்லிட்டேன சொல்லிட்டேன் சொல்லிட்டோம் சொல்லித்
  சொல்லித்தந்த சொல்லித்தருங்க சொல்லிப் சொல்லிப்பாரு சொல்லிப்புடு சொல்லிப்புட்டு சொல்லியாச்சு சொல்லியிருக்கணும் சொல்லியிருக்கலாமே சொல்லியிருக்கலாம்
  சொல்லியிருக்கலாம்ல சொல்லியிருக்காங்க சொல்லியிருக்காங்கன்னு சொல்லியிருக்காரு சொல்லியிருக்கீங்களா சொல்லியிருக்கேன் சொல்லியிருக்கேன்ல சொல்லியிருந்தா
  சொல்லியிருந்தும் சொல்லியிருந்தேன் சொல்லியிருப்பாங்களோ சொல்லியும் சொல்லிருங்க சொல்லிவிடுறேனுங்க சொல்லீ சொல்லீடுங்க சொல்லு சொல்லுக்கும் சொல்லுங்க சொல்லுங்கண்ணே
  சொல்லுங்கன்னா சொல்லுங்கப்பா சொல்லுங்கம்மா சொல்லுங்கலேன் சொல்லுங்கள சொல்லுங்களே சொல்லுங்களேன சொல்லுங்களேன் சொல்லுங்கள் சொல்லுங்கோ சொல்லுங்க் சொல்லுச்சு
  சொல்லுது சொல்லுப்பா சொல்லுற சொல்லுறது சொல்லுறதே சொல்லுறதை சொல்லுறா சொல்லுறாங்க சொல்லுறான் சொல்லுறீங்க சொல்லுறேன் சொல்லுறோம் சொல்லுவா சொல்லுவாங்க சொல்லுவான்
  சொல்லுவியா சொல்லுவீங்க சொல்லுவீங்களா சொல்லுவேன் சொல்லுவோம் சொல்லூ சொல்லேன் சொல்லைப் சொல்லையும் சொல்வது சொல்வா சொல்வாங்க சொல்வான் சொல்வியா சொல்வீங்க
  சொல்வீங்களா சொல்வீர்கள் சொல்வேன் சொல்வோம் சோகமா சோதிக்காதீங்க சோத்துல சோபாவில் சோபாவுல சோப்பு சோப்புத்தூள் சோம்பலா சோம்பேறி சோம்பேறித்தனம் சோர்ந்து சோர்வ
  சோர்வா சோர்வு சோறு சோல்லி சோஷியல் சௌகரியமா சௌக்கியமா ச்சும்மா ச்சே ஜட்ஜே ஜனங்க ஜனங்களுக்கு ஜனங்களும் ஜனங்களை ஜனங்களோட ஜனல் ஜன்னல ஜன்னலை ஜன்னலைச் ஜன்னலைத்
  ஜன்னலோர ஜன்னலோரமா ஜன்னல் ஜன்னள் ஜலதோஷம் ஜாக்கிரதை ஜாம் ஜாயின் ஜாலி ஜாலிக்குக் ஜாலியா ஜாஸ்தி ஜாஸ்தியா ஜாஸ்தியாயிடுச்சு ஜி ஜிஎஸ்டி ஜிபே ஜிப் ஜில்லுனு ஜில்லுன்னு
  ஜூஸ் ஜூஸ்ல ஜெயி ஜெயிச்ச ஜெயிச்சது ஜெயிச்சவங்க ஜெயிச்சிடுச்சு ஜெயிச்சிடும் ஜெயிச்சுட்டோம்னு ஜெயித்த ஜெயிப்பாங்கன்னு ஜோக் ஜோராக ஜோர் ஞாபக ஞாபகத்துக்கு
  ஞாபகப்படுத்து ஞாபகமில்லாம ஞாபகமில்லையே ஞாபகமே ஞாபகம் ஞாயிறு ஞாயிற்றுக்கிழமை ஞாயிற்றுக்கிழமையில டக்குனு டச் டபுள் டப்பா டப்பாவத் டப்பாவுக்கு டப்பாவுக்குள்ள
  டப்பாவுல டப்பாவுலே டப்பாவுள் டப்பாவை டப்பாவையே டப்பாவ்ல டம்ளர் டயப்பர் டயம் டயர் டயல் டர்ட்டியா டல் டல்லா டவுட்டா டவுட்டாவே டவுட்டை டவுனிலிருந்து டவுனில்
  டவுனுக்கு டவுனை டவுன்ல டவுன்லிருந்து டவுன்லோடு டவுன்லோட் டா டாகுமென்ட்ல டாக்குமெண்ட் டாக்குமெண்ட்ஸ் டாக்குமென்ட்ல டாக்டர டாக்டரால டாக்டரிடம் டாக்டருக்கு
  டாக்டரை டாக்டரைப் டாக்டர் டாக்டர்கிட் டாக்டர்கிட்ட டாக்டர்கிட்டே டாக்டர்கீட்ட டாக்ட்டர் டாட்டா டான்ஸ் டாப்பை டாய்லெட் டார்க்கா டார்ச் டார்லிங் டாஸ் டாஸ்க்
  டாஸ்க்கா டாஸ்க்கை டி டிஃபன் டிஃபரெண்ட் டிகெட் டிக்கட் டிக்கெட் டிக்கெட்டப் டிக்கெட்டு டிக்கெட்டுக்கு டிக்கெட்டை டிக்கெட்டையும் டிக்கெட்டையே டிக்கேட்
  டிசைனுக்குப் டிசைன் டிஜிட்டலா டிஜிட்டல் டிடெயில்ஸ் டின்னருக்கு டிபண் டிபனுக்கு டிபன் டிபுன் டிம் டியர் டியூட்டி டியூட்டிக்கு டியூட்டியிலிருந்து டியூட்டியே
  டியூன் டியூஷனுக்கு டியூஷனுக்குக் டியூஷன் டியூஷன்ல டியூஸ்டேக்குள்ள டிரம்ஸ் டிரஸ் டிராஃபிக் டிராஃபிக்கால டிராஃபிக்குல டிராஃப்ட்டை டிராகிங் டிராக்கிங்
  டிராக்கிங்கில் டிராக்கிங்குல டிராக்கிங்ல டிராக்கின்க் டிரான்சிட் டிரான்ஸாக்ஷன் டிரான்ஸ்ஃபர் டிரான்ஸ்போர்ட் டிரான்ஸ்போர்ட்டில் டிராப்ஸ் டிராமா டிராமாவுக்கு
  டிராயர்ல டிரிங்க் டிரெண்டியா டிரெயின் டிரெய்லர் டிரெஸ் டிரெஸ்ல டிரெஸ்ஸிங் டிரை டிரைவருக்கு டிரைவர் டிரைவ்ர் டிலீட் டிலே டிலேயா டிவி டிவியில டிவியிலே டிவியில்
  டிவியை டிவில டிவிலே டிவில் டிவீ டிஷ் டிஷ்யூ டிஸ்கனெக்ட் டிஸ்கவுண்டா டிஸ்கவுண்டுக்கு டிஸ்கவுண்டும் டிஸ்கவுண்டோட டிஸ்கவுண்ட் டிஸ்கவுண்ட்ல டிஸ்கஷன் டிஸ்சார்ஜ்
  டிஸ்டர்ப் டீ டீக்கு டீச்சர் டீச்சர்கிட்ட டீடெயில் டீடெயில்ல டீடெயில்ஸ் டீடைல்ஸ் டீம டீமே டீம் டீம்ல டீயி டீயில டீயும் டீயோட டீல் டீவி டீவிய டீவியில டீவில டீவீ
  டூட் டூட்டி டூப்ளிகேட் டூல் டெக்கரேஷன் டெக்ஸ்டு டெக்ஸ்ட் டெக்ஸ்ட்தான் டெக்ஸ்த் டெட்லைனுக்காக டெட்லைன் டென்ஷனா டென்ஷன் டெபாசிட் டெபிட் டெமோ டெமோவில் டெமோவை
  டெம்போ டெய்லர்கிட்ட டெய்லி டெலிட் டெலிவரி டெலிவரிகு டெலிவரிக்காக டெலிவரிக்காரர் டெலிவரிக்கி டெலிவரிக்கு டெலிவரிக்குப் டெலிவரிதானே டெலிவரிதான் டெலிவரின்னு
  டெலிவரிபாய் டெலிவரியாகல டெலிவரியின்போது டெலிவரியை டெலிவரில டெலிவர்ட் டெலிவறி டெலிவெரி டெலீட் டெஸ்டு டெஸ்டுக்கு டெஸ்ட் டெஸ்ட்டுல டே டேக் டேக்ஸ் டேங்க்ல டேஞ்சரா
  டேடா டேட் டேட்ட டேட்டா டேபிள் டேப் டேப்பு டேமேஜா டேமேஜ் டேமேஜ்டு டேய் டேலண்டுங்க டேஸ்ட்டா டைட் டைட்டா டைபு டைப் டைப்பிங் டைப்பு டைப்போ டைம டைமிங் டைமுக்கு
  டைம் டைம்ல டைம்லைன் டைம்வேஸ்ட் டைம்ஷீட்ல டைரக்ஷன் டைர்டா டைல்ஸ் டைவர் டைவெர்ஷன் டோக்கனை டோக்கன் டோட்டல் டோன் டோர டோர் டோர்பெல் டோர்ல டோற் டோஸ் டோஸ்ட்ல
  ட்யூட்டி ட்யூட்டிக்கு ட்யூட்டில ட்யூஷனுக்கு ட்யூஷன் ட்ரயலுக்குப் ட்ரய் ட்ராஃபிக் ட்ராஃபிக்குல ட்ராஃபிக்ல ட்ராக்கிங் ட்ராக்கிங்கில் ட்ராக்கிங்குல ட்ராக்கிங்க்ல
  ட்ராக்கிங்ல ட்ரான்ஸாக்ஷன் ட்ராவலுக்கு ட்ராவல் ட்ராவல்ல ட்ரிப் ட்ரிப்பிலிருந்து ட்ரிப்பில் ட்ரிப்புக்கு ட்ரிப்புல ட்ரெயினரு ட்ரெயினிங் ட்ரெயினிங்குக்கு
  ட்ரெயினுக்காக ட்ரெயினுக்கு ட்ரெயின் ட்ரெயின்ல ட்ரெயின்லதான் ட்ரெய்ன் ட்ரெய்லர் ட்ரெய்லர்ல ட்ரை ட்ரைவர் ட்விஸ்ட் தகவலு தகவலும் தகவலே தகவலை தகவலைப் தகவல்
  தகவல்கள தகவல்கள் தகவல்தானா தகவள் தகுந்த தக்காளி தக்வல் தங்கச்சி தங்கறா தங்கறாங்க தங்கறான் தங்கறாள் தங்கறீங்க தங்கறேன் தங்கறோம் தங்கிட்டாங்க தங்கிட்டேன்
  தங்கிட்டோம் தங்கின தங்கினது தங்கினா தங்கினாங்க தங்கினான் தங்கினார் தங்கினாள் தங்கினீங்க தங்கினேன் தங்கினோம் தங்கியிருந்த தங்கியிருந்தாங்க தங்கியிருந்தேன்
  தங்கியிருந்தோம் தங்கு தங்குகிறா தங்குகிறாங்க தங்குகிறான் தங்குகிறார் தங்குகிறாள் தங்குகிறீங்க தங்குகிறேன் தங்குகிறோம் தங்குங்க தங்குங்கப்பா தங்குங்கம்மா
  தங்குங்கோ தங்குது தங்குறதுக்கு தங்குறா தங்குறாங்க தங்குறான் தங்குறாள் தங்குறீங்க தங்குறேன் தங்குறோம் தங்குவா தங்குவாங்க தங்குவான் தங்குவாள் தங்குவீங்க
  தங்குவேன் தங்குவோம் தங்கை தங்கைகள் தங்கைகிட்ட தங்கைக்கு தங்கைதான் தங்கைய தங்கையா தங்கையிடம் தங்கையும் தங்கையை தங்கையோட தடம் தடவ தடவயும் தடவா தடவுனதும் தடவை
  தடவைங்க தடவைதான் தடவையா தடவையாவது தடவையும் தடிமனா தடு தடுக்க தடுக்கமுடியாது தடுக்கமுடியும் தடுக்கலாம் தடுக்காதீங்க தடுக்காதே தடுக்காம தடுக்கிற தடுக்கிறாங்க
  தடுக்கிறான் தடுக்கிறீங்க தடுக்கிறேன் தடுக்கிறோம் தடுக்கும் தடுங்க தடுத்தது தடுத்தாங்க தடுத்தான் தடுத்திருக்கேன் தடுத்தீங்க தடுத்துடுங்க தடுத்துட்டேன்
  தடுத்துட்டோம் தடுத்தேன் தடுத்தோம் தடுப்பாங்க தடுப்பான் தடுப்பீங்க தடுப்பூசி தடுப்பேன் தடுப்போம் தடுமாறாம தடுமாறிடுச்சு தடுமாறிடுவேங்க தடுமாறிட்டேன்
  தடுமாறுறேன் தடையிருக்கு தடையும் தடையெல்லாம் தட்ட தட்டச்சு தட்டவே தட்டாதீங்க தட்டாம தட்டாமலே தட்டி தட்டிக் தட்டிட்டு தட்டிட்டேன் தட்டின தட்டினது தட்டினா
  தட்டினாலும் தட்டினேன் தட்டிப் தட்டியிருக்கணும் தட்டியைத் தட்டிவிடு தட்டிவிடுங்க தட்டிவிடுப்பா தட்டு தட்டுங்க தட்டுறதுக்கு தட்டுறதுக்குப் தட்டுறதுக்குள்ள
  தட்டுறதை தட்டுறாங்க தட்டுல தட்டை தணிஞ்சுது தணியலை தண்ணி தண்ணித் தண்ணிய தண்ணியாயிடும் தண்ணியும் தண்ணியைக் தண்ணியோட தண்ணீ தண்ணீர் தந்த தந்தது தந்தா தந்தாங்க
  தந்தாங்களாய்யா தந்தான் தந்தாய் தந்தாரு தந்தார் தந்தாள் தந்திடுங்க தந்திரமா தந்திருக்கலாம்ல தந்தீங்க தந்தீர்கள் தந்துச்சு தந்துடுங்க தந்துட்டு தந்துட்டுப்
  தந்துர தந்துருங்க தந்துருவாங்க தந்துர்றேன் தந்துறேன் தந்துவிடுங்க தந்தேன் தந்தோம் தனி தனிதனியா தனித்தனிய தனித்தனியா தனிப்பட்டா தனிமை தனிமைதான் தனிய தனியா
  தனீயா தன்க்யூ தன்னி தபு தப்ப தப்பா தப்பாஅ தப்பாக தப்பாச்சு தப்பான தப்பாப் தப்பாயிடுச்சு தப்பாயிடும் தப்பிச்சிட்டேன் தப்பிச்சு தப்பிடுது தப்பிப்போய் தப்பில்ல
  தப்பில்லை தப்பு தப்புகள் தப்புங்க தப்புதான் தப்புத் தப்புனா தப்புனு தப்புய்யா தப்பை தமிழ் தமிழ்ல தம்பி தம்பிகள் தம்பிகிட்ட தம்பிக்கு தம்பிங்க தம்பிதான் தம்பிய
  தம்பியா தம்பியிடம் தம்பியில தம்பியும் தம்பியை தம்பியோட தம்பீ தயக்கத்தோட தயக்கமா தயக்கம்தான் தயங்காம தயங்கிட்டேன் தயங்குவேன் தயவா தயவு தயவுசெஞ்சு தயவுசெய்த
  தயவுசெய்து தயார தயாரா தயாராக தயாராகலைன்னு தயாராகிடும் தயாராகும் தயாராச்சு தயாராயிக்கலாம் தயாரிக்கணும் தயாரிப்பு தயாரில்ல தயாரில்லை தயார் தயாற் தயிர தயிர்
  தயிர்சாதம் தயிற் தர தரச் தரட்டுமா தரணுமா தரணுமில்ல தரணும் தரணும்னா தரணும்னு தரனும் தரப்போறீங்க தரமாட்டாங்களா தரமாட்டேன் தரமாட்டேன்பா தரம் தரல தரலாமா தரலாமே
  தரலை தரலைன்னா தரலையே தரல்ல தரவும் தராதீங்க தராம தரிசனம் தரு தருகிறா தருகிறாங்க தருகிறான் தருகிறார் தருகிறாள் தருகிறீங்க தருகிறீர்கள் தருகிறேன் தருகிறோம் தருங
  தருங்க தருங்கள் தரும் தரும்போது தருவ தருவதற்கு தருவதுக்கு தருவா தருவாங்க தருவாங்களா தருவாங்களாம் தருவாங்களோ தருவான் தருவாய் தருவார் தருவாள் தருவிங்களா
  தருவீங்க தருவீங்கன்னு தருவீங்கலா தருவீங்கள தருவீங்களா தருவீர்கள் தருவேனுங்க தருவேன் தருவோம் தருவோம்னு தரேன் தரேன்னு தரை தரைதளம் தரைத்தளம் தரையில தரையைத்
  தரையைப் தர் தர்ரேன் தர்ற தர்றதா தர்றதுக்கு தர்றா தர்றாங்க தர்றான் தர்றார் தர்றாள் தர்றியா தர்றீங்க தர்றீங்களா தர்றீங்களே தர்றீர்கள் தர்றேங்க தர்றேன தர்றேனே
  தர்றேன் தர்றேன்னு தர்றோம் தர்றோம்னு தர்ஸ்டே தற்காலிகமா தற்போது தற்போதைய தல தலவலி தலை தலைகாட்ட தலைகீழா தலைக்கு தலைசுற்றுது தலைமுறை தலைமேல தலையணை தலையணைக்குக்
  தலையாட்டிட்டேன் தலையாட்டுறேன் தலையிடாதீங்க தலையில தலைவணங்குறேன் தலைவரே தலைவலி தலைவலியா தலைவலியும் தலைவலியே தலைவளி தல்லி தளத்திலிருந்து தளத்தில் தளத்தில்தான்
  தளத்துக்கு தளத்துல தளம் தளராம தளர்ந்த தளர்ந்திருக்க தளர்ந்திருக்கு தளர்ந்திருக்குமோன்னு தளர்ந்திருக்கும் தளர்ந்திருந்தது தளர்ந்துரிக்க தளர்ந்துருக்கு தள்லி
  தள்ளலாமே தள்ளாதீங்க தள்ளி தள்ளிட்டு தள்ளிட்டேன் தள்ளித் தள்ளிப் தள்ளிப்போ தள்ளிப்போகும் தள்ளிப்போச்சா தள்ளிப்போச்சாமே தள்ளிப்போச்சு தள்ளிப்போடுவேன்
  தள்ளிப்போட்டா தள்ளிப்போனது தள்ளிவிடுறியா தள்ளிவைக்க தள்ளு தள்ளுபடி தள்ளுபடிக்கு தள்ளுபடியா தள்ளுபடியில தள்ளுபடியும் தள்ளுமுள்ளு தள்ளுறது தவரான தவரு தவற
  தவறக்கூடாது தவறவிட்டேன் தவறா தவறாண தவறான தவறாம தவறாலதான் தவறி தவறிடுச்சு தவறிப் தவறு தவறுக்கு தவறுதலா தவறுதலாக தவறுன்னு தவிக்கிறேன் தவிக்குதுக தவிச்சிட்டோம்ல
  தவிர தவிருங்க தவிர்க்க தவிர்த்து தவிர்த்துட்டாங்க தா தாகமெடுக்கும் தாகம் தாக்கம் தாங்க தாங்கப்பா தாங்கமுடியல தாங்கம்மா தாங்கல தாங்கலப்பா தாங்கலையே தாங்கள
  தாங்களேன் தாங்கவே தாங்கு தாங்குது தாங்கும் தாங்க்யூ தாங்க்ஸ் தாண் தாண்டல தாண்டி தாண்டிடுச்சு தாண்டினதும் தாண்டிப் தாண்டியாச்சு தாண்டியும் தாண்டீ தாண்டுனதும்
  தாண்டுறதுக்குள்ள தாதா தாத்த தாத்தா தாத்தாக்கள் தாத்தாதான் தாத்தாவ தாத்தாவிடம் தாத்தாவுக்கு தாத்தாவும் தாத்தாவை தாத்தாவோட தான தானா தானாக தானாவே தானே தான் தான்க
  தான்டி தான்டீ தான்தான் தான்னா தான்னு தாமததுக்கு தாமதத்தால தாமதத்துகு தாமதத்துக்காக தாமதத்துக்கு தாமதத்துக்குப் தாமதத்தை தாமதப்படுத்தமாட்டேன் தாமதப்படுத்தல
  தாமதப்படுத்தலை தாமதப்படுத்தாத தாமதப்படுத்தாதீங்க தாமதப்படுத்தாதீங்கப்பா தாமதப்படுத்திட்டாங்க தாமதப்படுத்திட்டீங்க தாமதப்படுத்திட்டேன் தாமதப்படுத்தினாங்க
  தாமதப்படுத்தினான் தாமதப்படுத்தினேன் தாமதப்படுத்து தாமதப்படுத்துற தாமதப்படுத்துறாங்க தாமதப்படுத்துறான் தாமதப்படுத்துறேன் தாமதப்படுத்துவேன் தாமதம தாமதமா தாமதமாக
  தாமதமாகிடுச்சு தாமதமாகுது தாமதமாகும் தாமதமாச்சு தாமதமாச்சே தாமதமானா தாமதமானாலும் தாமதமானேன் தாமதமாப் தாமதமாம் தாமதமாயிடுச்சு தாமதமில்லாம தாமதம் தாமதம்னு
  தாமதிக்காதீங்க தாமதிக்காம தாம்பூலப் தாயி தாயேன் தாராளமா தாராளம் தாரீங்களா தாருங்க தாருங்கள் தாரேன் தாலி தாளம் தாளிச்சதும் தாள் தாள்களை தாழிட்டிருக்கு
  தாழ்த்தளத்துல தாழ்த்தளம் தாழ்ப்பாள தாழ்ப்பாளை தாழ்ப்பாளையும் தாழ்ப்பாள் தாழ்ப்பாள்ல தாழ்வா திகிலா திங்கட்கிழமை திங்கட்கிழமையில திங்கள் திசை திடிர்னு
  திடீரென்று திடீர்ன திடீர்னு திட்டண் திட்டத்தை திட்டப்படி திட்டம திட்டமாட்டான் திட்டமாட்டேன் திட்டம் திட்டாத திட்டாதடா திட்டாதீங்க திட்டாதே திட்டாம
  திட்டிட்டாங்க திட்டிட்டான் திட்டிட்டேன் திட்டினா திட்டினாங்க திட்டினான் திட்டினீங்க திட்டினேன் திட்டினோம் திட்டு திட்டுற திட்டுறா திட்டுறாங்க திட்டுறான்
  திட்டுறாரு திட்டுறீங்க திட்டுறேன் திட்டுவாங்க திட்டுவாங்கன்னு திட்டுவான் திட்டுவேன் திணறுறேன் திணிக்காதீங்க திணிச்சிட்டு திண்டாடுறேன் திண்ண திண்ணையில திண்ணையை
  தித்திக்குது தினசரி தினத்துக்கு தினம தினமும தினமும் தின்னலாம் தின்னா தின்னாம திமிரா திமிரு திமிர்பிடிச்ச தியேட்டரே தியேட்டர்ல திரக்க திரக்கல திரக்காம
  திரண்டிருக்கு திரண்டு திரந்தா திரந்து திரியை திருகை திருடிடுவாங்களோ திருட்டுத்தனமா திருத்தணும் திருத்தம் திருத்தி திருத்திக்கிட்டே திருபி திருபுங்க திருப்தி
  திருப்பணும் திருப்பத்துல திருப்பத்தை திருப்பத்தைச் திருப்பி திருப்பிக் திருப்பிச் திருப்பிடாதீங்க திருப்பிடுங்க திருப்பிட்டாங்க திருப்பிட்டேன் திருப்பித்
  திருப்பிப் திருப்பியாச்சுன்னு திருப்பியிருக்காங்க திருப்பியே திருப்பீ திருப்புங்க திருப்புங்கள் திருப்புற திருப்புறதுதான் திருமண திருமணத்திலிருந்து
  திருமணத்தில் திருமணத்துக்கு திருமணத்துல திருமணம் திரும்ப திரும்பக் திரும்பக்காசு திரும்பச் திரும்பணுமா திரும்பணும் திரும்பத் திரும்பப் திரும்பலைன்னா
  திரும்பவும் திரும்பவே திரும்பி திரும்பிக்கோ திரும்பிக்கோங்க திரும்பிடுங்க திரும்பிடுச்சா திரும்பிடுவீங்களா திரும்பிடுவேன் திரும்பிட்டாருன்னு திரும்பிட்டார்
  திரும்பிட்டீங்களா திரும்பிட்டேன் திரும்பின திரும்பினதும் திரும்பினா திரும்பினால் திரும்பினோம் திரும்பிப் திரும்பிருங்க திரும்பிவந்துச்சு திரும்பிவந்துட்டேன்
  திரும்பிவந்தேன் திரும்பிவருவேன் திரும்பிவர்றேன் திரும்பிவா திரும்பிவாங்க திரும்பீ திரும்பு திரும்புங்க திரும்புங்கள் திரும்புது திரும்புன திரும்புனா
  திரும்புனீங்கன்னா திரும்புன்க திரும்புமா திரும்பும் திரும்பும்போது திரும்புற திரும்புவோம் திருவிழா திருவிழாவுக்கு திரை திரைக்குப் திரையில திரையை திற திறக
  திறகாம திறக்க திறக்கணும் திறக்கத் திறக்கப்பட்ட திறக்கப்பட்டது திறக்கப்பட்டிருக்கு திறக்கமுடியுமா திறக்கமுடியும் திறக்கற திறக்கறதுக்கு திறக்கறாங்க திறக்கறீங்க
  திறக்கறேன் திறக்கறோம் திறக்கல திறக்கலன்னா திறக்கலன்னு திறக்கலாம் திறக்கலாம்னு திறக்கலை திறக்கலைங்க திறக்கலையே திறக்கல்ல திறக்கவே திறக்கவேண்டும் திறக்கா
  திறக்காத திறக்காதீங்க திறக்காம திறக்காமலே திறக்காமல் திறக்கிற திறக்கிறது திறக்கிறதுக்கு திறக்கிறார்கள் திறக்கிறீங்க திறக்கிறேன் திறக்கிறோம் திறக்குது
  திறக்கும்போது திறக்குற திறக்குறதுக்கு திறக்குறதுக்குள்ள திறக்குறாங்க திறக்குறீங்க திறக்குறேன் திறக்குறோம் திறந்த திறந்தது திறந்ததும் திறந்தப்பவே திறந்தப்போ
  திறந்தா திறந்தாங்க திறந்தாச்சு திறந்திருக்கா திறந்திருக்கீங்க திறந்திருக்கு திறந்திருக்குதான்னு திறந்திருக்கும் திறந்திருக்கேன் திறந்திருக்கோம் திறந்திருந்தது
  திறந்திருந்தா திறந்தீங்க திறந்து திறந்துடறேன் திறந்துடுச்சு திறந்துடுவேன் திறந்துட்டாங்க திறந்துட்டீங்க திறந்துட்டு திறந்துட்டேன் திறந்துட்டோம் திறந்துதான்
  திறந்துருக்கு திறந்துருவோம் திறந்துவிடுவாங்க திறந்துவிட்டால் திறந்துவை திறந்தூ திறந்தே திறந்தேன் திறந்தோம் திறன்தா திறப்பாங்க திறப்பாங்கன்னு திறப்பான்
  தில்லுமுல்லுன்னு தீ தீக்குச்சி தீட்டணும் தீட்டம் தீட்டியாச்சு தீந்துபோச்சோ தீபாவளிக்கு தீரப் தீரப்போகுது தீரல தீரலன்னா தீருமா தீருவு தீர்க்க தீர்க்கணும்
  தீர்க்கப் தீர்க்காம தீர்த்துக்கிட்டோம் தீர்த்துப் தீர்ந்தா தீர்ந்துச்சு தீர்ந்துடுச்சு தீர்ந்துடுது தீர்ந்துடுமாக்கும் தீர்ந்துபோச்சு தீர்ந்துருச்சு
  தீர்மானத்த தீர்றதுக்கு தீர்வ தீர்வு தீவனம் துக்கம் துசி துடைக்க துடைக்கிற துடைக்கிறேன் துடைச்சாரு துடைச்சிடேன் துடைச்சிட்டு துடைச்சு துடைச்சுக் துடைச்சும்
  துடைப்பத்தால துணி துணிகளை துணிக்குப் துணிமணி துணிய துணியில துணியெலாம் துணியெல்லாம துணியெல்லாம் துணியை துணீ துணை துணைக்கு துணையால துண்டா துண்டிக்கப்படுது
  துண்டிக்குது துண்டு துனி துனியெல்லாம் துப்பில்ல துரம் துருவல் துருவிடுறேன் துலங்கட்டும் துளி துளைக்குதே துள்ளிக்கிட்டே துவைக்க துவைக்கல துவைக்கலாமா துவைக்கிற
  துவைச்சே தூக்க தூக்கங் தூக்கணும் தூக்கத்துல தூக்கனும் தூக்கம தூக்கமா தூக்கமும் தூக்கமே தூக்கம் தூக்கற தூக்கறது தூக்கறாங்க தூக்கறான் தூக்கறேன் தூக்கறோம் தூக்கல
  தூக்கலா தூக்கலாம் தூக்கலை தூக்கவில்லை தூக்காதீங்க தூக்காதே தூக்காமல் தூக்கி தூக்கிக் தூக்கிக்கலாம் தூக்கிக்கிட்டேன் தூக்கிக்கோ தூக்கிக்கோங்க தூக்கிடுங்க
  தூக்கிட்டாங்க தூக்கிட்டான் தூக்கிட்டார் தூக்கிட்டீங்க தூக்கிட்டு தூக்கிட்டேன் தூக்கிட்டோம் தூக்கினா தூக்கினாங்க தூக்கினான் தூக்கினார் தூக்கினீங்க தூக்கினேன்
  தூக்கினோம் தூக்கிப் தூக்கிப்போட்டுட்டு தூக்கிறா தூக்கிறாங்க தூக்கிறான் தூக்கிறார் தூக்கிறியா தூக்கிறீங்க தூக்கிறேன் தூக்கிறோம் தூக்கு தூக்குகிறேன் தூக்குங்க
  தூக்குங்கள் தூக்குது தூக்குற தூக்குறாங்க தூக்குறான் தூக்குறியா தூக்குறீங்க தூக்குறேன் தூக்குறோம் தூக்குவாங்க தூக்குவான் தூக்குவார் தூக்குவீங்க தூக்குவேன்
  தூக்குவோம் தூங்க தூங்கணும் தூங்கப் தூங்கறதுக்கு தூங்கறா தூங்கறாங்க தூங்கறான் தூங்கறாள் தூங்கறீங்க தூங்கறேன் தூங்கறோம் தூங்கல தூங்கலாமா தூங்கலாம்னு தூங்கவிடு
  தூங்காம தூங்கி தூங்கிக்கிட்டிருக்காங்க தூங்கிக்கிட்டிருக்கேன் தூங்கிக்கிட்டிருந்தேன் தூங்கிக்கிட்டு தூங்கிச்சு தூங்கிடுச்சு தூங்கிடுவாங்க தூங்கிட்டா
  தூங்கிட்டாங்க தூங்கிட்டாளாம் தூங்கிட்டிருந்தா தூங்கிட்டிருந்தாங்க தூங்கிட்டிருந்தாலும் தூங்கிட்டிருந்தேன் தூங்கிட்டு தூங்கிட்டுத்தான் தூங்கிட்டேனே
  தூங்கிட்டேன் தூங்கிட்டோம் தூங்கின தூங்கினது தூங்கினதும் தூங்கினா தூங்கினாங்க தூங்கினான் தூங்கினார் தூங்கினாள் தூங்கினீங்க தூங்கினேன் தூங்கினோம் தூங்கிய
  தூங்கியிருக்கலாம் தூங்கியிருந்தாங்க தூங்கியிருந்தேன் தூங்கியிருந்தோம் தூங்கிறா தூங்கு தூங்குகிறாங்க தூங்குகிறான் தூங்குகிறார் தூங்குகிறாள் தூங்குகிறீங்க
  தூங்குகிறேன் தூங்குகிறோம் தூங்குங்க தூங்குங்கடா தூங்குங்கடி தூங்குங்கண்ணா தூங்குங்கப்பா தூங்குங்கம்மா தூங்குங்கோ தூங்குடா தூங்குடி தூங்குது தூங்குனியா
  தூங்கும் தூங்கும்போது தூங்குற தூங்குறா தூங்குறாங்க தூங்குறான் தூங்குறாள் தூங்குறீங்க தூங்குறேன் தூங்குறோம் தூங்குவா தூங்குவாங்க தூங்குவான் தூங்குவாள்
  தூங்குவீங்க தூங்குவேன் தூங்குவோம் தூசி தூசியா தூசியும் தூசியை தூரத்திலிருந்து தூரத்தில் தூரத்துக்கு தூரத்துல தூரம தூரமா தூரம் தூரம்கூடத் தூற தூறல்
  தூறிக்கிட்டே தூறுது தூறும்போது தூள் தூவாதீங்க தூவி தூஸி தெடி தெதி தென்படல தென்படும் தெம்பா தெம்பாயிடும் தெம்பில்ல தெம்பு தெம்பே தெரிஞ்ச தெரிஞ்சத தெரிஞ்சது
  தெரிஞ்சதும் தெரிஞ்சனா தெரிஞ்சா தெரிஞ்சாங்க தெரிஞ்சான் தெரிஞ்சிக்கிட்டேன் தெரிஞ்சிக்கிட்டோம் தெரிஞ்சிங்களா தெரிஞ்சியா தெரிஞ்சிருக்கு தெரிஞ்சிருக்கும்
  தெரிஞ்சிருச்சு தெரிஞ்சிருப்பா தெரிஞ்சிருப்பாங்க தெரிஞ்சிருப்பான் தெரிஞ்சிருப்பீங்க தெரிஞ்சிருப்பேன் தெரிஞ்சிருப்போம் தெரிஞ்சீங்க தெரிஞ்சுக்க தெரிஞ்சுக்கணும்
  தெரிஞ்சுக்கறேன் தெரிஞ்சுக்கிறது தெரிஞ்சுக்கோ தெரிஞ்சுக்கோப்பா தெரிஞ்சுச்சு தெரிஞ்சுதா தெரிஞ்சுது தெரிஞ்சும் தெரிஞ்சேன் தெரிஞ்சோம் தெரிந்தது தெரிந்தான்
  தெரிந்தார்கள் தெரிந்தாள் தெரிந்தீர்கள் தெரிந்தேன் தெரிந்தோம் தெரிய தெரியட்டும் தெரியணும் தெரியப்படுத்திடுவேன் தெரியப்படுத்துங்கப்பா தெரியல தெரியலங்க தெரியலனா
  தெரியலன்னா தெரியலப்பா தெரியலயே தெரியலா தெரியலீங்களே தெரியலென்னா தெரியலே தெரியலை தெரியலைங்க தெரியலைன்னா தெரியலையா தெரியலையாம் தெரியலையே தெரியல்ல தெரியல்லன்னா
  தெரியவில்லை தெரியவில்லையா தெரியவே தெரியாட்டி தெரியாத தெரியாதது தெரியாதவர்கிட்ட தெரியாதா தெரியாது தெரியாதுன்னு தெரியாதே தெரியாம தெரியாமல் தெரியாமே தெரியுத
  தெரியுதா தெரியுது தெரியுதுங்க தெரியுதே தெரியும தெரியுமா தெரியுமே தெரியுமோ தெரியும் தெரியும்னு தெரியூம் தெரிவிக்கிறேன் தெரிவிச்சிடுங்க தெரிவிச்சிருக்கணுமே
  தெரிவிச்சிருங்க தெரிவிச்சுடுங்க தெரிவித்திருக்கலாம் தெரிவியுங்க தெருவுல தெலிவா தெளிக்க தெளிஞ்சிடுச்சு தெளிஞ்சிருச்சு தெளிவ தெளிவா தெளிவாக தெளிவான தெளிவில்ல
  தெளிவில்லாததால தெளிவுபடுத்த தெளிவுபடுத்துங்க தெளீவா தேங்காயை தேங்காய் தேங்கிடுச்சாம் தேங்கிடுச்சு தேங்கியிருக்கு தேங்கியிருந்ததால தேங்க்யூ தேங்க்ஸுங்க
  தேங்க்ஸ் தேங்ஸ் தேட தேடணும் தேடறேன் தேடல தேடலை தேடவில்லை தேடவே தேடாதீங்க தேடாம தேடி தேடிக் தேடிக்கிட்டிருக்க தேடிட்டு தேடித் தேடித்தான் தேடினா தேடினாங்க
  தேடினான் தேடினீங்க தேடினீங்களா தேடினேன் தேடினோம் தேடிப் தேடிப்பாரு தேடிப்பாருங்க தேடீ தேடுங்க தேடுங்களேன் தேடுதல் தேடுன தேடுற தேடுறது தேடுறதுக்கு
  தேடுறதுக்குள்ள தேடுறதே தேடுறவங்க தேடுறா தேடுறாங்க தேடுறான் தேடுறாரு தேடுறியா தேடுறீங்க தேடுறீர்களா தேடுறேன் தேடுறோம் தேதி தேதிக்கு தேதியும் தேதியை தேதியைச்
  தேதியைத் தேதியைப் தேநீருக்கு தேய்க்க தேய்க்கிற தேய்க்கிறதுக்குள்ள தேய்ச்சு தேய்ச்சுப் தேர் தேர்தல் தேர்ந்தெடு தேர்ந்தெடுக்கல தேர்ந்தெடுக்கலை
  தேர்ந்தெடுக்கவில்லை தேர்ந்தெடுக்கிறாங்க தேர்ந்தெடுக்கிறான் தேர்ந்தெடுக்கிறீங்க தேர்ந்தெடுக்கிறேன் தேர்ந்தெடுக்கிறோம் தேர்ந்தெடுங்க தேர்ந்தெடுங்கோ
  தேர்ந்தெடுத்த தேர்ந்தெடுத்தா தேர்ந்தெடுத்தாங்க தேர்ந்தெடுத்தான் தேர்ந்தெடுத்தீங்க தேர்ந்தெடுத்தீங்களா தேர்ந்தெடுத்தேன் தேர்ந்தெடுத்தோம் தேர்வ தேர்விலிருந்து
  தேர்வில் தேர்வு தேர்வுக்கு தேர்வுல தேறட்டும் தேறிடுவேன் தேறினதும் தேறினா தேறும்னு தேறும்ல தேவப்படாதுங்க தேவலாம் தேவலை தேவை தேவைப்படல தேவைப்படலாம்
  தேவைப்படவில்லை தேவைப்படுகின்றது தேவைப்படுகிறது தேவைப்படுகிறான் தேவைப்படுகிறார்கள் தேவைப்படுகிறாள் தேவைப்படுகிறேன் தேவைப்படுகிறோம் தேவைப்படுது தேவைப்படுமா
  தேவைப்படும் தேவைப்படும்னு தேவைப்படுறா தேவைப்படுறாங்க தேவைப்படுறான் தேவைப்படுறேன் தேவைப்படுறோம் தேவைப்படுவாங்க தேவைப்படுவான் தேவைப்படுவார்கள் தேவைப்படுவாள்
  தேவைப்படுவேன் தேவைப்படுவோம் தேவைப்பட்ட தேவைப்பட்டது தேவைப்பட்டா தேவைப்பட்டாங்க தேவைப்பட்டான் தேவைப்பட்டார்கள் தேவைப்பட்டாள் தேவைப்பட்டிருக்கு
  தேவைப்பட்டிருந்தது தேவைப்பட்டுச்சு தேவைப்பட்டேன் தேவைப்பட்டோம் தேவையா தேவையான தேவையானது தேவையானதை தேவையாப்பா தேவையில தேவையிலை தேவையில்ல தேவையில்லாத
  தேவையில்லாம தேவையில்லை தேவையில்லைன்னு தேவையே தைக்க தைக்கணும் தைக்கிற தைக்கிறப்போ தைக்கிறேன் தைச்ச தைச்சுக்கிட்டிருக்கேன் தையலை தையல் தையார் தையிர் தைரியமா
  தொகயும் தொகயை தொகே தொகை தொகைக்கு தொகைக்கும் தொகைதான் தொகைய தொகையா தொகையாவது தொகையில தொகையும தொகையும் தொகையை தொகையைச் தொகையைத் தொகையையும் தொகையைவிட தொகையோட
  தொகைல தொங்கிக்கிட்டு தொங்கிட்டு தொங்குது தொடங்கட்டும் தொடங்கணும் தொடங்கலாம் தொடங்கலையா தொடங்கிச்சு தொடங்கிடுவோம் தொடங்கிட்டீங்க தொடங்கிட்டேன் தொடங்கிட்டோம்
  தொடங்கினா தொடங்கினாங்க தொடங்கினான் தொடங்கினீங்க தொடங்கினேன் தொடங்கினோம் தொடங்கியதிலிருந்து தொடங்கியது தொடங்கியிருக்காம் தொடங்கியிருக்கு தொடங்கு தொடங்குகிறார்
  தொடங்குகிறேன் தொடங்குகிறோம் தொடங்குங்க தொடங்குங்கள் தொடங்கும் தொடங்குறதுக்குள்ள தொடங்குறாங்க தொடங்குறான் தொடங்குறீங்க தொடங்குறேன் தொடங்குறோம் தொடங்குவீங்க
  தொடங்குவேன் தொடங்குவோம் தொடமாட்டான் தொடர தொடரட்டும் தொடரணும் தொடருங்க தொடருது தொடரும் தொடர்ந்தா தொடர்ந்து தொடர்ந்துச்சு தொடர்ப தொடர்பு தொடர்புகொள்ள தொடர்புல
  தொடர்பே தொடாதீங்க தொடாம தொடுக்க தொடுக்கப் தொடுது தொட்டதெல்லாம் தொட்டா தொட்டிக்கு தொட்டிக்குள்ள தொட்டியை தொட்டுக்கிட்டாங்க தொட்டுக்கிட்டு தொட்டுப் தொணதொணக்காதே
  தொணதொணக்காம தொண்ட தொண்டை தொண்டைக்கு தொண்டைக்குள்ள தொண்ணூறு தொந்தரவ தொந்தரவா தொந்தரவாகுது தொந்தரவு தொந்தறவு தொனி தொன்டை தொறக்க தொறக்கலன்னா தொறக்காத தொறந்தா
  தொறந்திருப்பேன் தொறந்து தொலை தொலைக்க தொலைக்கணும் தொலைக்கற தொலைக்கறாங்க தொலைக்கறீங்க தொலைக்கறேன் தொலைக்கறோம் தொலைக்கலாம் தொலைக்கிறாங்க தொலைக்கிறீங்க
  தொலைக்கிறேன் தொலைக்கிறோம் தொலைக்குற தொலைக்குறாங்க தொலைக்குறீங்க தொலைக்குறேன் தொலைக்குறோம் தொலைங்க தொலைச்ச தொலைச்சது தொலைச்சாங்க தொலைச்சீங்க தொலைச்சுட்டு
  தொலைச்சேன் தொலைச்சோம் தொலைஞ்சது தொலைஞ்சா தொலைஞ்சாலும் தொலைஞ்சிடுச்சு தொலைஞ்சிருக்கு தொலைஞ்சிருந்தா தொலைஞ்சு தொலைஞ்சுபோ தொலைத்த தொலைத்தாங்க தொலைத்தீங்க
  தொலைத்தேன் தொலைத்தோம் தொலைந்தது தொலைந்துவிட்டது தொலைபேசி தொலையுங்கப்பா தொலையேன் தொலைவில் தொலைவு தொல்லே தொல்லை தொல்லைதான் தொல்லையா தொல்லையை தொள்ளை தோகை தோகையை
  தோக்கமாட்டேன் தோக்கிறேன் தோக்குறேன் தோக்குவேன் தோசே தோசை தோசைக்கல்லு தோசைக்கல்லை தோசைக்கு தோசைக்குப் தோசைக்குள்ள தோணல தோணிச்சு தோணினதால தோணுச்சு தோணுத தோணுதா
  தோணுதாங்க தோணுது தோணுதுங்க தோணுதுல்ல தோணுதே தோணுதோ தோண்டுற தோத்தா தோத்தாங்க தோத்தான் தோத்தீங்க தோத்துட்டாங்க தோத்துட்டான் தோத்துட்டேன் தோத்தேன் தோத்தோம்
  தோனுது தோன்றியது தோரணம் தோராயமா தோற்றேன் தோல்வி தோல்விக்கு தோல்வினு தோல்வின்ன தோல்வின்னு தோல்வியடைந்தது தோல்வியாச்சுன்னு தோல்வியாமா தோழனுக்கு தோழனும் தோழனை
  தோழனோட தோழன் தோழர்கள் தோழி தோழிகளும் தோழிக்கு தோழிக்குக் தோழியை தோழியோட தோஷை த்ரில்லர் நகர நகரத்திலிருந்து நகரத்தில் நகரத்துக்கு நகரத்துல நகரம் நகரல நகரலாம்
  நகரவே நகரு நகருங்க நகருது நகர்த்தாதீங்க நகர்த்திக் நகர்த்திடணும் நகர்த்துங்க நகர்த்துங்களேன் நகர்ந்ததால நகர்ந்தாலும் நகர்ந்து நகர்ந்துகிட்டே நகர்ந்துச்சு
  நகர்ந்துட்டான் நகல் நக்கலா நக்கல் நசுக்கி நசுங்காம நசுங்கி நசுங்கிடலையே நசுங்கிப் நசுங்கியிருக்கா நச்சரிக்காத நச்சரிக்காதப்பா நச்சரிக்காதீங்க நச்சரிக்காதே
  நச்சரிக்கிற நச்சரிக்கிறாங்க நச்சரிக்கிறான் நச்சரிக்கிறேன் நச்சரிச்சாங்க நச்சரிச்சான் நச்சரிப்பா நச்சு நச்சுனு நச்சுப்பிடிச்ச நஞ்சமா நட நடக்க நடக்கட்டும்
  நடக்கப் நடக்கற நடக்கறா நடக்கறாங்க நடக்கறான் நடக்கறாள் நடக்கறீங்க நடக்கறேன் நடக்கறோம் நடக்கல நடக்கலங்க நடக்கலாம் நடக்கலை நடக்கவில்லை நடக்கவே நடக்காங்க நடக்காது
  நடக்கான் நடக்காம நடக்கிறதா நடக்கிறது நடக்கிறப்போ நடக்கிறவங்களுக்கு நடக்கிறா நடக்கிறாங்க நடக்கிறான் நடக்கிறாய் நடக்கிறார் நடக்கிறார்கள் நடக்கிறாள் நடக்கிறீங்க
  நடக்கிறீர்கள் நடக்கிறேன் நடக்கிறோம் நடக்கீங்க நடக்குது நடக்குதுன்னு நடக்குதோ நடக்குமா நடக்கும் நடக்கும்னு நடக்கும்போது நடக்குற நடக்குறது நடக்குறா நடக்குறாங்க
  நடக்குறான் நடக்குறாள் நடக்குறீங்க நடக்குறேன் நடக்குறோம் நடக்கேன் நடக்கோம் நடங்க நடங்கப்பா நடங்கம்மா நடங்கோ நடடா நடடி நடத்தாதீங்க நடத்திடுங்க நடத்துற
  நடத்துறவன் நடத்துறீங்க நடந்த நடந்தது நடந்ததுன்னு நடந்ததெல்லாம் நடந்ததை நடந்தா நடந்தாங்க நடந்தான் நடந்தாய் நடந்தார் நடந்தார்கள் நடந்தாள் நடந்திருக்காங்க
  நடந்திருக்கான் நடந்திருக்கிறது நடந்திருக்கிறான் நடந்திருக்கிறார்கள் நடந்திருக்கிறீர்கள் நடந்திருக்கிறேன் நடந்திருக்கிறோம் நடந்திருக்கீங்க நடந்திருக்கு
  நடந்திருக்குங்க நடந்திருக்கும் நடந்திருக்கேன் நடந்திருக்கோம் நடந்திருந்தேன் நடந்திருப்பாங்க நடந்திருப்பான் நடந்திருப்பீர்கள் நடந்திருப்பேன் நடந்திருப்போம்
  நடந்தீங்க நடந்தீர்கள் நடந்து நடந்துகிட்டதுக்கு நடந்துகிட்டிருந்தேன் நடந்துக்க நடந்துக்கறேன் நடந்துக்கிடுவோம் நடந்துக்கோ நடந்துக்கோங்க நடந்துச்சு நடந்துடுச்சு
  நடந்துட்டு நடந்துப்பீங்க நடந்துரலாம் நடந்துருங்க நடந்தே நடந்தேன் நடந்தோம் நடன்து நடப்பா நடப்பாங்க நடப்பான் நடப்பாய் நடப்பார்கள் நடப்பாள் நடப்பீங்க நடப்பீர்கள்
  நடப்பேன் நடப்போம் நடவடிக்கை நடிக்காதீங்க நடிக்கிறாங்க நடிப்பு நடு நடுப்பகல்ல நடுற நடுவல நடுவார நடுவிலேயே நடுவில் நடுவுல நடுவுலே நடுவுலேயே நடுவுல் நடுவுள நடுவே
  நடை நடைபாதை நடைப்பயிற்சி நடைப்பயிற்சிக்குக் நடைமுறை நண்பனப் நண்பனிடம் நண்பனுக்கு நண்பனும் நண்பனை நண்பனோட நண்பன் நண்பன்தான் நண்பரிடம் நண்பருக்கு நண்பரே நண்பரை
  நண்பரோட நண்பர் நண்பர்களுக்கு நண்பர்களை நண்பர்கள் நண்பா நண்பி நண்பிகள் நண்பிக்கு நண்பியை நண்பியோட நத்தை நனஞ்சுகிட்டே நனஞ்சுபோச்சு நனவாகட்டும் நனைக்காம நனைஞ்ச
  நனைஞ்சவுடனே நனைஞ்சிடக் நனைஞ்சிடல நனைஞ்சிடும் நனைஞ்சிடுவோம் நனைஞ்சிருக்கு நனைஞ்சிருச்சே நனைஞ்சிருந்தா நனைஞ்சு நனைஞ்சுகிட்டே நனைஞ்சுடுச்சு நனைஞ்சே நனைய நனையாம
  நன்ரி நன்றாக நன்றி நன்றிகள் நன்றிங்க நன்றிடா நன்றிதான் நன்றிப்பா நன்றிம்மா நன்றீ நபருக்கு நபரை நபரோட நபர் நபர்கள் நமக்கு நமக்குத்தான் நமக்கே நமது நம் நம்கிட்ட
  நம்ப நம்பகமானதுதானோ நம்பர நம்பரா நம்பராச்சே நம்பரிலிருந்து நம்பரு நம்பருகு நம்பருக்க நம்பருக்கு நம்பருக்கே நம்பரை நம்பரைக் நம்பரைத் நம்பரைப் நம்பரோ நம்பர்
  நம்பர்ங்க நம்பர்ல நம்பறேன் நம்பறை நம்பற் நம்பல நம்பலாமா நம்பலை நம்பவில்லை நம்பவே நம்பா நம்பாத நம்பாதீங்க நம்பி நம்பிக்கை நம்பிக்கைக்கு நம்பிக்கையா நம்பிடக்
  நம்பிட்டேன் நம்பினா நம்பினாங்க நம்பினான் நம்பினீங்க நம்பினீர்களா நம்பினேன் நம்பினோம் நம்பிற நம்பு நம்புனது நம்புற நம்புறதா நம்புறது நம்புறதுன்னே நம்புறா
  நம்புறாங்க நம்புறான் நம்புறியா நம்புறீங்க நம்புறீங்களா நம்புறீர்கள் நம்புறேன் நம்புறோம் நம்புவாங்க நம்புவான் நம்புவேன் நம்புவோம் நம்பேர் நம்ம நம்மகிட்ட நம்மள
  நம்மளுக்காக நம்மளுது நம்மளை நம்மளோட நம்மா நம்மால நம்மால் நம்மிடம் நம்முடைய நம்மை நம்மோட நம்மோடது நர்ஸ் நறுக்கி நறுக்கிக் நறுக்கினா நறுக்கினேன் நலது நலமா
  நலமாதானே நலம்தானே நல்ல நல்லத நல்லதா நல்லதான் நல்லதாப் நல்லதில்லை நல்லது நல்லதுக்கு நல்லதுங்க நல்லதுதான் நல்லதும் நல்லதே நல்லபடியா நல்லவங்க நல்லவங்களுக்கு
  நல்லவனுக்கு நல்லவன் நல்லவருக்கு நல்லவர் நல்லவளுக்கு நல்லவள் நல்லா நல்லாதான் நல்லாத்தான் நல்லாருகும் நல்லாருக்கியா நல்லாருக்கீங்களா நல்லாருக்கு நல்லாருக்கும்
  நல்லாருந்தாலும் நல்லாருந்துச்சு நல்லாவா நல்லாவே நல்லிருந்தாங்க நல்லிருந்தீங்க நல்லிருந்தேன் நல்லிருந்தோம் நள்ள நள்ளிரவு நள்ளிரவுல நழுவி நழுவிக்கிறேன்
  நஷ்டத்துக்கு நஷ்டம் நா நாக்கிங் நாங்க நாங்கள் நாங்கு நாசமாப் நாடகமாடாத நாடகம் நாட்கள் நாணயங்களை நாணும் நாண் நாத்தம் நாத்து நான நானா நானில்ல நானில்லடா
  நானில்லீங்க நானு நானும் நானே நான் நான்கரை நான்கா நான்காம் நான்கால நான்கால் நான்காவது நான்கில் நான்கு நான்குக்கு நான்குதான் நான்கும் நான்குல நான்கையும் நான்கோட
  நான்கோடு நான்தான் நாப் நாம நாமே நாம் நாயிருக்கு நாய் நாய்க்கு நாய்க்குட்டி நார்மலா நார்மலாத்தான் நாற்காலி நாற்காலியை நாற்பது நாற்பத்தொன்று நால நாலரை நாலா
  நாலால நாலால் நாலாவது நாலு நாலுக்கு நாலுதான் நாலுன்னு நாலும் நாலுல நாலை நாலைக்கு நாலையும் நாலோட நால்ல நாள நாளன்னிக்கு நாளன்னைக்கு நாளா நாளாச்சு நாளில நாளில்
  நாளு நாளுக்கு நாளுக்குப் நாளுக்குள்ள நாளும் நாளெல்லாம் நாளே நாளை நாளைகுக்கு நாளைக் நாளைக்கப்புறம் நாளைக்கான நாளைக்கி நாளைக்கு நாளைக்குக் நாளைக்குச் நாளைக்குத்
  நாளைக்குத்தான் நாளைக்குன்னு நாளைக்குப் நாளைக்கும் நாளைக்குள் நாளைக்குள்ள நாளைக்கே நாளைக்க்கு நாளைன்னு நாளைய நாளையிலிருந்து நாளையும் நாளைல நாள் நாள்தோறும்
  நாள்னு நாள்ல நாள்லே நிகல்ச்சி நிகழ்சி நிகழ்ச்சி நிகழ்ச்சிக்கு நிகழ்ச்சியில நிகழ்ச்சியிலிருந்து நிகழ்ச்சியில் நிகழ்ச்சில நிகழ்ச்சீ நிக்க நிக்கச் நிக்கறது
  நிக்கறா நிக்கறாங்க நிக்கறான் நிக்கறாள் நிக்கறீங்க நிக்கறேன் நிக்கறோம் நிக்கல நிக்கலடா நிக்கலாம் நிக்கலே நிக்கலையே நிக்காதீங்க நிக்காம நிக்கிரேன் நிக்கிற
  நிக்கிறன் நிக்கிறப்போ நிக்கிறவங்ககிட்ட நிக்கிறா நிக்கிறாங்க நிக்கிறான் நிக்கிறாள் நிக்கிறீங்க நிக்கிறேன நிக்கிறேன் நிக்கிறோம் நிக்குது நிக்குதுல்ல நிக்குமா
  நிக்கும் நிக்கும்போது நிக்கேன் நிக்கோம் நிங்க நிச்சயதார்த்த நிச்சயத்துக்கான நிச்சயமா நிச்சயமாக நிச்சயம் நிஜ நிஜத்துல நிஜமா நிஜமாத் நிஜமான நிஜமாவா நிஜமாவே
  நிஜம் நிண்ணு நிதானமா நினச்சேன் நினு நினைகாதீங்க நினைக்கறேன் நினைக்கல நினைக்கலாமா நினைக்கலை நினைக்கவில்லை நினைக்கவே நினைக்காத நினைக்காதிங்க நினைக்காதீங்
  நினைக்காதீங்க நினைக்கிற நினைக்கிறன் நினைக்கிறா நினைக்கிறாங்க நினைக்கிறான் நினைக்கிறாயா நினைக்கிறார்கள் நினைக்கிறாள் நினைக்கிறீங்க நினைக்கிறீங்களா
  நினைக்கிறீர்கள் நினைக்கிறேன் நினைக்கிறோம் நினைக்கும் நினைச்ச நினைச்சதைவிட நினைச்சவரு நினைச்சா நினைச்சாங்க நினைச்சான் நினைச்சாலே நினைச்சிங்களா நினைச்சிடாதீங்க
  நினைச்சியா நினைச்சிருக்கா நினைச்சிருக்காங்க நினைச்சிருக்கான் நினைச்சிருக்கீங்க நினைச்சிருக்கேன் நினைச்சிருக்கோம் நினைச்சிருப்பீங்க நினைச்சீங்க நினைச்சீங்களா
  நினைச்சு நினைச்சுக்கிட்டேன் நினைச்சுட்டேன் நினைச்சேன நினைச்சேன் நினைச்சோம் நினைத்தது நினைத்தான் நினைத்தார்கள் நினைத்தாள் நினைத்தீர்கள் நினைத்தேன் நினைத்தோம்
  நினைப்பாங்க நினைப்பான் நினைப்பீங்க நினைப்பேன் நினைப்போம் நினைவிருக்கு நினைவில நினைவிலிருந்து நினைவில்ல நினைவில்லை நினைவு நினைவுக்கு நினைவூட்ட நினைவூட்டாத
  நினைவூட்டினேன் நின்ததும் நின்ன நின்னத நின்னதால நின்னது நின்னதும நின்னதும் நின்னப்புறம் நின்னா நின்னாங்க நின்னான் நின்னாராம் நின்னாரு நின்னார் நின்னாலும்
  நின்னாள் நின்னிருக்காங்க நின்னிருக்கு நின்னிருக்குன்னு நின்னிருக்கேன் நின்னிருக்கோம் நின்னீங்க நின்னீங்களா நின்னு நின்னுகிட்டு நின்னுக்கிட்டிருந்தேன்
  நின்னுக்கிட்டு நின்னுக்கிட்டே நின்னுக்கோங்க நின்னுடப்போகுது நின்னுடுச்சு நின்னுடுமோ நின்னுட்டாங்க நின்னுட்டிருக்கு நின்னுட்டு நின்னுட்டுது நின்னுட்டேன்
  நின்னுட்டோம் நின்னுபோகும் நின்னுபோச்சு நின்னுபோச்சே நின்னுருமா நின்னேன் நின்னேன்னு நின்னோம் நின்றது நின்றதும் நின்றான் நின்றார்கள் நின்றாள் நின்றீங்க நின்றேன்
  நின்றோம் நிபந்தனை நிப்பாரு நிப்பேன் நிமதியா நிமிசம நிமிசம் நிமிடம் நிமிஷதுல நிமிஷத்தில் நிமிஷத்துக்கு நிமிஷத்துக்கும் நிமிஷத்துக்குள்ள நிமிஷத்துல நிமிஷம
  நிமிஷமாவது நிமிஷமும் நிமிஷமே நிமிஷம் நிமிஷம்கூட நிமிஷம்தான்னு நிமிஷம்னு நிம்மதி நிம்மதிய நிம்மதியா நிம்மதியான நிம்மதியாயிடுச்சு நிம்மதியில்லை நிம்மதியும்
  நியாயமா நியாயமாவா நியாயமே நியாயம் நியும் நியூஸ் நியூஸ்ல நிரப்ப நிரப்பி நிரப்பிக்கணும்னு நிரப்பிவை நிரப்புன நிரம்பிய நிருத்துங்க நிர்வாகத்துக்குத் நிற நிறம்
  நிறய நிறுத்த நிறுத்தச் நிறுத்தணும் நிறுத்தத்துக்கு நிறுத்தத்துல நிறுத்தம் நிறுத்தலாம் நிறுத்தவே நிறுத்தாதீங்க நிறுத்தாதே நிறுத்தி நிறுத்திக்கங்க
  நிறுத்திக்குவோம் நிறுத்திக்கோ நிறுத்திக்கோங்க நிறுத்திட நிறுத்திடுங்க நிறுத்திட்டாங்க நிறுத்திட்டான் நிறுத்திட்டீங்க நிறுத்திட்டு நிறுத்திட்டேன்
  நிறுத்திட்டோம் நிறுத்தினது நிறுத்தினாங்க நிறுத்தினான் நிறுத்தினீங்க நிறுத்தினேன் நிறுத்தினோம் நிறுத்தியாச்சு நிறுத்தியிருப்பேன் நிறுத்திரலாமுங்களா நிறுத்து
  நிறுத்துகிறான் நிறுத்துகிறார்கள் நிறுத்துகிறீர்கள் நிறுத்துகிறேன் நிறுத்துகிறோம் நிறுத்துங்க நிறுத்துங்கப்பா நிறுத்துங்களேன் நிறுத்துங்கள் நிறுத்துன்க
  நிறுத்தும் நிறுத்துறாங்க நிறுத்துறான் நிறுத்துறீங்க நிறுத்துறேன் நிறுத்துறோம் நிறுத்துவாங்க நிறுத்துவாங்களா நிறுத்துவான் நிறுத்துவீங்க நிறுத்துவேன்
  நிறுத்துவோம் நிறுத்தேன் நிறுவனத்தோட நிறுவனம் நிறுவனம்தான் நிறைஞ்ச நிறைஞ்சது நிறைஞ்சிடுச்சுன்னு நிறைஞ்சிருக்கட்டும் நிறைஞ்சிருக்கு நிறைஞ்சிருக்கும்
  நிறைஞ்சிருச்சு நிறைந்த நிறைய நிறையக் நிறையட்டும் நிறையா நிறையிருக்கு நிறைய் நிறைவா நிறைவேறட்டும் நிறைவேற்றுற நிற்கணும் நிற்கத் நிற்கறா நிற்கறாங்க நிற்கறான்
  நிற்கறாள் நிற்கறீங்க நிற்கறோம் நிற்கிறா நிற்கிறாங்க நிற்கிறான் நிற்கிறார் நிற்கிறாள் நிற்கிறீங்க நிற்கிறேன் நிற்கிறோம் நிற்குது நிற்கும் நிற்பா நிற்பாங்க
  நிற்பான் நிற்பாள் நிற்பீங்க நிற்பேன் நிற்போம் நிலம் நிலவரம் நிலாவ நிலு நிலுவை நிலுவையில நிலை நிலைக்கட்டும் நிலைக்கு நிலைதான் நிலைனா நிலைமை நிலைமையில நிலைமையை
  நிலையத்தில் நிலையத்துக்கு நிலையில நிலையிலும் நிலையைப் நிலைல நில் நில்ல நில்லு நில்லுங்க நில்லுங்கடா நில்லுங்கடி நில்லுங்கண்ணா நில்லுங்கண்ணே நில்லுங்கப்பா
  நில்லுங்கம்மா நில்லுங்கோ நில்லுடா நில்லுடி நில்லுப்பா நில்லூ நிழலுக்கு நிழல்ல நீ நீக்க நீக்கச் நீக்கணும் நீக்கல நீக்கலாம் நீக்கலை நீக்கவில்லை நீக்காதீங்க
  நீக்காதே நீக்காமல் நீக்கி நீக்கிடுங்களேன் நீக்கிட்டாங்க நீக்கிட்டேன் நீக்கினபோது நீக்கினாங்க நீக்கினான் நீக்கினார் நீக்கினேன் நீக்கிருங்க நீக்கு நீக்குகிறார்
  நீக்குகிறேன் நீக்குங்க நீக்குங்கள் நீக்குறாங்க நீக்குறான் நீக்குறேன் நீக்குவாங்க நீக்குவேன் நீஙக நீங்க நீங்கதானே நீங்கதான் நீங்கலே நீங்களாதான் நீங்களும்
  நீங்களே நீங்கள் நீங்கும் நீங்க் நீட்டிக்கலாம்னு நீட்டுங்க நீண்ட நீண்டது நீண்டு நீண்டுகிட்டே நீண்டுச்சு நீயும நீயும் நீயே நீய் நீராட்டு நீரு நீலக் நீலமா நீளம
  நீளமா நீளமான நீளமாயிட்டே நீளம் நீளம்மா நீளுது நீளும்னு நுறு நுழை நுழைகிறேன் நுழைஞ்சா நுழைஞ்சாங்க நுழைஞ்சான் நுழைஞ்சிரு நுழைஞ்சிருங்க நுழைஞ்சீங்க
  நுழைஞ்சுக்கங்க நுழைஞ்சுக்கோங்க நுழைஞ்சுடுங்க நுழைஞ்சுட்டேன் நுழைஞ்சுருங்க நுழைஞ்சேன் நுழைஞ்சோம் நுழைந்தேன் நுழையணும் நுழையாம நுழையு நுழையுங்க நுழையுறேன்
  நுழைவாசல் நுழைவேன் நூன் நூரு நூற நூறா நூறால் நூறில் நூறு நூறுக்கு நூறுதான் நூறும் நூறுல நூறை நூறையும் நூறோட நூலோட நூல் நெகிழ்வா நெசம்னு நெஜமா நெஞ்சார்ந்த
  நெஞ்சு நெஞ்சுல நெடில் நெட் நெட்வர்க் நெட்வொர்க நெட்வொர்க் நெட்வொர்க்கு நெட்வொர்க்ல நெத்தில நெத்தே நெனக்கல நெனச்சேன் நெனைக்கிறேன் நெய்பரா நெய்பரோட நெய்பர்
  நெய்பர்கிட்ட நெய்பர்ஸ் நெரிசலத் நெரிசலா நெரிசலான நெரிசலால நெரிசலுக்கு நெரிசலைப் நெரிசல் நெரிசல்ல நெருங்கிருச்சு நெருங்குது நெருங்குற நெருங்குறதால நெறஞ்சதால
  நெறஞ்சதும் நெறைய நெல் நேத்த நேத்தி நேத்திக்கு நேத்திலிருந்து நேத்து நேத்துத்தான் நேத்துல நேத்தே நேத்தைக்கு நேத்தைய நேத்தையிலிருந்து நேர நேரக் நேரடியா நேரடியாக
  நேரடியாகக் நேரடியாச் நேரடியாப் நேரத்த நேரத்தய் நேரத்தில நேரத்தில்தான் நேரத்துகு நேரத்துக்க நேரத்துக்கப்புறம் நேரத்துக்கு நேரத்துக்குக் நேரத்துக்குச்
  நேரத்துக்கும் நேரத்துக்குள்ள நேரத்துல நேரத்துலதான் நேரத்துலே நேரத்துல் நேரத்தே நேரத்தை நேரத்தைக் நேரத்தையும் நேரத்தையே நேரம நேரமா நேரமாகிடுச்சு நேரமாகுமாம்
  நேரமாகும் நேரமாச்சா நேரமாச்சு நேரமாச்சுப்பா நேரமாச்சே நேரமாயிடும் நேரமாவது நேரமிது நேரமிருக்கப்ப நேரமிருக்கு நேரமிருந்தா நேரமில்ல நேரமில்லீங்க நேரமில்லை
  நேரமில்லைங்க நேரமில்லையா நேரமும் நேரமே நேரம் நேரம்தான் நேரம்னா நேரம்னாலும் நேரம்னு நேரலை நேரா நேராப் நேருக்குநேரா நேரெதிர்ல நேர் நேர்மையா நேர்ல நேறம் நேற்று
  நைட் நைட்டில் நைட்டு நைட்டுக்கு நைட்டும் நைட்ல நைற் நைஸா நைஸ் நொடி நொறுங்கி நொறுங்கிக் நோ நோக்கி நோங்க நோடு நோட் நோட்ட நோட்டா நோட்டிஃபிகேஷன் நோட்டிஃபிகேஷன்ஸ்
  நோட்டிபிகேஷன் நோட்டிபிகேஷன்ஸ் நோட்டீஸ் நோட்டு நோட்டுகளை நோட்டுகள் நோட்டுகூட நோட்டுக்கு நோட்டுதான் நோட்டுல நோட்டூ நோட்டெல்லாம் நோட்டை நோட்டைப் நோட்டையே நோட்டோட
  நோட்ஸா நோட்ஸ் நோப் நோயால நோயாளி நோயாளிங்க நோயாளியா நோய் னா னு ன்னா ன்னு பகலில பகலெல்லாம் பகல் பகல்ல பகிரவே பகிருங்க பகிர்ந்த பகிர்ந்தா பகிர்ந்துக்கறேன்
  பகிர்ந்துக்கிட்டோம் பகிர்ந்துடுவேன் பகிர்றேன் பகிர்வு பகுதி பகுதியை பக் பக்கச் பக்கது பக்கதுல பக்கத்த பக்கத்தில பக்கத்திலிருந்து பக்கத்திலேயே பக்கத்தில்
  பக்கத்து பக்கத்துக்கு பக்கத்துப் பக்கத்துல பக்கத்துலதான் பக்கத்துலயே பக்கத்துவீடு பக்கத்துவீட்டுக்கு பக்கத்துவீட்டுல பக்கத்தோட பக்கம பக்கமா பக்கமும் பக்கமே
  பக்கம் பக்கம்தான் பக்கம்னு பக்கவாட்டுல பக்கவீடு பக்காவா பக்குவமா பங்கு பங்கெடுக்கிற பசங் பசங்க பசங்களுக்கு பசங்களுக்கும் பசன்க பசி பசிக்க பசிக்கல பசிக்கலன்னு
  பசிக்கவே பசிக்குது பசியும் பசீ பசு பச்ச பச்சைக்கொடி பச்சையா பஜ்ஜி பஞ்சராயிடுச்சு பஞ்சர் படத்த படத்துக்கு படத்துல படத்தை படத்தோட படபடக்குது படம படம் படல படலியே
  படாத படாம படி படிகட்டு படிகள் படிக்க படிக்கட்டிலிருந்து படிக்கட்டில் படிக்கட்டு படிக்கட்டுக்கிட்ட படிக்கட்டுக்கு படிக்கட்டுக்குப் படிக்கட்டுல படிக்கட்டுலே
  படிக்கட்டூ படிக்கட்டோரம் படிக்கட்ல படிக்கணும் படிக்கத் படிக்கல படிக்கவே படிக்கிற படிக்கிறதுக்கு படிக்கிறதே படிக்கிறப்போ படிக்கிறாங்க படிக்கிறேன் படிக்கும்போது
  படிங்க படிச்சதும் படிச்சதெல்லாம் படிச்சா படிச்சான் படிச்சாலும் படிச்சிடு படிச்சீங்கன்னா படிச்சு படிச்சுக்கிட்டு படிச்சுச் படிச்சுப் படிஞ்ச படிஞ்சிருக்கு
  படிஞ்சிருக்கும் படிப்பு படிப்பேன் படியா படியாம படியில படியிலேயே படியேற படியேறித்தான் படில படீ படு படுக்க படுக்கப் படுக்கை படுக்கையறை படுக்கையா படுக்கையில
  படுக்கையிலிருந்து படுக்கையிலேயே படுது படுத்த படுத்தா படுத்திருக்கணுமாம் படுத்திருக்கேன் படுத்து படுத்துக்கச் படுத்துக்கிட்டா படுத்துக்கோ படுத்துட்டா
  படுத்துருவேன் படுத்துறதை படுத்துறீங்க படுத்தே படுத்தேன் படுமோசம் படும் பட்ஜெட்டா பட்ஜெட்டுக்கு பட்ஜெட்டுக்குள்ள பட்ஜெட்டும் பட்ஜெட்டை பட்ஜெட்டோட பட்ஜெட்ல
  பட்டது பட்டதும் பட்டனை பட்டனைத் பட்டன் பட்டம் பட்டா பட்டாசு பட்டியல பட்டியலை பட்டியல் பட்டியல்ல பட்டியள் பட்டு பட்டுச்சா பட்டுச்சு பட்டுருக்கா பட்டுருக்குது
  பட்டை பணதை பணத்த பணத்தத் பணத்துக்கு பணத்துக்கும் பணத்துல பணத்தே பணத்தை பணத்தைக் பணத்தைச் பணத்தைத் பணத்தைப் பணத்தையாவது பணத்தையும் பணத்தோட பணன் பணப்பை பணம பணமா
  பணமாக பணமு பணமும் பணமே பணம் பணம்தான் பணம்னு பணி பணிக்கு பணிநாள் பணியாரம் பணியாளர் பணுங்க பணுவோம் பண்டலுக்குள்ள பண்டல் பண்டிகை பண்டிகைக்காக பண்டிகைக்கு
  பண்டிகைன்னாலே பண்டிகைன்னு பண்ண பண்ணக் பண்ணச பண்ணச் பண்ணச்ச பண்ணட்டா பண்ணட்டுமா பண்ணட்டும் பண்ணணுமா பண்ணணும் பண்ணணூம் பண்ணது பண்ணதையே பண்ணத் பண்ணனா பண்ணனும்
  பண்ணன் பண்ணப் பண்ணப்போறாங்க பண்ணப்போறான் பண்ணப்போறீங்க பண்ணப்போறேன் பண்ணப்போறோம் பண்ணமாட்டா பண்ணமாட்டாங்க பண்ணமாட்டான் பண்ணமாட்டீங்க பண்ணமாட்டேன் பண்ணமாட்டோம்
  பண்ணமுடியாது பண்ணமுடியும் பண்ணரேன் பண்ணற பண்ணறதை பண்ணறாங்க பண்ணறான் பண்ணறீங்க பண்ணறேன பண்ணறேன் பண்ணறோம் பண்ணல பண்ணலன்னா பண்ணலாம பண்ணலாமா பண்ணலாமே பண்ணலாம்
  பண்ணலாம்னு பண்ணலே பண்ணலை பண்ணலைன்னா பண்ணலையா பண்ணலையே பண்ணல்ல பண்ணவில்லை பண்ணவே பண்ணவேண்டும் பண்ணவை பண்ணவைக்க பண்ணவைக்கிறேன் பண்ணவைத்தேன் பண்ணவைப்பேன் பண்ணா
  பண்ணாங்க பண்ணாத பண்ணாதப்பா பண்ணாதிங்க பண்ணாதீ பண்ணாதீங் பண்ணாதீங்க பண்ணாதீங்கடா பண்ணாதீங்கடி பண்ணாதீங்கனு பண்ணாதீங்கன்னு பண்ணாதீங்கப்பா பண்ணாதீங்கம்மா
  பண்ணாதீங்கோ பண்ணாதீர்கள் பண்ணாதே பண்ணான் பண்ணான்க பண்ணாம பண்ணாமலே பண்ணாமல் பண்ணாமே பண்ணாரா பண்ணாலும் பண்ணி பண்ணிக் பண்ணிக்க பண்ணிக்கங்க பண்ணிக்கறேன்
  பண்ணிக்கலாம் பண்ணிக்கிட்டாங்களாம் பண்ணிக்கிட்டு பண்ணிக்கிட்டே பண்ணிக்கிற பண்ணிக்கிறேன் பண்ணிக்கோ பண்ணிக்கோங்க பண்ணிச்சு பண்ணிடணும் பண்ணிடறேன் பண்ணிடலாமா
  பண்ணிடலாம் பண்ணிடாதீங்க பண்ணிடீங்க பண்ணிடு பண்ணிடுங்க பண்ணிடுங்கள் பண்ணிடுறேன் பண்ணிடுவன் பண்ணிடுவாங்க பண்ணிடுவாரு பண்ணிடுவீங்களே பண்ணிடுவேன பண்ணிடுவேன்
  பண்ணிடுவோம் பண்ணிடேன் பண்ணிடோம் பண்ணிட்ட பண்ணிட்டதால பண்ணிட்டதை பண்ணிட்டா பண்ணிட்டாங்க பண்ணிட்டாங்கன்னு பண்ணிட்டாங்களா பண்ணிட்டான் பண்ணிட்டாரு பண்ணிட்டார்
  பண்ணிட்டார்கள் பண்ணிட்டார்னு பண்ணிட்டியா பண்ணிட்டிருந்தேன் பண்ணிட்டீங்க பண்ணிட்டீங்கன்னு பண்ணிட்டீங்களா பண்ணிட்டீங்களே பண்ணிட்டீர்கள் பண்ணிட்டு பண்ணிட்டேன
  பண்ணிட்டேனே பண்ணிட்டேன் பண்ணிட்டேன்னு பண்ணிட்டோம பண்ணிட்டோமா பண்ணிட்டோம் பண்ணிணாங்க பண்ணித் பண்ணின பண்ணினத பண்ணினதா பண்ணினது பண்ணினதுக்கு பண்ணினதுக்குப்
  பண்ணினதும் பண்ணினபோது பண்ணினப்போ பண்ணினா பண்ணினாங்க பண்ணினாங்களாம் பண்ணினான் பண்ணினான்க பண்ணினார் பண்ணினாலும் பண்ணினீஙக பண்ணினீங்க பண்ணினீங்களா பண்ணினீர்கள்
  பண்ணினு பண்ணினேன பண்ணினேன் பண்ணினோம பண்ணினோம் பண்ணிப் பண்ணிப்ப பண்ணிய பண்ணியதிலிருந்து பண்ணியா பண்ணியாச்சா பண்ணியாச்சு பண்ணியாச்சுதா பண்ணியிருக்கா
  பண்ணியிருக்காங்க பண்ணியிருக்கான் பண்ணியிருக்கியா பண்ணியிருக்கீங்க பண்ணியிருக்கீங்களா பண்ணியிருக்கு பண்ணியிருக்கேன் பண்ணியிருக்கோம் பண்ணியிருக்கோம்னு
  பண்ணியிருந்தது பண்ணியிருந்தா பண்ணியும் பண்ணியே பண்ணிரலாமா பண்ணிரு பண்ணிருக்காங்க பண்ணிருக்கீங்கன்னு பண்ணிருக்கு பண்ணிருங்க பண்ணிருவாராம் பண்ணிருவோம்
  பண்ணிவிடுங்க பண்ணிவிட்டார் பண்ணிவிட்டீர்கள் பண்ணிவிட்டேன் பண்ணிவிட்டோம் பண்ணிவை பண்ணிவையுங்க பண்ணீ பண்ணீங்க பண்ணீங்கன்னா பண்ணீங்களா பண்ணீடுங்க பண்ணீட்டாங்க
  பண்ணீட்டு பண்ணீனா பண்ணு பண்ணுகிறது பண்ணுகிறான் பண்ணுகிறார்கள் பண்ணுகிறாள் பண்ணுகிறீங்க பண்ணுகிறீர்கள் பண்ணுகிறேன் பண்ணுகிறோம் பண்ணுங்க பண்ணுங்கண்ணே
  பண்ணுங்கப்பா பண்ணுங்கலா பண்ணுங்கள பண்ணுங்களேன் பண்ணுங்கள் பண்ணுங்கோ பண்ணுங்க் பண்ணுச்சு பண்ணுது பண்ணுன பண்ணுனாங்க பண்ணுனீங்க பண்ணுனேன் பண்ணுனோம் பண்ணும்
  பண்ணும்போது பண்ணும்போதே பண்ணுரேன் பண்ணுரோம் பண்ணுற பண்ணுறது பண்ணுறதுக்கு பண்ணுறதுன்னே பண்ணுறதை பண்ணுறப்போ பண்ணுறா பண்ணுறாங்க பண்ணுறான் பண்ணுறிங்க பண்ணுறியா
  பண்ணுறீக பண்ணுறீங்க பண்ணுறீங்களா பண்ணுறீர்கள் பண்ணுறேன பண்ணுறேன் பண்ணுறோம் பண்ணுவ பண்ணுவன் பண்ணுவா பண்ணுவாங்க பண்ணுவாங்களாம் பண்ணுவான் பண்ணுவாரா பண்ணுவியா
  பண்ணுவீங்க பண்ணுவீங்கன்னு பண்ணுவீங்களா பண்ணுவீர்கள் பண்ணுவேண் பண்ணுவேன பண்ணுவேன் பண்ணுவோம பண்ணுவோமா பண்ணுவோம் பண்ணூ பண்ணே பண்ணேண் பண்ணேன பண்ணேன் பண்ணோம்
  பண்ணோம்னு பண்ண் பண்ண்றேன் பண்ன பண்னணும் பண்னாதீங்க பண்னிட்டேன் பண்னினீங்க பண்னிப் பண்னுவேன் பண்ற பண்றதா பண்றது பண்றதுக்கு பண்றதுக்குன்னே பண்றன் பண்றப்போ பண்றா
  பண்றாங்க பண்றான் பண்றியா பண்றீங்க பண்றீங்களா பண்றீங்களே பண்றேன பண்றேன் பண்றோம் பதக்கமா பதறிக்கிட்டே பதி பதினஞ்சு பதினாறு பதினாலு பதினெட்டு பதினேழு பதினைந்து
  பதினொண்ணு பதினொன்ன பதினொன்னா பதினொன்னு பதினொன்னுக்கு பதினொன்னும் பதினொன்னுல பதினொன்னையும் பதினொன்னோட பதினொன்றரை பதினொன்றா பதினொன்று பதினொன்றுக்கு பதினொன்றுல
  பதினொன்றை பதினொன்றையும் பதினொன்றோட பதினோரு பதின்மூணு பதியும் பதில பதிலளி பதிலளிக்கிறேன் பதிலளித்தேன் பதிலளிப்பேன் பதிலா பதிலாம் பதிலு பதிலே பதிலை பதிலைக்
  பதிலைத் பதில் பதில்தான் பதிளா பதிள் பதிவ பதிவாகியிருக்கு பதிவு பதிவுசெய்து பதிவுசெய்தேன் பதிவுல பதிவூ பதிவேட்டுல பதிவை பதிவைச் பத்த பத்தரை பத்தலன்னா
  பத்தலைன்னு பத்தவைக்கத் பத்தா பத்தாதுன்னு பத்தாம் பத்தால பத்தால் பத்தாவது பத்தி பத்தின பத்திப் பத்திரமா பத்திரமாக பத்திரிகையை பத்திரிக்கை பத்தில் பத்தீ பத்து
  பத்துக்கு பத்துதான் பத்தும் பத்துரூபா பத்துல பத்தை பத்தையும் பத்தொன்பது பத்தோட பந்தல் பந்தாடுறாங்க பந்தி பந்தியில பந்து பந்தை பனத்தை பனமும் பனம் பனாத பனிரண்டு
  பன்ணல பன்ணலாம் பன்ணாங்க பன்ணாம பன்ணிடுவேன் பன்ணிட்டாங்க பன்ணிட்டீங்க பன்ணிட்டோம் பன்ணின பன்ணினா பன்ணினாங்க பன்ணினேன் பன்ணினோம் பன்ணு பன்ன பன்னண்டு பன்னா
  பன்னாங்க பன்னாதீங்க பன்னிடுங்க பன்னிட்டு பன்னிட்டேன் பன்னிரண்டரை பன்னிரண்டா பன்னிரண்டு பன்னிரண்டுக்கு பன்னிரண்டும் பன்னிரண்டுல பன்னிரண்டை பன்னிரண்டையும்
  பன்னிரண்டோட பன்னிரன்டு பன்னிரெண்டா பன்னிரெண்டு பன்னிரெண்டுக்கு பன்னிரெண்டுல பன்னிரெண்டை பன்னிரெண்டையும் பன்னிரெண்டோட பன்னு பன்னுறேன் பன்னெண்டு பன்னேன் பன்றேன்
  பபுள் பம்பு பயங்கர பயங்கரமா பயணத்தால பயணத்திலிருந்து பயணத்தில் பயணத்துக்கு பயணத்துல பயணத்தை பயணத்தைத் பயணம பயணமே பயணம் பயணி பயணிகள் பயந்துடுச்சு பயந்துட்டோம்
  பயனம பயனம் பயனற்ற பயனில்லை பயன் பயன்படுத்த பயன்படுத்தாததா பயன்படுத்தாதே பயன்படுத்திய பயன்படுத்துற பயன்பாட்டுல பயன்பாட்டைக் பயமா பயம் பயலுக பயிற்சி பயிற்சியா
  பய்யன் பரபரப்பா பரவாயில்ல பரவாயில்லங்க பரவாயில்லன்னு பரவாயில்லப்பா பரவாயில்லாம பரவாயில்லே பரவாயில்லை பரவாயில்லைங்க பரவாயில்லையா பரவாயில்லையாம் பரவாயில்லையே
  பரவால்ல பரவால்லை பரவால்லையா பரவி பராமரிப்பு பரிசா பரிசீலிக்கணும்னு பரிசு பரிசைப் பரிசோதனை பரிசோதனைக்கு பரிசோதிச்சுக்கணும் பரிபூரண பரிமாற பரிமாறலாமே பரிமாறுற
  பரிமாறுறது பரிமாற்றம் பரிவர்த்தனை பரீட்சை பரீட்சைக்கு பரீட்சைக்குப் பரீட்சையில பரீட்சையில் பருத்தி பருப்பு பருவமே பர்சனலா பர்சனல் பர்சன்ட்ல பர்னர் பர்ஸுக்கு
  பர்ஸும் பர்ஸைத் பர்ஸோட பர்ஸ் பர்ஸ்ல பறக்குது பறக்குதுன்னே பறந்துச்சு பறந்துடுச்சு பறந்துடுது பறந்துடும் பறந்துருச்சே பறவாயில்ல பறவை பறிக்கப் பற்றி பற்றிச் பல
  பலகாரம் பலகையைப் பலனில்லை பலன் பலமா பலமுறை பலவீனமா பலவீனம்னு பலிக்கட்டும் பல்பு பல்லு பளபளன்னு பளபளப்பா பளய பளிச்சான பளிச்சுனு பளைய பள்ளத்தைத் பள்ளம் பள்ளி
  பள்ளிகள்ல பள்ளிக்கு பள்ளிக்குப் பள்ளிக்கூடம் பள்ளியில பள்ளியிலிருந்து பள்ளியில் பள்ளியை பழகாததால பழக்கத்தை பழக்கமா பழக்கமாயிடுச்சு பழக்கமில்லாம பழக்கமே
  பழக்கம் பழச பழசா பழசாயிடுச்சு பழசாயிடும் பழசு பழசுன்னு பழமும் பழமெல்லாம் பழம் பழய பழிவாங்குது பழுதா பழுதாகி பழுதாகிடுச்சு பழுதான பழுதானதால பழுதாயிடுச்சு பழுது
  பழுத்ததா பழைய பழையதா பழையதாக பழையதாச்சே பழையது பழையதுல பழையதை பழையா பழைய் பவர் பவர்பிளே பவுலர் பவுலர்ஸ் பவுலிங் பஸி பஸ் பஸ்சுல பஸ்தான் பஸ்ல பஸ்லே பஸ்ல் பஸ்ஸ
  பஸ்ஸிலிருந்து பஸ்ஸில் பஸ்ஸு பஸ்ஸுக்காக பஸ்ஸுக்காகக் பஸ்ஸுக்கான பஸ்ஸுக்கு பஸ்ஸுக்குள்ள பஸ்ஸுல பஸ்ஸெல்லாம் பஸ்ஸை பஸ்ஸைப் பா பாகம் பாகி பாகெட் பாக்க பாக்கணும்
  பாக்கணும்ங்க பாக்கப் பாக்கறச்சே பாக்கறேனா பாக்கறேன் பாக்கல பாக்கலன்னு பாக்கலாம் பாக்கலை பாக்கலையா பாக்கலையே பாக்கவே பாக்காதீங்க பாக்காதே பாக்கி பாக்கிக்கு
  பாக்கிங் பாக்கிதான் பாக்கின்னு பாக்கிய பாக்கியா பாக்கியையும் பாக்கியோட பாக்கில பாக்கீ பாக்கும்போது பாக்குற பாக்குறதே பாக்குறதைக் பாக்குறவனுக்கு பாக்குறா
  பாக்குறாங்க பாக்குறான் பாக்குறியா பாக்குறீங்க பாக்குறீங்களா பாக்குறீர்களா பாக்குறேன் பாக்குறோம் பாக்கெட பாக்கெட் பாக்கெட்டா பாக்கெட்டில் பாக்கெட்டு
  பாக்கெட்டுக்கு பாக்கெட்டுக்குள்ள பாக்கெட்டும் பாக்கெட்டுல பாக்கெட்டை பாக்கெட்டைக் பாக்கெட்டைத் பாக்கெட்டையும் பாக்கெட்ல பாக்சு பாக்ஸ பாக்ஸுக்குள்ள பாக்ஸை
  பாக்ஸைத் பாக்ஸ் பாக்ஸ்தான் பாக்ஸ்ல பாங்க் பாடத்துல பாடத்தை பாடம் பாடலுக்கு பாடல் பாடி பாடினாங்க பாடினோம் பாடு பாடுனாங்க பாட் பாட்ட பாட்டி பாட்டிகள் பாட்டிக்கு
  பாட்டிதான் பாட்டிம்மா பாட்டிம்மாவுக்கு பாட்டிம்மாவை பாட்டிய பாட்டியா பாட்டியிடம் பாட்டியும் பாட்டியை பாட்டியோட பாட்டிலும் பாட்டிலோட பாட்டில் பாட்டீ பாட்டு
  பாட்டுக் பாட்டுக்கு பாட்டுப் பாட்டூ பாதய் பாதா பாதி பாதிக்கப்படுது பாதித் பாதியா பாதியில பாதியிலேயே பாதியே பாதீ பாதுகாப்பா பாதுகாப்பான பாதுகாப்பானதா
  பாதுகாப்பு பாதுகாப்புக் பாதுகாப்புக்காக பாதுகாவலர் பாதே பாதேன் பாதை பாதையில பாதையில் பாதையை பாதையைப் பாதைல பாத்த பாத்ததால பாத்ததும் பாத்ததுல பாத்தப்போ
  பாத்தவங்க பாத்தா பாத்தாங்க பாத்தாச்சா பாத்தான் பாத்தாலும் பாத்தாலே பாத்தியா பாத்திரங்களை பாத்திரங்களைக் பாத்திரத்துல பாத்திரத்தை பாத்திரம் பாத்தீங்க
  பாத்தீங்களா பாத்தீயா பாத்து பாத்துக்க பாத்துக்கங்க பாத்துக்கணும் பாத்துக்கறீங்களா பாத்துக்கறேன் பாத்துக்கலாமா பாத்துக்கலாம் பாத்துக்கலாம்னு பாத்துக்கிடுங்க
  பாத்துக்கிடுவோம் பாத்துக்கிட்டியே பாத்துக்கிட்டீங்களா பாத்துக்குறேன் பாத்துக்கோ பாத்துக்கோங்க பாத்துக்கோய்யா பாத்துச் பாத்துட்ட பாத்துட்டாங்களான்னு
  பாத்துட்டிருக்கீங்களா பாத்துட்டு பாத்துட்டேன் பாத்துப் பாத்துருவேன் பாத்தேன பாத்தேன் பாத்தோம் பாத்ரூம் பாத்ரூம்ல பானத்துக்கு பானம் பானை பாப்கார்ன் பாப்பா
  பாப்பாக்கு பாப்பாவுக்கு பாப்பாவை பாப்போம் பாயசத்துல பாயசம் பாயி பாயிண்ட்ட பாயிண்ட்ல பாயிண்ட்ஸைக் பாயிண்ட்ஸ் பாய் பாய்ச்சணும் பாய்ச்சிட்டு பாரமா பாராட்டணும்னு
  பாராட்டிக்கலாம் பாராட்டினாங்க பாராட்டியே பாராட்டுகள் பாராவைப் பாரு பாருங்க பாருங்கண்ணே பாருங்கன்னு பாருங்கப்பா பாருங்கம்மா பாருங்கலேன் பாருங்கள பாருங்களே
  பாருங்களேன் பாருங்கள் பாருங்கோ பாருன்க பாருப்பா பாரூ பாரேன பாரேன் பார்க பார்கக பார்கோடு பார்க்க பார்க்கட்டும் பார்க்கணும் பார்க்கணும்னு பார்க்கத் பார்க்கப்
  பார்க்கல பார்க்கலாமா பார்க்கலாமே பார்க்கலாம் பார்க்கலாம்னு பார்க்கலை பார்க்கலையே பார்க்கவில்லை பார்க்காதீங்க பார்க்காதே பார்க்காம பார்க்கிங்கில்
  பார்க்கிறதுக்கே பார்க்கிறவரைக் பார்க்கிறா பார்க்கிறாங்க பார்க்கிறான் பார்க்கிறியா பார்க்கிறீங்க பார்க்கிறீங்களா பார்க்கிறீர்கள் பார்க்கிறேன் பார்க்கிறோம்
  பார்சல பார்சலா பார்சலால பார்சலில் பார்சலு பார்சலுக்காக பார்சலுக்கான பார்சலுக்கு பார்சலுக்குள்ள பார்சலும் பார்சலே பார்சலை பார்சலைக் பார்சலைச் பார்சலைத்
  பார்சலோட பார்சல் பார்சல்ல பார்சல்லே பார்செல் பார்ததும் பார்தா பார்து பார்துட்டு பார்தேன் பார்த்த பார்த்ததில்ல பார்த்ததும பார்த்ததும் பார்த்ததே பார்த்தன்
  பார்த்தப்போ பார்த்தவுடனே பார்த்தா பார்த்தாங்க பார்த்தாச்சா பார்த்தாச்சு பார்த்தான் பார்த்தாலும் பார்த்தாலே பார்த்தாவது பார்த்தியா பார்த்திருக்கா
  பார்த்திருக்காங்க பார்த்திருக்கான் பார்த்திருக்கீங்க பார்த்திருக்கேன் பார்த்திருக்கோம் பார்த்தீங்க பார்த்தீங்களா பார்த்தீங்களான்னு பார்த்தீர்கள் பார்த்து
  பார்த்துக்கங்க பார்த்துக்கறா பார்த்துக்கறேன் பார்த்துக்கறோம் பார்த்துக்கலாம் பார்த்துக்கிட்டதுக்கு பார்த்துக்கிட்டா பார்த்துக்கிட்டே பார்த்துக்கிறேன்
  பார்த்துக்கோ பார்த்துக்கோங்க பார்த்துச் பார்த்துடுங்க பார்த்துடுங்களேன் பார்த்துடுவேன் பார்த்துட்ட பார்த்துட்டிருந்தேன் பார்த்துட்டிருந்தோம் பார்த்துட்டு
  பார்த்துட்டுப் பார்த்துட்டே பார்த்துட்டேன் பார்த்துப் பார்த்தும் பார்த்தூ பார்த்தேன பார்த்தேன் பார்த்தோம் பார்ப்பாங்களா பார்ப்பீங்களா பார்ப்பேன் பார்ப்போமா
  பார்ப்போம் பார்றேன் பார்லர்ல பார்வர்ட் பார்வை பார்ஸல் பாறு பாலத்துக்கு பாலத்தைத் பாலன்ஸ் பால் பால்கனியில பால்கனில பாழாப்போச்சு பாவம் பாஷ் பாஸ பாஸு பாஸ்
  பாஸ்ங்க பாஸ்புக் பாஸ்வேர்டு பாஸ்வேர்ட் பாா பா் பிகப்பு பிக்அப் பிக்கப் பிக்கப்பு பிக்கப்புக்காக பிக்கப்புக்கு பிங் பிசகிடுச்சுங்க பிசகு பிசினஸ் பிசியா
  பிசைஞ்சு பிசையறப்ப பிசையும்போது பிஞ்சுருந்தது பிடி பிடிக்க பிடிக்கணு பிடிக்கணுமா பிடிக்கணும் பிடிக்கனும் பிடிக்கம் பிடிக்கற பிடிக்கறது பிடிக்கறாங்க
  பிடிக்கறான் பிடிக்கறேன் பிடிக்கறோம் பிடிக்கல பிடிக்கலப்பா பிடிக்கலாம் பிடிக்கலீங்க பிடிக்கலை பிடிக்கலைன்னாலும் பிடிக்கவில்லை பிடிக்கவேண்டும் பிடிக்காத
  பிடிக்காததால பிடிக்காதீங்க பிடிக்காது பிடிக்காதே பிடிக்காம பிடிக்காமல் பிடிக்கிற பிடிக்கிறது பிடிக்கிறா பிடிக்கிறாங்க பிடிக்கிறான் பிடிக்கிறாரு பிடிக்கிறார்
  பிடிக்கிறார்கள் பிடிக்கிறாள் பிடிக்கிறியா பிடிக்கிறீங்க பிடிக்கிறீங்களா பிடிக்கிறீர்கள் பிடிக்கிறேன் பிடிக்கிறோம் பிடிக்குது பிடிக்கும பிடிக்குமா பிடிக்கும்
  பிடிக்கும்னு பிடிக்கும்ல பிடிங்க பிடிச்ச பிடிச்சதால பிடிச்சது பிடிச்சதுக்கு பிடிச்சா பிடிச்சாங்க பிடிச்சாச்சு பிடிச்சான் பிடிச்சார் பிடிச்சி பிடிச்சிடு
  பிடிச்சிடுங்க பிடிச்சிட்டு பிடிச்சிருக்கா பிடிச்சிருக்காங்க பிடிச்சிருக்கான் பிடிச்சிருக்கீங்க பிடிச்சிருக்கு பிடிச்சிருக்கும் பிடிச்சிருக்கும்னு
  பிடிச்சிருக்கேன் பிடிச்சிருச்சு பிடிச்சிருந்தது பிடிச்சிருந்தேன் பிடிச்சீங்க பிடிச்சு பிடிச்சுக்கணும் பிடிச்சுக்கலாம் பிடிச்சுக்கிச்சு பிடிச்சுக்கிட்டாங்க
  பிடிச்சுக்கிட்டான் பிடிச்சுக்கிட்டு பிடிச்சுக்கிட்டேன் பிடிச்சுக்கிறீங்களா பிடிச்சுக்குவேன் பிடிச்சுக்கொண்டு பிடிச்சுக்கோ பிடிச்சுக்கோங்க பிடிச்சுக்கோயேன்
  பிடிச்சுட்டீங்க பிடிச்சுட்டு பிடிச்சுத் பிடிச்சுருக்கு பிடிச்சூ பிடிச்சேன் பிடிச்சோம் பிடிடா பிடித்தது பிடித்தாங்க பிடித்தான் பிடித்தார் பிடித்தார்கள்
  பிடித்தாள் பிடித்து பிடித்தேன் பிடித்தோம் பிடிபட பிடிபடல பிடிபடலப்பா பிடிப்பாங்க பிடிப்பான் பிடிப்பார் பிடிப்பீங்க பிடிப்பேன் பிடிப்போம் பிடியுங்க பிடியுங்கள்
  பிடுங்காத பிடுங்கு பிடுங்குன பிட்ச் பிண் பிதுங்கிப் பிந்தி பின பினால பின் பின்கோடு பின்தங்கிட்டேன் பின்தொடர்ந்து பின்நாடி பின்ன பின்னர் பின்னாடி பின்னாடிதான்
  பின்னாடியே பின்னாடீ பின்னால பின்னாலதான் பின்னாலே பின்னால் பின்னாள பின்னும் பின்னே பின்னேரம் பின்பக்க பின்பக்கக் பின்பக்கத்துல பின்பக்கம் பின்புறமா பின்புறம்
  பின்வாங்கிக்கிறேன் பின்வாசல் பியிஞ்சுடுச்சு பிரகு பிரகுதான் பிரகும் பிரசன்டேஷன்ல பிரசாதம் பிரச்சணை பிரச்சனை பிரச்சனையால பிரச்சனையும் பிரச்சனையை பிரச்சனையைத்
  பிரச்சின பிரச்சினை பிரச்சினைக்கு பிரச்சினைன்னா பிரச்சினைன்னு பிரச்சினையா பிரச்சினையில்ல பிரச்சினையில்லை பிரச்சினையும் பிரச்சினையை பிரச்சினையைத் பிரதர்
  பிரதிநிதிகிட்ட பிரமாதம் பிரயோசனமில்லப்பா பிரஷர் பிராக்டிகல் பிராக்டிக்கல் பிராக்டிஸ் பிராப்ளம் பிரிக்க பிரிக்காம பிரிக்காமலே பிரிக்கிறதுக்கு பிரிச்ச
  பிரிச்சதும் பிரிச்சி பிரிச்சு பிரிச்சுக்கலாம் பிரிச்சுச் பிரிச்சுப் பிரிஞ்சு பிரிட்ஜ்ல பிரிண்டர் பிரிண்ட் பிரிப்போம் பிரியாணி பிரியிற பிரெசன்டேஷன் பிரேக
  பிரேக் பிரேக்கபிள் பிரேக்கு பிரேக்குல பிரைட்டா பிரைட்னஸ் பிரைவேசி பிரைவேசியை பிரைஸா பிரைஸுக்கு பிரைஸையும் பிரைஸோட பிரைஸ் பிரைஸ்தான் பிரைஸ்ல பிறகு பிறகுதான்
  பிறகுன் பிறகும பிறகும் பிறகே பிறேக் பிற்பகலில பிற்பகலில் பிற்பகல் பிற்பகல்ல பிற்பாடு பில பிலான் பிலுல பில் பில்டப் பில்டிங் பில்டிங்ல பில்ல பில்லா பில்லில
  பில்லிலிருந்து பில்லில் பில்லுக்கு பில்லுக்கும் பில்லும் பில்லுல பில்லை பில்லைக் பில்லையும் பில்லைவிட பில்லோட பில்லோடு பில்லோடே பில்ல்தான் பிளக் பிளக்கில்
  பிளட் பிளம்பரை பிளம்பர் பிளவு பிளவுஸ் பிளாக்குக்கு பிளாக்பண்ணு பிளாட்ஃபாரத்துக்கு பிளாட்ஃபார்ம்ல பிளாட்பாரத்துல பிளாண் பிளான பிளானுக்கு பிளானை பிளான் பிளான்ல
  பிளாஸ்டிக் பிளீஸ் பிளே பிளேஸ் பிள்ளைகள பிள்ளைகளுக்கு பிள்ளைகள் பிள்ளைக்கு பிள்ளைக்குச் பிள்ளைங்க பிள்ளைங்ககிட்ட பிள்ளைதான் பிள்ளையும் பிள்ளையை பிள்ளையோட
  பிள்ளோட பிழை பிஸி பிஸிதான் பிஸினஸ் பிஸியா பிஸியாகத்தான் பிஸ்கட் பிஸ்னஸ் பீட் பீன்ஸ் பீரோ பீஸ்ல புகார புகாரய் புகாரா புகாரு புகாரே புகாரை புகார் புகுந்தா
  புகுந்துரப் புகுற புகைப்படம் புகையோட புக் புக்க புக்கிங் புக்கிங்கை புக்கின்ங் புக்கை புடவை புடிக்க புடிக்கணும்ல புடிச்சிருக்கு புடிச்சு புடிபட புடுங்கினேன்
  புட்டுக்கு புண்ணியம் புதன்கிழமை புதன்கிழமையில புதய புதிசு புதிய புதியதாக புதியது புதியதுன்னு புதியா புது புதுச புதுசா புதுசாச் புதுசான் புதுசாயிடுச்சு
  புதுசாயிடும் புதுசு புதுசுதான்னு புதுசுன்னு புதுசூ புதுசை புதுச்ஸா புதுத் புதுத்துணி புதுப் புதுப்பிக்கும்போது புதுப்பிச்சதைப் புதூ புதையல் புத்தகங்களை
  புத்தகங்கள் புத்தகத்தை புத்தகத்தையும் புத்தகத்தோட புத்தகமெல்லாம் புத்தகம் புத்துணர்ச்சி புத்துணர்ச்சியா புனைஞ்சதா புயல் புரட்டிப் புரமோஷன் புரிஞ்சது
  புரிஞ்சதும் புரிஞ்சா புரிஞ்சாங்க புரிஞ்சான் புரிஞ்சிக்கிட்டாங்க புரிஞ்சிக்கிட்டேன் புரிஞ்சிக்கோங்க புரிஞ்சிங்களா புரிஞ்சியா புரிஞ்சிருக்கா புரிஞ்சிருக்காங்க
  புரிஞ்சிருக்கீங்களா புரிஞ்சிருக்கு புரிஞ்சிருச்சா புரிஞ்சிரும் புரிஞ்சீங்க புரிஞ்சுகிட்டீங்க புரிஞ்சுகோங்க புரிஞ்சுக்க புரிஞ்சுக்கணும்னு புரிஞ்சுக்கறேன்
  புரிஞ்சுக்கவே புரிஞ்சுக்காம புரிஞ்சுக்கிட்டா புரிஞ்சுக்கிட்டாங்க புரிஞ்சுக்கிட்டான் புரிஞ்சுக்கிட்டீங்க புரிஞ்சுக்கிட்டு புரிஞ்சுக்கிட்டேன் புரிஞ்சுக்கிட்டோம்
  புரிஞ்சுக்கிறா புரிஞ்சுக்கிறாங்க புரிஞ்சுக்கிறான் புரிஞ்சுக்கிறீங்க புரிஞ்சுக்கிறேன் புரிஞ்சுக்கிறோம் புரிஞ்சுக்கும் புரிஞ்சுக்கோ புரிஞ்சுக்கோங்க புரிஞ்சுச்சு
  புரிஞ்சுதா புரிஞ்சுது புரிஞ்சுப்பாங்க புரிஞ்சேனா புரிஞ்சேன் புரிஞ்சோம் புரிந்தது புரிந்தான் புரிந்தார்கள் புரிந்தாள் புரிந்தீர்கள் புரிந்தேன் புரிந்தோம் புரிய
  புரியற புரியறதில்ல புரியல புரியலன்னா புரியலயே புரியலியே புரியலீங்க புரியலே புரியலை புரியலைன்னா புரியலையா புரியலையே புரியல்ல புரியவில்லை புரியவில்லையா புரியவே
  புரியாட்டி புரியாத புரியாது புரியாம புரியாமப் புரியுதா புரியுது புரியுமா புரியும் புரியும்னு புருடாவோன்னு புருஷனா புருஷனுக்கு புருஷனும் புருஷனை புருஷனோட
  புருஷன் புருஷன்தான் புறக்கணிக்காதீங்கன்னு புறக்கணிக்காம புறப்பட புறப்படல புறப்படலாம் புறப்படு புறப்படுங்க புறப்படுற புறப்படுறேன் புறப்படுவேன் புறப்பட்டது
  புறப்பட்டுடுச்சு புறப்பட்டும் புறப்பட்டேன் புறப்பாடு புலம்பல் புலம்பாத புலம்பாதீங்க புலம்பாதே புலம்புற புலம்புறியே புலர்ந்ததும் புளி புளிச்சிருக்கா
  புளிச்சிருக்கு புளிச்சிருச்சே புளிச்சுப் புளிப்பா புளுகாத புளுகாதீங்க புளுகினான் புளுகு புளுகுற புளுகுறாங்க புளுகுறான் புளுகுறேன் புளூடூத் புள்ள புள்ளைக்கு
  புள்ளைங்க புள்ளைய புழுக்கத்துக்கு புழுக்கமா புழுக்கம் புழுங்கித் புஷ் பூ பூக்கூடையில பூங்காவைச் பூசணிக்காய் பூச்சரம் பூச்செடிகளுக்குத் பூஜை பூஜைக்குத் பூட்ட
  பூட்டணும் பூட்டணும்பா பூட்டப்பட்ட பூட்டப்பட்டது பூட்டப்பட்டிருக்கு பூட்டமுடியுமா பூட்டமுடியும் பூட்டற பூட்டறாங்க பூட்டறீங்க பூட்டறேன் பூட்டறோம் பூட்டல
  பூட்டலாம் பூட்டவே பூட்டவேண்டும் பூட்டா பூட்டாம பூட்டி பூட்டிக்கிட்டு பூட்டிக்கோ பூட்டிடுச்சு பூட்டிட்டாங்க பூட்டிட்டீங்க பூட்டிட்டு பூட்டிட்டுப் பூட்டிட்டேன்
  பூட்டிட்டோம் பூட்டின பூட்டினது பூட்டினாங்க பூட்டினீங்க பூட்டினேன் பூட்டினோம் பூட்டியது பூட்டியாச்சு பூட்டியாச்சுன்னு பூட்டியிருக்கா பூட்டியிருக்காங்க
  பூட்டியிருக்காது பூட்டியிருக்கு பூட்டியிருக்கும் பூட்டியிருநதா பூட்டியிருந்தது பூட்டியிருந்ததுக்கு பூட்டியிருந்தா பூட்டியிருந்தால் பூட்டியிருந்துச்சு
  பூட்டியிருந்துச்சுன்னா பூட்டியே பூட்டிருக்கா பூட்டிருக்கு பூட்டிருந்தா பூட்டு பூட்டுகிறது பூட்டுக்கு பூட்டுசாவி பூட்டுதான் பூட்டுதான்னு பூட்டுது பூட்டும்போது
  பூட்டுற பூட்டுறாங்க பூட்டுறீங்க பூட்டுறேன் பூட்டுறோம் பூட்டுல பூட்டூ பூட்டோட பூண்டு பூரண பூரா பூராவும் பூரிக்குப் பூவும் பூவோட பெஞ்சா பெஞ்சை பெடல் பெட்டரா
  பெட்டி பெட்டிகோட் பெட்டிக்குள்ள பெட்டியா பெட்டியில பெட்டியை பெட்டியைத் பெட்டியோட பெட்ரூம் பெட்ரோலையும் பெண் பெண்கள் பெண்டிங்னு பெண்டிங்லயே பெண்ணா பெண்ணிடம்
  பெண்ணுக்கு பெண்ணும் பெண்ணை பெண்ணோட பெண்தான் பென்சில் பென்சில்ல பென்ஷன் பெயரில்லாம பெயரே பெயர் பெயர்ல பெயிண்டிங் பெயிண்ட் பெயின்ட் பெயிலானாங்க பெயிலானான்
  பெயிலானேன் பெயிலாயிட்டா பெயிலாயிட்டாங்க பெயிலாயிட்டான் பெயிலாயிட்டீங்க பெயிலாயிட்டேன் பெயிலாயிட்டோம் பெயில் பெய்த பெய்ய பெய்யலாம் பெய்யுதா பெய்யுது
  பெய்யுதுன்னு பெய்யும்னு பெய்யுற பெரிசா பெரிய பெரியதா பெரியது பெரியதுக்கு பெரியதுல பெரியப்பா பெரியப்பாதான் பெரியப்பாவுக்கு பெரியப்பாவும் பெரியப்பாவை
  பெரியப்பாவோட பெரியம்மா பெரியவங்க பெரியவங்களுக்கு பெரியவங்களைக் பெரியவனுக்கு பெரியவனோட பெரியவன் பெரியவர் பெரியவளுக்கு பெரியவள் பெரிய்ய பெருக்கலாமா பெருக்கிட்டு
  பெருச பெருசா பெருசாயிடுச்சு பெருசாயிடும் பெருசு பெரும் பெரும்பாலும் பெர்சனல் பெர்மிஷன் பெற பெறணும் பெறப்பட்டது பெறறேன் பெறல பெறு பெறுகிறேன் பெறுகிறோம் பெறுகை
  பெறுதல் பெறுநருக்கு பெறுநர் பெறும் பெறுறேன் பெறுவதற்கு பெறுவாங்க பெறுவீங்க பெறுவீர்கள் பெறுவேன் பெறுவோம் பெற்றவன் பெற்றவர் பெற்றாங்க பெற்றான் பெற்றாய்
  பெற்றார் பெற்றாள் பெற்றீங்க பெற்றீர்கள் பெற்றுக்குவாங்க பெற்றுக்கோங்க பெற்றுப் பெற்றேன் பெற்றோம் பெல் பெல்அடிக்க பெல்அடிச்சு பெல்ல பெல்லு பெல்லை பெஸ்டா
  பெஸ்ட்டா பே பேக பேகிங் பேகேஜ் பேக் பேக்கப் பேக்கப்பே பேக்கிங் பேக்கிங்குல பேக்கிங்கை பேக்கிங்கோட பேக்கின்க் பேக்கு பேக்கெட் பேக்கெட்டு பேக்கெட்டுக்குள்ள
  பேக்கெட்டுல பேக்கேஜிங் பேக்கேஜு பேக்கேஜுக்குள்ள பேக்கேஜை பேக்கேஜ் பேக்கை பேக்ரவுண்ட்ல பேக்ல பேங்குக்குப் பேங்க்ல பேச பேசக் பேசச் பேசட்டுமே பேசட்டும் பேசணுங்க
  பேசணுமா பேசணுமே பேசணும் பேசணும்னா பேசணும்னு பேசத் பேசற பேசறா பேசறாங்க பேசறான் பேசறீங்க பேசறேன் பேசறோம் பேசல பேசலா பேசலாங் பேசலாம பேசலாமுங்களா பேசலாமே பேசலாம்
  பேசலாம்ல பேசலை பேசவில்லை பேசவே பேசாத பேசாதிங்க பேசாதீஙக பேசாதீங்க பேசாதீங்கப்பா பேசாதே பேசாம பேசி பேசிக்கலாமில்ல பேசிக்கலாம் பேசிக்கிட்டிருந்தாங்க
  பேசிக்கிட்டிருந்தேன் பேசிக்கிட்டு பேசிக்கிட்டும் பேசிக்கிட்டே பேசிக்கிறாங்க பேசிக்கோங்க பேசிங்க பேசிச் பேசிட்டிருந்தேன் பேசிட்டீங்க பேசிட்டு பேசிட்டுப்
  பேசிட்டே பேசிட்டேன் பேசிட்டோம் பேசித் பேசின பேசினது பேசினதை பேசினப்போ பேசினா பேசினாங்க பேசினான் பேசினாரு பேசினார்கள் பேசினீங்க பேசினீர்கள் பேசினேன் பேசினோம்
  பேசிப் பேசியிருக்கக் பேசிருவோம் பேசு பேசுகிறான் பேசுகிறார்கள் பேசுகிறாள் பேசுகிறீர்கள் பேசுகிறேன் பேசுகிறோம் பேசுங்க பேசுங்கப்பா பேசுங்கள பேசுங்களேன்
  பேசுங்கள் பேசுங்கோ பேசுன பேசுனத பேசுனது பேசுனா பேசுனாரு பேசும்போது பேசும்போதெல்லாம் பேசுர பேசுரேன் பேசுற பேசுறதா பேசுறது பேசுறதுக்கு பேசுறதும் பேசுறதை
  பேசுறதைக் பேசுறதையும் பேசுறன் பேசுறவங்களைக் பேசுறா பேசுறாங்க பேசுறான் பேசுறாரு பேசுறீங்க பேசுறீங்களா பேசுறேன பேசுறேன் பேசுறேன்னு பேசுறோம் பேசுவாங்க பேசுவான்
  பேசுவீங்க பேசுவேன் பேசுவோமே பேசுவோம் பேசுவோம்ணே பேச்ச பேச்சு பேச்சுக்கு பேச்சும் பேச்சூ பேச்சே பேச்சை பேச்சைக் பேஞ்சிடும் பேடா பேடிஎம் பேட்சுக்கு பேட்ச்
  பேட்டரி பேட்டரியை பேட்டரில பேட்டறி பேட்டிங் பேட்டெரி பேட்ரி பேட்ஸ்மேன் பேத்தி பேனா பேபர் பேபிக்கு பேப்பரு பேப்பருக்கும் பேப்பரெல்லாம் பேப்பர் பேப்பர்ல பேமண்ட்
  பேமெண்ட பேமெண்டுக்கு பேமெண்டும் பேமெண்ட் பேமெண்ட்டா பேமெண்ட்டுக்கு பேமெண்ட்டை பேமெண்ட்டோட பேமெண்ட்தான் பேமெண்ட்ல பேமென்ட் பேய் பேரனுக்கு பேரன் பேரு பேருக்கான
  பேருக்கு பேருக்குத்தான் பேருக்குப் பேருக்கும் பேருடன் பேருந்தில் பேருந்துக்கு பேருந்துல பேருன் பேரும் பேரை பேரையும் பேரோட பேர் பேர்கிட்ட பேர்தான் பேர்ல
  பேலன்சு பேலன்ஸ் பேஷண்ட் பேஸ் பேஸ்ட் பை பைக் பைக்கை பைசா பைசாகூடத் பைத்திய பைத்தியக்காரன் பைத்தியமா பைத்தியம் பைப் பைப்புல பைய பையன பையனா பையனிடம் பையனுக்கு
  பையனும் பையனை பையனோட பையன் பையன்கள் பையன்கிட்ட பையன்தான் பையில பையிலிருந்து பையிலே பையிலேயே பையில் பையிள பையை பையைச் பையைத் பையோட பைய்யை பைலை பொங்கணும்
  பொங்கப் பொங்கலுக்கு பொங்கல் பொங்காம பொங்கி பொங்கிடுச்சுல பொங்கினதும் பொங்கும்போது பொங்குற பொங்குறதுக்குள்ள பொடி பொடியனுக்கு பொடியா பொடியும் பொட்டலத்த
  பொட்டலத்துக்கான பொட்டலத்துல பொட்டலத்தை பொட்டலத்தைக் பொட்டலத்தோட பொட்டலம பொட்டலம் பொட்டளம் பொட்டு பொட்டுக்கடலை பொண்டாட்டி பொண்டாட்டிக்கு பொண்டாட்டிதான்
  பொண்டாட்டியும் பொண்டாட்டியை பொண்டாட்டியோட பொண்ணு பொண்ணுக்காக பொண்ணுக்கான பொண்ணுக்கு பொண்ணுக்குக் பொண்ணுக்குப் பொண்ணை பொண்ணோட பொதி பொதிதான் பொதிய பொதுவா
  பொத்தானெல்லாம் பொத்தானை பொத்தான் பொத்தான்களை பொன்னிறமா பொம்மை பொம்மைகளை பொய பொயா பொய் பொய்சொல்லாத பொய்தான் பொய்ய பொய்யா பொய்யாங் பொய்யான பொய்ய் பொரிக்கிறப்ப
  பொரியல் பொருட்களை பொருட்களைச் பொருட்கள் பொருத்தமாத்தான் பொருந்தலன்னு பொருந்தலையே பொருந்துதான்னு பொருந்துமா பொருமையா பொருலை பொருல் பொருள பொருளா பொருளு
  பொருளுக்கு பொருளுக்குப் பொருளும் பொருளெல்லாம் பொருளே பொருளை பொருளைக் பொருளைத் பொருளைப் பொருளோட பொருள் பொருள்களை பொருள்தானே பொருள்ல பொருழ் பொறு பொறுக்கமுடியல
  பொறுக்கல பொறுங்க பொறுங்கண்ணே பொறுத்திருங்க பொறுத்திருந்து பொறுத்து பொறுத்துக்க பொறுத்துக்கங்க பொறுத்துக்கடா பொறுத்துக்கணும் பொறுத்துக்கோ பொறுத்துக்கோங்க
  பொறுப்பா பொறுப்பாக்கிப் பொறுப்பில்லாத பொறுப்பில்லாம பொறுப்பு பொறுப்புனு பொறுப்பேற்க பொறுப்பேற்கப் பொறுப்பை பொறுப்பைத் பொறுமை பொறுமைக்கு பொறுமைக்கும் பொறுமையா
  பொறுமையில்ல பொறுமையில்லை பொறுமையே பொறுமையை பொறுமையைச் பொறுமையையும் பொளக்குது பொழுதுபோக்குக்காகவா பொழுதுல பொழுதே போ போக போகக்கூடாதுன்னு போகச் போகட்டும் போகணா
  போகணுமா போகணும் போகணும்னா போகணும்னு போகனும் போகப் போகப்போகிறான் போகப்போகிறீர்கள் போகப்போகிறேன் போகப்போகிறோம் போகப்போற போகப்போறா போகப்போறாங்க போகப்போறான்
  போகப்போறீங்க போகப்போறேன் போகப்போறோம் போகமாட்டேன் போகமுடியுமா போகமுடியும் போகம் போகல போகலா போகலாம போகலாமா போகலாமான்னு போகலாம் போகலாம்னு போகலை போகலையா போகலையே
  போகவ போகவில்லை போகவே போகாத போகாதிங்க போகாதீங் போகாதீங்க போகாதே போகாம போகிறான் போகிறாய் போகிறார்கள் போகிறாள் போகிறீங்களா போகிறீர்கள் போகிறேன் போகிறோம் போகுத
  போகுதா போகுது போகுமா போகும் போகும்ங்க போகும்போது போக்கணும் போக்கலாம் போக்கிரி போக்கு போக்குது போக்கும் போக்குவரத்து போக்குவரத்துல போஙக போங்க போங்கடா போங்கடி
  போங்கண்ணே போங்கன்னு போங்கப்பா போங்கம்மா போங்கய்யா போங்களேன் போங்கோ போச்ச போச்சு போச்சுங்க போச்சுன்னா போச்சுன்னு போச்சுப்பா போச்சோ போட போடக் போடச் போடட
  போடட்டுமா போடணுமா போடணும் போடணும்னா போடணும்னு போடனும் போடப் போடமாட்டாங்க போடமாட்டான் போடமாட்டேன் போடற போடறது போடறதுக்கு போடறதை போடறாங்க போடறான் போடறியா
  போடறேன் போடறோம் போடல போடலன்னு போடலப்பா போடலாமா போடலாம் போடலை போடலையே போடவா போடவில்லை போடவே போடா போடாச்சு போடாதிங்க போடாதீங் போடாதீங்க போடாதே போடாம போடாமலே
  போடாமல் போடாமே போடு போடுகிற போடுகிறான் போடுகிறாயா போடுகிறார் போடுகிறீர்கள் போடுகிறேன் போடுங் போடுங்க போடுங்கள போடுங்களேன் போடுங்கள் போடுங்கோ போடுத போடுதா
  போடுதாம் போடுது போடுதூ போடும்போது போடுற போடுறத போடுறது போடுறதுக்கு போடுறதுல போடுறதை போடுறா போடுறாங்க போடுறாங்கன்னு போடுறான் போடுறியா போடுறீங்க போடுறீங்களா
  போடுறீங்களே போடுறேன் போடுறேன்னு போடுறோம் போடுவா போடுவாங்க போடுவான் போடுவார் போடுவாளே போடுவாள் போடுவீங்க போடுவீங்களா போடுவீர்கள் போடுவேண் போடுவேன போடுவேன்
  போடுவோமா போடுவோம் போடேன் போட்ட போட்டத போட்டது போட்டதுக்கும் போட்டதுதான் போட்டதும் போட்டதெல்லாம் போட்டதை போட்டன் போட்டபடி போட்டப்போ போட்டவங்க போட்டவங்ககிட்ட
  போட்டா போட்டாங் போட்டாங்க போட்டாங்கன்னே போட்டாசு போட்டாச்ச போட்டாச்சா போட்டாச்சு போட்டாச்சுன்னு போட்டான் போட்டார் போட்டாலும் போட்டாள் போட்டி போட்டிட்டு
  போட்டியாளரோட போட்டியே போட்டிருக்க போட்டிருக்கற போட்டிருக்கலாமே போட்டிருக்காங்க போட்டிருக்காங்களா போட்டிருக்காங்களான்னு போட்டிருக்கான் போட்டிருக்கான்க
  போட்டிருக்காரு போட்டிருக்கிங்க போட்டிருக்கியா போட்டிருக்கிற போட்டிருக்கிறதை போட்டிருக்கீங்க போட்டிருக்கீங்களா போட்டிருக்கீர்கள் போட்டிருக்கு போட்டிருக்கே
  போட்டிருக்கேன் போட்டிருந்தா போட்டிருந்தாங்க போட்டிருந்தீங்களே போட்டிருந்துச்சு போட்டிருந்தேன் போட்டிருந்தோம் போட்டீங்க போட்டீங்கன்னா போட்டீங்களா போட்டீங்களே
  போட்டீர்கள் போட்டு போட்டுக் போட்டுக்கங்க போட்டுக்கட்டும் போட்டுக்கணும் போட்டுக்கறேன் போட்டுக்கலாம் போட்டுக்கிட்டிருந்தேன் போட்டுக்கிட்டு போட்டுக்கிட்டே
  போட்டுக்கிட்டேன் போட்டுக்குவான் போட்டுக்கோ போட்டுக்கோங்க போட்டுடு போட்டுடுங்க போட்டுடுவேன் போட்டுட்ட போட்டுட்டன் போட்டுட்டா போட்டுட்டாங்க போட்டுட்டான்
  போட்டுட்டாரே போட்டுட்டார் போட்டுட்டியா போட்டுட்டீங்க போட்டுட்டீங்கன்னு போட்டுட்டீங்களான்னு போட்டுட்டு போட்டுட்டுப் போட்டுட்டே போட்டுட்டேன போட்டுட்டேனே
  போட்டுட்டேன் போட்டுட்டோம் போட்டுட்டோம்னு போட்டுத் போட்டுப் போட்டும் போட்டுருக்காங்க போட்டுருக்கீங்க போட்டுருக்கேன் போட்டுருங்க போட்டுருங்கண்ணே போட்டுருங்களேன்
  போட்டுருவேன் போட்டுவிடு போட்டுவிடுங்களேன் போட்டுவிட்டா போட்டூ போட்டேண் போட்டேன போட்டேனா போட்டேன் போட்டோ போட்டோம் போட்டோல போட்டோவுக்கு போட்டோவுல போட்டோவை
  போட்டோவையும் போட்டோஸ் போட்ட்ட போட்றது போட்றா போண போண் போதல போதாத போதாதா போதாது போதாதுங்க போதாதுன்னு போது போதுங்க போதும போதுமா போதுமாச்சு போதுமான போதும்
  போதும்டா போதும்டி போதும்னு போதும்பா போதும்மா போதூம் போன போனதம் போனதா போனதால போனது போனதுக்கான போனதுக்கு போனதுங்க போனதுன்னு போனதும போனதும் போனதே போனபிறகு போனபோ
  போனபோது போனப்ப போனப்போ போனய் போனல போனா போனாங்க போனாங்களா போனான் போனாரு போனார் போனார்கள் போனாலும் போனாள் போனியா போனில் போனீங்க போனீங்களா போனீங்களோன்னு
  போனீர்கள் போனு போனுக்கு போனுல போனெ போனே போனேங்க போனேண் போனேன போனேன் போனை போனைப் போனோம் போன் போன்க போன்பே போன்ற போன்ல போய போயி போயிடணும் போயிடலாமா போயிடலாமே
  போயிடலாம் போயிடலியே போயிடாதீங்க போயிடு போயிடுங்க போயிடுங்கள் போயிடுங்கோ போயிடுச்சான்னு போயிடுச்சி போயிடுச்சு போயிடுச்சுன்னா போயிடுச்சுன்னு போயிடுது
  போயிடுதுங்க போயிடும் போயிடுவ போயிடுவன் போயிடுவா போயிடுவாங்க போயிடுவான் போயிடுவேண் போயிடுவேன் போயிடுவோமா போயிடுவோம் போயிட்டன் போயிட்டா போயிட்டாங்க
  போயிட்டாங்களா போயிட்டான் போயிட்டாராம் போயிட்டாரு போயிட்டார்னு போயிட்டியா போயிட்டிருக்குன்னு போயிட்டிருந்தேன் போயிட்டீங்க போயிட்டீங்களா போயிட்டீங்களே
  போயிட்டீங்களோ போயிட்டீர்கள் போயிட்டு போயிட்டேன போயிட்டேன் போயிட்டோம் போயிட்லாம் போயியா போயிரலாம் போயிரு போயிருகு போயிருக்க போயிருக்கலாமே போயிருக்கலாம்
  போயிருக்கலாம்னு போயிருக்கா போயிருக்காங்க போயிருக்கான் போயிருக்காரு போயிருக்கியா போயிருக்கீங்க போயிருக்கீங்களா போயிருக்கு போயிருக்குமோ போயிருக்கும்
  போயிருக்கேன் போயிருக்கோம் போயிருங்க போயிருங்களேன் போயிருச்சு போயிருச்சுக்கா போயிருச்சுங்க போயிருச்சே போயிருது போயிருந்த போயிருந்ததால்தான் போயிருந்தன்
  போயிருந்தப்ப போயிருந்தாங்க போயிருந்தேன போயிருந்தேன் போயிருந்தோமுங்க போயிருந்தோம் போயிருந்நேன் போயிருப்பா போயிருப்பாங்க போயிருப்பான் போயிருப்பார் போயிருப்பீங்க
  போயிருப்பேன் போயிருப்போம் போயிரும் போயிருவன்னு போயிருவேன் போயிருவேன்னு போயேன் போய் போய்கிட்டே போய்க்கலாம் போய்க்கிட்டிருக்கு போய்க்கிட்டே போய்ச் போய்டு
  போய்டுங்க போய்டுச்சு போய்டுவேன் போய்ட்ட போய்ட்டா போய்ட்டாங்க போய்ட்டான் போய்ட்டீங்க போய்ட்டீங்களா போய்ட்டு போய்ட்டேன் போய்ட்டோம் போய்யா போய்விடலாம்
  போய்விட்டது போர போரடிக்குது போரடிச்சு போரது போரு போருள் போரேன் போரோம போர்டல்ல போர்டுல போர்ட்டுக்குள்ள போர்ட்டுல போர்ட்ல போர்த்திக்கோங்க போர்த்தித்
  போர்த்திவிட்டியா போர்வை போர்வைய போர்வையை போர்ஷன்ல போற போறச்சே போறத போறதில்ல போறது போறதுகு போறதுக்க போறதுக்கு போறதுக்குள்ள போறதுதானே போறதுன்னா போறதை போறதைத்
  போறதையும் போறன் போறப்ப போறப்போ போறா போறாங்க போறாங்களா போறாங்களாம் போறானா போறான் போறாளா போறிங்க போறியா போறீங போறீங்க போறீங்களா போறீர்கள் போறேன போறேனா போறேனுங்க
  போறேன் போறேன்பா போறோமா போறோம் போல போலங்க போலயே போலவே போலாமா போலி போலின்னு போலியா போலியான போலிருக்கு போலிருக்கே போலும் போள் போவ போவது போவா போவாங்க போவான்
  போவாராம் போவார்கள் போவாள் போவீங்க போவீர்கள் போவேன் போவோமா போவோம் போஸ்டர் போஸ்ட்ல பௌலிங் ப்பா ப்ராசஸிங் ப்ராசஸ் ப்ராசஸ்னு ப்ராஜெக்டோட ப்ராஜெக்ட்
  ப்ராஜெக்ட்டுக்கு ப்ராடக்ட் ப்ராப்ளம் ப்ரீபெய்ட் ப்ரீயா ப்ரூஃப் ப்ரேக் ப்ரொஃபைல் ப்ரோ ப்ரோமோ ப்ரோமோஷனையும் ப்லீஸ் ப்ளக் ப்ளம்பர் ப்ளவுஸ் ப்ளாக் ப்ளாக்லிஸ்ட்
  ப்ளாக்லிஸ்ட்ல ப்ளீசு ப்ளீஸு ப்ளீஸ் ப்ளீஸ்ங்க ப்ளே ப்ளேயர் மகனா மகனிடம் மகனுக்கு மகனும் மகனை மகனோட மகன் மகன்கள் மகன்தான் மகளா மகளிடம் மகளுக்கு மகளும் மகளை
  மகளோட மகள் மகள்கள் மகள்தான் மகிழ்ச்சியும் மக்கர் மக்களுக்கு மக்களும் மக்களை மக்களோட மக்கள் மக்கா மங்கலான மங்களகரமா மங்குது மசாலா மசிச்சு மச்சான் மச்சி மச்சி்
  மச்சீ மடடும் மடிக்காம மடிச்சு மடையன் மடையா மட்டமா மட்டம் மட்டும மட்டுமல்ல மட்டுமா மட்டுமே மட்டும் மட்டும்தானா மட்டும்தான் மணக்குது மணக்கும் மணமக்களை மணமக்கள்
  மணிகுள் மணிகுள்ள மணிக்க மணிக்கணக்கா மணிக்கப்புறம் மணிக்கி மணிக்கு மணிக்குத்தான் மணிக்குப் மணிக்குப்ப மணிக்குமணி மணிக்குல்ல மணிக்குள் மணிக்குள்ள மணிக்குள்ளே
  மணிக்கூ மணிநேரத்துக்கு மணிநேரம் மணியடிக்குது மணியிலிருந்து மணியில் மணியை மணில மணிவரை மணைவி மண்டப மண்டபத்துக்கு மண்டபத்துல மண்டே மண்டை மண்டைகாயுது
  மண்டையக்குடையாத மண்டையப் மண்டையில மண்டையைப் மண்டைவலி மண்ணு மண்ணுல மண்னிப்பு மதிக்க மதிங்க மதிச்சு மதிப்பு மதிப்புக் மதிப்பும் மதிப்பெண் மதிய மதியச் மதியத்
  மதியத்திற்கு மதியத்திலே மதியத்திலேயே மதியத்தில் மதியத்தில்தான் மதியத்துகு மதியத்துக்க மதியத்துக்கு மதியத்துக்குப் மதியத்துக்குள் மதியத்துல மதியநேரம் மதியம
  மதியமே மதியம் மதியான மதியானத்துல மதியானம் மதிய்ய மதீய மதீயம் மத்த மத்தது மத்ததெல்லாம் மத்தவங்க மத்தியான மத்தியானம் மந்தம் மந்தாரமுமா மனச மனசார
  மனசில்லாட்டியும் மனசில்லை மனசு மனசுக்கு மனசுக்குள்ள மனசுக்கே மனசுமாறி மனசும் மனசுல மனசுலயே மனசுவெறுத்து மனசே மனசைக் மனசையே மனசோட மனநிலை மனப்பூர்வமா
  மனப்பூர்வமான மனவி மனஸு மனிக்கு மனிக்குப் மனிக்குள் மனிக்குள்ள மனித மனிதிதான் மனுஷங்க மனுஷங்ககிட்ட மனுஷங்கதான் மனுஷங்களுக்கு மனுஷங்களை மனுஷங்கூட மனுஷனுக்கு
  மனுஷனை மனுஷனோட மனுஷன் மனுஷன்கிட்ட மனைக்குப் மனைவி மனைவிகள் மனைவிக்கு மனைவிதான் மனைவிய மனைவியா மனைவியால மனைவியிடம் மனைவியும் மனைவியை மனைவியோட மனைவீ
  மன்னிக்கணுங்க மன்னிக்கணும் மன்னிக்கவும் மன்னிச்சிகோங்க மன்னிச்சிடு மன்னிச்சிடுங்க மன்னிச்சிருங்க மன்னிச்சு மன்னிச்சுகோங்க மன்னிச்சுக்கங்க மன்னிச்சுக்கோ
  மன்னிச்சுக்கோங் மன்னிச்சுக்கோங்க மன்னிச்சுங்க மன்னிச்சுரு மன்னிபு மன்னிப்பாவது மன்னிப்பு மன்னிப்புக் மன்னிப்பும் மன்னிப்பெல்லாம் மன்னியுங்கள் மன்னீப்பு
  மப்பும் மயக்கமே மயக்கம் மயக்குதுங்க மயங்க மயோ மயோனெய்ஸ் மர மரத்துக்கு மரத்துக்குப் மரந்துட்டேன் மரியாதை மரியாதையா மரியாதையும் மருத்துவமனை மருத்துவமனைக்கு
  மருத்துவமனையிலிருந்து மருத்துவமனையில் மருத்துவரிடம் மருத்துவருக்கு மருத்துவரை மருந்த மருந்து மருந்துக் மருந்துக்கு மருந்துப் மருந்தூ மருந்தெல்லாம் மருந்தை
  மருபடி மருமக மருமகனுக்கு மருமகளை மர்மம் மறக்கல மறக்கலை மறக்கவில்லை மறக்கவே மறக்காதீங்க மறக்காதே மறக்காம மறக்காம் மறக்கிறா மறக்கிறாங்க மறக்கிறான் மறக்கிறீங்க
  மறக்கிறேன் மறக்கிறோம் மறதியில மறந்ததால மறந்தான் மறந்தார்கள் மறந்தாள் மறந்திடாதீங்க மறந்திட்டேன் மறந்தீர்கள் மறந்து மறந்துடாதிங்க மறந்துடாதீங்க
  மறந்துடாதீங்கன்னு மறந்துடாதே மறந்துடாம மறந்துடு மறந்துடுச்சு மறந்துடுவான் மறந்துடுவீங்க மறந்துட்டன் மறந்துட்டா மறந்துட்டாங்க மறந்துட்டான் மறந்துட்டியா
  மறந்துட்டீங்க மறந்துட்டீங்களா மறந்துட்டு மறந்துட்டே மறந்துட்டேண் மறந்துட்டேனே மறந்துட்டேனோன்னு மறந்துட்டேன் மறந்துட்டேன்னு மறந்துட்டோம் மறந்துபோச்சு
  மறந்துபோச்சே மறந்துபோயிட்டாங்க மறந்துபோயிட்டான் மறந்துபோயிட்டேன் மறந்துபோயிட்டோம் மறந்துபோய் மறந்துராதீங்க மறந்துறாதீங்க மறந்தே மறந்தேன் மறந்தோம் மறு மறுக்க
  மறுக்கணும் மறுக்கனும் மறுக்கப்பட்டது மறுக்கமாட்டாங்க மறுக்கமாட்டேன் மறுக்கல மறுக்கலை மறுக்கவில்லை மறுக்கா மறுக்காட்டி மறுக்காதீங்க மறுக்கிறீர்கள் மறுக்கிறேங்க
  மறுக்கிறேன் மறுக்குறாங்க மறுக்குறீங்க மறுக்குறேன் மறுக்குறோம் மறுத்தா மறுத்தாங்க மறுத்தான் மறுத்தார்கள் மறுத்தீங்க மறுத்தீர்கள் மறுத்து மறுத்துட்டா
  மறுத்துட்டாங்க மறுத்துட்டேன் மறுத்தேன் மறுத்தோம் மறுநால மறுநாளைக்கு மறுநாள் மறுபடி மறுபடியும் மறுபடீயும் மறுபதி மறுபேச்சு மறுப்பாங்க மறுப்பீங்க மறுப்பேன்
  மறுப்போம் மறைக்காத மறைச்சிட்டாங்க மறைச்சுவை மறையறதுக்கு மறையவே மறையுது மற்ற மற்றது மற்றவங்க மற்றவர் மற்றவர்கள் மற்றும் மற்றொன்று மற்றொன்றும் மலர்ந்தது மலிவா
  மலிவாக் மலிவானது மலிவு மலிவுக்கு மலிவுல மலைப்பாதையில மலையில மளிகை மளை மழுங்கிடுச்சு மழுப்ப மழுப்பாதீங்க மழுப்புறீங்க மழே மழை மழைக்கு மழைக்குப் மழைத்தண்ணி
  மழைத்துளி மழைநீர் மழையா மழையால மழையில மழையிலே மழைல மா மாசக் மாசத்துக்கு மாசத்துல மாசந்தோறும் மாசமா மாசம் மாடலை மாடல் மாடி மாடிக்கிட்ட மாடிக்கு மாடிக்குக்
  மாடிக்குப் மாடிக்குள்ள மாடித்தளம் மாடிப்படி மாடிப்படிக்கு மாடிப்படிக்குக் மாடிப்படியில மாடிப்படியிலிருந்து மாடிப்படியில் மாடிப்படில மாடியா மாடியில
  மாடியிலிருந்த மாடியிலிருந்து மாடியிலே மாடியில் மாடியில்தான் மாடியோட மாடில மாடிவரை மாடு மாடேங்குது மாட்ட மாட்டவே மாட்டாங் மாட்டாங்க மாட்டாங்கங்க மாட்டாங்கன்னு
  மாட்டான் மாட்டான்க மாட்டாரு மாட்டார் மாட்டிகிட்டேன் மாட்டிக்க மாட்டிக்கணும் மாட்டிக்கற மாட்டிக்கறாங்க மாட்டிக்கறீங்க மாட்டிக்கறேன் மாட்டிக்கறோம் மாட்டிக்கலாம்
  மாட்டிக்காதே மாட்டிக்கிச்சு மாட்டிக்கிடுச்சு மாட்டிக்கிட்ட மாட்டிக்கிட்டது மாட்டிக்கிட்டதே மாட்டிக்கிட்டன் மாட்டிக்கிட்டா மாட்டிக்கிட்டாங்க மாட்டிக்கிட்டீங்க
  மாட்டிக்கிட்டீங்களா மாட்டிக்கிட்டு மாட்டிக்கிட்டேன மாட்டிக்கிட்டேன் மாட்டிக்கிட்டோம் மாட்டிக்கியிருக்கு மாட்டிக்கிருக்கு மாட்டிக்கிற மாட்டிக்கிறது
  மாட்டிக்கிறாங்க மாட்டிக்கிறீங்க மாட்டிக்கிறேன் மாட்டிக்கிறோம் மாட்டிக்குது மாட்டிக்குற மாட்டிக்குறாங்க மாட்டிக்குறீங்க மாட்டிக்குறேன் மாட்டிக்குறோம்
  மாட்டிக்குவேனோன்னு மாட்டிக்குவோமோன்னு மாட்டிட்டு மாட்டிட்டேன் மாட்டினா மாட்டிப் மாட்டியா மாட்டிருக்கு மாட்டீங்களா மாட்டுக்கார மாட்டுக்கு மாட்டுங்க
  மாட்டுறதுக்கு மாட்டேங்கறாங்க மாட்டேங்கிறாங்க மாட்டேங்கிறாரு மாட்டேங்கிறீங்க மாட்டேங்குத மாட்டேங்குதா மாட்டேங்குது மாட்டேங்குதூ மாட்டேங்குதே மாட்டேங்குறான்
  மாட்டேண் மாட்டேன மாட்டேனே மாட்டேன் மாட்டேன்னு மாட்டேன்யா மாட்டோம் மாட்றேன் மாதத்தில் மாதத்துக்கு மாதத்துக்குப் மாதத்துல மாதந்தோறும் மாதம் மாதம்தோறும் மாதி
  மாதிரி மாதிரியா மாதிரியும் மாதிரியே மாதிரீ மாதிறி மாத்த மாத்தச் மாத்தணுமா மாத்தணுமான்னு மாத்தணும் மாத்தணும்னா மாத்தணும்னு மாத்தணும்பா மாத்தனும் மாத்தமாட்டேன்
  மாத்தறேன் மாத்தல மாத்தலாமா மாத்தலாம் மாத்தலை மாத்தாதீ மாத்தாதீங்க மாத்தாம மாத்தி மாத்திக் மாத்திக்க மாத்திக்கணும் மாத்திக்கணும்னா மாத்திக்கலாமா
  மாத்திக்கலாம்னு மாத்திக்கிட்டேன் மாத்திக்கிறேன் மாத்திக்கோ மாத்திக்கோங்க மாத்திச் மாத்திடுங்க மாத்திடுச்சு மாத்திட்டாங்க மாத்திட்டாங்களாம் மாத்திட்டாரு
  மாத்திட்டீங்க மாத்திட்டீங்களா மாத்திட்டு மாத்திட்டேன் மாத்திட்டோம் மாத்தித் மாத்தினாங்க மாத்தினான் மாத்தினீங்க மாத்தினேன் மாத்தினோம் மாத்திப் மாத்தியாச்சா
  மாத்தியாச்சு மாத்தியாச்சுதா மாத்தியும் மாத்திரம் மாத்திரய் மாத்திரி மாத்திருங்க மாத்திரை மாத்திரையை மாத்திவிடுங்க மாத்தீ மாத்து மாத்துங்க மாத்துனாத்தான்
  மாத்துனேன் மாத்துனோம் மாத்துற மாத்துறப்ப மாத்துறப்போ மாத்துறீங்க மாத்துறேன் மாத்துறோம் மாத்துவேன் மாத்துவோம் மாத்ரை மாப்பிள்ளை மாப்ள மாம மாமா மாமாக்கள்
  மாமாங்க மாமாதான் மாமாவிடம் மாமாவுக்கு மாமாவும் மாமாவை மாமாவோட மாமி மாமிக்கு மாமிதான் மாமியார் மாமியும் மாமியை மாமியோட மாரி மாரிடுச்சு மாரீ மார்க்கெட்
  மார்க்கெட்டிங் மார்க்கெட்டிலிருந்து மார்க்கெட்டில் மார்க்கெட்டுக்கு மார்க்கெட்டுக்குக் மார்க்கெட்டை மார்க்கெட்ல மார்க்ஸ் மார்னிங் மாற மாறணும்னா மாறப் மாறல
  மாறாது மாறாம மாறி மாறிக்கிட்டே மாறிச்சு மாறிடுசு மாறிடுச்ச மாறிடுச்சு மாறிடுச்சுங்க மாறிடுச்சும்மா மாறிடும் மாறிடும்போல மாறிட்டேன் மாறினதால மாறினா மாறிப்
  மாறிப்போச்சா மாறிப்போச்சு மாறிப்போச்சுங்க மாறிப்போச்சே மாறியதா மாறியதுன்னு மாறியாச்சுங்க மாறியிருக்கலாம் மாறியிருக்கா மாறியிருக்கு மாறியிருக்குதா
  மாறியிருக்கும் மாறிருக்கு மாறிருச்சு மாறீ மாறுச்சு மாறுச்சுன்னு மாறுதலா மாறுது மாறுமாம் மாறும் மாறும்போது மாற்ற மாற்றச் மாற்றணும் மாற்றத்துக்கு மாற்றமும்
  மாற்றம் மாற்றம்னு மாற்றவில்லை மாற்றவும் மாற்றாதீ மாற்றாம மாற்றி மாற்றிக் மாற்றிக்கணும் மாற்றிக்கனும் மாற்றிக்கறேன் மாற்றிக்கலாமா மாற்றிக்கலாம்
  மாற்றிக்கிட்டாங்க மாற்றிக்கிட்டீங்க மாற்றிக்கிட்டேன் மாற்றிக்கிட்டோம் மாற்றிக்குவேன் மாற்றிக்கொடு மாற்றிக்கொடுங்க மாற்றிக்கொடுத்துட்டேன் மாற்றிக்கொடுத்தேன்
  மாற்றிக்கொள்ளுங்கள் மாற்றிக்கோ மாற்றிக்கோங்க மாற்றிச் மாற்றிடலாம் மாற்றிட்டாங்க மாற்றிட்டீங்களா மாற்றிட்டு மாற்றிட்டேன் மாற்றித் மாற்றின மாற்றினா மாற்றினேன்
  மாற்றிப் மாற்றிவிட்டேன் மாற்றீ மாற்று மாற்றுகிறேன் மாற்றுங்க மாற்றுங்கள் மாற்றுறது மாற்றுவேன் மால மாலே மாலை மாலைக்கி மாலைக்கு மாலைக்குத்தான் மாலைக்குள்ள
  மாலைதான் மாலைநேரம் மாலையில மாலையிலிருந்து மாலையிலே மாலையில் மாலையில்தான் மாலையை மாலையைக் மாலைல மாளை மாவு மாவுல மாஸா மாஸ் மிகவும் மிக்க மிக்கநன்றி மிக்சர்
  மிக்சி மிக்சியை மிக்சியைச் மிக்ஸி மிச் மிச்ச மிச்சக் மிச்சம மிச்சமிருக்கலாம் மிச்சமிருக்கு மிச்சம் மிச்டு மிஞ்சியிருக்கா மிஞ்சியிருக்கு மிட்டிங் மிதி மினி
  மினிட்ஸ் மினுக்குது மின்சார மின்சாரக் மின்சாரம் மின்சாராம் மின்சாறம் மின்னி மின்னிக்கிட்டே மின்விசிறி மின்விசிறியில மின்விசிறியை மின்விளக்கை மின்வெட்டு
  மியூசிக் மியூட் மியூட்டுபண்ணு மியூட்ல மிரட்டாதீங்க மிரட்டிச்சு மிரட்டுறாங்க மிளகாயே மிளகாயை மிளகாய் மிளகாய்த்தூள் மிளகாய்ப் மிளகு மிஷினைக் மிஷின் மிஷின்ல மிஸ்
  மிஸ்டு மிஸ்டுகால் மிஸ்டேக் மிஸ்ட் மிஸ்ட்கால் மிஸ்ட்டு மிஸ்ஸான மிஸ்ஸாயிடுச்சு மிஸ்ஸிங் மிஸ்ஸு மீடிங் மீடியால மீட்க மீட்டர் மீட்டாங்க மீட்டிங் மீட்டிங்கால
  மீட்டிங்கிலிருந்து மீட்டிங்கில் மீட்டிங்குக்கு மீட்டிங்குல மீட்டிங்கை மீட்டிங்க்ல மீட்டிங்தான் மீட்டிங்ல மீட்டிங்லயே மீட்டுத் மீட்டேன் மீட்டோம் மீண்டும
  மீண்டுமொருக்கா மீண்டும் மீதத்துக்கு மீதத்துல மீதத்தையும் மீதமா மீதமுள்ள மீதம் மீதம்தான் மீதி மீதிப மீதிப் மீதிய மீதியை மீதியைக் மீதியைத் மீதியைப் மீதீப்
  மீந்திருக்கு மீன்டும மீன்டும் மீறி முகத்துக்கு முகத்துல முகத்துலயும் முகத்துலயே முகத்தோட முகப்பு முகமெல்லாம் முகம் முகவரி முகவரின்னு முகவரியில முகவரியை
  முகவரியைக் முகவறி முகவாரி முகூர்த்த முகூர்த்தத்துக்கு முக்கால் முக்கியமா முக்கியமான முக்கியம் முச்சு முடங்கிருச்சுங்க முடங்கும்னு முடி முடிக முடிகிறது
  முடிகிறாங்க முடிகிறான் முடிகிறார்கள் முடிகிறாள் முடிகிறேன் முடிகிறோம் முடிக்க முடிக்கட்டும் முடிக்கணும் முடிக்கணும்னு முடிக்கணும்ல முடிக்கப்பட்டது
  முடிக்கறதுக்குள்ள முடிக்கல முடிக்கலன்னு முடிக்கலாம் முடிக்காதீங்க முடிக்காதே முடிக்காம முடிக்கிற முடிக்கிறதுக்குள்ள முடிக்கிறாங்க முடிக்கிறான் முடிக்கிறீங்க
  முடிக்கிறேன் முடிக்கிறோம் முடிங்க முடிங்கோ முடிச்ச முடிச்சதா முடிச்சதும் முடிச்சவங்க முடிச்சா முடிச்சாங்க முடிச்சாச்சு முடிச்சாச்சுன்னா முடிச்சாச்சுன்னு
  முடிச்சான் முடிச்சிடணும் முடிச்சிடலாம் முடிச்சிடுங்க முடிச்சிடுறேன் முடிச்சிடுவேன் முடிச்சிடுவோமே முடிச்சிட்டா முடிச்சிட்டாங்க முடிச்சிட்டான் முடிச்சிட்டு
  முடிச்சிட்டேன் முடிச்சிட்டோம் முடிச்சிரலாம் முடிச்சிருக்க முடிச்சிருக்கு முடிச்சிருங்க முடிச்சீங்க முடிச்சீங்களா முடிச்சு முடிச்சுக் முடிச்சுக்கங்க
  முடிச்சுக்கலாம் முடிச்சுக்குங்க முடிச்சுக்கோங்க முடிச்சுடலாம்னு முடிச்சுடுங்க முடிச்சுடுவேன் முடிச்சுட்டா முடிச்சுட்டாங்க முடிச்சுட்டான் முடிச்சுட்டீங்க
  முடிச்சுட்டு முடிச்சுட்டுப் முடிச்சுட்டேன் முடிச்சுட்டோம் முடிச்சுப்பாரு முடிச்சுப்புட்டாங்களே முடிச்சுருவோம் முடிச்சேன் முடிச்சோம் முடிஞ்ச முடிஞ்சதா
  முடிஞ்சதாம் முடிஞ்சதால முடிஞ்சது முடிஞ்சதுக்கப்புறம்தான் முடிஞ்சதுக்கான முடிஞ்சதுன்னா முடிஞ்சதுன்னு முடிஞ்சதும் முடிஞ்சப்புறம் முடிஞ்சவுடனே முடிஞ்சா முடிஞ்சாஂ
  முடிஞ்சாகணும் முடிஞ்சாங்க முடிஞ்சாச்சா முடிஞ்சான் முடிஞ்சாலும் முடிஞ்சிடுச்சா முடிஞ்சிடுச்சு முடிஞ்சிடுச்சுன்னு முடிஞ்சிடும் முடிஞ்சிடும்னு முடிஞ்சிட்டேன்
  முடிஞ்சியா முடிஞ்சிருக்கு முடிஞ்சிருச்சு முடிஞ்சீங்க முடிஞ்சு முடிஞ்சுச்சு முடிஞ்சுடுச்சு முடிஞ்சுதா முடிஞ்சுது முடிஞ்சுதுல்ல முடிஞ்சுபோச்சு முடிஞ்சும்
  முடிஞ்சுரும் முடிஞ்சேன் முடிஞ்சோம் முடித்தான் முடித்தார்கள் முடித்தாள் முடித்துவிட்டான் முடித்துவிட்டார்கள் முடித்துவிட்டாள் முடித்துவிட்டேன் முடித்துவிட்டோம்
  முடித்தேன் முடித்தோம் முடிந்தது முடிந்தாங்க முடிந்தான் முடிந்தார்கள் முடிந்தாள் முடிந்திருக்கிறது முடிந்திருக்கு முடிந்திருக்கும் முடிந்திருக்கேன்
  முடிந்திருக்கோம் முடிந்து முடிந்துவிட்டது முடிந்தேன் முடிந்தோம் முடிப்பாங்க முடிப்பான் முடிப்பீங்க முடிப்பேன் முடிப்போம் முடிய முடியக்கூடியது முடியக்கூடும்
  முடியட்டும் முடியணுமா முடியணும் முடியணும்தான் முடியணும்னா முடியணும்னு முடியப் முடியற முடியல முடியலங்க முடியலடா முடியலண்ணே முடியலனா முடியலன்னா முடியலன்னாலும்
  முடியலன்னு முடியலப்பா முடியலாம் முடியலே முடியலேன்னா முடியலை முடியலைங்க முடியலைனா முடியலைன்னா முடியலைன்னு முடியலையா முடியலையே முடியல்ல முடியள் முடியவில்லை
  முடியவேணுமா முடியவேணும் முடியவேணும்னு முடியவேண்டும் முடியாட்டி முடியாத முடியாதது முடியாதா முடியாதாம் முடியாதில்லையா முடியாது முடியாதுங் முடியாதுங்க
  முடியாதுங்களா முடியாதுங்கோ முடியாதுதான் முடியாதுனா முடியாதுனு முடியாதுன்ன முடியாதுன்னா முடியாதுன்னு முடியாதுப்பா முடியாதுய்யா முடியாதுல்ல முடியாதென்று
  முடியாதே முடியாத் முடியாம முடியாமப் முடியாமல் முடியாமே முடியாமை முடியிற முடியுங்க முடியுங்கள முடியுங்களா முடியுதா முடியுது முடியும முடியுமா முடியுமாக்கும்
  முடியுமாங்க முடியுமாம் முடியுமா்னு முடியுமின்னா முடியுமில்ல முடியுமுனு முடியுமே முடியுமோ முடியும் முடியும்தான் முடியும்ன முடியும்னா முடியும்னாலும் முடியும்னு
  முடியும்ன்னு முடியுறது முடியுறா முடியுறாங்க முடியுறான் முடியுறேன் முடியுறோம் முடியூம் முடிவா முடிவாகட்டும் முடிவு முடிவுக்கு முடிவுக்கே முடிவுதானே முடிவுனு
  முடிவுன்னு முடிவுல முடிவெடுக்காம முடிவெடுங்க முடிவெடுத்தா முடிவை முடிவ் முட்டாளா முட்டாளாக்காதீங்க முட்டாள் முட்டாள்தனம் முட்டி முட்டை முட்டையும் முட்டையை
  முணுமுணுக்குற முதல முதலா முதலாக முதலாம் முதலாளி முதலாவதா முதலாவதாக முதலாவது முதலில முதலில் முதலுக்கு முதலையும் முதலோட முதல் முதல்ல முதல்லே முதள் முதுகு முந்த
  முந்தாநாள் முந்தி முந்தின முந்தியே முந்திரி முன முனாடி முனாடியே முன் முன்கதவு முன்கூட்டியே முன்ன முன்னதாக முன்னமே முன்னாடி முன்னாடிய முன்னாடியே முன்னாடியைவிட
  முன்னாடீ முன்னால முன்னாலயே முன்னாலேயே முன்னூத்தி முன்னூறு முன்னே முன்னேறுங்க முன்னேற்றம் முன்னோட்டத்துல முன்பக்கம் முன்பணம் முன்பதிவு முன்பு முன்பே முன்வாசல்
  முப்பது முப்பத்தொன்று முயற்சி முயற்சிக்கிறாங்க முயற்சிக்கிறேன் முயற்சிக்கு முயற்சிக்குத் முயற்சித்தாங்க முயற்சின்னு முயற்சிய முயற்சியே முருங்கைக்காய் முரை முற
  முறிஞ்சிருப்பதைக் முறுக்கு முறுக்குக்கு முறே முறை முறைக்கிறாங்கப்பா முறையா முறையில முறையும் முற்பகலில் முற்பகல் முற்பகல்ல முற்றத்திலிருந்து முற்றிலும் முலு
  முலுக்க முலுசா முளு முளுக்க முழங்கால் முழி முழிச்சதும் முழிச்சிருக்கிற முழிச்சிருந்தேன் முழு முழுக் முழுக்க முழுக்கு முழுங்கவும் முழுச முழுசா முழுசாக்
  முழுசில்லை முழுசு முழுசும் முழுசையும் முழுத் முழுநேர முழுப் முழுமை முழுமையா முழுமையில்லை முழுவதும் முழூசா மூக்கடைப்பால மூக்கு மூக்குல மூக்கைத் மூச்ச மூச்சு
  மூச்சுல மூச்சுவிடவே மூச்சே மூட மூடக்கூடாது மூடணும் மூடப்பட்ட மூடப்பட்டது மூடப்பட்டிருக்கு மூடற மூடறதுக்கு மூடறாங்க மூடறீங்க மூடறேன் மூடறோம் மூடல மூடலாம்
  மூடலையே மூடல் மூடவேண்டும் மூடி மூடிக்கிட்டாங்கப்பா மூடிக்கிட்டே மூடிக்கிட்டேன் மூடிக்கிறப்ப மூடிக்குது மூடிக்கொடுத்துடறேன் மூடிக்கோங்க மூடிடாதீங்க மூடிடு
  மூடிடுங்க மூடிடுச்சு மூடிட்டாங்க மூடிட்டீங்க மூடிட்டீங்களா மூடிட்டு மூடிட்டேன் மூடிட்டோம் மூடின மூடினது மூடினா மூடினாங்க மூடினாலும் மூடினாலே மூடினீங்க
  மூடினேன் மூடினோம் மூடிப் மூடிய மூடியது மூடியிருக்கு மூடியிருந்தா மூடியை மூடியைத் மூடிருக்கு மூடில்லை மூடிவிட்டேன் மூடிவை மூடீ மூடு மூடுகிறது மூடுங்க மூடுது
  மூடுற மூடுறது மூடுறதுக்கு மூடுறாங்க மூடுறீங்க மூடுறேன் மூடுறோம் மூடுல மூடே மூட் மூட்அவுட் மூட்டி மூட்டு மூட்டை மூட்டைக்குள்ள மூட்டைய மூட்டையா மூட்டையைத் மூட்ல
  மூண மூணரைக்கு மூணா மூணாம் மூணால மூணால் மூணாவதா மூணாவதாக மூணாவது மூணு மூணுக்கு மூணுதான் மூணுன்னு மூணுமுறை மூணும் மூணுல மூணூ மூணை மூணையும் மூணோட மூண்றை மூனு
  மூன்றரை மூன்றா மூன்றாம் மூன்றால மூன்றால் மூன்றாவதா மூன்றாவதாக மூன்றாவது மூன்றில் மூன்று மூன்றுக்கு மூன்றுதான் மூன்றும் மூன்றுல மூன்றை மூன்றையும் மூன்றோட
  மூன்றோடு மூலமா மூலை மூலைங்க மூலையில மூலையிலிருந்து மூலையெல்லாம் மூலையைத் மூலைல மூளை மெகானிக்கை மெக்கானிக் மெக்கானிக்க மெக்கானிக்கிட்ட மெக்கானிக்கே
  மெக்கானிக்கை மெக்கானிக்கைக் மெசின் மெசேச் மெசேஜ மெசேஜஸ மெசேஜஸை மெசேஜஸ் மெசேஜஸ்ல மெசேஜா மெசேஜாவது மெசேஜில் மெசேஜு மெசேஜுக்கு மெசேஜுக்கும் மெசேஜும் மெசேஜுல
  மெசேஜெல்லாம் மெசேஜே மெசேஜை மெசேஜோட மெசேஜோடெல்லாம் மெசேஜோடே மெசேஜ் மெசேஜ்ஐ மெசேஜ்களில் மெசேஜ்களை மெசேஜ்களைக் மெசேஜ்கள் மெசேஜ்கூட மெசேஜ்ஜ் மெசேஜ்னு மெசேஜ்பண்ணு
  மெசேஜ்பண்ணுங்க மெசேஜ்ல மெசேஜ்லதான் மெசேஜ்லயும் மெசேஜ்லே மெசேஜ்லேயே மெசேஜ்ஸ மெசேஜ்ஸை மெசேஜ்ஸ்ல மெசேஜ்ஸ்லேயே மெடல் மெட்டல் மெட்டீரியல் மெதுவ மெதுவா மெதுவாகுது
  மெதுவாதான் மெதுவாத்தான் மெதுவான மெதுவாப் மெதுவாயிடுச்சு மெதுவாவே மெத்துனு மெத்தை மெனக்கெட்டியே மெனு மெனுவல் மெனுவில் மென்மையா மெபி மெமரி மெம்பர்ஷிப் மெயின்
  மெயின்கேட் மெயின்கேட்ல மெயிலுக்கு மெயில் மெயில்ல மெயில்லேயே மெய்யாலுமே மெலடிய மெழுகுவர்த்தி மெஷினை மெஷினைப் மெஷின் மெஷின்ல மெஷீன் மேகமா மேகமூட்டமா மேகம்
  மேக்கப் மேச மேசை மேசைக்குக் மேசைமேல் மேசைய மேசையில மேசையைத் மேடம் மேடம்ங்க மேடை மேடையில மேட்சுல மேட்சை மேட்ச் மேட்ச்ல மேட்டர மேட்டுல மேத்ஸ் மேனேஜர் மேப்
  மேப்புல மேம் மேம்பட்டா மேம்பாலம் மேற்கொண்டு மேற்பார்வையாளரிடம் மேல மேலதான் மேலதிகாரிக்கிட்ட மேலதிகாரியிடம் மேலருந்து மேலாகும் மேலாளரிடம் மேலாளர்கிட்ட
  மேலிருந்து மேலும் மேலே மேலேதான் மேல்தட்டுல மேல்நோக்கி மேல்மாடி மேல்மாடியில மேள மேளம் மேஸை மைக் மைக்கை மைக்ரோ மைதானத்துக்கே மைல்ட் மொட்டமாடி மொட்டை
  மொட்டைமாடியில மொட்டைமாடில மொத மொதல்ல மொத்த மொத்தத் மொத்தத்துக்கு மொத்தத்துல மொத்தப் மொத்தம மொத்தமா மொத்தமுமே மொத்தமும் மொத்தம் மொத்தம்தான் மொபைலுக்கு
  மொபைலுக்குச் மொபைல் மொபைல்ல மொய் மொறுமொறுப்பா மோசடி மோசடியா மோசமா மோசமான மோசமாம் மோசம் மோடு மோட் மோட்டாரை மோட்டாரைப் மோட்டார் மோட்ல மோர் மோர்னிங் மௌனமா ம்
  ம்மா ம்ம்ம் யப்பா யா யார யாராச்சு யாராச்சும் யாரால யாரால் யாராவது யாராவதூ யாராவுது யாரிடத்தில யாரிடத்துக்கு யாரிடத்துல யாரிடமாச்சும் யாரிடமாவது யாரிடமிருந்து
  யாரிடமும் யாரிடம் யாரு யாருகிட்ட யாருக்காக யாருக்காகன்னு யாருக்காச்சும் யாருக்காவது யாருக்கு யாருக்குத் யாருக்குத்தான் யாருக்குன்னு யாருக்குமே யாருக்கும்
  யாருக்கோ யாருங்க யாருடனும் யாருடைய யாருதான் யாருதுன்னு யாருன்னு யாரும யாருமில்ல யாருமில்லன்னு யாருமில்லப்பா யாருமில்லாம யாருமில்லை யாருமெ யாருமே யாரும் யாரூ
  யாரூம் யாரெல்லாம் யாரை யாரைக் யாரைத்தான் யாரையாச்சும் யாரையாவது யாரையும் யாரையோ யாரோ யாரோட யாரோடே யார் யார்கிடயும் யார்கிட்ட யார்கிட்டயாவது யார்கிட்டயும்
  யார்கிட்டே யார்கிட்டையும் யார்க்கர்ல யார்டா யாறு யாவும் யுபிஐ யுபிஐல யூனிஃபார்ம் யூனிட் யூபிஐ யூபிஐல யூஸ் யெப் யெஸ் யெஸ்ஸு யோசனை யோசனைக்கு யோசனைக்குத்தான்
  யோசனைங்க யோசனையா யோசனையைக் யோசிக்கிறேன் யோசிங்க யோசிச்சிருக்க யோசிச்சிருக்கீங்க யோசிச்சீங்கன்னு யோசிச்சுக்கிட்டு யோசிச்சுட்டிருக்கேன் யோசிச்சுட்டு யோசிச்சுப்
  யோசிச்சேன் யோசிப்பேன் யோவ் ரகளை ரகளையா ரசத்துக்கு ரசத்துல ரசம ரசமும் ரசம் ரசிகங்க ரசிக்க ரசிக்கணும் ரசிச்சப்போ ரசிச்சிருப்பியே ரசிச்சு ரசிச்சுப் ரசிச்சேன்
  ரசிது ரசீது ரசீதும் ரசீதுல ரசீதை ரசீதைக் ரசீதோட ரசீத் ரண்டாவது ரத்த ரத்தானதா ரத்தாயிடுச்சு ரத்து ரன் ரன்கள் ரன்ஸ் ரயிலால ரயிலிலிருந்து ரயிலில் ரயிலு ரயிலுக்கு
  ரயிலேறி ரயிலை ரயில் ரயில்ல ரய்ட் ரவுண்டு ரவுண்ட் ரவுண்ட்ல ரவை ரஸம் ராகம் ராக்கெட் ராங் ராங்கா ராங்க் ராத்திரி ராத்திரிக்கு ராத்திரிதான் ராத்திரிநேரம்
  ராத்திரியானதும் ராத்திரியில ராத்திரில ராத்ரி ராப் ராவு ரிஃபண்ட் ரிக்வெஸ்ட் ரிங் ரிங்கர் ரிங்க் ரிங்டோன் ரிசப்ஷனில் ரிசப்ஷனுக்கு ரிசப்ஷன் ரிசப்ஷன்ல ரிசல்ட்
  ரிசீட் ரிசீட்டுல ரிசீவர் ரிசீவ் ரிசெப்ஷன்ல ரிஜெக்ட் ரிஜெக்ட்பண்ணு ரிட்டயர் ரிட்டரன் ரிட்டர்ன ரிட்டர்னு ரிட்டர்ன் ரிட்டையரான ரிட்டையர் ரிபோர்ட் ரிப்பன்
  ரிப்பேருக்குக் ரிப்பேர்ல ரிப்போர்டு ரிப்போர்ட் ரிப்போர்ட்டுல ரிப்போர்ட்டை ரிப்போர்ட்டையும் ரிப்போர்ட்பண்ணு ரிப்போர்ட்ல ரிப்ளேஸ் ரிப்ளை ரிப்ளைபண்ணாத
  ரிப்ளையில்ல ரிமூவ் ரிமூவ்பண்ணு ரிமைண்டர் ரிமோட் ரிமோட்டு ரிமோட்டுக்கு ரிமோட்டை ரிமோட்டோட ரிமோட்ல ரியாக்ட் ரிலீஸான ரிலீஸ் ரிவர்ஸ் ரிவார்டு ரிவியூக்கு ரிவிஷன்
  ரிவ்யூ ரிவ்யூஸ் ரிஸ்கியா ரிஸ்க்கு ரீஃபண்ட ரீஃபண்டா ரீஃபண்டுக்கு ரீஃபண்டும் ரீஃபண்டை ரீஃபண்டோட ரீஃபண்ட் ரீஃபண்ட்டும் ரீஃபண்ட்தான் ரீஃபண்ட்ல ரீஃபன்ட் ரீசார்ஜ்
  ரீசிவ் ரீசெட் ரீசெண்ட் ரீடிங் ரீடெலிவரி ரீட் ரீட்பண்ணிட்டு ரீபண்ட் ரீபன்ட் ரீபுக்கிங் ரீப்ளான் ரீப்ளேஸ்மென்ட் ரீஷெட்யூல் ரீஸ்டாக் ரீஸ்டார்ட் ருசியா ருசியான
  ரும்ல ரூஃப் ரூட் ரூட்டில் ரூட்டுல ரூபான்னு ரூபாயாவது ரூபாயும் ரூபாய் ரூபாய்கூட ரூபாய்க்கு ரூம ரூமில் ரூமுக்கு ரூமுக்குப் ரூமை ரூம் ரூம்காரர் ரூம்மேட் ரூம்ம்
  ரூம்ல ரூல் ரூவா ரூவாயா ரெஃபரன்ஸ் ரெகுலேட்டரைச் ரெக்கார்டிங் ரெக்கார்டு ரெக்கார்டைப் ரெக்கார்ட் ரெக்வெஸ்ட்டுக்கு ரெசல்யூஷன் ரெசிபி ரெஜிஸ்டர் ரெஜிஸ்டர்ல ரெடி
  ரெடிய ரெடியா ரெடியாக ரெடியாகலையா ரெடியாச்சு ரெடியானதும் ரெடியாம் ரெடியாயிடும் ரெடியாவலையா ரெடிய்யா ரெண்ட ரெண்டரை ரெண்டா ரெண்டாக ரெண்டாம் ரெண்டாயிரம் ரெண்டால
  ரெண்டால் ரெண்டாவத ரெண்டாவதா ரெண்டாவதாக ரெண்டாவது ரெண்டாவதும் ரெண்டாவுது ரெண்டின் ரெண்டு ரெண்டுக்கு ரெண்டுக்கும் ரெண்டுதான் ரெண்டுமுறை ரெண்டுமே ரெண்டும்
  ரெண்டுல ரெண்டுலயும் ரெண்டுலருந்து ரெண்டை ரெண்டையும் ரெண்டோட ரெண்ட் ரென்டு ரெயின்கோட் ரெஸ்டு ரெஸ்ட் ரெஸ்பான்ஸ் ரேக்குல ரேடி ரேடியோ ரேடியோல ரேடியோவுல ரேட்
  ரேட்டா ரேட்டிங் ரேட்டு ரேட்டுக்கு ரேட்டுக்கும் ரேட்டுதான் ரேட்டோட ரேட்ல ரேம்ப் ரைடர் ரைட் ரைட்டா ரைட்டு ரைட்டுல ரைட்ல ரொக்க ரொக்கப் ரொக்கமா ரொக்கம்
  ரொமான்டிக்கா ரொம்ப ரொம்பதூரம் ரொம்பநன்றி ரொம்பப் ரொம்பவே ரொம்ப் ரோடு ரோடூ ரோடெல்லாம் ரோட் ரோட்டிலிருந்து ரோட்டு ரோட்டுல ரோட்டேஷன் ரோட்டை ரோட்டோட ரோட்ல ரோந்து
  ரோல் ரோஸ்டர் ரௌட்டரை லக்கா லக்கேஜை லஞ்சு லஞ்சுக்குப் லஞ்ச் லன்சு லன்ச் லாகின் லாக் லாக்அவுட் லாக்அவுட்பண்ணு லாஞ்ச் லாண்ட்ரிக்குக் லாபம் லாபி லாபில லாயல்டி
  லாரி லிஃப்டிலிருந்து லிஃப்டில் லிஃப்டு லிஃப்டுக்கு லிஃப்டுக்குள்ள லிஃப்டுல லிஃப்டை லிஃப்டோட லிஃப்ட் லிஃப்ட்டை லிஃப்ட்டைத் லிஃப்ட்ல லிஃப்ட்லிருந்து லிங்க
  லிங்கு லிங்குக்கு லிங்கை லிங்கைத் லிங்கையும் லிங்கோட லிங்க் லிங்க்கைத் லிங்க்ல லின்க் லிப்டா லிப்டில் லிப்டு லிப்டுக்கிட்ட லிப்டுக்கு லிப்டுக்குள்ள
  லிப்டுக்குள்ளே லிப்டுல லிப்டோட லிப்ட் லிப்ட்டை லிப்ட்ல லிப்ட்லதான் லிப்ட்லயே லிருந்து லிவு லிஸ்ட் லிஸ்ட்டை லிஸ்ட்ல லீக் லீடு லீவில் லீவு லீவுக்கு லீவுன்னு
  லீவுல லீவுலதான் லீவை லீவ் லூசா லூசு லூஸ் லெஃப்ட் லெஃப்ட்ல லெக்சர் லெட்டர் லெந்த் லெவலுக்கு லெவல்ல லேச லேசா லேசாகிடுச்சு லேசாகும்னு லேட லேட் லேட்ட லேட்டர்
  லேட்டா லேட்டாக லேட்டாகத்தான் லேட்டாகாம லேட்டாகிடுச்சு லேட்டாகுது லேட்டாகுமாம் லேட்டாகும் லேட்டாக்கினா லேட்டாச்சு லேட்டாதான் லேட்டாத்தான் லேட்டானதால
  லேட்டானதுக்கு லேட்டானா லேட்டானாங்க லேட்டானான் லேட்டானாலும் லேட்டானேன் லேட்டாமே லேட்டாயிடுச்ச லேட்டாயிடுச்சி லேட்டாயிடுச்சு லேட்டாயிடும் லேட்டாயிடுவேன்
  லேட்டாயிட்டாங்க லேட்டாயிட்டான் லேட்டாயிட்டேன் லேட்டாயிருச்சு லேட்டால லேட்டாவது லேட்டாஹ லேட்டு லேட்டுன்னு லேண்ட்மார்க் லேபல் லேபல்ல லேபிள் லேப் லேப்டாப்
  லேப்லயே லேயே லைட்டர் லைட்டா லைட்டு லைட்டை லைனிங் லைனுக்கு லைனும் லைனை லைன் லைன்ல லைப்ரரியிலேயே லைப்ரரில லைம் லைவா லைவ் லொகேசன் லொகேஷன் லொக்கேஷன் லொல்லு
  லோகேஷன் லோடிங் லோடு லோட் லோல் ல்மாவோ வகுப்பிலிருந்து வகுப்பில் வகுப்பு வகுப்புக்கு வகுப்புல வகை வங்கிப் வங்கியிலிருந்து வசதி வசதிதான் வசதிப்படும்
  வசதிப்படும்ங்க வசதியா வசதியாக வசதியாகும் வசதியான வசதியானப்போ வசதியாயிருக்கும் வசதியை வசனத்துல வசனம் வசூலிக்க வசூலிச்ச வசூலிச்சீங்க வசூலிச்சுக்கங்க
  வசூலிச்சுட்டு வசூல் வச்ச வச்சதால வச்சது வச்சதுக்கு வச்சதும் வச்சப்போ வச்சா வச்சாங்க வச்சாங்கனா வச்சாங்கன்னு வச்சாங்களா வச்சாச்ச வச்சாச்சா வச்சாச்சு வச்சான்
  வச்சாய் வச்சாரு வச்சார் வச்சாலும் வச்சாள் வச்சி வச்சிக்குங்க வச்சிக்கோங்க வச்சிடலாம் வச்சிடு வச்சிடுங்க வச்சிடுங்களேன் வச்சிடுங்கள் வச்சிடுவா வச்சிடுவாங்க
  வச்சிடுவான் வச்சிடுவார் வச்சிடுவீங்க வச்சிடுவீர்கள் வச்சிடுவேன் வச்சிடுவோம் வச்சிட்டாரு வச்சிட்டு வச்சிட்டுக் வச்சிட்டுப் வச்சியா வச்சிரு வச்சிருக்கன்
  வச்சிருக்கற வச்சிருக்கா வச்சிருக்காங்க வச்சிருக்காங்கன்னு வச்சிருக்காங்களா வச்சிருக்காங்களேப்பா வச்சிருக்கானே வச்சிருக்கான் வச்சிருக்காரு வச்சிருக்கார்
  வச்சிருக்கிங்களா வச்சிருக்கியா வச்சிருக்கிற வச்சிருக்கிறார்கள் வச்சிருக்கிறீங்க வச்சிருக்கிறேன் வச்சிருக்கீங்க வச்சிருக்கீங்கன்னு வச்சிருக்கீங்கள
  வச்சிருக்கீங்களா வச்சிருக்கு வச்சிருக்கேன வச்சிருக்கேன் வச்சிருக்கோம் வச்சிருக்கோம்டா வச்சிருங்க வச்சிருங்கப்பா வச்சிருந்த வச்சிருந்தா வச்சிருந்தாங்க
  வச்சிருந்தான் வச்சிருந்தார் வச்சிருந்தீங்க வச்சிருந்தேன் வச்சிருந்தோம் வச்சிருப்பா வச்சிருப்பாங்களோ வச்சிருப்பாரு வச்சிருப்பேன் வச்சிருவாங்க வச்சிருவான்
  வச்சிருவேன் வச்சீங்க வச்சீங்கன்னா வச்சீங்களே வச்சீர்கள் வச்சு வச்சுகோங்க வச்சுக் வச்சுக்க வச்சுக்கங்க வச்சுக்கங்கம்மா வச்சுக்கணும் வச்சுக்கனும் வச்சுக்கறது
  வச்சுக்கறேன் வச்சுக்கலாமா வச்சுக்கலாமே வச்சுக்கலாம் வச்சுக்காதீங்க வச்சுக்காம வச்சுக்கிட்டா வச்சுக்கிட்டாங்க வச்சுக்கிட்டான் வச்சுக்கிட்டார்
  வச்சுக்கிட்டிருந்தேன் வச்சுக்கிட்டீங்க வச்சுக்கிட்டு வச்சுக்கிட்டேன் வச்சுக்கிட்டோம் வச்சுக்கிறாங்க வச்சுக்கிறான் வச்சுக்கிறார் வச்சுக்கிறேன் வச்சுக்குங்க
  வச்சுக்குறேன் வச்சுக்குவாங்க வச்சுக்குவாரு வச்சுக்குவேனுங்க வச்சுக்குவேன் வச்சுக்கொள்ளுங்கள் வச்சுக்கோ வச்சுக்கோங்க வச்சுச்சு வச்சுடாதீங்க வச்சுடுங்க
  வச்சுட்டா வச்சுட்டாங்க வச்சுட்டியா வச்சுட்டீங்களா வச்சுட்டு வச்சுட்டுச் வச்சுட்டுப் வச்சுட்டேன் வச்சுட்டோம்னு வச்சுதுங்க வச்சுத்தான் வச்சுப் வச்சுப்பேன்
  வச்சுருக்காங்க வச்சுருக்கீங்களா வச்சுருக்கேன் வச்சூ வச்சே வச்சேண் வச்சேன வச்சேன் வச்சேன்னு வச்சோம் வடிகட்டின வடிகட்டியிலிருந்து வடிக்கணும் வடிச்சிடலாம் வடை
  வணக்கம் வண்டி வண்டிகளைக் வண்டிகள் வண்டிக்காரர் வண்டிக்கு வண்டிக்குள்ள வண்டிய வண்டியில வண்டியிலதான் வண்டியிலேயே வண்டியில் வண்டியை வண்டீ வண்ணத்துப்பூச்சிகள
  வதக்கிக்கோ வதக்கிடு வதங்குற வந்த வந்தடையும் வந்தத வந்ததா வந்ததாக வந்ததாகப் வந்ததான்னு வந்ததாம் வந்ததால வந்ததால் வந்தது வந்ததுக்கு வந்ததுங்க வந்ததுன்னு வந்ததும
  வந்ததும் வந்ததே வந்ததைக் வந்தபாடில்ல வந்தபிறகு வந்தபோ வந்தபோது வந்தப்ப வந்தப்பவே வந்தப்புறம் வந்தப்போ வந்தலும வந்தவங்க வந்தவங்களுக்கு வந்தவரு வந்தவர்
  வந்தவுடனே வந்தா வந்தாகணும் வந்தாங்க வந்தாங்களா வந்தாச்சு வந்தாச்சுங்கோ வந்தாச்சுன்னு வந்தாச்சும்மா வந்தான் வந்தாரா வந்தாரு வந்தார் வந்தார்கள் வந்தார்னு
  வந்தாலும வந்தாலும் வந்தாலூம் வந்தால் வந்தாள் வந்திடும் வந்திடுவேங்க வந்திட்டு வந்திட்டேன் வந்தியா வந்திருகு வந்திருக்க வந்திருக்கணுமே வந்திருக்கலாம்
  வந்திருக்கா வந்திருக்காங்க வந்திருக்காதே வந்திருக்கானு வந்திருக்கான் வந்திருக்கான்னு வந்திருக்காரு வந்திருக்காவ வந்திருக்கியா வந்திருக்கிற வந்திருக்கிறது
  வந்திருக்கிறதை வந்திருக்கீங்க வந்திருக்கீங்கன்னு வந்திருக்கு வந்திருக்குதான்னு வந்திருக்குன்னு வந்திருக்கும் வந்திருக்கும்னு வந்திருக்கும்போது வந்திருக்குற
  வந்திருக்கேன் வந்திருக்கோம் வந்திருச்சு வந்திருச்சுன்னு வந்திருந்தா வந்திருந்தாங்க வந்திருப்பா வந்திருப்பேன் வந்தீங்க வந்தீங்கன்னா வந்தீங்களா வந்தீர்கள் வந்து
  வந்துகிட்டு வந்துகிட்டே வந்துக்கறேன் வந்துக்கலாம் வந்துசா வந்துசேரும் வந்துசேருவேன் வந்துசேர் வந்துசேர்ந்துட்டேன் வந்துசேர்ந்தேன் வந்துசேர்றேன் வந்துச்ச
  வந்துச்சா வந்துச்சான்னு வந்துச்சாம் வந்துச்சு வந்துச்சுன்னா வந்துச்சுன்னு வந்துச்சுன்னே வந்துச்சூ வந்துச்சே வந்துச்ச் வந்துட வந்துடணும் வந்துடறேன் வந்துடலாம்
  வந்துடாதீங்க வந்துடிச்சு வந்துடு வந்துடுங்க வந்துடுங்களேன் வந்துடுச்ச வந்துடுச்சா வந்துடுச்சான்னு வந்துடுச்சு வந்துடுச்சுங்க வந்துடுச்சுனு வந்துடுதேன்
  வந்துடுமோனு வந்துடும் வந்துடுறேன் வந்துடுவன் வந்துடுவா வந்துடுவாங்க வந்துடுவான் வந்துடுவாரு வந்துடுவேன வந்துடுவேன் வந்துடுவோம் வந்துட்ட வந்துட்டதா வந்துட்டதால
  வந்துட்டன் வந்துட்டா வந்துட்டாங்க வந்துட்டாங்களாம் வந்துட்டான் வந்துட்டான்னு வந்துட்டாரா வந்துட்டாரு வந்துட்டார்னு வந்துட்டாளே வந்துட்டியா வந்துட்டீங்க
  வந்துட்டீங்கன்னா வந்துட்டீங்களா வந்துட்டீயா வந்துட்டீர்கள் வந்துட்டு வந்துட்டுது வந்துட்டுதுப்பா வந்துட்டுப் வந்துட்டுப்ப வந்துட்டே வந்துட்டேன வந்துட்டேன்
  வந்துட்டேன்னு வந்துட்டோமா வந்துட்டோம் வந்துட்டோம்னு வந்துது வந்துர வந்துரலாம் வந்துரு வந்துருக்கு வந்துருக்குங்க வந்துருக்குதுங்களா வந்துருக்கே வந்துருங்க
  வந்துருங்கப்பா வந்துருங்களேன் வந்துருங்கள் வந்துருங்கோ வந்துருச்ச வந்துருச்சு வந்துருச்சுங்க வந்துருச்சுப்பா வந்துருச்சே வந்துருது வந்துருப்பாங்க வந்துருமா
  வந்துருமோன்னு வந்துரும் வந்துரும்னு வந்துருய்யா வந்துருவன் வந்துருவா வந்துருவாங்க வந்துருவாரா வந்துருவாரு வந்துருவீங்க வந்துருவீங்களா வந்துருவேண் வந்துருவேன
  வந்துருவேன் வந்துருவோம் வந்துர்றீங்களா வந்துர்றேன் வந்துவிட்டது வந்துவிட்டான் வந்துவிட்டார்கள் வந்துவிட்டாள் வந்துவிட்டீர்கள் வந்துவிட்டேன் வந்துவிட்டோம்
  வந்தேண் வந்தேன வந்தேனு வந்தேன் வந்தேன்னு வந்தோம் வந்த் வன்டி வம்பிழுக்காத வம்பிழுத்துட்டார் வம்பு வம்புக்கு வயசானவ வயசானவங்க வயசானவருக்கு வயசே வயசைப் வயரிங்
  வயரும் வயரை வயர் வயர்ல வயலிலிருந்து வயலுக்கு வயல்ல வயித்துப் வயித்துல வயிரு வயிற வயிறு வயிறும் வயிறூ வயுங்க வய் வய்ங்க வர வரக் வரக்கூடாதா வரக்கூடாது வரச வரச்
  வரச்ச வரச்சொன்னாங்க வரச்சொல் வரச்சொல்லி வரச்சொல்லிப் வரச்சொல்லுங்க வரட்டுமா வரட்டும் வரணா வரணுமா வரணுமாம் வரணும் வரதா வரது வரதுக்கு வரத் வரனும் வரப் வரப்பு
  வரப்போகுது வரப்போகுதே வரப்போறா வரப்போறாங்க வரப்போறாங்கன்னு வரப்போறான் வரப்போறீங்க வரப்போறேன் வரப்போறோம் வரமாட்டேங்குது வரமாட்டேனுங்க வரமாட்டேன் வரமுடியல
  வரமுடியுமா வரமுடியும் வரல வரலங்க வரலனா வரலனு வரலன்ன வரலன்னா வரலன்னு வரலப்பா வரலயே வரலாங் வரலாம வரலாமா வரலாமே வரலாம் வரலாம்னு வரலென்னா வரலே வரலேன்னு வரலை
  வரலைங்க வரலைனா வரலைன்னா வரலைன்னு வரலைய வரலையா வரலையாம் வரலையே வரல்லன்னா வரள வரவ வரவழைக்கணும் வரவில்லை வரவும் வரவே வரவேண்டாம் வரவேண்டிய வரவேயில்லை வரவேற்பறையில
  வரவேற்பு வரவேற்புக்கான வரவேற்றாங்க வராங்க வராட்டி வராண்டா வராண்டாவுல வராத வராததால வராததுக்கு வராதப்பா வராதா வராதிங்க வராதீஙக வராதீங்க வராது வராதுங்க வராதுன்னா
  வராதுன்னு வராதே வராம வராமலே வராமலேயே வராமல் வரி வரிகள் வரிக்கு வரிச வரிசே வரிசை வரிசைப்படி வரிசையா வரிசையில வரியா வரியில வரியை வரிஸை வரீங்களா வரீர்கள் வரு
  வருகிறான் வருகிறாய் வருகிறார்கள் வருகிறாள் வருகிறீர்கள் வருகிறேன் வருகிறோம் வருகை வருகையாளர் வருதா வருதான்னு வருதாம் வருதில்லீங்க வருது வருதுங்க வருதுங்கோ
  வருதுனு வருதுப்பா வருதூ வருதே வருத்தப்படுத்த வருத்தமளிக்குது வருத்தமும் வருத்தம் வருந்துறேன் வருன்னு வரும வருமா வருமானம் வருமாம் வருமில்லையா வருமுன்னே வருமோ
  வருமோன்னு வரும் வரும்னு வரும்ன்னு வரும்போடு வரும்போத வரும்போது வரும்போல வரும்வரை வருவ வருவதற்கு வருவதுக்கு வருவதுக்குள்ள வருவா வருவாங்க வருவாங்களா வருவான்
  வருவான்கள் வருவாரா வருவாராம் வருவார்கள் வருவார்னு வருவாள் வருவியா வருவீங்க வருவீங்கண்ணா வருவீங்கன்னு வருவீர்களா வருவீர்கள் வருவென் வருவேன வருவேன் வருவேன்னு
  வருவோம் வருவோம்னு வருஷத்துக்கு வருஷத்துல வருஷந்தோறும் வருஷம் வரூம் வரே வரேன வரேன் வரேன்னு வரை வரைகும் வரைக்கும் வரைஞ்ச வரைஞ்சிருக்காங்க வரைபடம் வர்ர வர்ரது
  வர்ரீங்களா வர்ரேன் வர்ற வர்றத வர்றதா வர்றதாச் வர்றதால வர்றதில்ல வர்றது வர்றதுகுள்ள வர்றதுக்க வர்றதுக்காக வர்றதுக்கு வர்றதுக்குல்ல வர்றதுக்குள்ள வர்றதுதான்
  வர்றதுல வர்றதையும் வர்றப்போ வர்றவங்க வர்றவரை வர்றவரைக்கும் வர்றா வர்றாங்க வர்றாங்கன்னு வர்றாங்களா வர்றாங்களாம் வர்றானா வர்றான் வர்றாராம் வர்றாளா வர்றியா
  வர்றீங்க வர்றீங்கலா வர்றீங்களா வர்றீங்காளா வர்றீர்கள் வர்று வர்றேன் வர்றேன்னு வர்றோமா வர்றோம் வர்றோம்னு வறண்டு வறதா வறல வறலன்னு வறலாம் வறாம வறுக்கிறப்ப வறுது
  வறும் வறுவாங்க வறே வறேன் வறை வற்துக்குள்ள வற்புறுத்தவும் வற்புறுத்தாதீங்க வற்புறுத்தினது வற்புறுத்தினா வற்புறுத்துறது வற்ர வற்ரது வற்ரதுக்கு வற்ரீங்களா வலக்கை
  வலசா வலத வலது வலதுபக்கம் வலபக்கம் வலப்பக்கமா வலப்பக்கம் வலப்புறமா வலப்புறம் வலி வலிக்க வலிக்கிது வலிக்கிற வலிக்குத வலிக்குதாம் வலிக்குது வலிக்குதுன்னு
  வலிக்குதே வலிச்சதால வலிச்சது வலிச்சா வலிச்சுது வலிச்சுப் வலின்னா வலியா வலியால வலுவா வளது வளப்பக்கம் வளமும் வளருதாம் வளர்க்கிறாங்க வளர்ந்து வளி வளிக்குது வளியா
  வளியில வளீ வளைக்காதீங்க வளைக்காம வளைக்கிறதெதுக்கு வளைச்சு வளைச்சுப் வளைஞ்சுக்கோ வளையல் வளைவுக்கு வளைவுல வழக்கமா வழங்குறாங்க வழி வழிகாட்டுங்க வழிக்கு வழிய
  வழியா வழியாயிடுவோம் வழியில வழியிலே வழியில் வழியில்தான் வழியில்னு வழியில்ல வழியில்லாம வழியிள வழியை வழியைப் வழில வழீ வழுக்கறதால வழுக்கலா வழுக்கி வழுக்கிடும்
  வழுக்குது வவுச்சர் வா வாக்கிங் வாக்கியம் வாக்கு வாக்குக் வாக்குறுதி வாக்குறுதியைக் வாக்குல வாக்குவாதம் வாங்க வாங்கக் வாங்கச் வாங்கடா வாங்கடி வாங்கணுமா
  வாங்கணுமே வாங்கணும் வாங்கணும்னா வாங்கணும்னு வாங்கணும்பா வாங்கண்ணா வாங்கனுமா வாங்கனும் வாங்கப் வாங்கப்பா வாங்கப்போறதில்ல வாங்கமாட்டா வாங்கமாட்டாங்க
  வாங்கமாட்டான் வாங்கமாட்டீங்க வாங்கமாட்டீர்கள் வாங்கமாட்டேன் வாங்கமாட்டோம் வாங்கம்மா வாங்கய்யா வாங்கற வாங்கறதுக்கு வாங்கறேன் வாங்கறோம் வாங்கல வாங்கலாம்
  வாங்கலாம்னு வாங்கலை வாங்கலையா வாங்கள வாங்களேன் வாங்கள் வாங்கவில்லை வாங்கவே வாங்கவேண்டாம் வாங்காத வாங்காதிங்க வாங்காதீக வாங்காதீங வாங்காதீங்க வாங்காதீர்கள்
  வாங்காம வாங்கி வாங்கிகறேன் வாங்கிகிறேன் வாங்கிகுவாங்க வாங்கிகோங்க வாங்கிக் வாங்கிக்க வாங்கிக்கங்க வாங்கிக்கச் வாங்கிக்கணுமா வாங்கிக்கணும்னு வாங்கிக்கப்
  வாங்கிக்கரேன் வாங்கிக்கறன் வாங்கிக்கறேன் வாங்கிக்கலாமா வாங்கிக்கலாம் வாங்கிக்கலாம்னு வாங்கிக்கிடுங்க வாங்கிக்கிடுவாரு வாங்கிக்கிட்டாங்க வாங்கிக்கிட்டு
  வாங்கிக்கிட்டேன் வாங்கிக்கிட்டோம் வாங்கிக்கிட்டோம்ங்க வாங்கிக்கிற வாங்கிக்கிறாங்க வாங்கிக்கிறேனுங்க வாங்கிக்கிறேன் வாங்கிக்குங்க வாங்கிக்குவா வாங்கிக்குவாங்
  வாங்கிக்குவாங்க வாங்கிக்குவான் வாங்கிக்குவாரு வாங்கிக்குவேன் வாங்கிக்கொடு வாங்கிக்கொடுங்க வாங்கிக்கொடுங்கள் வாங்கிக்கொள்கிறேன் வாங்கிக்கொள்ளுங்கள் வாங்கிக்கோ
  வாங்கிக்கோங் வாங்கிக்கோங்க வாங்கிடு வாங்கிடுங்க வாங்கிடுவாங்க வாங்கிடுவாரு வாங்கிடுவேன் வாங்கிடுவோம் வாங்கிட்ட வாங்கிட்டதா வாங்கிட்டா வாங்கிட்டாங்க
  வாங்கிட்டான் வாங்கிட்டார்கள் வாங்கிட்டியா வாங்கிட்டீங்க வாங்கிட்டீங்களா வாங்கிட்டீர்கள் வாங்கிட்டு வாங்கிட்டுப் வாங்கிட்டேன் வாங்கிட்டோம் வாங்கித் வாங்கின
  வாங்கினதா வாங்கினது வாங்கினதுக்கு வாங்கினதுல வாங்கினதை வாங்கினா வாங்கினாங்க வாங்கினான் வாங்கினாய் வாங்கினார் வாங்கினாலும் வாங்கினாள் வாங்கினியா வாங்கினீங்க
  வாங்கினீங்கன்னு வாங்கினீங்களா வாங்கினீர்கள் வாங்கினு வாங்கினேன் வாங்கினோம் வாங்கிப்பா வாங்கிப்பாரு வாங்கிப்புட்டேன் வாங்கிய வாங்கியதா வாங்கியது வாங்கியதுக்கு
  வாங்கியதும் வாங்கியதை வாங்கியாச்சா வாங்கியாச்சாம் வாங்கியாச்சு வாங்கியாச்சுனு வாங்கியாச்சுல்ல வாங்கியாந்தியா வாங்கியாந்திருக்கேன் வாங்கியாந்துடு
  வாங்கியிருக்கா வாங்கியிருக்காங்க வாங்கியிருக்கான் வாங்கியிருக்கிறார்கள் வாங்கியிருக்கிறேன் வாங்கியிருக்கீங்க வாங்கியிருக்கீர்கள் வாங்கியிருக்கேன்
  வாங்கியிருக்கோம் வாங்கிருங்க வாங்கீ வாங்கீட்டு வாங்கு வாங்குகிறேன் வாங்குகிறோம் வாங்குங்க வாங்குங்கள் வாங்குது வாங்குதுன்னு வாங்குன வாங்குனது வாங்குனா
  வாங்குனாங்க வாங்குனீங்க வாங்குனேன் வாங்குனோம் வாங்குன்க வாங்கும் வாங்கும்பொழுது வாங்கும்போது வாங்குற வாங்குறதா வாங்குறது வாங்குறதுக்கு வாங்குறதுனால வாங்குறன்
  வாங்குறப்ப வாங்குறப்போ வாங்குறா வாங்குறாங்க வாங்குறான் வாங்குறார்கள் வாங்குறீகளா வாங்குறீங்க வாங்குறீர்கள் வாங்குறேன வாங்குறேன் வாங்குறோம் வாங்குவா
  வாங்குவாங்க வாங்குவான் வாங்குவாய் வாங்குவார் வாங்குவார்கள் வாங்குவாள் வாங்குவீங்க வாங்குவீங்களா வாங்குவீர்கள் வாங்குவேன் வாங்குவோம் வாங்கோ வாங்க் வாங்ன வாசக்
  வாசக்கதவு வாசணை வாசன வாசனை வாசப்படியில வாசப்படியிலயே வாசல வாசலில வாசலிலிருந்து வாசலிலேயே வாசலுக்க வாசலுக்கு வாசலுக்குப் வாசலை வாசலைத் வாசலோரம் வாசல்
  வாசல்கிட்ட வாசல்தான் வாசல்ல வாசல்லதான் வாசல்லயே வாசல்லேயே வாசல்ள வாசளுக்கு வாசள் வாசிக்க வாசிக்கத்தான் வாசிக்கவும் வாசிக்கவே வாசிக்காம வாசிக்கிற வாசிக்கிறதுல
  வாசிக்கும்போது வாசிங்க வாசிச்சு வாசிச்சுக் வாசிச்சுப் வாசிப்பேன்லே வாடகை வாடா வாடி வாடிக்கையாளரிடம் வாடிக்கையாளரை வாடிக்கையாளரைத் வாடிக்கையாளர் வாட்ச்மேனுக்கு
  வாட்ச்மேனை வாட்ச்மேனோட வாட்ச்மேன் வாட்ச்மேன்கள் வாட்ச்மேன்கிட்ட வாட்ச்மேன்டா வாட்ச்மேன்ட்ட வாட்டர் வாட்டி வாட்ஸ்அப்புல வாட்ஸ்அப்ல வாண்டு வாத்தியார் வாந்தி
  வானம் வானவில்லு வானிலை வான்கி வாபஸ் வாயாடி வாயால வாயில வாயை வாய் வாய்க்கலங்க வாய்க்கொழுப்பு வாய்ப்பிருக்கா வாய்ப்பு வாய்ப்புண்டா வாய்ப்புன்னு வாய்ப்பை வாய்ஸ்
  வாய்ஸ்நோட் வாய்ஸ்மெசேஜ் வார வாரஇறுதி வாரக் வாரக்கடைசியோட வாரக்கணக்கா வாரண்டி வாரத்தில் வாரத்துக்கு வாரத்துக்குப் வாரத்துக்குள்ள வாரத்துல வாரத்தோறும் வாரநாள்
  வாரந்தோறும் வாரம வாரமா வாரமாச்சு வாரமாச்சே வாரம் வாரம்தான் வாரம்தோறும் வாருங்க வாருங்களேன் வாருங்கள் வாரேன் வார் வார்க்க வார்டன்கிட்ட வார்டுல வார்ட்ல வார்தை
  வார்த்த வார்த்துத் வார்த்தே வார்த்தை வார்த்தைகளை வார்த்தைகூட வார்த்தைக்கு வார்த்தையால வார்த்தையில வார்த்தையும் வார்த்தையே வாறம் வாறேன் வால வாலெட் வாலெட்டா
  வாலெட்டுக்கு வாலெட்டும் வாலெட்டுல வாலெட்டை வாலெட்டோட வால்யூமை வால்யூம் வால்வை வால்வைச் வாளி வாளியில வாழட்டும் வாழணும் வாழறா வாழறாங்க வாழறான் வாழறாள் வாழறீங்க
  வாழறேன் வாழறோம் வாழலாம் வாழு வாழுங்க வாழுங்கப்பா வாழுங்கம்மா வாழுங்கோ வாழுடா வாழுடி வாழுது வாழும் வாழுறா வாழுறாங்க வாழுறான் வாழுறாள் வாழுறீங்க வாழுறேன்
  வாழுறோம் வாழைப்பழமும் வாழைப்பழம் வாழ் வாழ்கிறா வாழ்கிறாங்க வாழ்கிறான் வாழ்கிறார் வாழ்கிறாள் வாழ்கிறீங்க வாழ்கிறேன் வாழ்கிறோம் வாழ்க்கை வாழ்க்கைன்னாலும்
  வாழ்த்து வாழ்த்துகள் வாழ்த்துக்கள் வாழ்த்துறேன் வாழ்ந்த வாழ்ந்தது வாழ்ந்தா வாழ்ந்தாங்க வாழ்ந்தான் வாழ்ந்தார் வாழ்ந்தாள் வாழ்ந்திருக்கேன் வாழ்ந்திருந்தேன்
  வாழ்ந்தீங்க வாழ்ந்தேன் வாழ்ந்தோம் வாழ்வா வாழ்வாங்க வாழ்வான் வாழ்வாள் வாழ்வீங்க வாழ்வேன் வாழ்வோம் வாவ் வாஷர் வாஷிங் வாஸ்தவம் விக்க விக்கச் விக்கணும் விக்கனும்
  விக்கமாட்டாங்க விக்கமாட்டேன் விக்கறேன் விக்கல விக்கலாம் விக்கலை விக்காதீங்க விக்கிற விக்கிறேன் விக்குங்க விக்குறீங்க விக்குறேன் விக்குறோம் விக்கெட் விங்
  விசயத்தை விசயம விசயம் விசாரணை விசாரணையும் விசாரிக்கறீங்க விசாரிக்கலாம் விசாரிக்கிறத விசாரிக்கிறீங்களே விசாரிக்கிறோம்னு விசாரிங்க விசாரிச்சதா விசாரிச்சா
  விசாரிச்சாரா விசாரிச்சு விசாரிச்சுக்கோ விசாரிச்சுக்கோங்க விசாரிச்சுப் விசாரிச்சேன் விசாரிப்பு விசிட்டர் விசிட்டர்கிட்ட விசிட்டர்ஸ் விசிறி விசிறியில விசில்
  விசேஷத்துக்காகப் விசேஷத்துக்கு விட விடக் விடக்கூட விடக்கூடாது விடச் விடச்சொல் விடச்சொல்லு விடச்சொல்லுங்க விடடு விடட்டா விடட்டும் விடணுமோ விடணும் விடனும்
  விடமாட்டியா விடமாட்டேன் விடல விடலாமா விடலாம் விடலை விடலைன்னு விடவா விடவில்லை விடவும் விடவேண்டும் விடவைக்க விடவைக்கிறேன் விடவைத்தேன் விடவைப்பேன் விடாதீங்க
  விடாதீர்கள் விடாதே விடாம விடாமல் விடிகாலமே விடிஞ்சு விடிய விடியக் விடியற்காலத்துல விடியற்காலை விடியற்காலையில விடு விடுகிறான் விடுகிறார்கள் விடுகிறீர்கள்
  விடுகிறேன் விடுகிறோம் விடுங்க விடுங்கப்பா விடுங்கய்யா விடுங்கள விடுங்களேன் விடுங்கள் விடுங்கோ விடுங்க் விடுட்டு விடுபட்ட விடுபட்டிருக்கு விடுபட்டுடும்
  விடுப்பு விடுமுரே விடுமுரைய விடுமுறை விடுமுறைக்கு விடுமுறையில விடுமுறையிலிருந்து விடுமுறையில் விடுமுறையை விடும் விடுறது விடுறாங்க விடுறான் விடுறார் விடுறியா
  விடுறீங்க விடுறீங்களா விடுறீங்களே விடுறேன் விடுறேன்டா விடுறோம் விடுவாங்க விடுவாங்களா விடுவான் விடுவார் விடுவிங்க விடுவிச்சுருங்க விடுவீங்க விடுவேன் விடுவோம்
  விடேன் விடையை விட் விட்டது விட்டதும் விட்டா விட்டாங்க விட்டாங்களா விட்டாச்சு விட்டான் விட்டார் விட்டாலும் விட்டிருக்காங்க விட்டிருக்கு விட்டிருக்கேன்
  விட்டிருந்தேன் விட்டீங்க விட்டீர்கள் விட்டு விட்டுக்கணும் விட்டுக்கலாம் விட்டுக்கிட்டேன் விட்டுக்கொடுக்கிறேன் விட்டுக்கொடுங்க விட்டுக்கோ விட்டுக்கோங்க
  விட்டுச்செல்லுங்க விட்டுடறேன் விட்டுடல விட்டுடலாமா விட்டுடலாம் விட்டுடாதீங்க விட்டுடாம விட்டுடு விட்டுடுங்க விட்டுடுங்கப்பா விட்டுடுங்கள் விட்டுட்ட
  விட்டுட்டாங்க விட்டுட்டாங்களா விட்டுட்டான் விட்டுட்டியேன்னு விட்டுட்டீங்க விட்டுட்டீங்கன்னா விட்டுட்டு விட்டுட்டுப் விட்டுட்டேங்க விட்டுட்டேனா விட்டுட்டேன்
  விட்டுட்டோம் விட்டுட்டோம்னு விட்டுத் விட்டுத்தள்ளு விட்டுப் விட்டுப்புட்டுப் விட்டுப்போச்சுன்னு விட்டுப்போடு விட்டுருங்க விட்டுரும்மா விட்டுறேன் விட்டுவச்சேன்
  விட்டுவிடு விட்டுவிடுங்க விட்டுவிடுங்கள் விட்டுவை விட்டுவைக்க விட்டுவைக்கறேன் விட்டுவைக்கிறேன் விட்டுவைங்க விட்டுவைத்தேன் விட்டுவைப்பேன் விட்டுவைப்போம்
  விட்டுவையுங்க விட்டுவையுங்கள் விட்டேனே விட்டேன் விட்டோம் விட்ரு விட்று விண்வெளிக்குப் விதத்திலும் விதத்தை விதமா விதமே விதம் விதி விதிமுறை விதிமுறைப்படி
  விதியால விதை விதையோட வித்தா வித்தாங்க வித்தான் வித்தியாசமா வித்தியாசமான வித்தியாசம் வித்தீங்க வித்துட்டீங்க வித்துட்டு வித்துட்டேன் வித்துட்டோம் வித்தேன்
  வித்தோம் விநியோகத்துக்கு விநியோகமாச்சு விநியோகமானது விநியோகம் விநியோகஸ்தர் விநியோகிக்க வினாடி விபத்து விப்பேன் விப்போம் வியர்வை வியர்வையா வியாபாரமே
  வியாழக்கிழமை வியாழக்கிழமையில வியாழன்தோறும் விரயம் விரல் விரிக்கலாம் விரிசல் விரிப்பை விருந்தாளி விருந்தாளிங்க விருந்தாளியா விருந்தாளியோட விருந்தினருக்கு
  விருந்து விருந்துக்கு விருப்பப்படியே விருப்பமில்லை விருப்பம் விரும்பல விரும்பினேன் விரும்பினோம் விரும்புறாங்க விரும்புறியா விரும்புறீங்க விரும்புறேன்
  விரும்புறோம் விரைவா விரைவில் விரைவில்னு விரைவுக்கு விறகு விறுவிறுப்பா விற்க விற்கச் விற்கணும் விற்கவில்லை விற்கிறாங்க விற்கிறீர்கள் விற்கிறேன் விற்கிறோம்
  விற்குங்கள் விற்பனை விற்பனையாளர் விற்பேன் விற்போம் விற்ற விற்றாங்க விற்றான் விற்றார்கள் விற்றீர்கள் விற்று விற்றுவேன் விற்றேன் விற்றோம் வில விலகிப் விலக்கம்
  விலக்கிடுங்க விலாசத்துக்கு விலாசம் விலை விலைக்கு விலைக்கெல்லாம் விலைதான் விலைன்னா விலைமலிவு விலைய விலையா விலையில விலையும் விலையேதானே விலையேற்றம் விலையை
  விலையைக் விலையைவிட விலையோட வில்லங்கம் வில்லனோட வில்லன் விளக்க விளக்கட்டும் விளக்கணும் விளக்கத்தக் விளக்கத்தை விளக்கமா விளக்கமும் விளக்கமே விளக்கம் விளக்கறீங்க
  விளக்கறேன் விளக்கிக் விளக்கிச் விளக்கிச்சு விளக்கிட்டேன் விளக்கினா விளக்கினாங்க விளக்கினான் விளக்கினீங்க விளக்கினேன் விளக்கினோம் விளக்குகள் விளக்குகிறார்கள்
  விளக்குகிறேன் விளக்குக்கு விளக்குங்க விளக்குங்கப்பா விளக்குங்களேன் விளக்குங்கள் விளக்குங்கோ விளக்குப் விளக்குறதுக்குள்ள விளக்குறாங்க விளக்குறீங்க விளக்குறேன்
  விளக்குறோம் விளக்குவாங்க விளக்குவீங்க விளக்குவீங்களா விளக்குவேன் விளக்குவோம் விளக்கைப் விளங்கும் விளங்குற விளம்பர விளம்பரங்களுக்கு விளம்பரங்களை விளம்பரம்
  விளிம்புல விளை விளையாட விளையாடட்டும் விளையாடறீங்களா விளையாடிட்டு விளையாடினா விளையாடுறா விளையாடுறாய்ங்க விளையாட்டா விளையாட்டுக்காக விழ விழணும் விழற விழறாங்க
  விழறீங்க விழறேன் விழறோம் விழல விழலப்பா விழலாம் விழலையா விழலையே விழவே விழா விழாம விழாவுக்கு விழிக்க விழிக்கலையேங்க விழிச்சிருப்பாங்க விழிப்புணர்வு விழு
  விழுகிறது விழுங்க விழுது விழுந்த விழுந்ததா விழுந்ததால விழுந்தது விழுந்தாங்க விழுந்தாலும் விழுந்திருக்கு விழுந்திருச்சுப்பா விழுந்தீங்க விழுந்து
  விழுந்துக்கிட்டே விழுந்துச்சு விழுந்துடுச்சு விழுந்துடுது விழுந்துட்டாங்க விழுந்துட்டே விழுந்தேன் விழுந்தோம் விழுற விழுறாங்க விழுறீங்க விழுறேன் விழுறோம்
  விவரங்களை விவரங்களோட விவரத்துக்கு விவரத்துல விவரத்தை விவரத்தைச் விவரத்தோட விவரம விவரமும் விவரமெல்லாம் விவரமே விவரம் விவரிக்க விவரிக்கத்தான் விவர்ரம் விவறம்
  விஷயங்களைக் விஷயத்த விஷயத்துக்கு விஷயத்துல விஷயத்தை விஷயத்தைக் விஷயம விஷயமே விஷயம் விஷயம்தானே விஷயம்னு விஷியத்தை விஷுவல்ஸ் வீக்கத்துக்கு வீக்கம் வீக்கா
  வீக்கெண்ட் வீக்டே வீக்லி வீங்கியிருக்கு வீங்கியிருந்தா வீச வீசறேன் வீசி வீசிச்சு வீசினாங்க வீசினான் வீசினேன் வீசினோம் வீசியது வீசு வீசுகிறேன் வீசுங்க
  வீசுங்கள் வீசுது வீசுதுப்பா வீசுனா வீசுமாம் வீசுறதால வீசுறேன் வீசுவேன் வீசுவோம் வீட வீடியோ வீடியோவை வீடில் வீடு வீடுகளுக்கு வீடுகள்ல வீடுகள்லயே வீடுக்கு
  வீடுதாங்க வீடுதான் வீடுல வீடுவரைக்கும் வீடூ வீடெல்லாம் வீடே வீட்ட வீட்டம்மா வீட்டருகில வீட்டருகே வீட்டார் வீட்டினின்று வீட்டின் வீட்டிற்கு வீட்டில வீட்டிலதான்
  வீட்டிலயே வீட்டிலா வீட்டிலிருக்காங்க வீட்டிலிருக்கேன் வீட்டிலிருநது வீட்டிலிருந்து வீட்டிலிருந்தே வீட்டிலிருப்பாங்க வீட்டிலிருப்பேன் வீட்டிலில்லை வீட்டிலே
  வீட்டிலேய வீட்டிலேயே வீட்டிலேர்ந்து வீட்டில் வீட்டில்தான வீட்டில்தான் வீட்டு வீட்டுகாரங்க வீட்டுகாரங்கள் வீட்டுகாரர் வீட்டுகுள்ள வீட்டுக் வீட்டுக்க
  வீட்டுக்காக வீட்டுக்கார வீட்டுக்காரங்க வீட்டுக்காரங்ககிட்ட வீட்டுக்காரங்கதான் வீட்டுக்காரனோட வீட்டுக்காரன்க வீட்டுக்காரம்மா வீட்டுக்காரருக்கு வீட்டுக்காரரை
  வீட்டுக்காரரோட வீட்டுக்காரர் வீட்டுக்காரர்கள் வீட்டுக்காரர்கிட்ட வீட்டுக்காரற் வீட்டுக்காரி வீட்டுக்காரியோட வீட்டுக்கு வீட்டுக்குத் வீட்டுக்குத்தான்
  வீட்டுக்குப் வீட்டுக்குள் வீட்டுக்குள்ல வீட்டுக்குள்ள வீட்டுக்குள்ளதான் வீட்டுக்குள்ளா வீட்டுக்குள்ளே வீட்டுக்குள்ளேதான் வீட்டுக்குள்ளேயே வீட்டுக்கே வீட்டுடைய
  வீட்டுப் வீட்டுப்பக்கம் வீட்டுல வீட்டுலதான் வீட்டுலயே வீட்டுலருந்து வீட்டுல் வீட்டுள வீட்டுவாசல் வீட்டுவாசல்ல வீட்டூ வீட்டை வீட்டைச் வீட்டைத் வீட்டைப் வீட்டோட
  வீட்டோடது வீட்டோடயே வீட்ல வீட்லதான் வீட்லயிருக்கேன் வீட்லயே வீட்லருந்து வீட்லே வீட்லேயே வீணடிக்காம வீணடிச்சதுக்கு வீணாகுது வீணாக்க வீணாக்காதீங்க வீணாக்காதே
  வீணாக்காம வீணாக்கிட்டீங்க வீணாக்கிட்டேன் வீணாக்கினது வீணாக்கினதுக்கு வீணாக்குற வீணாக்குறதை வீணாச்சு வீணாப் வீணாயிடுச்சு வீரமா வீல்சேர் வுட்டிருக்காங்க வெகமா
  வெக்கமா வெக்கை வெக்கைக்கு வெக்கையா வெங்காயத்தை வெங்காயம் வெச்சா வெச்சாச்சு வெச்சிடுங்க வெச்சிடுவேன் வெச்சிட்டு வெச்சிருக்காங்கன்னு வெச்சிருக்காங்களா
  வெச்சிருக்காங்களான்னு வெச்சிருக்காதீங்க வெச்சிருக்கான் வெச்சிருக்காய்ங்க வெச்சிருக்கீக வெச்சிருக்கீங்களே வெச்சிருக்கேன் வெச்சிருக்கோம் வெச்சு வெச்சுடுங்கய்யா
  வெச்சுட்டுப் வெச்சுத் வெச்சேன்னு வெஜ் வெடிக்கிறப்ப வெடிக்கும்போது வெடிச்ச வெடிச்சதும் வெட்கப்பட்டு வெட்கமா வெட்கம் வெட்டணும்னு வெட்டலாம்னு வெட்டாம வெட்டி
  வெட்டிட்டு வெட்டும்போது வெட்டுற வெட்டுறது வெட்னஸ்டே வெந்த வெந்தயக் வெந்துரும் வெந்நிர் வெந்நீரால் வெந்நீர் வெந்நீறு வென்னீர் வெப்சைட் வெப்சைட்டும் வெப்பம்
  வெயிட் வெயிட்டிங் வெயில வெயிலா வெயிலில் வெயிலு வெயிலுக்கு வெயிலும் வெயிலோட வெயில் வெயில்தான் வெயில்ல வெய்ட் வெய்யில் வெரிஃபிகேஷன் வெரிஃபை வெர்ஷன் வெறுக்கிறேன்
  வெறுத்துட்டேன் வெறுத்துப்போச்சு வெறுப்பா வெறுப்பு வெறுப்பேத்தாத வெறுப்பேத்தாதீங்க வெறுப்பேறுது வெறும் வெற்றிகரமா வெற்றிகரமாக வெற்றியடையட்டும் வெற்றியாளர்
  வெற்று வெலிய வெலியே வெல்கம்ங்க வெல்லம் வெளி வெளிக்கதவு வெளிக்குள் வெளிச்சம் வெளிப்படையா வெளிப்புற வெளிய வெளியா வெளியில வெளியிலிருந்து வெளியிலிருந்தே வெளியிலே
  வெளியிலேயே வெளியில் வெளியில்தான் வெளியிள வெளியூர வெளியூருக்கு வெளியூர் வெளியூர்ல வெளியே வெளியேதான் வெளியேற வெளியேறல வெளியேறிடணும் வெளியேறினேன் வெளியேறும்
  வெளியேறும்போது வெளியேறுற வெளில வெளிலருந்து வெளீய வெளுத்து வெளையாட வெள்ளம் வெள்ளரிக்காய் வெள்ளிக்கிழம வெள்ளிக்கிழமை வெள்ளிக்கிழமையில வெள்ளையா வெவரம் வேக
  வேகத்துக்கு வேகத்துல வேகம வேகமா வேகம் வேகம்தான் வேகுற வேட்டி வேட்டை வேணடாம் வேணடியிருக்கு வேணல வேணலாம் வேணலை வேணா வேணாங்க வேணாது வேணாம வேணாமா வேணாமாம் வேணாமே
  வேணாம் வேணாம்டா வேணாம்ன வேணாம்னு வேணாம்ன்னு வேணாம்பா வேணாலும் வேணியிருக்கு வேணியிருக்கும் வேணியிருந்தது வேணுங்கிறதை வேணுனது வேணும வேணுமா வேணுமாம் வேணுமா்னு
  வேணுமோ வேணும் வேணும்ங்கறதை வேணும்தான் வேணும்ன வேணும்னா வேணும்னாலும் வேணும்னு வேணும்னுதான் வேணும்பா வேணும்ல வேண்டல வேண்டலாம் வேண்டலே வேண்டவில்லை வேண்டவே
  வேண்டவேண்டாம் வேண்டா வேண்டாங்க வேண்டாத வேண்டாதா வேண்டாதுங்க வேண்டாதே வேண்டாம வேண்டாமா வேண்டாமான்னு வேண்டாமாம் வேண்டாமுங்க வேண்டாமே வேண்டாம் வேண்டாம்ங்க
  வேண்டாம்ன வேண்டாம்னா வேண்டாம்னு வேண்டாம்பா வேண்டாம்மா வேண்டாவெறுப்பா வேண்டி வேண்டிக்கிறேன்ங்க வேண்டினது வேண்டினாங்க வேண்டினான் வேண்டினார்கள் வேண்டினாள்
  வேண்டினேன் வேண்டினோம் வேண்டிய வேண்டியதாச்சு வேண்டியதாயிடுச்சு வேண்டியதில்ல வேண்டியதில்லை வேண்டியது வேண்டியதுதான் வேண்டியதை வேண்டியவர் வேண்டியாச்சு
  வேண்டியிருகு வேண்டியிருக்கலாம் வேண்டியிருக்காங்க வேண்டியிருக்காது வேண்டியிருக்கிறது வேண்டியிருக்கிறேன் வேண்டியிருக்கிறோம் வேண்டியிருக்கு வேண்டியிருக்கும்
  வேண்டியிருந்தது வேண்டியிருந்தா வேண்டியிருந்தாங்க வேண்டியிருந்தான் வேண்டியிருந்தார்கள் வேண்டியிருந்தாள் வேண்டியிருந்திருக்கும் வேண்டியிருந்துச்சு
  வேண்டியிருந்தேன் வேண்டியிருந்தோம் வேண்டியிருப்பாங்க வேண்டியிருப்பான் வேண்டியிருப்பேன் வேண்டியிருப்போம் வேண்டுகோளைப் வேண்டுமா வேண்டுமென்றால் வேண்டுமென்று
  வேண்டும் வேண்டும்தான் வேண்டும்ன வேண்டும்னா வேண்டும்னு வேண்டும்போல வேனாம் வேனும வேனுமா வேனும் வேனும்னா வேனும்னு வேன் வேன்டாம்னு வேயிட் வேர வேற வேறங்க வேறதா
  வேறது வேறன்னு வேறமாதிரி வேறயா வேறய்யா வேறா வேறாயிடுச்சு வேறாயிடும் வேறு வேறெதுவும் வேறொண்ணு வேறொன்னு வேறொன்று வேறொன்றும் வேறொரு வேறொருவர் வேல வேலயா வேலிக்கு
  வேலை வேலைகள் வேலைக்க வேலைக்காக வேலைக்காரரிடம் வேலைக்கு வேலைக்குப் வேலைக்குள்ள வேலைக்கெல்லாம் வேலைக்கே வேலைங்க வேலைதான் வேலைநாள் வேலைநாள்னு வேலைநேரம் வேலைன்னு
  வேலைப்பட்டியலை வேலைப்பளு வேலைப்பை வேலைய வேலையா வேலையால வேலையிருக்கு வேலையில வேலையிலிருந்து வேலையிலே வேலையிலேயே வேலையில் வேலையில்லாம வேலையில்லையா வேலையும்
  வேலையெல்லாம் வேலையே வேலையை வேலையைக் வேலையைச் வேலையைத் வேலையையும் வேலையோடு வேலைல வேலைலதான் வேலைலயே வேலைலிருந்து வேளை வேளைக்கு வேளையா வேளையில வேளையை வேஸ்ட்
  வேஸ்ட்டு வை வைஃபை வைக வைக்க வைக்கச் வைக்கணா வைக்கணுமாம் வைக்கணும் வைக்கணும்னு வைக்கத் வைக்கனும் வைக்கப் வைக்கப்போகிறான் வைக்கப்போகிறார்கள் வைக்கப்போகிறாள்
  வைக்கப்போகிறேன் வைக்கப்போகிறோம் வைக்கப்போறா வைக்கப்போறாங்க வைக்கப்போறான் வைக்கப்போறேன் வைக்கப்போறோம் வைக்கமாட்டா வைக்கமாட்டாங்க வைக்கமாட்டான் வைக்கமாட்டார்
  வைக்கமாட்டீங்க வைக்கமாட்டேன் வைக்கமாட்டோம் வைக்கற வைக்கறதா வைக்கறது வைக்கறாங்க வைக்கறாங்களா வைக்கறான் வைக்கறாய் வைக்கறார் வைக்கறார்கள் வைக்கறாள் வைக்கறியா
  வைக்கறீங்களா வைக்கறீயா வைக்கறீர்கள் வைக்கறேனுங்க வைக்கறேன் வைக்கறோம் வைக்கல வைக்கலாமா வைக்கலாமே வைக்கலாம் வைக்கலாம்னு வைக்கலை வைக்கலையே வைக்கவா வைக்கவில்லை
  வைக்கவும் வைக்கவேண்டும் வைக்காதிங்க வைக்காதீங் வைக்காதீங்க வைக்காதீர்கள் வைக்காதே வைக்காம வைக்காமல் வைக்கிற வைக்கிறதா வைக்கிறது வைக்கிறதுல வைக்கிறன்
  வைக்கிறப்போ வைக்கிறாங்க வைக்கிறாங்களா வைக்கிறான் வைக்கிறாயா வைக்கிறாய் வைக்கிறார் வைக்கிறார்களா வைக்கிறார்கள் வைக்கிறாள் வைக்கிறியா வைக்கிறீங்க வைக்கிறீங்களா
  வைக்கிறீயா வைக்கிறீர்கள் வைக்கிறேன வைக்கிறேன் வைக்கிறோம் வைக்குங்க வைக்குது வைக்கும்போது வைக்குற வைக்குறியா வைக்குறீங்களா வைக்குறேன் வைக்கோல் வைக்றேன் வைங்க
  வைச்ச வைச்சா வைச்சாங்க வைச்சாங்களாம் வைச்சான் வைச்சார் வைச்சிடு வைச்சிடுங்க வைச்சிருக்காங்க வைச்சிருக்கான் வைச்சிருக்கேன் வைச்சிருங்க வைச்சீங்க வைச்சு
  வைச்சுக்கங்க வைச்சுக்கோங்க வைச்சேன் வைச்சோம் வைத்த வைத்தது வைத்தான் வைத்தாய் வைத்தார் வைத்தார்கள் வைத்தாள் வைத்திருக்கிறது வைத்திருக்கிறான்
  வைத்திருக்கிறார்கள் வைத்திருக்கிறேன் வைத்திருக்கிறோம் வைத்திருக்கேன் வைத்திருக்கோம் வைத்தீர்கள் வைத்து வைத்துக்கறதா வைத்துக்கலாம் வைத்துக்கொள்ளுங்கள்
  வைத்துக்கோங்க வைத்துவிட வைத்துவிடுங்க வைத்துவிட்டு வைத்தேன் வைத்தோம் வைபா வைப்பதில வைப்பது வைப்பதுல வைப்பா வைப்பாங்க வைப்பான் வைப்பாய் வைப்பார் வைப்பார்கள்
  வைப்பாள் வைப்பீங்க வைப்பீர்கள் வைப்பேன் வைப்போம் வைப்ரேட் வைப்ரேட்டுல வைப்ரேஷன் வைப்ரேஷன்ல வையி வையு வையுங்க வையுங்களேன் வையுங்கள் வையேன் வொர்க்
  வொர்க்ஷாப்புக்கு ஷட்டவுன் ஷாக் ஷாப்பிங் ஷாப்பிங்ல ஷிஃப்டிலிருந்து ஷிஃப்டுக்கு ஷிஃப்டுக்குப் ஷிஃப்ட் ஷிஃப்ட்டுக்கு ஷிஃப்ட்டுக்குப் ஷிஃப்ட்ல ஷிப்டு ஷிப்டுக்கு
  ஷிப்டுல ஷிப்ட் ஷிப்ட்ல ஷிப்பர் ஷிப்பிங் ஷீட் ஷீட்ல ஷூ ஷெட்யூலைப் ஷேக் ஷேடு ஷேர் ஷோவ ஸாரி ஸ்கான் ஸ்காம் ஸ்கிப் ஸ்கிரின் ஸ்கிரீனை ஸ்கிரீன் ஸ்கிரீன்ல
  ஸ்கிரீன்ஷாட் ஸ்கீரின் ஸ்கூலிலிருந்து ஸ்கூலில் ஸ்கூலுகு ஸ்கூலுக்கு ஸ்கூல் ஸ்கூல்தான் ஸ்கூல்ல ஸ்கூல்லதான் ஸ்கூல்லே ஸ்கேன ஸ்கேனர் ஸ்கேன் ஸ்கேமா ஸ்கேம்
  ஸ்கேம்னுதான் ஸ்கோர் ஸ்க்ரீன் ஸ்க்ரீன்ல ஸ்க்ரூ ஸ்டக் ஸ்டடியில ஸ்டம்பே ஸ்டாஃப் ஸ்டாக் ஸ்டாண்டுக்கு ஸ்டாண்டுல ஸ்டாண்ட்ல ஸ்டாப் ஸ்டாப்பிலேயே ஸ்டாப்பு ஸ்டாப்புக்கு
  ஸ்டாப்புல ஸ்டாரை ஸ்டார்ட் ஸ்டிக்கர் ஸ்டூல்ல ஸ்டெப் ஸ்டெப்ஸ்ல ஸ்டேடஸ் ஸ்டேட்டஸை ஸ்டேட்டஸ் ஸ்டேட்டஸ்ல ஸ்டேஷனுக்கு ஸ்டேஷன்ல ஸ்டைலா ஸ்டைல் ஸ்ட்ரா ஸ்நாக்ஸுக்கு
  ஸ்நாக்ஸ் ஸ்பாம் ஸ்பின்னருக்கு ஸ்பின்னுக்கு ஸ்பீக்கர் ஸ்பீக்கர்ல ஸ்பீடா ஸ்பீடு ஸ்பூன் ஸ்பெசிபிகேஷன் ஸ்பெல்லிங் ஸ்பெஷலா ஸ்பெஷல் ஸ்மார்டா ஸ்மார்ட்டா ஸ்லட் ஸ்லாட்
  ஸ்லாட்டை ஸ்லிப் ஸ்லிப்புல ஸ்லிப்பை ஸ்லீவ் ஸ்லைடுதான் ஸ்லைடை ஸ்லைட்ஸ் ஸ்லோவா ஸ்வாப் ஸ்விட்சை ஸ்விட்சைப் ஸ்விட்ச் ஸ்வெட்டர் ஸ்வைப் ஹப் ஹப்பில ஹப்பில் ஹப்புக்கு
  ஹலோ ஹலோங்க ஹஹா ஹா ஹாஃப் ஹாட்ஸ்பாட்டை ஹாண்டில் ஹாய் ஹாய்ங்க ஹாரன் ஹார்டா ஹார்ன் ஹாலுக்கு ஹாலுக்குள்ளேயே ஹால்ல ஹாஸ்டலுக்கு ஹாஸ்டல்ல ஹாஸ்பிடலிலிருந்து
  ஹாஸ்பிடலில் ஹாஸ்பிடலுக்கு ஹாஸ்பிடலை ஹாஸ்பிடல் ஹாஸ்பிடல்ல ஹாஸ்பிடல்லதான் ஹாஸ்பிடல்லே ஹாஸ்பிட்டலுக்கு ஹாஸ்பிட்டல்ல ஹாஹா ஹிஹி ஹீரோ ஹீரோவோட ஹீஹீ ஹூக் ஹூம்
  ஹெட்ஃபோன் ஹெட்போன் ஹெட்போன்ல ஹெல்த் ஹெல்ப் ஹெல்மெட் ஹெவியா ஹே ஹேங் ஹேண்டோவர் ஹேப்பியா ஹேய் ஹையோ ஹைலைட்ஸ் ஹோம் ஹோம்வொர்க் ஹோம்வொர்க்கை ஹோல்டுல ஹோல்ட் ஹ்ம்ம்
`;

export const EVERYDAY_WORDS = [LATIN, HINDI, TAMIL].join(" ").trim().split(/\s+/);
