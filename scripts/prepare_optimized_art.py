"""Generate high-quality preview derivatives without altering original PNGs."""
from pathlib import Path
import base64, hashlib, json, math
from PIL import Image, ImageChops

assets=Path("assets")
out=Path("audit-output")
out.mkdir(exist_ok=True)
rows=[]
for stem in ("water-sewer-suite","incident-lab-product-preview"):
    src=assets/(stem+".png")
    target=assets/(stem+"-optimized-preview.webp")
    original=Image.open(src).convert("RGB")
    if target.exists():
        candidate=target
    else:
        candidate=out/target.name
        original.save(candidate,"WEBP",quality=90,method=6)
    decoded=Image.open(candidate).convert("RGB")
    assert decoded.size==original.size
    hist=ImageChops.difference(original,decoded).histogram()
    mse=sum((i%256)**2*n for i,n in enumerate(hist))/(original.width*original.height*3)
    score=10*math.log10(255**2/mse) if mse else 100
    blob=candidate.read_bytes()
    row={"source":src.name,"preview":target.name,"width":decoded.width,"height":decoded.height,
         "original_bytes":src.stat().st_size,"preview_bytes":len(blob),"psnr_db":round(score,2),
         "git_blob_sha":hashlib.sha1(b"blob "+str(len(blob)).encode()+b"\0"+blob).hexdigest()}
    print("ART_RESULT "+json.dumps(row),flush=True)
    assert score>=35, "preview fidelity below conservative threshold"
    assert len(blob)<src.stat().st_size*0.30, "preview too large"
    rows.append(row)
    # Emit only these existing public-artwork derivatives for exact binary publication
    # via the owner-approved GitHub connector; no credentials or customer data.
    if not target.exists():
        b64=base64.b64encode(blob).decode("ascii")
        for i in range(0,len(b64),20000):
            print("ART_B64 "+stem+" "+str(i//20000).zfill(3)+" "+b64[i:i+20000],flush=True)
(out/"art.json").write_text(json.dumps(rows,indent=2))
