const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{const browser=await chromium.launch({executablePath:"/usr/bin/chromium",headless:true,args:["--no-sandbox"]});try{
 const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[];page.on("pageerror",err=>errors.push(err.message));page.on("dialog",d=>d.accept());
 await page.goto(pathToFileURL(path.join(__dirname,"index.html")).href);await page.getByRole("button",{name:"Load example workspace"}).click();
 assert.equal(await page.locator("#claims .claim").count(),3);
 assert.equal(await page.locator(".claim .badge.contested").count(),1);
 await page.selectOption("#filter","contested");assert.equal(await page.locator("#claims .claim").count(),1);
 await page.selectOption("#filter","all");await page.fill("#title","Test note");await page.fill("#url","https://example.org");await page.fill("#excerpt","A test source");await page.getByRole("button",{name:"Add evidence"}).click();
 await page.fill("#statement","Browser-tested claim");await page.fill("#owner","Tester");await page.fill("#next","Check actual source");await page.getByRole("button",{name:"Add claim"}).click();assert.equal(await page.locator("#claims .claim").count(),4);
 await page.selectOption("#claimSelect",{label:"Browser-tested claim"});await page.selectOption("#sourceSelect",{label:"Test note"});await page.selectOption("#relation","supports");await page.getByRole("button",{name:"Set relationship"}).click();assert.equal(await page.locator(".claim .badge.evidence-linked").count(),1);
 await page.reload();assert.equal(await page.locator("#claims .claim").count(),4);assert.equal(await page.locator(".claim .badge.evidence-linked").count(),1);
 const dl=page.waitForEvent("download");await page.getByRole("button",{name:"Export JSON"}).click();const download=await dl;assert.equal(download.suggestedFilename(),"proofrelay-workspace.json");
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);console.log("PASS: example, conflict, filtering, source entry, claim entry, relationship, reload persistence, JSON export, mobile overflow, no JS errors.");
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
