const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {pathToFileURL}=require('url');
(async()=>{const root=process.argv[2];const browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const results=[];
await page.goto(pathToFileURL(path.join(root,'faq.html')).href,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
for(const width of [390,320]){
 await page.setViewportSize({width,height:844});
 await page.locator('details').evaluateAll(items=>items.forEach(d=>d.open=true));
 const answers=await page.locator('.answer p').evaluateAll(items=>items.map(el=>{const st=getComputedStyle(el);const range=document.createRange();range.selectNodeContents(el);const ys=[...range.getClientRects()].filter(r=>r.width>0).map(r=>Math.round(r.top*10)/10);return {text:el.textContent,lines:new Set(ys).size,height:el.getBoundingClientRect().height,lineHeight:parseFloat(st.lineHeight)}}));
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 if(overflow)throw Error('Overflow at '+width);
 const long=answers.filter(a=>a.lines>3);if(long.length)throw Error(JSON.stringify({width,long}));
 await page.screenshot({path:path.join(root,'qa',`faq-short-${width}-expanded.png`),fullPage:true});
 results.push({width,answerCount:answers.length,maxLines:Math.max(...answers.map(a=>a.lines)),overflow,answers});
}
await page.setViewportSize({width:390,height:844});await page.locator('details').evaluateAll(items=>items.forEach(d=>d.open=false));
for(const detail of await page.locator('details').all()){await detail.locator('summary').click();if(!await detail.getAttribute('open').then(v=>v!==null))throw Error('Could not open FAQ');await detail.locator('summary').click();}
await page.getByRole('button',{name:'메뉴',exact:true}).click();if(!await page.locator('#primary-nav').isVisible())throw Error('Menu failed');await page.getByRole('button',{name:'메뉴 닫기',exact:true}).click();
await page.getByRole('link',{name:'비용과 결제',exact:true}).click();if(!page.url().endsWith('#payment'))throw Error('Category anchor failed');
await page.goto(pathToFileURL(path.join(root,'faq.html')).href);await page.screenshot({path:path.join(root,'qa','faq-short-390-closed.png'),fullPage:true});
fs.writeFileSync(path.join(root,'qa','faq-mobile-check.json'),JSON.stringify({result:'PASS',interaction:'13 accordions, category navigation and mobile menu passed',results},null,2));
await browser.close();console.log(JSON.stringify(results.map(({width,answerCount,maxLines,overflow})=>({width,answerCount,maxLines,overflow}))));})().catch(e=>{console.error(e);process.exit(1)});
