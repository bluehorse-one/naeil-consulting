const {chromium}=require('playwright');
const path=require('path');const fs=require('fs');const {pathToFileURL}=require('url');
const root=process.argv[2];const out=path.join(root,'qa');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const page=await context.newPage();const report=[];
for(const name of ['index','faq','links']){
 await page.goto(pathToFileURL(path.join(root,name+'.html')).href,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 const size=await page.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));if(size.width>size.viewport)throw Error(name+' horizontal overflow '+JSON.stringify(size));
 if(await page.locator('#primary-nav').isVisible())throw Error('Mobile menu must start collapsed');
 await page.getByRole('button',{name:'메뉴',exact:true}).click();if(!await page.locator('#primary-nav').isVisible())throw Error('Menu did not open');
 await page.getByRole('button',{name:'메뉴 닫기',exact:true}).click();
 if(name==='faq'){const question=page.locator('summary').first();await question.click();if(!await page.locator('details').first().getAttribute('open').then(v=>v!==null))throw Error('FAQ did not expand');await question.click();}
 const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src));if(broken.length)throw Error('Broken image '+broken);
 await page.screenshot({path:path.join(out,name+'-mobile.png'),fullPage:true});report.push({page:name,width:390,overflow:false,menu:'PASS',faq:name==='faq'?'PASS':'not applicable'});
}
await page.setViewportSize({width:1440,height:1000});await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.screenshot({path:path.join(out,'home-desktop.png'),fullPage:true});
await context.close();await browser.close();fs.writeFileSync(path.join(out,'browser-check.json'),JSON.stringify({result:'PASS',checks:report},null,2));console.log(JSON.stringify(report));})().catch(e=>{console.error(e);process.exit(1)});
