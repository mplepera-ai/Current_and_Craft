/* Live production metrics and keyboard/accessible-tree inspection; no form submissions. */
const fs=require("fs"), path=require("path"), {spawnSync}=require("child_process");
const {chromium}=require("playwright-core");
const axe=require("axe-core");
const root="https://currentandcraft.net/";
const out="audit-output";
fs.mkdirSync(out,{recursive:true});
const routes=["","engineering.html","games.html","stormroute.html","tresanor.html",
 "contact.html","copestone.html","reamwright.html","stagewick.html","privacy.html","project-management.html"];
const report={lighthouse:[],browser:[],checks:[],field:null};
const record=(name,passed,detail)=>{report.checks.push({name,passed,detail});console.log("QA_CHECK",JSON.stringify({name,passed,detail}));};
async function main(){
 const chrome=process.env.CHROME_PATH||"/usr/bin/google-chrome";
 // Lab performance: measured against the live domain, not field data.
 for(const route of ["","engineering.html","games.html","tresanor.html"]){
  const target=path.join(out,"lighthouse-"+(route||"home").replace(".html","")+".json");
  const p=spawnSync("./node_modules/.bin/lighthouse",[root+route,"--quiet","--only-categories=performance",
    "--output=json","--output-path="+target,"--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage",
    "--throttling-method=simulate","--max-wait-for-load=45000"],{encoding:"utf8",timeout:110000});
  try{
   const data=JSON.parse(fs.readFileSync(target,"utf8")),a=data.audits;
   const metric=(k)=>a[k]?.numericValue??null;
   const row={route:route||"/",score:Math.round(data.categories.performance.score*100),
    lcp_ms:metric("largest-contentful-paint"),cls:metric("cumulative-layout-shift"),
    tbt_ms:metric("total-blocking-time"),fcp_ms:metric("first-contentful-paint"),
    transfer_bytes:metric("total-byte-weight"),runtime_error:data.runtimeError||null};
   report.lighthouse.push(row);console.log("LIGHTHOUSE_RESULT",JSON.stringify(row));
  }catch(e){const row={route:route||"/",error:String(e),exit:p.status,stderr:String(p.stderr||"").slice(-400)};report.lighthouse.push(row);console.log("LIGHTHOUSE_ERROR",JSON.stringify(row));}
 }
 // Chrome accessibility tree is an inspection aid, not a spoken screen reader.
 const browser=await chromium.launch({headless:true,executablePath:chrome,args:["--no-sandbox","--disable-dev-shm-usage","--force-renderer-accessibility"]});
 for(const vp of [{width:390,height:844,name:"mobile"},{width:1440,height:900,name:"desktop"}]){
  const ctx=await browser.newContext({viewport:{width:vp.width,height:vp.height},reducedMotion:"reduce"});
  await ctx.route(/(google-analytics|googletagmanager)\.com/,r=>r.abort());
  for(const route of routes){
   const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   const row={route:route||"/",viewport:vp.name,errors};
   try{
    const r=await page.goto(root+route,{waitUntil:"domcontentloaded",timeout:35000});
    row.http=r?.status();
    const cdp=await ctx.newCDPSession(page);
    await cdp.send("Accessibility.enable");
    const tree=(await cdp.send("Accessibility.getFullAXTree")).nodes.filter(n=>!n.ignored).map(n=>({role:n.role?.value,name:n.name?.value,level:n.properties?.find(p=>p.name==="level")?.value?.value}));
    const headings=tree.filter(n=>n.role==="heading");
    row.accessibility={main:tree.filter(n=>n.role==="main").length,heading1:headings.filter(n=>n.level===1).length,
     unnamed_controls:tree.filter(n=>["button","link","textbox","combobox","checkbox"].includes(n.role)&&!String(n.name||"").trim()).slice(0,15)};
    fs.writeFileSync(path.join(out,"ax-"+(route||"home").replace(".html","")+"-"+vp.name+".json"),JSON.stringify(tree,null,2));
    await page.evaluate(axe.source);
    const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}}));
    row.axe=ax.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>n.target)}));
    row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
    if(vp.name==="mobile"){
      await page.keyboard.press("Tab");
      row.first_focus=await page.evaluate(()=>document.activeElement?.textContent?.trim());
      const skip=page.locator("a.skip-link");
      if(await skip.count()){
        await skip.focus();await page.keyboard.press("Enter");
        row.skip_focus=await page.evaluate(()=>document.activeElement?.id);
        record("skip link "+row.route, row.skip_focus==="main-content", row.skip_focus);
      }
      const toggle=page.locator("[aria-controls][aria-expanded]").filter({visible:true}).first();
      if(await toggle.count()){
        await toggle.focus();await page.keyboard.press("Enter");
        const opened=await toggle.getAttribute("aria-expanded");
        await page.keyboard.press("Escape");
        const closed=await toggle.getAttribute("aria-expanded");
        const focus=await toggle.evaluate(el=>el===document.activeElement);
        record("mobile navigation "+row.route,opened==="true"&&closed==="false"&&focus,{opened,closed,focus});
      }
    }
    if(route==="engineering.html"&&vp.name==="mobile"){
      const button=page.locator("button.ws-art-button");
      await button.scrollIntoViewIfNeeded();await button.focus();await page.keyboard.press("Enter");
      const dialog=page.locator("#ws-art-dialog");
      const opened=await dialog.evaluate(el=>el.open);
      const dialogTree=(await cdp.send("Accessibility.getFullAXTree")).nodes.filter(n=>!n.ignored&&n.role?.value==="dialog").map(n=>n.name?.value);
      await page.keyboard.press("Escape");
      record("engineering illustration modal",opened&&dialogTree.some(x=>/Water.*Sewer/.test(x||""))&&await button.evaluate(el=>el===document.activeElement),{opened,dialogTree});
    }
    if(route==="contact.html"&&vp.name==="mobile"){
      const form=page.locator("#inquiry-form");
      await form.locator("[type=submit]").focus();
      await page.keyboard.press("Enter");
      record("contact required-field keyboard validation",await page.locator("#inquiry-message").evaluate(el=>!el.validity.valid&&el===document.activeElement),"No email or form submission");
      await page.locator("#inquiry-message").fill("Synthetic QA message, not sent.");
      const preview=await page.locator("#inquiry-preview").inputValue();
      record("contact accessible draft preview",preview.includes("Synthetic QA message"),"Local preview only");
    }
    if(route==="games.html"||route==="engineering.html"){
      const img=page.locator(route==="games.html"?'img[alt="Incident Lab promotional scenario artwork"]':"button.ws-art-button img").first();
      if(await img.count()){
       await img.scrollIntoViewIfNeeded();await img.evaluate(async el=>{try{await el.decode()}catch(e){}});
       row.preview=await img.evaluate(el=>({src:el.currentSrc,width:el.naturalWidth,height:el.naturalHeight}));
      }
    }
   }catch(e){row.error=String(e);}
   report.browser.push(row);console.log("BROWSER_RESULT",JSON.stringify(row));
   await page.close();
  }
  await ctx.close();
 }
 await browser.close();
 // Public PageSpeed field data if available without account credentials; not guaranteed.
 try{
  const url="https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url="+encodeURIComponent(root)+"&strategy=mobile&category=performance";
  const res=await fetch(url,{signal:AbortSignal.timeout(45000)});
  const j=await res.json();
  report.field={status:res.status,loadingExperience:j.loadingExperience||null,originLoadingExperience:j.originLoadingExperience||null,error:j.error?.message||null};
 }catch(e){report.field={error:String(e)};}
 console.log("FIELD_RESULT",JSON.stringify(report.field));
 fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify(report,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
