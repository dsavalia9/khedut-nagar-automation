"""Build one branded, dated Story per crop/page; no publishing is performed here."""
from __future__ import annotations
import argparse, collections, datetime as dt, hashlib, json, os, re, subprocess, sys, tempfile
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlencode
from zoneinfo import ZoneInfo
from PIL import Image

ROOT = Path(__file__).resolve().parent
RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070"
API = f"https://api.data.gov.in/resource/{RESOURCE}"
CROPS = {
"cotton":"કપાસ","groundnut":"મગફળી","wheat":"ઘઉં","bengal gram(gram)(whole)":"ચણા","bengal gram(gram)":"ચણા","chickpea":"ચણા","cummin seed(jeera)":"જીરું","cumin":"જીરું","castor seed":"એરંડા","sesamum(sesame,gingelly,til)":"તલ","soyabean":"સોયાબીન","soybean":"સોયાબીન","bajra(pearl millet/cumbu)":"બાજરી","bajra":"બાજરી","onion":"ડુંગળી","potato":"બટાકા","corriander seed":"ધાણા","coriander seed":"ધાણા","green gram(moong)(whole)":"મગ","red gram/arhar/tur(whole)":"તુવેર","black gram(urd beans)(whole)":"અડદ","mustard":"રાયડો","maize":"મકાઈ","jowar(sorghum)":"જુવાર","paddy(common)":"ડાંગર","paddy(dhan)(common)":"ડાંગર","paddy(dhan)(basmati)":"બાસમતી ડાંગર","tomato":"ટામેટાં","garlic":"લસણ","guar seed(cluster beans seed)":"ગવાર બીજ","isabgul(psyllium)":"ઈસબગુલ","barley (jau)":"જવ","ragi (finger millet)":"નાગલી","lentil (masur)(whole)":"મસૂર","moth dal":"મઠ","cowpea (veg)":"ચોળા","field pea":"વટાણા","sunflower":"સૂર્યમુખી","linseed":"અળસી","safflower":"કુસુમ","sugarcane":"શેરડી","tobacco":"તમાકુ","fennel":"વરિયાળી","fennel seed":"વરિયાળી","ajwan":"અજમો","ajwain":"અજમો","methi seeds":"મેથી","dry chillies":"સૂકાં મરચાં","green chilli":"લીલાં મરચાં","turmeric":"હળદર","ginger(dry)":"સૂકું આદુ","ginger(green)":"આદુ","brinjal":"રીંગણ","bhindi(ladies finger)":"ભીંડા","bottle gourd":"દૂધી","bitter gourd":"કારેલાં","ridgeguard(tori)":"તુરીયા","pumpkin":"કોળું","cucumber(kheera)":"કાકડી","pointed gourd (parval)":"પરવળ","cabbage":"કોબીજ","cauliflower":"ફૂલકોબી","carrot":"ગાજર","raddish":"મૂળા","radish":"મૂળા","beetroot":"બીટ","sweet potato":"શક્કરિયાં","yam":"રતાળુ","peas wet":"લીલા વટાણા","beans":"ફણસી","drumstick":"સરગવો","spinach":"પાલક","methi(Leaves)".lower():"લીલી મેથી","coriander(leaves)":"લીલા ધાણા","capsicum":"કેપ્સિકમ","mango":"કેરી","banana":"કેળાં","papaya":"પપૈયાં","chikoos(sapota)":"ચીકુ","guava":"જામફળ","pomegranate":"દાડમ","custard apple (sharifa)":"સીતાફળ","dragon fruit":"ડ્રેગન ફ્રૂટ","water melon":"તરબૂચ","watermelon":"તરબૂચ","mousambi(sweet lime)":"મોસંબી","orange":"સંતરાં","lemon":"લીંબુ","grapes":"દ્રાક્ષ","date palm":"ખારેક","ber(zizyphus/borehannu)":"બોર","amla(nelli kai)":"આંબળાં","coconut":"નાળિયેર","anwala":"આંબળાં","muskmelon":"ટેટી","jack fruit":"ફણસ","strawberry":"સ્ટ્રોબેરી","rose(local)":"ગુલાબ","marigold(calcutta)":"ગલગોટા","marigold(loose)":"ગલગોટા","green fodder":"લીલો ઘાસચારો"
}
PRIORITY = ["કપાસ","મગફળી","ઘઉં","ચણા","જીરું","એરંડા","તલ","રાયડો","સોયાબીન","મગ","અડદ","તુવેર","બાજરી","જુવાર","મકાઈ","ડાંગર","વરિયાળી","ઈસબગુલ","ધાણા","ગવાર બીજ","ડુંગળી","બટાકા","લસણ","લીલાં મરચાં","ટામેટાં","ભીંડા","રીંગણ","કેળાં","દાડમ","પપૈયાં"]

