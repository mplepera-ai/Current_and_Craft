#!/usr/bin/env python3
"""Read-only production connectivity audit. Never submits forms or changes DNS."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json, socket, subprocess, time

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"audit-output"
OUT.mkdir(exist_ok=True)
BASE="https://currentandcraft.net/"
PAGES=("", "engineering.html", "stormroute.html", "copestone.html",
"reamwright.html", "project-management.html", "games.html", "tresanor.html",
"stagewick.html", "privacy.html", "contact.html", "sitemap.xml", "robots.txt")

class RemoteLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=set()
    def handle_starttag(self, tag, attrs):
        if tag not in ("a","iframe"): return
        info=dict(attrs)
        href=info.get("href") if tag=="a" else info.get("src")
        if href and href.startswith("https://"):
            domain=urlsplit(href).netloc.lower()
            if domain not in ("currentandcraft.net","www.currentandcraft.net"):
                self.links.add(href)

def curl(url, head=True, timeout=32):
    cmd=["curl","--http2","--silent","--show-error","--location","--max-time",str(timeout),
        "--connect-timeout","12","--output","/dev/null",
        "--write-out","%{http_code}|%{url_effective}|%{http_version}|%{time_total}|%{ssl_verify_result}"]
    if head: cmd.append("--head")
    cmd.append(url)
    try:
        p=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,timeout=timeout+5)
        f=p.stdout.strip().split("|")
        return {"status":int(f[0]) if f and f[0].isdigit() else 0,
            "effective_url":f[1] if len(f)>1 else "",
            "http_version":f[2] if len(f)>2 else "",
            "elapsed_seconds":f[3] if len(f)>3 else "",
            "tls_verify_result":f[4] if len(f)>4 else "",
            "curl_exit":p.returncode,"message":p.stderr[-600:].strip()}
    except subprocess.TimeoutExpired:
        return {"status":0,"curl_exit":-1,"message":"timed out"}

def main():
    dns={}
    for host in ("currentandcraft.net","www.currentandcraft.net","stormroute.currentandcraft.net"):
        try:
            ips=socket.getaddrinfo(host,443,type=socket.SOCK_STREAM)
            dns[host]={"ips":sorted({row[4][0] for row in ips})}
        except OSError as e: dns[host]={"dns_error":str(e)}
    urls={BASE+p for p in PAGES}
    remote=RemoteLinks()
    for page in ROOT.glob("*.html"):
        if page.name!="404.html": remote.feed(page.read_text(encoding="utf-8"))
    urls.update(remote.links)
    results={}
    for url in sorted(urls):
        result=curl(url)
        if result["status"] in (0,403,405,429,500,502,503,504):
            result["get_fallback"]=curl(url,head=False,timeout=40)
        results[url]=result
    for i in range(3):
        results[f"www-attempt-{i+1}"]=curl("https://www.currentandcraft.net/",head=False)
        time.sleep(1)
    report={"purpose":"non-destructive production connectivity audit",
        "caution":"One runner's failure is not proof of a global outage",
        "dns":dns,"requests":results}
    (OUT/"http.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    for url,r in results.items():
        best=r.get("get_fallback",r)
        print(f"{best.get('status',0):3} curl={best.get('curl_exit')} {url} -> {best.get('effective_url','')} {best.get('message','')[:100]}")
    print("wrote audit-output/http.json")
if __name__=="__main__": main()
