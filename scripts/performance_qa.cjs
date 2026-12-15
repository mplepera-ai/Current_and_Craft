/* Browser performance and keyboard/accessible-tree inspection; no form submissions. */
const fs=require("fs"), path=require("path"), {spawnSync}=require("child_process");
const {chromium}=require("playwright-core");
const axe=require("axe-core");
const production="https://currentandcraft.net/";
const root=process.env.QA_ROOT||production;
const expectRelease=process.env.QA_EXPECT_RELEASE==="true";
const out="audit-output";
fs.mkdirSync(out,{recursive:true});
const routes=["","engineering.html","games.html","stormroute.html","tresanor.html",
 "contact.html","copestone.html","reamwright.html","stagewick.html","privacy.html","project-management.html"];
const report={url:root,lighthouse:[],browser:[],checks:[],field:null};
const record=(name,passed,detail)=>{report.checks.push({name,passed,detail});console.log("QA_CHECK",JSON.stringify({name,passed,detail}));};
async function main(){
 const chrome=process.env.CHROME_PATH||"/usr/bin/google-chrome";
 // Simulated cold loads, with test visits excluded from analytics collection.
 for(const device of ["mobile","desktop"]){
 for(const route of ["","engineering.html","games.html","tresanor.html"]){
  const target=path.join(out,"lighthouse-"+device+"-"+(route||"home").replace(".html","")+".json");
  const p=spawnSync("./node_modules/.bin/lighthouse",[root+route,"--quiet","--only-categories=performance",
    "--output=json","--output-path="+target,"--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage",
    "--throttling-method=simulate","--max-wait-for-load=45000",
    ...(device==="desktop" ? ["--preset=desktop"] : []),
    "--blocked-url-patterns","*google-analytics.com/*","*googletagmanager.com/*"],
    {encoding:"utf8",timeout:110000});
  try{
   const data=JSON.parse(fs.readFileSync(target,"utf8")),a=data.audits;
   const metric=(k)=>a[k]?.numericValue??null;
   const thirdParty={};
   for(const request of a["network-requests"]?.details?.items||[]){
    const host=new URL(request.url).hostname;
    if(host&&host!==new URL(root).hostname) thirdParty[host]=(thirdParty[host]||0)+(request.transferSize||0);
   }
   const row={route:route||"/",device,score:Math.round(data.categories.performance.score*100),
    lcp_ms:metric("largest-contentful-paint"),cls:metric("cumulative-layout-shift"),
    tbt_ms:metric("total-blocking-time"),fcp_ms:metric("first-contentful-paint"),
    transfer_bytes:metric("total-byte-weight"),runtime_error:data.runtimeError||null,
    third_party_bytes:thirdParty,
    shift_nodes:a["layout-shifts"]?.details?.items?.map(x=>x.node?.selector).filter(Boolean)||[]};
   report.lighthouse.push(row);console.log("LIGHTHOUSE_RESULT",JSON.stringify(row));
   if(expectRelease) record(device+" CLS "+row.route,row.cls!==null&&row.cls<=0.1,row.cls);
   if(expectRelease&&route==="tresanor.html") record(device+" does not load the pricing embed at entry",
    !thirdParty["docs.google.com"],thirdParty["docs.google.com"]||0);
  }catch(e){const row={route:route||"/",device,error:String(e),exit:p.status,stderr:String(p.stderr||"").slice(-400)};report.lighthouse.push(row);console.log("LIGHTHOUSE_ERROR",JSON.stringify(row));}
 }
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
      const fullArt=await dialog.locator("img").evaluate(async el=>{
        await el.decode();
        return {src:el.currentSrc,width:el.naturalWidth};
      });
      await page.keyboard.press("Escape");
      record("engineering illustration modal",opened&&dialogTree.some(x=>/Water.*Sewer/.test(x||""))&&
        fullArt.src.endsWith("/water-sewer-suite.png")&&fullArt.width===1536&&
        await button.evaluate(el=>el===document.activeElement),{opened,dialogTree,fullArt});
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
    if(route==="tresanor.html"&&expectRelease){
      // The quote form is a short native form that posts to the pricing form; nothing is sent here.
      const form=page.locator("#tr-quote-form");
      await page.getByRole("link",{name:"Request a pricing quote",exact:true}).click();
      await page.waitForTimeout(400);
      const box=await form.boundingBox();
      const action=await form.getAttribute("action");
      record(vp.name+" Tresanor quote form fits on one screen",!!box&&box.height<=vp.height-40,box&&Math.round(box.height));
      record(vp.name+" Tresanor quote form posts to the pricing form",
        action?.startsWith("https://docs.google.com/forms/")&&action.endsWith("/formResponse")&&
        await form.getAttribute("target")==="tr-quote-sink",action);
      await form.locator("[type=submit]").focus();
      await page.keyboard.press("Enter");
      record(vp.name+" Tresanor quote required-field keyboard validation",
        await page.locator("#tr-q-agency").evaluate(el=>!el.validity.valid&&el===document.activeElement),"No quote request sent");
    }
    if(route==="games.html"||route==="engineering.html"){
      const selector=route==="games.html"?'img[alt="Incident Lab promotional scenario artwork"]':"button.ws-art-button img";
      const img=page.locator(selector).first();
      if(await img.count()){
       await img.scrollIntoViewIfNeeded();
       if(expectRelease) await page.waitForFunction(sel=>
         document.querySelector(sel)?.currentSrc.endsWith("-optimized-preview.webp"),selector);
       await img.evaluate(async el=>{try{await el.decode()}catch(e){}});
       row.preview=await img.evaluate(el=>({src:el.currentSrc,width:el.naturalWidth,height:el.naturalHeight}));
      }
      if(expectRelease) record("optimized preview "+row.route,
        row.preview?.src.endsWith("-optimized-preview.webp")&&row.preview.width>0,row.preview);
    }
   }catch(e){row.error=String(e);}
   report.browser.push(row);console.log("BROWSER_RESULT",JSON.stringify(row));
   await page.close();
  }
  await ctx.close();
 }
 const noJs=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
 const fallback=await noJs.newPage();
 await fallback.goto(root+"engineering.html",{waitUntil:"domcontentloaded"});
 const noJsMenu=await fallback.locator("#primary-navigation").isVisible();
 const noJsToggle=await fallback.locator(".nav-toggle").isVisible();
 const noJsArtwork=await fallback.locator("noscript a.ws-art-button").getAttribute("href");
 record("mobile navigation and artwork without JavaScript",noJsMenu&&!noJsToggle&&
   noJsArtwork==="assets/water-sewer-suite.png",{noJsMenu,noJsToggle,noJsArtwork});
 if(expectRelease){
  await fallback.setViewportSize({width:1440,height:900});
  await fallback.goto(root+"tresanor.html",{waitUntil:"domcontentloaded"});
  const quoteFallback=fallback.locator("#tr-quote-form");
  const quoteAction=await quoteFallback.getAttribute("action");
  record("Tresanor quote form without JavaScript",await quoteFallback.isVisible()&&
    quoteAction?.startsWith("https://docs.google.com/forms/")&&await quoteFallback.getAttribute("target")==="_blank",quoteAction);
 }
 await noJs.close();
 await browser.close();
 // Public PageSpeed field data if available without account credentials; not guaranteed.
 if(root===production) try{
  const url="https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url="+encodeURIComponent(root)+"&strategy=mobile&category=performance";
  const res=await fetch(url,{signal:AbortSignal.timeout(45000)});
  const j=await res.json();
  report.field={status:res.status,loadingExperience:j.loadingExperience||null,originLoadingExperience:j.originLoadingExperience||null,error:j.error?.message||null};
 }catch(e){report.field={error:String(e)};}
 console.log("FIELD_RESULT",JSON.stringify(report.field));
 fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify(report,null,2));
 if(report.lighthouse.some(row=>row.error||row.runtime_error)||report.checks.some(check=>!check.passed)||
    report.browser.some(row=>row.error||row.http!==200||row.errors.length||row.overflow||
      row.axe?.length||row.accessibility?.main!==1||row.accessibility?.heading1!==1||
      row.accessibility?.unnamed_controls.length)) process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
