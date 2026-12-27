import datetime as dt, json, subprocess, tempfile, unittest, xml.etree.ElementTree as ET
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse
from build_stories import API, fetch, get_json, pages_from_records, rupee
from decimal import Decimal
from publish_stories import choose_pages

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
        self.assertEqual(len(ps),3)
        self.assertEqual([len(x["rows"]) for x in ps],[6,2,1])
        self.assertEqual(ps[2]["date"],"2026-12-24")
        self.assertTrue(ps[0]["historical"])
        self.assertEqual(ps[0]["date"],"2026-12-25")
        self.assertEqual(ps[0]["name"],"ઘઉં")
        self.assertEqual(ps[0]["rows"][0]["modal"],"619")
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
                arrival_date="25/12/2026"),row(commodity="Apple",market="Unknownyard",variety="Mystery")]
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
    def test_conflict(self):
        with self.assertRaises(RuntimeError):pages_from_records([row(),row(modal_price="3100")],today=dt.date(2026,12,27))
    def test_fixture_blocked(self):
        with self.assertRaises(RuntimeError): choose_pages({"fixture": True,"pages":[]},{},1)
    def test_pending_no_duplicate(self):
        self.assertEqual(choose_pages({"pages":[{"filename":"a"},{"filename":"b"}]},{"a":{"status":"pending"}},1),[{"filename":"b"}])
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
