# ખેડૂતનગર — Daily Instagram Story Automation

આ સ્ટાર્ટર કિટ Upload-Post વગર સત્તાવાર Meta Instagram API દ્વારા ચાલે તે રીતે બનાવેલી છે. તેમાં GitHub Actionsનું scheduler, AGMARKNET સંબંધિત data.gov.in APIથી ગુજરાતના બજારભાવ મેળવવાનો કોડ, મૂળ ખેડૂતનગર લોગો તથા મંજૂર Story ડિઝાઇન, અને Meta Instagram Login publishing flow સામેલ છે.

**સ્થિતિ:** ડેટા રૂપાંતર, paginationનું logic, validation, duplicate અટકાવવું અને મૂળ નમૂનાના JPEG renderingનું સ્થાનિક પરીક્ષણ થયું છે. Live data.gov.in / Meta publishingનું પરીક્ષણ હજી થયું નથી. જરૂરી API credentials અને repository setup બાકી છે. કોઈ Story મોકલવામાં આવી નથી.

## 1. GitHub રિપોઝિટરી

- GitHub.com પર પોતાનું repository `khedut-nagar-automation` બનાવો. આ implementationમાં Metaને JPEG માટે જાહેર HTTPS URL આપવો પડે છે, એટલે Public repo પસંદ કરશો તો source code, logo અને જાહેર બજારભાવની Story images દેખાશે. આવું તમને મંજૂર હોય તો જ Public રાખો. Private repo રાખવા માટે અલગ public media hosting જોડવી પડશે, જે આ કિટમાં આપોઆપ configure નથી.
- આ ZIPની અંદરની **બધી** files (છુપાયેલી `.github` directory સહિત) repositoryના rootમાં upload/push કરો.
- Actions માટે repository Settings માં Workflow permissions → Read and write permissions રાખો. (જો branch protection હોય તો workflow botની યોગ્ય permissions જોઈએ.)
- public repo પર Actions સામાન્ય રીતે free છે, પણ GitHubની વર્તમાન usage limits તથા policies લાગુ પડે છે. Generated public JPEGs repoમાં રહે છે; લાંબા ગાળે repo size monitor કરો. જરૂર પડે ત્યારે અલગ media host વાપરો.

## 2. Official data API

1. https://www.data.gov.in પર account સાથે તમારા પોતાના API credentials બનાવો.
2. Dataset: https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi — AGMARKNET market report; API resource ID `9ef84268-d588-465a-a308-a864a43d0070`.
3. GitHub repository → Settings → Secrets and variables → Actions → New repository secret → **DATA_GOV_API_KEY**.
4. Data sourceમાં રાજ્ય Gujaratનાં records અને source reporting date તપાસવામાં આવે છે. સૌથી નવી report dateના valid records લેવાય છે. જૂના / future / ગેરમાન્ય / conflicting records આપમેળે પોસ્ટ થતા નથી. Source datasetની કિંમતો Rs/quintal હોય તેના આધારે ÷5 કરીને 20kg દીઠ ભાવ રાખ્યા છે; live previewમાં મૂળ metadata અને ભાવ સાથે ખાતરી કરવી જરૂરી છે. Original market/variety/grade રાખવામાં આવે છે. અજાણ્યા ગુજરાતી અનુવાદ માટે મૂળ source નામ જ રાખવામાં આવશે.

## 3. Meta app: Instagram Login + content publishing

