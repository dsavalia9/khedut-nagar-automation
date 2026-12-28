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
// Ignore punctuation and spacing in Latin source synonyms, not in Gujarati names.
const aliasKey=s=>norm(s).replace(/[^a-z0-9]+/g,'');
const marketByAlias=Object.fromEntries(Object.entries(marketAliases).map(([k,v])=>[aliasKey(k),v]));
const varietyByAlias=Object.fromEntries(Object.entries(exactVarieties).map(([k,v])=>[aliasKey(k),v]));
const cropByAlias=Object.fromEntries(Object.entries(cropAliases).map(([k,v])=>[aliasKey(k),v]));
// Unknown labels are transliterated, not replaced by invented crop/variety identities.
const letters={a:'એ',b:'બી',c:'સી',d:'ડી',e:'ઈ',f:'એફ',g:'જી',h:'એચ',i:'આઈ',j:'જે',k:'કે',l:'એલ',m:'એમ',n:'એન',o:'ઓ',p:'પી',q:'ક્યૂ',r:'આર',s:'એસ',t:'ટી',u:'યુ',v:'વી',w:'ડબલ્યુ',x:'એક્સ',y:'વાય',z:'ઝેડ'};
const cons={chh:'છ',kh:'ખ',gh:'ઘ',ch:'ચ',jh:'ઝ',th:'થ',dh:'ધ',ph:'ફ',bh:'ભ',sh:'શ',ng:'ંગ',ny:'ઞ',k:'ક',g:'ગ',c:'ક',j:'જ',t:'ત',d:'દ',n:'ન',p:'પ',b:'બ',m:'મ',y:'ય',r:'ર',l:'લ',v:'વ',w:'વ',s:'સ',h:'હ',f:'ફ',z:'ઝ',q:'ક',x:'ક્સ'};
const vowels={a:['અ',''],aa:['આ','ા'],ai:['ઐ','ૈ'],au:['ઔ','ૌ'],ee:['ઈ','ી'],ii:['ઈ','ી'],oo:['ઊ','ૂ'],uu:['ઊ','ૂ'],i:['ઇ','િ'],u:['ઉ','ુ'],e:['એ','ે'],o:['ઓ','ો']};
const keysC=Object.keys(cons).sort((a,b)=>b.length-a.length), keysV=Object.keys(vowels).sort((a,b)=>b.length-a.length);
function phonetic(w){let a=w.toLowerCase(),out='',i=0;while(i<a.length){const v=keysV.find(k=>a.startsWith(k,i));if(v){out+=vowels[v][0];i+=v.length;continue;}const c=keysC.find(k=>a.startsWith(k,i));if(!c){out+=letters[a[i]]||a[i];i++;continue;}out+=cons[c];i+=c.length;const next=keysV.find(k=>a.startsWith(k,i));if(next){out+=vowels[next][1];i+=next.length;}else if(i<a.length){out+='્';}}return out;}
function gujaratiFallback(s){return String(s).replace(/[A-Za-z]+/g,w=>/^[A-Z]{1,6}$/.test(w)?Array.from(w.toLowerCase()).map(x=>letters[x]).join(''):phonetic(w));}
function marketName(s){let k=norm(s);if(exactMarkets[k])return exactMarkets[k];k=k.replace(/^apmc\s+/,'').replace(/\s+apmc$/,'').trim();if(marketAliases[k]||marketByAlias[aliasKey(k)])return marketAliases[k]||marketByAlias[aliasKey(k)];if(/\bveg(?:etable|\.?)\b|veg[.\s,_-]/i.test(k)){let base=k.split(/[\s(,]/)[0];let b=marketAliases[base];if(b)return b+' શાક યાર્ડ';}console.warn('Unmapped market transliterated:',s);return gujaratiFallback(k.replace(/\bmarket\b/gi,' યાર્ડ '));}
function varietyName(s){return [...new Set(String(s).split(/\s*·\s*/).map(part=>{const k=norm(part);const known=exactVarieties[k]||varietyByAlias[aliasKey(k)]||cropByAlias[aliasKey(k)];if(known)return gujaratiFallback(known);if(/^[A-Za-z]{1,4}[- ]?\d+(?:[-/]\d+)?$/.test(part))return gujaratiFallback(part);console.warn('Unmapped variety/grade transliterated:',part);return gujaratiFallback(part);}))].join(' · ');}
function cropName(s){const k=norm(s);if(cropAliases[k]||cropByAlias[aliasKey(k)])return cropAliases[k]||cropByAlias[aliasKey(k)];if(/[A-Za-z]/.test(s)){console.warn('Unmapped crop transliterated:',s);return gujaratiFallback(s);}return s;}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const txt=(x,y,s,size,fill,weight='normal',anchor='start',font='Noto Sans Gujarati')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;
const cropTitles={'કોળું':'કોળાના','જીરું':'જીરાના','ઘઉં':'ઘઉંના','ટામેટાં':'ટામેટાંના','બટાકા':'બટાકાના','એરંડા':'એરંડાના','ધાણા':'ધાણાના'};
for(const [j,c] of crops.entries()){
 const rows=c.rows;if(!rows.length||rows.length>6)throw Error('Invalid page size');
 const height=90+rows.length*115, bottom=576+height, noteY=bottom+59;
 const name=cropName(cropAliases[norm(c.crop)]||cropByAlias[aliasKey(c.crop)]||c.name); const title=(cropTitles[name]||name+'ના')+' બજારભાવ'; const tt=title.length>28?53:title.length>23?62:73;
 const dateWords=['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઑગસ્ટ','સપ્ટેમ્બર','ઑક્ટોબર','નવેમ્બર','ડિસેમ્બર']; const [yyyy,mm,dd]=c.date.split('-');const dateLabel=`${Number(dd)} ${dateWords[Number(mm)-1]} ${yyyy}`;const pageLabel=[c.historical?'છેલ્લે ઉપલબ્ધ ભાવ':'',c.pages>1?`ભાગ ${c.part}/${c.pages}`:''].filter(Boolean).join(' · ');
 const s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1C5337"/><stop offset="1" stop-color="#0A2A21"/></linearGradient><clipPath id="logo"><circle cx="144" cy="302" r="72"/></clipPath><clipPath id="table"><rect x="68" y="576" width="944" height="${height}" rx="28"/></clipPath></defs>
<rect width="1080" height="1920" fill="url(#bg)"/><circle cx="1120" cy="90" r="400" fill="none" stroke="#92A76B" opacity=".20" stroke-width="2"/><circle cx="1120" cy="90" r="450" fill="none" stroke="#92A76B" opacity=".13" stroke-width="2"/><circle cx="1120" cy="90" r="500" fill="none" stroke="#92A76B" opacity=".08" stroke-width="2"/>
<circle cx="144" cy="302" r="76" fill="#EBC66A"/><image x="72" y="230" width="144" height="144" xlink:href="data:image/png;base64,${logo}" clip-path="url(#logo)"/>
${txt(246,296,'ખેડૂતનગર',49,'#FFF4D9','bold')}${txt(248,346,'@khedut_nagar',30,'#CDDDBF','normal','start','Noto Sans')}
${txt(68,485,title,tt,'#FFF4D9','bold')}${pageLabel?txt(1010,411,pageLabel,26,'#EBC66A','bold','end'):''}
${txt(70,539,'પ્રતિ 20 કિલો (1 મણ)',35,'#D4E3C9')}<rect x="714" y="496" width="298" height="56" fill="#EBC66A" rx="10"/>${txt(863,533,dateLabel,29,'#153C28','bold','middle')}
<g clip-path="url(#table)"><rect x="68" y="576" width="944" height="${height}" fill="#FFFAEF"/><rect x="68" y="576" width="944" height="90" fill="#D9E6CC"/>
${txt(97,632,'માર્કેટ યાર્ડ / જાત',28,'#203B2B','bold')}${txt(488,632,'નીચો',30,'#203B2B','bold','middle')}${txt(678,632,'ઊંચો',30,'#203B2B','bold','middle')}${txt(884,632,'પ્રચલિત',30,'#203B2B','bold','middle')}
${rows.map((r,i)=>{const y=666+i*115;const mk=marketName(r.market);const size=mk.length>=30?20:mk.length>=22?24:mk.length>=18?28:mk.length>=14?32:37;const variety=varietyName(r.variety);const vs=variety.length>32?16:variety.length>25?19:24;return `<rect x="68" y="${y}" width="944" height="115" fill="${i%2?'#F6F4E7':'#FFFAEF'}"/><rect x="778" y="${y+22}" width="213" height="71" rx="12" fill="#E4EED8"/>${`<svg x="96" y="${y+12}" width="345" height="49" viewBox="0 0 345 49">${txt(1,36,mk,size,'#203B2B','bold')}</svg>`}${`<svg x="96" y="${y+58}" width="345" height="40" viewBox="0 0 345 40">${txt(1,28,variety,vs,'#637D65')}</svg>`}${txt(488,y+70,'₹'+r.minimum,32,'#344B3C','bold','middle','Noto Sans')}${txt(678,y+70,'₹'+r.maximum,32,'#344B3C','bold','middle','Noto Sans')}${txt(884,y+70,'₹'+r.modal,r.modal.length>6?30:34,'#13562C','bold','middle','Noto Sans')}<line x1="96" y1="${y+114}" x2="987" y2="${y+114}" stroke="#DDE1D1" stroke-width="1"/>`}).join('')}
</g>
${txt(73,noteY,c.sourceLabel||'સ્રોત: AGMARKNET (ભારત સરકાર) · agmarknet.gov.in',27,'#D1E0C7')}
${txt(73,noteY+43,'દર્શાવેલા ભાવ સંબંધિત માર્કેટ યાર્ડના છે.',26,'#B5CCB4')}
${txt(73,noteY+83,'પાકની જાત અને ગુણવત્તા મુજબ ભાવ બદલાઈ શકે છે.',26,'#B5CCB4')}
<line x1="72" y1="${noteY+116}" x2="1008" y2="${noteY+116}" stroke="#77916D" stroke-width="1"/>
${txt(540,noteY+175,'રોજના બજારભાવ માટે ફોલો કરો',37,'#F6D47C','bold','middle')}
${txt(540,noteY+229,'આપણો ખેડૂત, આપણું નગર.',31,'#D2E2C8','normal','middle')}
</svg>`;
 const file=c.filename;
 if(!/^[a-zA-Z0-9_-]+$/.test(file)) throw Error('Invalid filename');
 fs.writeFileSync(path.join(outputDir,file+'.svg'),s)
}
