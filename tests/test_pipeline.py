import datetime as dt, json, subprocess, tempfile, unittest, xml.etree.ElementTree as ET
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse
from build_stories import API, fetch, get_json, pages_from_records, rupee
from decimal import Decimal

def row(**changes):
    x=dict(state="Gujarat",market="Rajkot",commodity="Wheat",variety="Sharbati",grade="FAQ",
           arrival_date="25/12/2026",min_price="2780",max_price="3635",modal_price="3095")
    x.update(changes)
    return x

class PipelineTest(unittest.TestCase):
    def test_price(self):
        self.assertEqual(rupee(Decimal("2780")),"556")
        self.assertEqual(rupee(Decimal("3095")),"619")
        self.assertEqual(rupee(Decimal("311.25")),"62.25")
    def test_dates_and_pages(self):
        rs=[row(market="Market "+str(i)) for i in range(8)]
        rs += [row(market="Old",arrival_date="24/12/2026"),row(market="Invalid",modal_price="9000"),
               row(market="Future",arrival_date="28/12/2026"),row(market="Other state",state="Maharashtra")]
        ps=pages_from_records(rs,today=dt.date(2026,12,27))
        self.assertEqual(len(ps),2)
        self.assertEqual([len(x["rows"]) for x in ps],[8,1])
        self.assertEqual(ps[1]["date"],"2026-12-24")
        self.assertTrue(ps[0]["historical"])
        self.assertEqual(ps[0]["date"],"2026-12-25")
        self.assertEqual(ps[0]["name"],"ઘઉં")
        self.assertEqual(ps[0]["rows"][0]["modal"],"619")
    def test_compact_pages_keep_all_rows_and_watch_yards(self):
        markets = ["Amreli", "Savar Kundla", "Rajkot", "Gondal", "Jasdan", "Junagadh", "Jamjodhpur", "Deesa", "Babra", "Morbi", "Veraval", "Wankaner", "Botad"]
        records = [row(commodity="Groundnut", market=m, arrival_date="28/12/2026") for m in markets]
        ps = pages_from_records(records,today=dt.date(2026,12,28))
        self.assertEqual([len(p["rows"]) for p in ps], [13])
        self.assertEqual({r["market"] for p in ps for r in p["rows"]},set(markets))
        self.assertTrue(all(p["date"] == "2026-12-28" for p in ps))
        root=Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)
            (path/"input.json").write_text(json.dumps(ps,ensure_ascii=False))
            subprocess.run(["node",str(root/"render.js"),str(path/"input.json"),str(path/"svg")],check=True)
            labels=[t.text for f in (path/"svg").glob("*.svg") for t in ET.parse(f).iter("{http://www.w3.org/2000/svg}text")]
            self.assertIn("અમરેલી",labels)
            self.assertIn("સાવરકુંડલા",labels)
            self.assertEqual(len(list((path/"svg").glob("*.svg"))), 1)
    def test_15_rows_fit_and_16_split(self):
        markets = ["Rajkot", "Deesa", "Chotila", "Dahod", "Dhanera", "Kalol", "Mehsana(Jornang)", "Palanpur", "Siddhpur", "Taleja", "Vadgam", "Visnagar", "Bagasara", "Amreli", "Savar Kundla", "Gondal"]
        records = [row(commodity="Bajra(Pearl Millet/Cumbu)",market=m,arrival_date="28/12/2026") for m in markets]
        root=Path(__file__).resolve().parents[1]
        for size, expected in [(6,1),(7,1),(12,1),(13,1),(15,1),(16,2)]:
            pages=pages_from_records(records[:size],today=dt.date(2026,12,28))
            self.assertEqual(len(pages),expected)
            with tempfile.TemporaryDirectory() as tmp:
                p=Path(tmp); (p/"input.json").write_text(json.dumps(pages,ensure_ascii=False))
                subprocess.run(["node",str(root/"render.js"),str(p/"input.json"),str(p/"svg")],check=True)
                files=list((p/"svg").glob("*.svg"))
                self.assertEqual(len(files),expected)
                self.assertEqual(json.loads((p/"svg/review-required.json").read_text()),[])
                for file in files:
                    svg=ET.parse(file)
                    text_nodes=list(svg.iter("{http://www.w3.org/2000/svg}text"))
                    self.assertLessEqual(max(int(t.get("y")) for t in text_nodes), 1800)
                    title = next(t for t in text_nodes if t.get("x")=="68" and t.text.endswith("બજારભાવ"))
                    logo = next(c for c in svg.iter("{http://www.w3.org/2000/svg}circle") if c.get("fill")=="#EBC66A")
                    title_top=int(title.get("y"))-int(title.get("font-size"))
                    logo_bottom=int(logo.get("cy"))+int(logo.get("r"))
                    self.assertGreaterEqual(title_top-logo_bottom, 25)
                    handle=next(t for t in text_nodes if t.text=="@khedut_nagar")
                    self.assertGreaterEqual(title_top-int(handle.get("y")), 20)
                if size==15:
                    labels=[t.text for t in ET.parse(files[0]).iter("{http://www.w3.org/2000/svg}text")]
                    for m in ["બગસરા","અમરેલી","સાવરકુંડલા"]: self.assertIn(m,labels)
    def test_major_yards_latest_per_market(self):
        rs=[row(commodity="Groundnut",market="Rajkot APMC",arrival_date="25/12/2026"),
            row(commodity="Groundnut",market="Rajkot",arrival_date="27/12/2026"),
            row(commodity="Groundnut",market="Gondal APMC",arrival_date="25/12/2026"),
            row(commodity="Groundnut",market="Amirgadh",arrival_date="27/12/2026"),
            row(commodity="Groundnut",market="The Agricultural Produce Market Committee-Amreli",arrival_date="25/12/2026")]
        ps=pages_from_records(rs,today=dt.date(2026,12,27))
        self.assertEqual([p["date"] for p in ps],["2026-12-27","2026-12-25"])
        self.assertEqual([r["market"] for r in ps[0]["rows"]],["Rajkot","Amirgadh"])
        self.assertEqual([r["market"] for r in ps[1]["rows"]],["Gondal APMC","The Agricultural Produce Market Committee-Amreli"])
        self.assertFalse(ps[0]["historical"])
        self.assertTrue(ps[1]["historical"])
    def test_gujarati_renderer(self):
        rs=[row(commodity="Groundnut",market="Amirgadh",variety="Hybrid",
                arrival_date="25/12/2026"),row(commodity="Apple",market="Unknownyard",variety="Mystery"),row(commodity="Apple",market="Rajkot",variety="Apple")]
        ps=pages_from_records(rs,today=dt.date(2026,12,27))
        root=Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            (p/"input.json").write_text(json.dumps(ps,ensure_ascii=False))
            subprocess.run(["node",str(root/"render.js"),str(p/"input.json"),str(p/"svg")],check=True)
            labels=[]
            for svg in (p/"svg").glob("*.svg"):
                labels.extend(t.text for t in ET.parse(svg).iter("{http://www.w3.org/2000/svg}text"))
            text=" ".join(labels)
            for label in ["અમીરગઢ","હાઇબ્રિડ","સામાન્ય ગુણવત્તા","છેલ્લે ઉપલબ્ધ ભાવ","સફરજન"]:
                self.assertIn(label,text)
            for label in ["Amirgadh","Hybrid","FAQ","Unknownyard","Mystery","Apple"]:
                self.assertNotIn(label,text)
    def test_all_28_dec_unmapped_source_terms_are_reviewed(self):
        markets = {
          "Bardoli(Kadod) APMC":"બારડોલી (કડોદ)", "Bhesan APMC":"ભેંસાણ", "Bodeliu APMC":"બોડેલી",
          "Chikli(Khorgam) APMC":"ચીખલી (ખોરગામ)", "Hadad APMC":"હડાદ",
          "Himatnagar(Veg.Market Himatnagar) APMC":"હિંમતનગર શાકભાજી યાર્ડ",
          "Jasdan(Vichhiya) APMC":"જસદણ (વીંછિયા)", "Jetpur(Dist.Rajkot) APMC":"જેતપુર (રાજકોટ જિલ્લો)",
          "Kadi(Kadi cotton Yard) APMC":"કડી (કપાસ યાર્ડ)", "Kalediya APMC":"કાલેડિયા", "Limdi APMC":"લીંબડી",
          "Mahuva(Anaval) APMC":"મહુવા (અનાવલ)", "Mehsana(Jornang) APMC":"મહેસાણા (જોરણંગ)",
          "Modasa(Tintoi) APMC":"મોડાસા (ટીંટોઈ)", "Modasar APMC":"મોડાસર",
          "Pardi(Motavagachiya) APMC":"પારડી (મોટા વાગાછિયા)", "Pardi(Ugvada) APMC":"પારડી (ઉગવાડા)", "Pardi(Vapi) APMC":"પારડી (વાપી)",
          "Songadh(Badarpada) APMC":"સોનગઢ (બાદરપાડા)", "Songadh(Umrada) APMC":"સોનગઢ (ઉમરદા)",
          "Talalagir APMC":"તાલાળા (ગીર)", "Unava APMC":"ઊનાવા", "Vadhvan APMC":"વઢવાણ", "Varahi APMC":"વારાહી", "Taleja APMC":"તળાજા", "Ahwa-Dang APMC":"આહવા (ડાંગ)"
        }
        crops = ["Cowpea(Veg)", "Elephant Yam(Suran)/Amorphophallus", "Gram Raw(Chholia)", "Ground Nut Seed",
          "Indian Beans(Seam)", "Little gourd(Kundru)", "Mango(Raw-Ripe)", "Millets", "Onion Green", "Pea Pod/Pea Cod/हरी मटर",
          "Pegeon Pea(Arhar Fali)", "Rat Tail Radish(Mogari)", "Sponge gourd", "Surat Beans(Papadi)", "Turmeric(raw)", "Yam(Ratalu)", "Barley(Jau)", "Paddy(Fine/Superfine/Grade A)", "Rajgir", "Tender Coconut"]
        varieties = ["777 New Ind","Balli/Habbu","CO-2 (Unginned)","Cotton (Unginned)","Cowpea (Veg)","Drumstick","Elephant Yam (Suran)",
          "Grade Range-3","Gram Raw(Chholia)","Ground Nut Seed","Guaar","H.B (Unginned)","Hybrid Red (Cattle Feed)",
          "Little gourd (Kundru)","Medium Fine","Methi","Milbar","Millets","Narma BT Cotton","Nasik","Onion Green",
          "Peas cod","Pigeon Pea (Arhar Fali)","Rajkot T-9","Seed","Sesame","Shanker 6 (B) 30mm FIne","Spinach",
          "Sponge gourd","Surat Beans (Papadi)","Yam (Ratalu)","H.Y.4 (Unginned)","White (whole)","Caster","White (SAFED)","Pomogranate","Mousambi","Paddy fine","Rajgir","Kalyan"]
        records=[row(market=m) for m in markets]+[row(commodity=c,variety="Other") for c in crops]+[row(variety=v) for v in varieties]
        pages=pages_from_records(records,today=dt.date(2026,12,25))
        root=Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp); (p/"input.json").write_text(json.dumps(pages,ensure_ascii=False))
            subprocess.run(["node",str(root/"render.js"),str(p/"input.json"),str(p/"svg")],check=True)
            self.assertEqual(json.loads((p/"svg/review-required.json").read_text()),[])
            labels=[t.text for f in (p/"svg").glob("*.svg") for t in ET.parse(f).iter("{http://www.w3.org/2000/svg}text")]
            for name in markets.values(): self.assertIn(name,labels)
            for line in labels:
                if line.startswith(("સ્રોત:","@","₹")): continue
                self.assertNotRegex(line,r"[A-Za-zऀ-ॿ]")
    def test_unknown_source_labels_not_in_images(self):
        records=[row(),row(market="Unreviewed Market"),row(commodity="Unreviewed Commodity"),row(variety="Unreviewed Variety")]
        pages=pages_from_records(records,today=dt.date(2026,12,25))
        root=Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp); (p/"input.json").write_text(json.dumps(pages,ensure_ascii=False))
            subprocess.run(["node",str(root/"render.js"),str(p/"input.json"),str(p/"svg")],check=True)
            self.assertEqual(len(list((p/"svg").glob("*.svg"))),1)
            pending=json.loads((p/"svg/review-required.json").read_text())
            self.assertEqual({row["reason"] for row in pending},{"market","crop","variety/grade"})
    def test_reviewed_gujarati_labels(self):
        cases=[
            ("Guar","Guar","ગવારના બજારભાવ","ગવાર · સ્થાનિક"),
            ("Moath Dal","Moath (W)","મઠની દાળના બજારભાવ","આખા મઠ · સ્થાનિક"),
            ("Seetapal","Seethaphal","સીતાફળના બજારભાવ","સીતાફળ · સ્થાનિક"),
            ("Banana","Banana - Ripe","કેળાંના બજારભાવ","પાકાં કેળાં · સ્થાનિક"),
            ("Ber(Zizyphus/Borehannu)","Ber(Zizyphus)","બોરના બજારભાવ","બોર · સ્થાનિક"),
            ("Bhindi(Ladies Finger)","Bhindi","ભીંડાના બજારભાવ","ભીંડા · સ્થાનિક"),
            ("Bitter Gourd","Bitter Gourd","કારેલાંના બજારભાવ","કારેલાં · સ્થાનિક"),
            ("Bottle Gourd","Bottle Gourd","દૂધીના બજારભાવ","દૂધી · સ્થાનિક"),
            ("Brinjal","Brinjal","રીંગણના બજારભાવ","રીંગણ · સ્થાનિક"),
            ("Cabbage","Cabbage","કોબીજના બજારભાવ","કોબીજ · સ્થાનિક"),
            ("Carrot","Carrot","ગાજરના બજારભાવ","ગાજર · સ્થાનિક"),
            ("Cauliflower","Cauliflower","ફૂલકોબીના બજારભાવ","ફૂલકોબી · સ્થાનિક"),
            ("Chikoos(Sapota)","Sapota","ચીકુના બજારભાવ","ચીકુ · સ્થાનિક"),
            ("Coriander(Leaves)","Coriander","લીલા ધાણાના બજારભાવ","ધાણા · સ્થાનિક"),
            ("Cucumbar(Kheera)","Cucumbar","કાકડીના બજારભાવ","કાકડી · સ્થાનિક"),
            ("Ginger(Green)","Green Ginger","આદુના બજારભાવ","લીલું આદુ · સ્થાનિક"),
            ("Green Chilli","Green Chilly","લીલાં મરચાંના બજારભાવ","લીલાં મરચાં · સ્થાનિક"),
            ("Guava","Guava","જામફળના બજારભાવ","જામફળ · સ્થાનિક"),
            ("Lemon","Lemon","લીંબુના બજારભાવ","લીંબુ · સ્થાનિક"),
            ("Orange","Orange","સંતરાંના બજારભાવ","સંતરાં · સ્થાનિક"),
            ("Pomegranate","Pomegranate","દાડમના બજારભાવ","દાડમ · સ્થાનિક"),
            ("Pumpkin","Pumpkin","કોળાના બજારભાવ","કોળું · સ્થાનિક"),
            ("Raddish","Radish","મૂળાના બજારભાવ","મૂળા · સ્થાનિક"),
            ("Sweet Potato","Sweet Potato","શક્કરિયાંના બજારભાવ","શક્કરિયાં · સ્થાનિક"),
            ("Wheat","147 Average","ઘઉંના બજારભાવ","147 – સરેરાશ · સ્થાનિક"),
            ("Tomato","Local","ટામેટાંના બજારભાવ","સ્થાનિક")
        ]
        records=[row(commodity=c,market="Damnagar",variety=v,grade="Local") for c,v,_,_ in cases]
        ps=pages_from_records(records,today=dt.date(2026,12,27))
        expected={c:(title,variety) for c,_,title,variety in cases}
        root=Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            (p/"input.json").write_text(json.dumps(ps,ensure_ascii=False))
            subprocess.run(["node",str(root/"render.js"),str(p/"input.json"),str(p/"svg")],check=True)
            for page in ps:
                svg=p/"svg"/(page["filename"]+".svg")
                labels=[t.text for t in ET.parse(svg).iter("{http://www.w3.org/2000/svg}text")]
                title,variety=expected[page["crop"]]
                for label in (title,variety,"દામનગર","દર્શાવેલા ભાવ સંબંધિત માર્કેટ યાર્ડના છે."):
                    self.assertIn(label,labels)
                self.assertNotIn("સ્થાનિક · સ્થાનિક",labels)
    def test_conflict(self):
        with self.assertRaises(RuntimeError):pages_from_records([row(),row(modal_price="3100")],today=dt.date(2026,12,27))
    def test_empty(self):
        with self.assertRaises(RuntimeError): pages_from_records([],today=dt.date(2026,12,27))
    def test_curl_private_url(self):
        key = "test-secret-not-a-real-key"
        url = API + "?api-key=" + key
        def curl(cmd, **kwargs):
            self.assertFalse(any(key in part for part in cmd))
            self.assertIn(url, kwargs["input"])
            Path(cmd[cmd.index("--output")+1]).write_text(json.dumps({"records":[row()],"total":1}))
            return subprocess.CompletedProcess(cmd, 0, stdout="200", stderr="")
        with patch("build_stories.subprocess.run", side_effect=curl):
            self.assertEqual(get_json(url)["total"],1)
    def test_curl_failure_never_prints_secret(self):
        key = "test-secret-not-a-real-key"
        with patch("build_stories.subprocess.run", return_value=subprocess.CompletedProcess([],28,stdout="000",stderr=key)):
            with self.assertRaises(RuntimeError) as cm:
                get_json(API+"?api-key="+key)
            self.assertNotIn(key,str(cm.exception))
            self.assertIn("curl exit 28",str(cm.exception))
    def test_official_filter_and_pagination(self):
        records = [row(market="Market "+str(i)) for i in range(3)]
        def api(url):
            q = parse_qs(urlparse(url).query)
            self.assertEqual(q["filters[state.keyword]"],["Gujarat"])
            self.assertEqual(q["limit"],["100"])
            off = int(q["offset"][0])
            return {"records":records[off:off+2],"total":len(records)}
        with patch("build_stories.get_json", side_effect=api):
            self.assertEqual(fetch("test-key"),records)

if __name__=="__main__":unittest.main()