def get_json(url):
    # The official endpoint succeeded from GitHub with curl, while urllib timed out.
    # Send the secret URL over stdin, never in process arguments or diagnostic logs.
    if not url.startswith(API + "?") or any(c in url for c in '\r\n"'):
        raise RuntimeError("Unexpected government API URL; refusing request.")
    with tempfile.TemporaryDirectory() as tmp:
        response = Path(tmp) / "response.json"
        cmd = ["curl", "--config", "-", "--http2", "--proto", "=https",
               "--connect-timeout", "15", "--max-time", "100", "--silent", "--show-error",
               "--header", "Accept: application/json", "--user-agent", "KhedutNagarMarketPrices/1.0",
               "--output", str(response), "--write-out", "%{http_code}"]
        try:
            result = subprocess.run(cmd, input=f'url = "{url}"\n', text=True,
                                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=110)
        except (OSError, subprocess.TimeoutExpired):
            raise RuntimeError("Government API client unavailable or timed out; no prices published.") from None
        if result.returncode:
            raise RuntimeError(f"Government API request failed (curl exit {result.returncode}); no prices published.")
        status = result.stdout.strip()
        if status != "200":
            code = status if re.fullmatch(r"[0-9]{3}", status) else "unknown"
            raise RuntimeError(f"Government API HTTP {code}; no prices published.")
        try:
            data = json.loads(response.read_text(encoding="utf-8"))
            if not isinstance(data, dict): raise ValueError()
            return data
        except (OSError, ValueError):
            raise RuntimeError("Government API response was not a JSON object; no prices published.") from None

def fetch(key):
    rows = []
    offset, limit = 0, 100
    while True:
        q = urlencode({"api-key":key,"format":"json","filters[state.keyword]":"Gujarat","offset":offset,"limit":limit})
        response = get_json(API+"?"+q)
        chunk = response.get("records")
        if not isinstance(chunk, list):
            raise RuntimeError("Response did not contain a records array.")
        if not chunk:
            if offset == 0: raise RuntimeError("No official Gujarat prices returned.")
            if int(response.get("total",offset)) > offset: raise RuntimeError("Incomplete pagination.")
            break
        rows.extend(chunk)
        offset += len(chunk)
        if "total" not in response: raise RuntimeError("Missing total; cannot verify completeness.")
        total = int(response["total"])
        if offset >= total: break
        if offset > 100000: raise RuntimeError("Unexpectedly large report; inspect before publication.")
    return rows

def parse_date(s):
    for f in ("%d/%m/%Y","%d-%m-%Y","%Y-%m-%d","%d-%b-%Y"):
        try: return dt.datetime.strptime(str(s).strip(),f).date()
        except ValueError: pass
    raise ValueError("Invalid source date")

def clean(s):
    return re.sub(r"\s+"," ",str(s or "")).strip()

def rupee(p):
    return f"{p/Decimal(5):,.2f}".rstrip("0").rstrip(".") if (p/Decimal(5))%1 else f"{int(p/Decimal(5)):,}"

def market_key(market):
    """Normalize equivalent source yard names, preserving genuine sub-yards."""
    key = market.casefold()
    key = re.sub(r"^(?:the )?agricultural produce market committee[\s-]*", "", key)
    key = re.sub(r"^apmc\s+|\s+apmc$", "", key)
    key = re.sub(r"[^a-z0-9]+", "", key)
    return {"junagarh":"junagadh"}.get(key,key)