1. https://developers.facebook.com/apps/ ખોલો. Meta Developer account બનાવો/લોગિન કરો.
2. તમારા પોતાના Instagram Business account માટે app બનાવો અને Instagram API with Instagram Login use case/integration પસંદ કરો. App dashboardમાં દેખાતી નવીન સેટિંગ્સ પ્રમાણે setup કરો; UIનાં નામ બદલાઈ શકે છે.
3. `@khedut_nagar` જોડો, યોગ્ય app role/tester access આપો અને `instagram_business_basic` તથા `instagram_business_content_publish` permissions ઉપલબ્ધ છે તે તપાસો.
4. App dashboard અથવા અધિકૃત OAuth flowમાંથી યોગ્ય access token (શક્ય હોય તો long-lived token) અને Instagram user ID મેળવો. પોતાના account માટે App Review/Live modeની શરતો dashboard માં ચકાસો; અહીં તે મંજૂર થાય તેની ખાતરી આપવામાં આવતી નથી. Instagram Stories માટે Business account યોગ્ય છે કે નહીં તે API responseથી ચકાસવું.
5. GitHub → Settings → Secrets and variables → Actions:
   - Secret `META_ACCESS_TOKEN`
   - Secret `META_IG_USER_ID`
   - Variable `META_GRAPH_API_VERSION`: Meta dashboardમાં supported API version, જેમ કે `vXX.0` (આ એક placeholder છે; ખરેખરનું version દાખલ કરો).
   - Variable `MAX_STORIES`: default 40 (1 થી 50); actual account publishing cap અને manual posts માટે જગ્યા પ્રમાણે પસંદ કરો.
6. **Access token, API key કે Instagram password chatમાં કે Git repositoryમાં મૂકાશે નહીં.** Token revoke/expire થાય ત્યારે ફરી authorize કરીને secret બદલવો પડશે; આ કિટમાં token auto-refresh નથી.

Meta documentation: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/

## 4. પહેલા Dry run, પછી Enable

- Actions → Khedut Nagar market-price Stories → Run workflow → publish **false**.
- Run artifact `khedut-nagar-stories` ખોલીને તમામ JPEG, date, source અને min/max/modal values ચકાસો.
- Live test મંજૂર હોય તો `MAX_STORIES=1` રાખો, manual Run workflow → publish **true**. Account verification ચોક્કસ @khedut_nagar માટે થશે. સફળ Instagram Story જોવા પછી જ આગળ વધો.
- રોજ સવારે 7:00 IST માટે schedule પહેલેથી છે (GitHub cron 01:30 UTC; actual run થોડો મોડો થઈ શકે).
- Auto-post ચાલુ કરવા ચોક્કસ ચકાસણી કર્યા પછી repository variable **AUTO_PUBLISH_ENABLED=true** કરો. પહેલાં સુધી schedule માત્ર render/report કરશે; Story પ્રકાશિત નહીં થાય.
- Pause: AUTO_PUBLISH_ENABLED=false કરો.
- જો 40 કરતાં વધુ images હોય, બાકીની previews artifactમાં રહે છે (દરેક પાકના પ્રથમ પેજને ક્રમે પ્રાથમિકતા). બાકીની Story ને એક જ દિવસે બધાની આપમેળે postingની ખાતરી નથી; Instagram limits, daily data updates અને service limits લાગુ પડે છે.
- Already attempted Story ફરી મોકલાતી નથી. `state/story-history.json` માં pending/needs_review હોય તો Instagram પર તે Story પોસ્ટ થઈ હતી કે નહીં ચકાસ્યા વિના entry દૂર કરશો નહીં.
- Rendered images પર સાચી source date છે, report blank હોય તો publish બંધ. Default freshness window 7 days; sourceની actual reporting date એ જ રહે છે. Same source dateની અગાઉ attempted Story suppress કરવામાં આવે છે.

## 5. Local demo (no secrets, no posting)

Requires Python, Pillow, Node.js, Inkscape, Noto Sans Gujarati font.

```bash
pip install -r requirements.txt
python -m unittest discover -s tests
python build_stories.py --fixture --fixture-count 3 --out demo
```

Fixtures: અગાઉ મંજૂર થયેલા 25 ડિસેમ્બર 2026ના ભાવનો historical sample. Fixture ફાઇલો **પોસ્ટ થઈ શકતી નથી**. Live codeમાં actual feedમાંથી દરેક પાક માટે પ્રતિ ઇમેજ 6 માર્કેટ-જાત rows, વધુ હોય તો 2/3/... ભાગ બનાવે છે. English fallback namesવાળી actual live images પણ launch પહેલાં દેખાવ અને readability માટે ચકાસો.

## Operational cost

Upload-Post subscription/API quota જરૂરી નથી. છતાં GitHub, data.gov.in અને Metaની પોતાની quotas/availability રહે છે. Zero cost શક્ય હોવાની ધારણા છે; કોઈ paid plan આ કિટ દ્વારા ખરીદાતો નથી.
