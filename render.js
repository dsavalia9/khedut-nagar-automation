const fs=require('fs'),path=require('path');
const logo=fs.readFileSync(path.join(__dirname,'assets/badge.png')).toString('base64');
const [inputFile,outputDir]=process.argv.slice(2);
if(!inputFile||!outputDir) throw Error('Usage: node render.js input.json output-dir');
const crops=JSON.parse(fs.readFileSync(inputFile,'utf8'));
fs.mkdirSync(outputDir,{recursive:true});
const markets={
'APMC Bagasara':'બગસરા','APMC HALVAD':'હળવદ','Anand(Veg,Yard,Anand) APMC':'આણંદ શાક યાર્ડ','Bhabhar APMC':'ભાભર','Bhavnagar APMC':'ભાવનગર','Borsad APMC':'બોરસદ','Botad APMC':'બોટાદ','Dahod(Veg. Market) APMC':'દાહોદ શાક યાર્ડ','Deesa APMC':'ડીસા','Deesa(Bhildi) APMC':'ભીલડી','Deesa(Deesa Veg Yard) APMC':'ડીસા શાક યાર્ડ','Dehgam APMC':'દહેગામ','Garudeshwal APMC':'ગરુડેશ્વર','Gondal APMC':'ગોંડલ','Gondal(Veg.market Gondal) APMC':'ગોંડલ શાક યાર્ડ','Harij APMC':'હારીજ','JASDAN APMC':'જસદણ','Jam Jodhpur APMC':'જામજોધપુર','Jam Khambalia APMC':'જામખંભાળિયા','Kadi APMC':'કડી','Lakhani APMC':'લાખણી','Mahuva(Station Road) APMC':'મહુવા (સ્ટેશન રોડ)','Mandvi APMC':'માંડવી','Mehsana(Mehsana Veg) APMC':'મહેસાણા શાક યાર્ડ','Morva Hafad APMC':'મોરવા હડફ','Navsari APMC':'નવસારી','Palanpur APMC':'પાલનપુર','Patan APMC':'પાટણ','Porbandar APMC':'પોરબંદર','Rajkot APMC':'રાજકોટ','Rajkot(Veg.Sub Yard) APMC':'રાજકોટ શાક યાર્ડ','Sanad APMC':'સાણંદ','Siddhpur APMC':'સિદ્ધપુર','Thara APMC':'થરા','Tharad APMC':'થરાદ','The Agricultural Produce Market Committee-Amreli':'અમરેલી','Unjha APMC':'ઊંઝા','Upleta APMC':'ઉપલેટા','Vankaner APMC':'વાંકાનેર','Visavadar APMC':'વિસાવદર','Visnagar APMC':'વિસનગર'
};
const varieties={'A-1, Green':'A-1 લીલા','Arhar (Whole)':'આખી તુવેર','Average':'સરેરાશ જાત','Average (Whole)':'સરેરાશ આખા','Black':'કાળા','Black Gram (Whole)':'આખા અડદ','Bold':'જાડા દાણા','Castor seed':'એરંડા બીજ','Coriander Seed':'ધાણા બીજ','Cummin Seed(Jeera)':'જીરું','Deshi':'દેશી','Deshi Red':'દેશી લાલ','Deshi White':'દેશી સફેદ','Desi (Whole)':'દેશી આખા','Desi(Whole)':'દેશી આખા','G20':'G20','Garlic':'લસણ','Green (Whole)':'લીલા આખા','Hybrid':'હાઇબ્રિડ','Hybrid/Local':'હાઇબ્રિડ / સ્થાનિક','Isabgul (Psyllium)':'ઈસબગુલ','Jowar ( White)':'સફેદ જુવાર','Jowar (Yellow)':'પીળી જુવાર','Local':'સ્થાનિક','Lokwan':'લોકવન','Lokwan Gujrat':'લોકવન ગુજરાત','Mustard':'રાયડો','Onion':'ડુંગળી','Other':'અન્ય જાત','Paddy':'ડાંગર','Potato':'બટાકા','Red':'લાલ','Sechor No. 1':'સેચોર નં. 1','Sharbati':'શરબતી','Soyabeen':'સોયાબીન','Tomato':'ટામેટાં','White':'સફેદ','Whole':'આખા'};
// Preserve the official names in the manifest; render Gujarati labels on the Story.
const marketAliases = {
 'amirgadh':'અમીરગઢ','amirgad':'અમીરગઢ','amirgarh':'અમીરગઢ','amirgadh apmc':'અમીરગઢ','ahmedabad':'અમદાવાદ','ahmedabad city':'અમદાવાદ','ahmedabad(daskroi)':'અમદાવાદ (દસ્ક્રોઈ)','amreli':'અમરેલી','anand':'આણંદ','ankleshwar':'અંકલેશ્વર','babra':'બાબરા','bagasara':'બગસરા','bajipura':'બાજીપુરા','balasinor':'બાલાસિનોર','bardoli':'બારડોલી','bavla':'બાવળા','bayad':'બાયડ','becharaji':'બેચરાજી','bhabhar':'ભાભર','bhachau':'ભચાઉ','bhanvad':'ભાણવડ','bharuch':'ભરૂચ','bhavnagar':'ભાવનગર','bhiloda':'ભિલોડા','bhildi':'ભીલડી','bhuj':'ભુજ','bilimora':'બીલીમોરા','borsad':'બોરસદ','botad':'બોટાદ','chansma':'ચાણસ્મા','chhota udepur':'છોટા ઉદેપુર','chotila':'ચોટીલા','dabhoi':'ડભોઈ','dahod':'દાહોદ','danta':'દાંતા','dantiwada':'દાંતીવાડા','deesa':'ડીસા','dehgam':'દહેગામ','dhanera':'ધાનેરા','dhandhuka':'ધંધુકા','dhanpur':'ધાનપુર','dharampur':'ધરમપુર','dhari':'ધારી','dholka':'ધોળકા','dhoraji':'ધોરાજી','dhrol':'ધ્રોલ','dhansura':'ધનસુરા','dhrangadhra':'ધ્રાંગધ્રા','dwarka':'દ્વારકા','gadhada':'ગઢડા','gandhidham':'ગાંધીધામ','gandhinagar':'ગાંધીનગર','garudeshwar':'ગરુડેશ્વર','godhra':'ગોધરા','gondal':'ગોંડલ','halol':'હાલોલ','halvad':'હળવદ','harij':'હારીજ','himmatnagar':'હિંમતનગર','idar':'ઈડર','jafrabad':'જાફરાબાદ','jalalpore':'જલાલપોર','jam jodhpur':'જામજોધપુર','jamjodhpur':'જામજોધપુર','jam khambalia':'જામખંભાળિયા','khambhalia':'ખંભાળિયા','jamnagar':'જામનગર','jasdan':'જસદણ','jetpur':'જેતપુર','jetpur pavi':'જેતપુર પાવી','jhalod':'ઝાલોદ','junagadh':'જૂનાગઢ','junagarh':'જૂનાગઢ','kadi':'કડી','kalavad':'કાલાવડ','kalol':'કલોલ','kalyanpur':'કલ્યાણપુર','kandla':'કંડલા','kapadvanj':'કપડવંજ','karjan':'કરજણ','kheda':'ખેડા','khedbrahma':'ખેડબ્રહ્મા','khambhat':'ખંભાત','kheralu':'ખેરાલુ','kodinar':'કોડીનાર','kukarmunda':'કુકરમુંડા','kutiyana':'કુતિયાણા','lakhani':'લાખણી','lakhpat':'લખપત','lalpur':'લાલપુર','lathi':'લાઠી','limbdi':'લીંબડી','limkheda':'લીમખેડા','lunawada':'લુણાવાડા','mahemdavad':'મહેમદાબાદ','mahesana':'મહેસાણા','mehsana':'મહેસાણા','mahuva':'મહુવા','malpur':'માલપુર','manavadar':'માણાવદર','mandal':'માંડલ','mandvi':'માંડવી','mangrol':'માંગરોળ','mansa':'માણસા','meghraj':'મેઘરજ','modasa':'મોડાસા','morbi':'મોરબી','morva hafad':'મોરવા હડફ','mundra':'મુન્દ્રા','nadiad':'નડિયાદ','nakhatrana':'નખત્રાણા','naliya':'નલિયા','nasvadi':'નસવાડી','navsari':'નવસારી','nizar':'નિઝર','okha':'ઓખા','olpad':'ઓલપાડ','padra':'પાદરા','palanpur':'પાલનપુર','palitana':'પાલીતાણા','pardi':'પારડી','patan':'પાટણ','patdi':'પાટડી','petlad':'પેટલાદ','porbandar':'પોરબંદર','prantij':'પ્રાંતિજ','radhanpur':'રાધનપુર','rajkot':'રાજકોટ','rajpipla':'રાજપીપળા','rajula':'રાજુલા','ranavav':'રાણાવાવ','ranpur':'રાણપુર','rapar':'રાપર','sami':'સામી','sanand':'સાણંદ','sanad':'સાણંદ','sankheda':'સંખેડા','santrampur':'સંતરામપુર','savarkundla':'સાવરકુંડલા','savli':'સાવલી','sayla':'સાયલા','shehra':'શહેરા','siddhpur':'સિદ્ધપુર','sidhpur':'સિદ્ધપુર','sihor':'સિહોર','sihor market':'સિહોર','sinor':'શિનોર','songadh':'સોનગઢ','surat':'સુરત','surendranagar':'સુરેન્દ્રનગર','talaja':'તળાજા','talala':'તાલાળા','talod':'તલોદ','thangadh':'થાનગઢ','thara':'થરા','tharad':'થરાદ','thasra':'ઠાસરા','tilakwada':'તિલકવાડા','umargam':'ઉમરગામ','umreth':'ઉમરેઠ','una':'ઊના','unjha':'ઊંઝા','upleta':'ઉપલેટા','vadali':'વડાલી','vadgam':'વડગામ','vadnagar':'વડનગર','vadodara':'વડોદરા','vaghodia':'વાઘોડિયા','valia':'વાલિયા','valsad':'વલસાડ','vanthali':'વંથલી','vapi':'વાપી','vav':'વાવ','veraval':'વેરાવળ','vijapur':'વિજાપુર','viramgam':'વિરમગામ','visavadar':'વિસાવદર','visnagar':'વિસનગર','vyara':'વ્યારા','wadhwan':'વઢવાણ','wankaner':'વાંકાનેર'
};
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const exactMarkets=Object.fromEntries(Object.entries(markets).map(([k,v])=>[norm(k),v]));
const exactVarieties=Object.fromEntries(Object.entries(varieties).map(([k,v])=>[norm(k),v]));
Object.assign(exactVarieties,{'faq':'સામાન્ય ગુણવત્તા','fair average quality':'સામાન્ય ગુણવત્તા','standard':'પ્રમાણિત જાત','average quality':'સરેરાશ ગુણવત્તા','hybrid':'હાઇબ્રિડ','local':'સ્થાનિક','other':'અન્ય જાત','medium':'મધ્યમ','large':'મોટા','small':'નાના','fine':'બારીક','super fine':'અતિ બારીક','long':'લાંબા','round':'ગોળ','green':'લીલા','yellow':'પીળા','black':'કાળા','white':'સફેદ','red':'લાલ','desi':'દેશી','deshi':'દેશી','bt cotton':'બીટી કપાસ','cotton':'કપાસ','groundnut':'મગફળી','groundnut':'મગફળી','bunch':'ઝૂમખા','bold':'જાડા દાણા','dry':'સૂકા','fresh':'તાજા','grade a':'એ ગ્રેડ','grade b':'બી ગ્રેડ','grade c':'સી ગ્રેડ','a grade':'એ ગ્રેડ','b grade':'બી ગ્રેડ','c grade':'સી ગ્રેડ','other grade':'અન્ય ગ્રેડ','unknown':'જાત નોંધાઈ નથી','unspecified':'જાત નોંધાઈ નથી','n/a':'જાત નોંધાઈ નથી'});
const cropAliases={'apple':'સફરજન','banana - green':'કાચાં કેળાં','banana-green':'કાચાં કેળાં','banana (green)':'કાચાં કેળાં','french beans (frasbean)':'ફણસી','french beans':'ફણસી','beans (bhaji)':'ફણસી','tinda':'ટીંડા','tinda (tinda)':'ટીંડા','colocasia':'અળવી','cluster beans':'ગવાર','guar (cluster beans)':'ગવાર','guar (cluster bean)':'ગવાર','chilly capsicum':'કેપ્સિકમ','capsicum':'કેપ્સિકમ','green peas':'લીલા વટાણા','peas wet':'લીલા વટાણા','peas(dry)':'સૂકા વટાણા','cucumbar(kheera)':'કાકડી','pointed gourd (parval)':'પરવળ','ridgeguard(tori)':'તુરીયા','ridge gourd':'તુરીયા','knool khol':'ગાંઠકોબી','knol khol':'ગાંઠકોબી','snake gourd':'ચીચીંડા','ashgourd':'સફેદ કોળું','ash gourd':'સફેદ કોળું','beetroot':'બીટ','carrot':'ગાજર','raddish':'મૂળા','radish':'મૂળા','sweet potato':'શક્કરિયાં','sweet corn':'મીઠી મકાઈ','coconut':'નાળિયેર','coconut oil':'નાળિયેર તેલ','chikoos(sapota)':'ચીકુ','sapota':'ચીકુ','papaya (raw)':'કાચાં પપૈયાં','papaya raw':'કાચાં પપૈયાં','guava':'જામફળ','pineapple':'અનાનસ','pear(marasebu)':'નાસપતી','pear':'નાસપતી','litchi':'લીચી','orange':'સંતરાં','lemon':'લીંબુ','green chilli':'લીલાં મરચાં','dry chillies':'સૂકાં મરચાં','ginger(green)':'આદુ','ginger(dry)':'સૂકું આદુ','coriander(leaves)':'લીલા ધાણા','mint(pudina)':'ફુદીનો','methi(leaves)':'લીલી મેથી','methi seeds':'મેથી','ajwan':'અજમો','fennel':'વરિયાળી','jaggery':'ગોળ','gur(jaggery)':'ગોળ','sugar':'ખાંડ','green fodder':'લીલો ઘાસચારો'};
// Official commodity / variety aliases reviewed against the 27 Dec image set.
Object.assign(cropAliases, {
 'guar':'ગવાર','gwar':'ગવાર','gawar':'ગવાર','guvar':'ગવાર','gavar':'ગવાર','guar seed':'ગવાર બીજ',
 'moath dal':'મઠની દાળ','moth dal':'મઠની દાળ','moath':'મઠ','moth':'મઠ',
 'seetapal':'સીતાફળ','sitapal':'સીતાફળ','sitaphal':'સીતાફળ','seetaphal':'સીતાફળ','seethaphal':'સીતાફળ','seethafal':'સીતાફળ','seetafal':'સીતાફળ','sitafal':'સીતાફળ','sithafal':'સીતાફળ',
 'custard apple':'સીતાફળ','custard apple (sharifa)':'સીતાફળ'
});
Object.assign(marketAliases, {'damnagar':'દામનગર','dam nagar':'દામનગર'});
Object.assign(exactVarieties, {
 'banana':'કેળાં','banana - ripe':'પાકાં કેળાં','banana ripe':'પાકાં કેળાં','ripe banana':'પાકાં કેળાં',
 'banana - green':'કાચાં કેળાં','banana green':'કાચાં કેળાં',
 'ber':'બોર','ber(zizyphus)':'બોર','ber(zizyphus/borehannu)':'બોર','zizyphus':'બોર',
 'bhindi':'ભીંડા','bhindi(ladies finger)':'ભીંડા','ladies finger':'ભીંડા','okra':'ભીંડા',
 'bitter gourd':'કારેલાં','bottle gourd':'દૂધી',
 'brinjal':'રીંગણ','cabbage':'કોબીજ','carrot':'ગાજર','cauliflower':'ફૂલકોબી',
 'sapota':'ચીકુ','chikoo':'ચીકુ','chikoos(sapota)':'ચીકુ',
 'coriander':'ધાણા','coriander(leaves)':'લીલા ધાણા','coriander leaves':'લીલા ધાણા',
 'cucumber':'કાકડી','cucumbar':'કાકડી','cucumber(kheera)':'કાકડી','cucumbar(kheera)':'કાકડી','kheera':'કાકડી',
 'green ginger':'લીલું આદુ','ginger(green)':'લીલું આદુ','ginger green':'લીલું આદુ','ginger':'આદુ',
 'green chilli':'લીલાં મરચાં','green chilly':'લીલાં મરચાં','green chillies':'લીલાં મરચાં',
 'guar':'ગવાર','gwar':'ગવાર','gawar':'ગવાર','guvar':'ગવાર','gavar':'ગવાર','guar (cluster beans)':'ગવાર','cluster beans':'ગવાર',
 'guar seed':'ગવાર બીજ','guar seed(cluster beans seed)':'ગવાર બીજ',
 'guava':'જામફળ','lemon':'લીંબુ','orange':'સંતરાં','pomegranate':'દાડમ',
 'pumpkin':'કોળું','radish':'મૂળા','raddish':'મૂળા',
 'seetapal':'સીતાફળ','sitapal':'સીતાફળ','sitaphal':'સીતાફળ','seetaphal':'સીતાફળ','seethaphal':'સીતાફળ','seethafal':'સીતાફળ','seetafal':'સીતાફળ','sitafal':'સીતાફળ','sithafal':'સીતાફળ','custard apple':'સીતાફળ',
 'sweet potato':'શક્કરિયાં','sweetpotato':'શક્કરિયાં',
 'moath (w)':'આખા મઠ','moth (w)':'આખા મઠ','moath (whole)':'આખા મઠ','moth (whole)':'આખા મઠ',
 'moath dal':'મઠની દાળ','moth dal':'મઠની દાળ',
 '147 average':'147 – સરેરાશ','non-faq':'એફએક્યૂ ધોરણ સિવાય','non faq':'એફએક્યૂ ધોરણ સિવાય',
 'tomato':'ટામેટાં','potato':'બટાકા','papaya':'પપૈયાં'
});
// Explicit Gujarati labels for source spellings seen on 28 Dec; no phonetic fallback.
Object.assign(marketAliases,{
 'vadhvan':'વઢવાણ','vadhwan':'વઢવાણ','wadhvan':'વઢવાણ','wadhwan':'વઢવાણ',
 'bardoli(kadod)':'બારડોલી (કડોદ)','bhesan':'ભેંસાણ','bodeliu':'બોડેલી','bodeli':'બોડેલી',
 'chikli(khorgam)':'ચીખલી (ખોરગામ)','chikhli(khorgam)':'ચીખલી (ખોરગામ)','chikhli':'ચીખલી',
 'hadad':'હડાદ','himatnagar':'હિંમતનગર','himatnagar(veg.market himatnagar)':'હિંમતનગર શાકભાજી યાર્ડ',
 'himmatnagar(veg.market himatnagar)':'હિંમતનગર શાકભાજી યાર્ડ',
 'jasdan(vichhiya)':'જસદણ (વીંછિયા)','jetpur(dist.rajkot)':'જેતપુર (રાજકોટ જિલ્લો)',
 'kadi(kadi cotton yard)':'કડી (કપાસ યાર્ડ)','kalediya':'કાલેડિયા','limdi':'લીંબડી',
 'mahuva(anaval)':'મહુવા (અનાવલ)','mehsana(jornang)':'મહેસાણા (જોરણંગ)',
 'modasa(tintoi)':'મોડાસા (ટીંટોઈ)','modasar':'મોડાસર',
 'pardi(motavagachiya)':'પારડી (મોટા વાગાછિયા)','pardi(ugvada)':'પારડી (ઉગવાડા)','pardi(vapi)':'પારડી (વાપી)',
 'songadh(badarpada)':'સોનગઢ (બાદરપાડા)','songadh(umrada)':'સોનગઢ (ઉમરદા)',
 'talalagir':'તાલાળા (ગીર)','unava':'ઊનાવા','varahi':'વારાહી',
 'savarkundla':'સાવરકુંડલા','sawarkundla':'સાવરકુંડલા','savar kundla':'સાવરકુંડલા'
});
Object.assign(cropAliases,{
 'cowpea(veg)':'લીલી ચોળી','elephant yam(suran)/amorphophallus':'સૂરણ','elephant yam(suran)':'સૂરણ',
 'gram raw(chholia)':'લીલા ચણા','ground nut seed':'મગફળીનું બિયારણ','indian beans(seam)':'વાલોળ',
 'little gourd(kundru)':'ટીંડોરા','mango(raw-ripe)':'કાચી/પાકી કેરી','millets':'મિલેટ્સ (શ્રી અન્ન)',
 'onion green':'લીલી ડુંગળી','pea pod/pea cod/हरी मटर':'વટાણાની શીંગો','pea pod':'વટાણાની શીંગો',
 'peas cod':'વટાણાની શીંગો','pegeon pea(arhar fali)':'લીલી તુવેરની શીંગો','pigeon pea(arhar fali)':'લીલી તુવેરની શીંગો',
 'rat tail radish(mogari)':'મોગરી','sponge gourd':'ગલકા','surat beans(papadi)':'સુરતી પાપડી',
 'turmeric(raw)':'લીલી હળદર','yam(ratalu)':'રતાળુ','capsicum':'શિમલા મરચાં','chilly capsicum':'શિમલા મરચાં',
 'drumstick':'સરગવાની શીંગ','spinach':'પાલક','methi':'મેથી','mint(pudina)':'ફુદીનો',
 'guaar':'ગવાર','sesame':'તલ'
});
Object.assign(exactVarieties,{
 '777 new ind':'777 ન્યૂ ઇન્ડ','balli/habbu':'બલ્લી/હબ્બુ',
 'co-2 (unginned)':'સીઓ-2 (બીજ સહિત)','cotton (unginned)':'બીજ સહિત કપાસ','h.b (unginned)':'એચ.બી. (બીજ સહિત)',
 'grade range-3':'ગ્રેડ શ્રેણી-3','hybrid red (cattle feed)':'લાલ સંકર જાત (પશુઆહાર)',
 'medium fine':'મધ્યમ બારીક','milbar':'મિલબાર','narma bt cotton':'નરમા બીટી કપાસ',
 'nasik':'નાશિક','rajkot t-9':'રાજકોટ ટી-9','seed':'બિયારણ','sesame':'તલ','guaar':'ગવાર',
 'shanker 6 (b) 30mm fine':'શંકર-6 (બી), 30 મિમી બારીક','g20':'જી-20',
 'a-1, green':'એ-1 લીલા','non-faq':'સામાન્ય ગુણવત્તાના ધોરણ સિવાય','non faq':'સામાન્ય ગુણવત્તાના ધોરણ સિવાય',
 'standard':'પ્રમાણભૂત ગુણવત્તા'
});
// Additional official source labels received in the afternoon run.
Object.assign(marketAliases,{'taleja':'તળાજા','ahwa-dang':'આહવા (ડાંગ)','ahwa':'આહવા'});
Object.assign(cropAliases,{'barley(jau)':'જવ','paddy(fine/superfine/grade a)':'બારીક ડાંગર','rajgir':'રાજગરો','tender coconut':'લીલું નાળિયેર'});
Object.assign(exactVarieties,{'h.y.4 (unginned)':'એચ.વાય.-4 (બીજ સહિત)','white (whole)':'સફેદ આખા','caster':'એરંડા','white (safed)':'સફેદ','pomogranate':'દાડમ','mousambi':'મોસંબી','paddy fine':'બારીક ડાંગર','rajgir':'રાજગરો','kalyan':'કલ્યાણ'});
// Reviewed aliases first received in the later afternoon feed.
Object.assign(marketAliases,{'dhragradhra':'ધ્રાંગધ્રા','kalawad':'કાલાવડ','lakhtar':'લખતર','thara(shihori)':'થરા (શિહોરી)','khambhat(grain market)':'ખંભાત (અનાજ યાર્ડ)','dasada patadi':'દસાડા (પાટડી)','tharad(rah)':'થરાદ (રાહ)','vijapur(gojjariya)':'વિજાપુર (ગોઝારિયા)','vijapur(kukarvada)':'વિજાપુર (કુકરવાડા)','tarapur':'તારાપુર','ahmedabad(chimanbhai patal market vasana)':'અમદાવાદ (ચીમનભાઈ પટેલ માર્કેટ, વાસણા)','kalol(veg,market,kalol)':'કલોલ શાક યાર્ડ','vijapur(vegetable)':'વિજાપુર શાક યાર્ડ'});
Object.assign(cropAliases,{'cotton seed':'કપાસિયા','groundnut(split)':'મગફળીના ફાડિયા','kabuli chana(chickpeas-white)':'કાબુલી ચણા','kulthi(horse gram)':'કળથી','long melon(kakri)':'લાંબી કાકડી','soanf':'વરિયાળી'});
Object.assign(exactVarieties,{'grade range-1':'ગ્રેડ શ્રેણી-1','sonalika':'સોનાલિકા','tur/arhar-organic':'સજીવ તુવેર','chips':'ચિપ્સ જાત','jalander':'જલંધર','amruthapani':'અમૃતપાણી','horse gram (whole)':'આખી કળથી','long melon (kakri)':'લાંબી કાકડી','darjeeling':'દાર્જિલિંગ','water melon':'તરબૂચ'});
// Normalize Latin punctuation and source spelling variants. Unknown identities are held back.
const aliasKey=s=>norm(s).replace(/[^a-z0-9]+/g,'');
const marketByAlias=Object.fromEntries(Object.entries(marketAliases).map(([k,v])=>[aliasKey(k),v]));
const varietyByAlias=Object.fromEntries(Object.entries(exactVarieties).map(([k,v])=>[aliasKey(k),v]));
const cropByAlias=Object.fromEntries(Object.entries(cropAliases).map(([k,v])=>[aliasKey(k),v]));
const letters={a:'એ',b:'બી',c:'સી',d:'ડી',e:'ઈ',f:'એફ',g:'જી',h:'એચ',i:'આઈ',j:'જે',k:'કે',l:'એલ',m:'એમ',n:'એન',o:'ઓ',p:'પી',q:'ક્યૂ',r:'આર',s:'એસ',t:'ટી',u:'યુ',v:'વી',w:'ડબલ્યુ',x:'એક્સ',y:'વાય',z:'ઝેડ'};
const guj=s=>typeof s==='string'&&/[\u0A80-\u0AFF]/.test(s)&&!/[A-Za-z\u0900-\u097F]/.test(s);
function codeLabel(s){return String(s).replace(/[A-Za-z]/g,c=>letters[c.toLowerCase()]);}
function marketName(s){
 if(guj(s))return s;
 let k=norm(s);if(exactMarkets[k])return exactMarkets[k];
 k=k.replace(/^(?:the )?agricultural produce market committee[\s-]*/,'').replace(/^apmc\s+|\s+apmc$/g,'').trim();
 return marketAliases[k]||marketByAlias[aliasKey(k)]||null;
}
function varietyName(s){
 const result=String(s).split(/\s*·\s*/).map(part=>{
  if(guj(part))return part;
  const k=norm(part),known=exactVarieties[k]||varietyByAlias[aliasKey(k)]||cropByAlias[aliasKey(k)];
  if(known)return codeLabel(known);
  if(/^[A-Za-z]{1,4}[- ]?\d+(?:[-/]\d+)?$/.test(part))return codeLabel(part);
  return null;
 });
 return result.includes(null)?null:[...new Set(result)].join(' · ');
}
function cropName(s){if(guj(s))return s;const k=norm(s);return cropAliases[k]||cropByAlias[aliasKey(k)]||null;}
const pending=[], groups=new Map();
for(const c of crops){
 const name=cropName(c.crop)||cropName(c.name);
 if(!name){pending.push({reason:'crop',crop:c.crop,date:c.date,rows:c.rows});continue;}
 const key=JSON.stringify([c.crop||name,c.date]);
 if(!groups.has(key))groups.set(key,{...c,displayName:name,rows:[]});
 for(const row of c.rows){
  const market=marketName(row.market),variety=varietyName(row.variety);
  if(!market||!variety){pending.push({reason:!market?'market':'variety/grade',crop:c.crop||name,date:c.date,row});continue;}
  groups.get(key).rows.push({...row,displayMarket:market,displayVariety:variety});
 }
}
const MAX_ROWS_PER_STORY=15;
const verifiedPages=[];
for(const c of groups.values()){
 const count=Math.ceil(c.rows.length/MAX_ROWS_PER_STORY);
 for(let i=0;i<count;i++){
  const stem=c.filename.replace(/-p[0-9]+$/,'');
  const filename=/-p[0-9]+$/.test(c.filename)?stem+'-p'+String(i+1).padStart(3,'0'):c.filename;
  verifiedPages.push({...c,filename,part:i+1,pages:count,rows:c.rows.slice(i*MAX_ROWS_PER_STORY,(i+1)*MAX_ROWS_PER_STORY)});
 }
}
for(const entry of pending)console.warn('Gujarati review required; not rendered:',JSON.stringify(entry));
fs.writeFileSync(path.join(outputDir,'review-required.json'),JSON.stringify(pending,null,2));
console.log('Gujarati review: '+pending.length+' unmapped entries held back; '+verifiedPages.length+' verified Story pages.');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const txt=(x,y,s,size,fill,weight='normal',anchor='start',font='Noto Sans Gujarati')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;
const cropTitles={'રાજગરો':'રાજગરાના','લીલું નાળિયેર':'લીલા નાળિયેરના','મગફળીનું બિયારણ':'મગફળીના બિયારણના','મિલેટ્સ (શ્રી અન્ન)':'મિલેટ્સ (શ્રી અન્ન)ના','લીલી તુવેરની શીંગો':'લીલી તુવેરની શીંગોના','વટાણાની શીંગો':'વટાણાની શીંગોના','સરગવાની શીંગ':'સરગવાની શીંગના','કોળું':'કોળાના','જીરું':'જીરાના','ઘઉં':'ઘઉંના','ટામેટાં':'ટામેટાંના','બટાકા':'બટાકાના','એરંડા':'એરંડાના','ધાણા':'ધાણાના'};
for(const c of verifiedPages){
 const rows=c.rows;if(!rows.length||rows.length>MAX_ROWS_PER_STORY)throw Error('Invalid page size');
 const dense=rows.length>6, compact=rows.length>12;
 // Keep the full logo, brand name and handle above the tallest Gujarati title glyph.
 const logoY=compact?163:dense?198:302;
 const brandY=logoY-(dense?5:6), handleY=logoY+(dense?34:44);
 const tableY=compact?390:dense?430:576, headerH=dense?70:90, rowH=compact?Math.min(90,Math.floor(1125/rows.length)):dense?Math.min(108,Math.floor(1020/rows.length)):115;
 const height=headerH+rows.length*rowH, bottom=tableY+height, noteY=bottom+(compact?34:dense?38:59);
 const name=c.displayName; const title=(cropTitles[name]||name+'ના')+' બજારભાવ'; const tt=title.length>28?53:title.length>23?62:73;
 const dateWords=['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઑગસ્ટ','સપ્ટેમ્બર','ઑક્ટોબર','નવેમ્બર','ડિસેમ્બર']; const [yyyy,mm,dd]=c.date.split('-');const dateLabel=`${Number(dd)} ${dateWords[Number(mm)-1]} ${yyyy}`;const pageLabel=[c.historical?'છેલ્લે ઉપલબ્ધ ભાવ':'',c.pages>1?`ભાગ ${c.part}/${c.pages}`:''].filter(Boolean).join(' · ');
 const s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1C5337"/><stop offset="1" stop-color="#0A2A21"/></linearGradient><clipPath id="logo"><circle cx="144" cy="${logoY}" r="${dense?56:72}"/></clipPath><clipPath id="table"><rect x="68" y="${tableY}" width="944" height="${height}" rx="28"/></clipPath></defs>
<rect width="1080" height="1920" fill="url(#bg)"/><circle cx="1120" cy="90" r="400" fill="none" stroke="#92A76B" opacity=".20" stroke-width="2"/><circle cx="1120" cy="90" r="450" fill="none" stroke="#92A76B" opacity=".13" stroke-width="2"/><circle cx="1120" cy="90" r="500" fill="none" stroke="#92A76B" opacity=".08" stroke-width="2"/>
<circle cx="144" cy="${logoY}" r="${dense?60:76}" fill="#EBC66A"/><image x="${dense?88:72}" y="${logoY-(dense?56:72)}" width="${dense?112:144}" height="${dense?112:144}" xlink:href="data:image/png;base64,${logo}" clip-path="url(#logo)"/>
${txt(dense?226:246,brandY,'ખેડૂતનગર',49,'#FFF4D9','bold')}${txt(dense?228:248,handleY,'@khedut_nagar',30,'#CDDDBF','normal','start','Noto Sans')}
${txt(68,compact?309:dense?349:485,title,dense?Math.min(tt,58):tt,'#FFF4D9','bold')}${pageLabel?txt(1010,handleY,pageLabel,26,'#EBC66A','bold','end'):''}
${txt(70,compact?361:dense?401:539,'પ્રતિ 20 કિલો (1 મણ)',35,'#D4E3C9')}<rect x="714" y="${compact?318:dense?358:496}" width="298" height="56" fill="#EBC66A" rx="10"/>${txt(863,compact?355:dense?395:533,dateLabel,29,'#153C28','bold','middle')}
<g clip-path="url(#table)"><rect x="68" y="${tableY}" width="944" height="${height}" fill="#FFFAEF"/><rect x="68" y="${tableY}" width="944" height="${headerH}" fill="#D9E6CC"/>
${txt(97,tableY+(dense?46:56),'માર્કેટ યાર્ડ / જાત',28,'#203B2B','bold')}${txt(488,tableY+(dense?46:56),'નીચો',30,'#203B2B','bold','middle')}${txt(678,tableY+(dense?46:56),'ઊંચો',30,'#203B2B','bold','middle')}${txt(884,tableY+(dense?46:56),'પ્રચલિત',30,'#203B2B','bold','middle')}
${rows.map((r,i)=>{const y=tableY+headerH+i*rowH;const mk=r.displayMarket;const size=mk.length>=30?20:mk.length>=22?24:mk.length>=18?28:mk.length>=14?32:37;const variety=r.displayVariety;const vs=variety.length>32?16:variety.length>25?19:24;return `<rect x="68" y="${y}" width="944" height="${rowH}" fill="${i%2?'#F6F4E7':'#FFFAEF'}"/><rect x="778" y="${y+(dense?13:22)}" width="213" height="${dense?rowH-26:71}" rx="12" fill="#E4EED8"/>${`<svg x="96" y="${y+(dense?3:12)}" width="345" height="${dense?40:49}" viewBox="0 0 345 49">${txt(1,36,mk,dense?Math.min(size,34):size,'#203B2B','bold')}</svg>`}${`<svg x="96" y="${y+(dense?40:58)}" width="345" height="${dense?32:40}" viewBox="0 0 345 40">${txt(1,28,variety,dense?Math.min(vs,23):vs,'#637D65')}</svg>`}${txt(488,y+Math.round(rowH*.61),'₹'+r.minimum,32,'#344B3C','bold','middle','Noto Sans')}${txt(678,y+Math.round(rowH*.61),'₹'+r.maximum,32,'#344B3C','bold','middle','Noto Sans')}${txt(884,y+Math.round(rowH*.61),'₹'+r.modal,r.modal.length>6?30:34,'#13562C','bold','middle','Noto Sans')}<line x1="96" y1="${y+rowH-1}" x2="987" y2="${y+rowH-1}" stroke="#DDE1D1" stroke-width="1"/>`}).join('')}
</g>
${txt(73,noteY,c.sourceLabel||'સ્રોત: AGMARKNET (ભારત સરકાર) · agmarknet.gov.in',27,'#D1E0C7')}
${txt(73,noteY+(dense?34:43),'દર્શાવેલા ભાવ સંબંધિત માર્કેટ યાર્ડના છે.',26,'#B5CCB4')}
${txt(73,noteY+(dense?66:83),'પાકની જાત અને ગુણવત્તા મુજબ ભાવ બદલાઈ શકે છે.',26,'#B5CCB4')}
<line x1="72" y1="${noteY+(dense?88:116)}" x2="1008" y2="${noteY+(dense?88:116)}" stroke="#77916D" stroke-width="1"/>
${txt(540,noteY+(dense?132:175),'રોજના બજારભાવ માટે ફોલો કરો',37,'#F6D47C','bold','middle')}
${txt(540,noteY+(dense?173:229),'આપણો ખેડૂત, આપણું નગર.',31,'#D2E2C8','normal','middle')}
</svg>`;
 const file=c.filename;
 if(!/^[a-zA-Z0-9_-]+$/.test(file)) throw Error('Invalid filename');
 fs.writeFileSync(path.join(outputDir,file+'.svg'),s)
}
