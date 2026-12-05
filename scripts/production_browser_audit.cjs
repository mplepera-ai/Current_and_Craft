/* Non-destructive external Chromium browser and axe-core audit. */
const fs=require("fs");
const path=require("path");
const {chromium}=require("playwright-core");
const axe=require("axe-core");
const output=path.resolve("audit-output");
fs.mkdirSync(output,{recursive:true});
const base="https://currentandcraft.net/";
const routes=["","engineering.html","stormroute.html","copestone.html",
"reamwright.html","project-management.html","games.html","tresanor.html",
"stagewick.html","privacy.html","contact.html"];
const viewports=[{width:390,height:844,name:"mobile"},{width:1440,height:900,name:"desktop"}];
const report=[];
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage"]});
for(const viewport of viewports){
 const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},ignoreHTTPSErrors:false,reducedMotion:"reduce"});
 await context.route(/(google-analytics|googletagmanager)\.com/,route=>route.abort());
 for(const route of routes){
  const page=await context.newPage();const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const row={url:base+route,viewport:viewport.name,status:"not-tested",errors};
  try{
   const response=await page.goto(base+route,{waitUntil:"domcontentloaded",timeout:40000});
   await page.waitForTimeout(600);
   row.status=response?response.status():null;row.title=await page.title();
   row.metrics=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,viewportWidth:document.documentElement.clientWidth,mainCount:document.querySelectorAll("main").length,h1Count:document.querySelectorAll("h1").length}));
   try{
    await page.evaluate(axe.source);
    const result=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}}));
    row.axe={passes:result.passes.length,incomplete:result.incomplete.length,violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.slice(0,7).map(n=>({target:n.target,summary:n.failureSummary}))}))};
   }catch(e){row.axeError=String(e)}
   if(["","engineering.html","contact.html","tresanor.html"].includes(route)){
    const file=`${route||'home'}-${viewport.name}.png`.replace(/\.html/,"");
    await page.screenshot({path:path.join(output,file),fullPage:true});
   }
  }catch(e){row.error=String(e)}
  report.push(row);
  console.log(viewport.name,route||"/","HTTP",row.status,"axe",row.axe?.violations.length??"n/a","js_errors",errors.length,row.error||"");
  await page.close();
 }
 await context.close();
}
const context=await browser.newContext({viewport:{width:390,height:844}});
const p=await context.newPage();
try{const r=await p.goto("https://www.currentandcraft.net/",{waitUntil:"domcontentloaded",timeout:40000});report.push({url:"https://www.currentandcraft.net/",status:r?.status(),finalUrl:p.url(),browser:"Chromium"})}
catch(e){report.push({url:"https://www.currentandcraft.net/",error:String(e),browser:"Chromium"})}
await browser.close();
fs.writeFileSync(path.join(output,"browser.json"),JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