YARD_PRIORITY = {
    "મગફળી": ["rajkot","gondal","amreli","jasdan","jamjodhpur","deesa","junagadh","jamnagar"],
    "કપાસ": ["rajkot","amreli","jamnagar","gondal","jasdan","babra","botad","jetpur","junagadh"],
}
DEFAULT_YARDS = ["rajkot","gondal","amreli","jamnagar","junagadh","deesa","unjha"]

MAX_ROWS_PER_STORY = 15

def pages_from_records(records, today=None, max_age=7):
    today = today or dt.datetime.now(ZoneInfo("Asia/Kolkata")).date()
    seen = {}
    invalid = 0
    watched = ("amreli", "savarkundla", "bagasara")
    def watched_yard(market):
        k = market_key(clean(market))
        return next((yard for yard in watched if k.startswith(yard) or (yard == "savarkundla" and k.startswith("sawarkundla")) or (yard == "bagasara" and k.startswith("bagasra"))), None)
    raw_coverage = collections.Counter()
    district_markets = collections.Counter()
    valid_coverage = collections.Counter()
    for item in records:
        try:
            if clean(item.get("state")).lower()!="gujarat": raise ValueError()
            date = parse_date(item["arrival_date"])
            watched_id = watched_yard(item.get("market"))
            if watched_id: raw_coverage[watched_id,date] += 1
            if date == today and clean(item.get("district")).casefold().startswith("amreli"):
                district_markets[clean(item.get("market"))] += 1
            if date > today or (today-date).days>max_age: raise ValueError()
            crop, market, variety, grade = [clean(item.get(x)) for x in ("commodity","market","variety","grade")]
            if not crop or not market or not variety: raise ValueError()
            prices = [Decimal(clean(item[k])) for k in ("min_price","max_price","modal_price")]
            if not all(p.is_finite() and Decimal(0)<p<=Decimal(10000000) for p in prices): raise ValueError()
            if not prices[0]<=prices[2]<=prices[1]: raise ValueError()
            key = (date,crop.casefold(),market_key(market),variety.casefold(),grade.casefold())
            val = (crop,market,variety,grade,tuple(prices))
            if key in seen and seen[key][4] != val[4]:
                raise RuntimeError(f"Conflicting source rows for {crop}, {market}, {variety}; inspect manually.")
            seen[key]=val
            if watched_id: valid_coverage[watched_id,date] += 1
        except (ValueError, KeyError, InvalidOperation): invalid+=1
    if not seen: raise RuntimeError("No fresh valid price observations; do not publish.")
    # Retain the latest reported date per crop and yard, not one date statewide.
    # Never mix dated prices on a page, and never make up an absent yard.
    latest = {}
    for date,crop,market,variety,grade in seen:
        latest[crop,market] = max(date,latest.get((crop,market),date))
    by_crop_day=collections.defaultdict(list)
    for (date,crop_key,market_id,variety_key,grade_key),(crop,market,variety,grade,prices) in seen.items():
        if date != latest[crop_key,market_id]: continue
        label = variety + (f" · {grade}" if grade and grade.lower() not in {"other","na","-","not applicable"} else "")
        by_crop_day[crop_key,date].append(dict(market=market,variety=label,minimum=rupee(prices[0]),maximum=rupee(prices[1]),modal=rupee(prices[2]),original_crop=crop))
    def group_order(pair):
        crop,date = pair[0]
        name = CROPS.get(crop,crop)
        return (PRIORITY.index(name) if name in PRIORITY else 999, crop, -date.toordinal())
    pages=[]
    for (crop_key,day),rows in sorted(by_crop_day.items(),key=group_order):
        crop=rows[0]["original_crop"]
        name=CROPS.get(crop_key,crop)
        slug=re.sub(r"[^a-z0-9]+","-",crop_key).strip("-")[:48] or "crop"
        order=YARD_PRIORITY.get(name, DEFAULT_YARDS)
        def yard_order(row):
            key=market_key(row["market"])
            return (order.index(key) if key in order else 999, key, row["variety"].casefold())
        rows.sort(key=yard_order)
        # Put one variety from each available yard ahead of additional varieties.
        by_yard=collections.defaultdict(list)
        for row in rows: by_yard[market_key(row["market"])].append(row)
        rows=[yard[i] for i in range(max(map(len,by_yard.values()))) for yard in by_yard.values() if i<len(yard)]
        for row in rows: row.pop("original_crop")
        count=(len(rows)+MAX_ROWS_PER_STORY-1)//MAX_ROWS_PER_STORY
        for i in range(count):
            page=dict(name=name,crop=crop,rows=rows[i*MAX_ROWS_PER_STORY:(i+1)*MAX_ROWS_PER_STORY],date=day.isoformat(),part=i+1,pages=count,historical=day<today,sourceLabel="સ્રોત: AGMARKNET · data.gov.in (ભારત સરકાર)")
            page["filename"]=f"{slug}-{hashlib.sha256(crop_key.encode()).hexdigest()[:6]}-{day}-p{i+1:03}"
            pages.append(page)
    for name,expected in YARD_PRIORITY.items():
        found={market_key(r["market"]) for p in pages if p["name"]==name and p["date"]==today.isoformat() for r in p["rows"]}
        missing=[yard for yard in expected if yard not in found]
        if missing: print(f"Today's {name} reporting coverage: {', '.join(missing)} not returned by source; no invented prices.")
    for yard in watched:
        raw = raw_coverage[yard,today]
        valid = valid_coverage[yard,today]
        rendered = sum(watched_yard(r["market"]) == yard for p in pages if p["date"] == today.isoformat() for r in p["rows"])
        print(f"Yard audit {yard}: today source={raw}, valid={valid}, prepared={rendered}; missing data does not establish zero sales.")
    print("Amreli district official source market names today: " + (", ".join(f"{market} ({n})" for market,n in sorted(district_markets.items())) or "none returned"))
    dates=sorted({p["date"] for p in pages})
    print(f"Reporting dates {', '.join(dates)}, {len({p['crop'].casefold() for p in pages})} crops, {sum(len(p['rows']) for p in pages)} observations, {len(pages)} Story pages, {invalid} rejected rows.")
    return pages

