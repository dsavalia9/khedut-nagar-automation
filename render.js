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
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const txt=(x,y,s,size,fill,weight='normal',anchor='start',font='Noto Sans Gujarati')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;
const cropTitles={'જીરું':'જીરાના','ઘઉં':'ઘઉંના','ટામેટાં':'ટામેટાંના','બટાકા':'બટાકાના','એરંડા':'એરંડાના','ધાણા':'ધાણાના'};
for(const [j,c] of crops.entries()){
 const rows=c.rows;if(!rows.length||rows.length>6)throw Error('Invalid page size');
 const height=90+rows.length*115, bottom=576+height, noteY=bottom+59;
 const title=(cropTitles[c.name]||c.name+'ના')+' બજારભાવ'; const tt=title.length>28?53:title.length>23?62:73;
 const dateWords=['જાન્યુઆરી','ફેબ્રુઆરી','માર્ચ','એપ્રિલ','મે','જૂન','જુલાઈ','ઑગસ્ટ','સપ્ટેમ્બર','ઑક્ટોબર','નવેમ્બર','ડિસેમ્બર']; const [yyyy,mm,dd]=c.date.split('-');const dateLabel=`${Number(dd)} ${dateWords[Number(mm)-1]} ${yyyy}`;const pageLabel=c.pages>1?`ભાગ ${c.part}/${c.pages}`:'';
 const s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1C5337"/><stop offset="1" stop-color="#0A2A21"/></linearGradient><clipPath id="logo"><circle cx="144" cy="302" r="72"/></clipPath><clipPath id="table"><rect x="68" y="576" width="944" height="${height}" rx="28"/></clipPath></defs>
<rect width="1080" height="1920" fill="url(#bg)"/><circle cx="1120" cy="90" r="400" fill="none" stroke="#92A76B" opacity=".20" stroke-width="2"/><circle cx="1120" cy="90" r="450" fill="none" stroke="#92A76B" opacity=".13" stroke-width="2"/><circle cx="1120" cy="90" r="500" fill="none" stroke="#92A76B" opacity=".08" stroke-width="2"/>
<circle cx="144" cy="302" r="76" fill="#EBC66A"/><image x="72" y="230" width="144" height="144" xlink:href="data:image/png;base64,${logo}" clip-path="url(#logo)"/>
${txt(246,296,'ખેડૂતનગર',49,'#FFF4D9','bold')}${txt(248,346,'@khedut_nagar',30,'#CDDDBF','normal','start','Noto Sans')}
${txt(68,485,title,tt,'#FFF4D9','bold')}${pageLabel?txt(1010,411,pageLabel,26,'#EBC66A','bold','end'):''}
${txt(70,539,'પ્રતિ 20 કિલો (1 મણ)',35,'#D4E3C9')}<rect x="714" y="496" width="298" height="56" fill="#EBC66A" rx="10"/>${txt(863,533,dateLabel,29,'#153C28','bold','middle')}
<g clip-path="url(#table)"><rect x="68" y="576" width="944" height="${height}" fill="#FFFAEF"/><rect x="68" y="576" width="944" height="90" fill="#D9E6CC"/>
${txt(97,632,'માર્કેટ યાર્ડ / જાત',28,'#203B2B','bold')}${txt(488,632,'નીચો',30,'#203B2B','bold','middle')}${txt(678,632,'ઊંચો',30,'#203B2B','bold','middle')}${txt(884,632,'પ્રચલિત',30,'#203B2B','bold','middle')}
${rows.map((r,i)=>{const y=666+i*115;const mk=markets[r.market]||markets[r.market+' APMC']||r.market.replace(/\bAPMC\b/ig,'').trim();const size=mk.length>=30?20:mk.length>=22?24:mk.length>=18?28:mk.length>=14?32:37;const variety=varieties[r.variety]||r.variety;const vs=variety.length>32?16:variety.length>25?19:24;return `<rect x="68" y="${y}" width="944" height="115" fill="${i%2?'#F6F4E7':'#FFFAEF'}"/><rect x="778" y="${y+22}" width="213" height="71" rx="12" fill="#E4EED8"/>${`<svg x="96" y="${y+12}" width="345" height="49" viewBox="0 0 345 49">${txt(1,36,mk,size,'#203B2B','bold')}</svg>`}${`<svg x="96" y="${y+58}" width="345" height="40" viewBox="0 0 345 40">${txt(1,28,variety,vs,'#637D65')}</svg>`}${txt(488,y+70,'₹'+r.minimum,32,'#344B3C','bold','middle','Noto Sans')}${txt(678,y+70,'₹'+r.maximum,32,'#344B3C','bold','middle','Noto Sans')}${txt(884,y+70,'₹'+r.modal,r.modal.length>6?30:34,'#13562C','bold','middle','Noto Sans')}<line x1="96" y1="${y+114}" x2="987" y2="${y+114}" stroke="#DDE1D1" stroke-width="1"/>`}).join('')}
</g>
${txt(73,noteY,c.sourceLabel||'સ્રોત: AGMARKNET (ભારત સરકાર) · agmarknet.gov.in',27,'#D1E0C7')}
${txt(73,noteY+43,'પસંદ કરેલા યાર્ડની દર્શાવેલી જાતના થોક ભાવ.',26,'#B5CCB4')}
${txt(73,noteY+83,'પાકની જાત અને ગુણવત્તા મુજબ ભાવ બદલાઈ શકે છે.',26,'#B5CCB4')}
<line x1="72" y1="${noteY+116}" x2="1008" y2="${noteY+116}" stroke="#77916D" stroke-width="1"/>
${txt(540,noteY+175,'રોજના બજારભાવ માટે ફોલો કરો',37,'#F6D47C','bold','middle')}
${txt(540,noteY+229,'આપણો ખેડૂત, આપણું નગર.',31,'#D2E2C8','normal','middle')}
</svg>`;
 const file=c.filename;
 if(!/^[a-zA-Z0-9_-]+$/.test(file)) throw Error('Invalid filename');
 fs.writeFileSync(path.join(outputDir,file+'.svg'),s)
}
