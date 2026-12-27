import datetime as dt, unittest
from build_stories import pages_from_records, rupee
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
        self.assertEqual(len(ps),2)
        self.assertEqual([len(x["rows"]) for x in ps],[6,2])
        self.assertEqual(ps[0]["date"],"2026-12-25")
        self.assertEqual(ps[0]["name"],"ઘઉં")
        self.assertEqual(ps[0]["rows"][0]["modal"],"619")
    def test_conflict(self):
        with self.assertRaises(RuntimeError):pages_from_records([row(),row(modal_price="3100")],today=dt.date(2026,12,27))
    def test_fixture_blocked(self):
        with self.assertRaises(RuntimeError): choose_pages({"fixture": True,"pages":[]},{},1)
    def test_pending_no_duplicate(self):
        self.assertEqual(choose_pages({"pages":[{"filename":"a"},{"filename":"b"}]},{"a":{"status":"pending"}},1),[{"filename":"b"}])
    def test_empty(self):
        with self.assertRaises(RuntimeError): pages_from_records([],today=dt.date(2026,12,27))

if __name__=="__main__":unittest.main()
