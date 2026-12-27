# ખેડૂતનગર — બજારભાવની ઇમેજ ZIP

ગુજરાતના સત્તાવાર બજારભાવથી ખેડૂતનગરની ગુજરાતી 1080 × 1920 JPEG ઇમેજ બનાવતું ટૂલ. દરરોજ બપોરે 12:00 IST વાગ્યે ZIP તૈયાર કરે છે; Instagram અથવા Meta publishing નથી.

## ZIP કેવી રીતે મેળવવી?

1. GitHub → Actions → **Khedut Nagar market-price images ZIP**.
2. દરરોજ બપોરે 12:00 IST માટે scheduled run છે. જરૂર પડે તો **Run workflow** → main branch → Run workflow.
3. Run સફળ થાય પછી Artifacts હેઠળ **khedut-nagar-stories-created-YYYY-MM-DD** ડાઉનલોડ કરો. GitHub ZIPમાં માત્ર JPG ઇમેજ આપશે.
4. સાચી તારીખ અને ભાવ તપાસીને જ્યાં જરૂર હોય ત્યાં જાતે ઉપયોગ કરો.

Workflow દરરોજ બપોરે 12:00 IST (06:30 UTC) અને manual dispatch પર ચાલે છે. GitHub scheduler અથવા સ્રોતમાં વિલંબ થઈ શકે છે. ZIP 7 દિવસ સુધી ઉપલબ્ધ રહે છે. ZIPની તારીખ બનાવ્યાની છે; દરેક ઇમેજ પર મૂળ બજારભાવની તારીખ દર્શાવાય છે.

## ભાવનો સત્તાવાર સ્રોત

- [AGMARKNET / data.gov.in dataset](https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi)
- GitHub secret: `DATA_GOV_API_KEY` (પોતાની સરકારની API key; કોડમાં ક્યારેય મૂકવી નહીં).
- ગુજરાતના ઉપલબ્ધ માન્ય records મેળવાય છે; પ્રતિ ક્વિન્ટલ ભાવને 5 વડે ભાગીને પ્રતિ 20 કિલો ભાવ બતાવે છે.
- દરેક પાક અને યાર્ડ માટે મળેલી છેલ્લી રિપોર્ટ તારીખ રાખે છે; અલગ તારીખો અલગ ઇમેજમાં દર્શાવાય છે. 7 દિવસથી જૂના અને અમાન્ય ભાવ છપાતા નથી. મુખ્ય યાર્ડને પ્રાથમિકતા મળે છે. ન મળેલા ભાવ બનાવવામાં આવતા નથી.
- એક ઇમેજમાં મહત્તમ 6 rows; વધારે હોય તો અલગ પેજ. પાક, યાર્ડ અને જાતનાં નામ ગુજરાતી; અજાણ્યા નામનું રૂપાંતર ચકાસવું.

## સ્થાનિક પરીક્ષણ

Python, Pillow, Node.js, Inkscape અને Noto Sans Gujarati જરૂરી છે.

```sh
pip install -r requirements.txt
python -m unittest discover -s tests
python build_stories.py --fixture --fixture-count 3 --out demo
```

Fixture માત્ર 25 ડિસેમ્બર 2026ના historical sample માટે છે, આજના ભાવ નથી.