def fixture_pages():
    crops=json.loads((ROOT/"fixtures/approved-25-dec-2026.json").read_text())
    return [dict(c,date="2026-12-25",part=1,pages=1,filename=f"fixture-{c['slug']}-2026-12-25") for c in crops]

def build(pages,out, fixture=False):
    out.mkdir(parents=True,exist_ok=True)
    svg=out/"svg"; svg.mkdir(exist_ok=True)
    manifest=out/"manifest.json"
    manifest.write_text(json.dumps({"fixture":fixture,"pages":pages},ensure_ascii=False,indent=2))
    inputs=out/"render-input.json";inputs.write_text(json.dumps(pages,ensure_ascii=False))
    subprocess.run(["node",str(ROOT/"render.js"),str(inputs),str(svg)],check=True)
    generated=sorted(svg.glob("*.svg"))
    if not generated: raise RuntimeError("No Gujarati-verified Story images; review missing source names.")
    for story in generated:
        fname=story.stem
        png=svg/(fname+".png")
        subprocess.run(["inkscape",str(svg/(fname+".svg")),"--export-filename="+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        with Image.open(png) as im:
            if im.size!=(1080,1920):raise RuntimeError("Story dimensions wrong.")
            im.convert("RGB").save(out/(fname+".jpg"),quality=92,optimize=True)
        png.unlink()
    print(f"Rendered {len(generated)} 1080x1920 JPEG images to {out}.")

if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--out",type=Path,default=ROOT/"output");ap.add_argument("--fixture",action="store_true");ap.add_argument("--max-age",type=int,default=7);ap.add_argument("--fixture-count",type=int,default=0)
    args=ap.parse_args()
    if args.fixture:
        data=fixture_pages()
        if args.fixture_count: data=data[:args.fixture_count]
    else:
        key=os.environ.get("DATA_GOV_API_KEY")
        if not key: sys.exit("Missing DATA_GOV_API_KEY; obtain your own data.gov.in API key.")
        data=pages_from_records(fetch(key),max_age=args.max_age)
    build(data,args.out,args.fixture)
