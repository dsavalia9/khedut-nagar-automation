"""Publish generated JPEGs using Meta Instagram Login. Deliberately requires opt-in."""
from __future__ import annotations
import argparse, json, os, re, shutil, subprocess, sys, time
from pathlib import Path
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from PIL import Image
ROOT = Path(__file__).resolve().parent

def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT,text=True).strip()

def commit(paths,message):
    git("add","--",*[str(p.relative_to(ROOT)) for p in paths])
    if subprocess.run(["git","diff","--cached","--quiet"],cwd=ROOT).returncode:
        git("commit","-m",message)
        branch=os.environ.get("GITHUB_REF_NAME","")
        if not branch or not re.fullmatch(r"[A-Za-z0-9._/-]+",branch): raise RuntimeError("Invalid GitHub branch.")
        git("push","origin",f"HEAD:refs/heads/{branch}")
    return git("rev-parse","HEAD")

def graph(token,version,method,path,params=None):
    base=f"https://graph.instagram.com/{version}/{path.lstrip('/')}"
    params=params or {}
    if method=="GET" and params:base+="?"+urlencode(params)
    req=Request(base, data=urlencode(params).encode() if method=="POST" else None,
                method=method,headers={"Authorization":"Bearer "+token,"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"})
    try:
        with urlopen(req,timeout=60) as res:
            result=json.load(res)
    except HTTPError as exc:
        code=exc.code
        try:
            e=json.load(exc).get("error",{})
            details=f"Meta error code {e.get('code','?')}, subcode {e.get('error_subcode','?')}"
        except Exception: details="No JSON error"
        raise RuntimeError(f"HTTP {code} ({details}); inspect Meta app and permissions.") from None
    except (URLError,TimeoutError,ValueError):
        raise RuntimeError("Meta request uncertain; inspect the Instagram account before retry.") from None
    if "error" in result: raise RuntimeError("Meta returned an error; inspect account.")
    return result

def validate_public_image(url, expected):
    for _ in range(6):
        try:
            with urlopen(Request(url,headers={"User-Agent":"KhedutNagar/1.0"}),timeout=30) as res:
                data=res.read(10_000_001)
                if data==expected:return
        except (HTTPError,URLError,TimeoutError): pass
        time.sleep(5)
    raise RuntimeError("The public image URL did not return the correct JPEG. Do not publish.")

def choose_pages(manifest,ledger,limit):
    if manifest.get("fixture"):raise RuntimeError("Historical test fixtures are never eligible for automatic publishing.")
    return [p for p in manifest["pages"] if p["filename"] not in ledger][:limit]

def run(args):
    manifest=json.loads((args.output/"manifest.json").read_text())
    history_path=ROOT/"state/story-history.json";history_path.parent.mkdir(exist_ok=True)
    ledger=json.loads(history_path.read_text()) if history_path.exists() else {}
    if not 1<=args.limit<=50: raise RuntimeError("MAX_STORIES must be 1–50.")
    pages=choose_pages(manifest,ledger,args.limit)
    print(f"{len(manifest['pages'])} generated; {len(pages)} selected for this run; {sum(p['filename'] in ledger for p in manifest['pages'])} already attempted.")
    if not args.live:
        print("DRY RUN. Nothing published or made public.")
        return
    if not pages:return
    repo=os.environ.get("GITHUB_REPOSITORY","")
    if not re.fullmatch(r"[\w.-]+/[\w.-]+",repo): raise RuntimeError("Missing GitHub repository name.")
    if os.environ.get("REPOSITORY_PRIVATE","true").lower()!="false":
        raise RuntimeError("Public repository required for public image URLs.")
    token=os.environ.get("META_ACCESS_TOKEN");uid=os.environ.get("META_IG_USER_ID","");version=os.environ.get("META_GRAPH_API_VERSION","")
    if not token or not uid.isdigit() or not re.fullmatch(r"v\d+\.\d+",version):
        raise RuntimeError("Configure META_ACCESS_TOKEN, META_IG_USER_ID and current META_GRAPH_API_VERSION.")
    # Fail closed if the token does not belong to our intended Instagram account.
    me=graph(token,version,"GET","me",{"fields":"user_id,username"})
    if str(me.get("user_id",me.get("id","")))!=uid or me.get("username","").lower()!="khedut_nagar":
        raise RuntimeError("The Instagram account was not verified as @khedut_nagar. Nothing published.")
    media=ROOT/"media";media.mkdir(exist_ok=True)
    images=[]; filenames=set()
    for page in pages:
        name=page["filename"]
        if not re.fullmatch(r"[a-zA-Z0-9_-]+",name) or name in filenames:raise RuntimeError("Invalid or duplicate filename.")
        filenames.add(name)
        source=args.output/(name+".jpg"); dest=media/source.name
        with Image.open(source) as im:
            if im.format!="JPEG" or im.size!=(1080,1920): raise RuntimeError("Image is not a 1080x1920 JPEG.")
        shutil.copyfile(source,dest);images.append(dest)
    # The source data and branded images are intended to be public. Old image files are retained in Git history.
    sha=commit([media],"Publish verified price Story media")
    for page, file in zip(pages,images):
        name=page["filename"]
        url=f"https://raw.githubusercontent.com/{repo}/{sha}/media/{quote(file.name)}"
        validate_public_image(url,file.read_bytes())
        # Durable attempt record before the first request. Uncertain attempts are not retried.
        ledger[name]={"status":"pending","source_date":page["date"]}
        history_path.write_text(json.dumps(ledger,indent=2,ensure_ascii=False)+"\n")
        commit([history_path],f"Record Story attempt {name}")
        try:
            creation=graph(token,version,"POST",f"{uid}/media",{"media_type":"STORIES","image_url":url})
            cid=str(creation.get("id",""))
            if not cid.isdigit():raise RuntimeError("Meta did not return a valid container ID.")
            ledger[name]["container_id"]=cid
            for _ in range(24):
                status=graph(token,version,"GET",cid,{"fields":"status_code"}).get("status_code")
                if status=="FINISHED":break
                if status in {"ERROR","EXPIRED"}: raise RuntimeError(f"Meta creation container: {status}")
                time.sleep(5)
            else: raise RuntimeError("Media container not ready; inspect before retry.")
            published=graph(token,version,"POST",f"{uid}/media_publish",{"creation_id":cid})
            pid=str(published.get("id",""))
            if not pid.isdigit():raise RuntimeError("Publish result uncertain; inspect Instagram before retry.")
            ledger[name].update(status="published",media_id=pid)
            print(f"Published {name}")
        except Exception:
            ledger[name]["status"]="needs_review"
            raise
        finally:
            history_path.write_text(json.dumps(ledger,ensure_ascii=False,indent=2)+"\n")
            commit([history_path],f"Record Story result {name}")
    print(f"Published {len(pages)} Story images to @khedut_nagar.")

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--output",type=Path,default=ROOT/"output")
    parser.add_argument("--limit",type=int,default=40)
    parser.add_argument("--live",action="store_true")
    args=parser.parse_args()
    run(args)
