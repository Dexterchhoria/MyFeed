import {webkit,devices} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile,mkdir} from 'node:fs/promises';
import {deviceBriefLayout} from './dist/brief-text.js';
const port=String(20000+Math.floor(Math.random()*20000));
const base='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port},stdio:'inherit'});
await new Promise(resolve=>setTimeout(resolve,1000));await mkdir('.cache',{recursive:true});
const browser=await webkit.launch();
try{
 for(const [name,options] of [['iPhone-SE',devices['iPhone SE']],['iPhone',devices['iPhone 13']],['Landscape',{...devices['iPhone 13'],viewport:{width:844,height:390}}],['iPad',devices['iPad Mini']],['Laptop',{viewport:{width:1440,height:900}}],['Desktop',{viewport:{width:1920,height:1080}}]]){
  const context=await browser.newContext({...options,serviceWorkers:"block"});const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const dimensions=options.viewport;const layout=deviceBriefLayout({width:dimensions.width,height:dimensions.height,coarse:!!options.hasTouch});
  const seed=JSON.parse(await readFile('dist/feeds/india-'+layout+'.json','utf8')).items[0];
  let cycle=0,offline=false,calls=0;
  const freshTime=Math.max(Date.now(),Date.parse(seed.publishedAt)||0)+3600000;
  const story=(id,source='The Indian Express')=>({...seed,id,url:'https://example.com/'+id,title:'India economy policy update '+id,source,publishedAt:new Date(freshTime).toISOString()});
  await page.route('**/api/**',async route=>{
   const url=new URL(route.request().url());
   if(url.pathname==='/api/feed'){calls++;if(offline)return route.fulfill({status:503,json:{error:'Offline fixture'}});const type=url.searchParams.get('type');return route.fulfill({json:{items:type==='hackernews'?[story('hn','Hacker News')]:type==='substack'?[story('sub','Noahpinion')]:[story('latest-'+cycle),{...story('other','The Hindu'),publishedAt:new Date(freshTime-3600000).toISOString()}],errors:[],partial:false}});}
   if(url.pathname==='/api/brief')return route.fulfill({json:{skip:true}});
   if(url.pathname==='/api/ask')return route.fulfill({json:{answer:'A source-grounded test answer.'}});
   return route.fulfill({status:404,json:{error:'Unknown route'}});
  });
  await page.goto(base+'/');await page.locator('.reader-active h3').filter({hasText:'latest-0'}).waitFor();await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' document overflow');
  const bounds=await page.locator('.reader-screen-controls').evaluate(el=>({width:el.scrollWidth,client:el.clientWidth}));assert.ok(bounds.width<=bounds.client,name+' control overflow');
  if(options.hasTouch){
   const swipe=async(dx,dy=0)=>page.locator('.reader-active .article-summary').evaluate((el,{dx,dy})=>{const point=(x,y)=>({identifier:1,target:el,clientX:x,clientY:y});const dispatch=(name,touches,changedTouches)=>{const event=new Event(name,{bubbles:true,cancelable:true});Object.defineProperty(event,'touches',{value:touches});Object.defineProperty(event,'changedTouches',{value:changedTouches});el.dispatchEvent(event);};dispatch('touchstart',[point(130,240)],[point(130,240)]);dispatch('touchmove',[point(130+dx,240+dy)],[point(130+dx,240+dy)]);dispatch('touchend',[],[point(130+dx,240+dy)]);},{dx,dy});
   for(const feed of ['World','UPSC','Editorial','India']){await swipe(100);await page.locator('.reader-screen-controls button[aria-pressed=true]').filter({hasText:feed}).waitFor();await page.locator('.reader-active').waitFor();}
   await swipe(-100);await page.locator('.reader-screen-controls button[aria-pressed=true]').filter({hasText:'Editorial'}).waitFor();await page.locator('.reader-active').waitFor();
   await swipe(100);await page.locator('.reader-screen-controls button[aria-pressed=true]').filter({hasText:'India'}).waitFor();await page.locator('.reader-active').waitFor();
   await swipe(15,110);assert.equal(await page.locator('.reader-screen-controls button[aria-pressed=true]').textContent(),'India','Vertical reading swipes must not switch feed');
  }
  const top=await page.locator('.reader-screen-controls').boundingBox();assert.ok(Math.abs(top.y)<1,name+' header must start at viewport top');
  await page.locator('#grid').evaluate(el=>{el.scrollTop=el.clientHeight;});await page.waitForFunction(()=>document.querySelector('.reader-screen-controls').classList.contains('reader-header-hidden'));await page.waitForTimeout(220);assert.ok((await page.locator('.reader-screen-controls').boundingBox()).y<0,name+' header hides while reading down');
  await page.locator('#grid').evaluate(el=>{el.scrollTop=0;});await page.waitForFunction(()=>!document.querySelector('.reader-screen-controls').classList.contains('reader-header-hidden'));await page.waitForTimeout(220);assert.ok(Math.abs((await page.locator('.reader-screen-controls').boundingBox()).y)<1,name+' header returns when scrolling up');
  const body=page.locator('.reader-active .reader-body');
  if(await body.evaluate(el=>el.scrollHeight-el.clientHeight>45)){
   await body.evaluate(el=>{el.scrollTop=35;});await page.waitForFunction(()=>document.querySelector('.reader-screen-controls').classList.contains('reader-header-hidden'));
   await body.evaluate(el=>{el.scrollTop=5;});await page.waitForFunction(()=>!document.querySelector('.reader-screen-controls').classList.contains('reader-header-hidden'));await body.evaluate(el=>{el.scrollTop=0;});
  }
  const active=page.locator('.reader-active');assert.ok(await active.locator('.article-summary').innerText());assert.equal(await active.locator('.reader-ask').textContent(),'Ask me');assert.ok(!(await active.locator('.reader-position').textContent()).includes('\u00c2'));assert.equal(await page.locator('.reader-screen-controls button[aria-label] svg').count(),2);assert.ok((await active.locator('.reader-actions').boundingBox()).y<dimensions.height);
  await active.getByRole('button',{name:'Like article',exact:true}).click();await active.getByRole('button',{name:'Dislike article',exact:true}).click();assert.equal(await active.getByRole('button',{name:'Like article',exact:true}).getAttribute('aria-pressed'),'false');assert.equal(await active.getByRole('button',{name:'Dislike article',exact:true}).getAttribute('aria-pressed'),'true');
  await active.getByRole('button',{name:'Save for later',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mf-saved')).length),1);
  cycle=1;await page.getByRole('button',{name:'Refresh stories',exact:true}).click();await page.locator('h3').filter({hasText:'latest-1'}).waitFor();assert.ok(calls>=2,'Refresh must call live feed');
  offline=true;await page.getByRole('button',{name:'Refresh stories',exact:true}).click();await page.locator('#feed-status').filter({hasText:'Showing saved stories'}).waitFor();assert.ok(await page.locator('.cinematic-card').count()>0);offline=false;
  await page.getByRole('button',{name:'Search news',exact:true}).click();await page.locator('#search').fill('economy, update');await page.waitForTimeout(250);assert.ok(await page.locator('.cinematic-card').count()>0);await page.getByRole('button',{name:'Clear search',exact:true}).click();await page.getByRole('button',{name:'Close search',exact:true}).click();
  await page.getByRole('button',{name:'Open navigation menu'}).click();await page.getByRole('button',{name:'Manage sources & topics'}).click();assert.equal(await page.locator('#mobile-menu').evaluate(el=>el.open),false);await page.locator('#topic-names').fill('economy, policy');await page.getByRole('button',{name:'Save settings',exact:true}).click();
  await page.getByRole('button',{name:'Open navigation menu'}).click();await page.getByRole('button',{name:'Hacker News',exact:true}).click();await page.locator('.article-source-tag').filter({hasText:'Hacker News'}).waitFor();assert.equal(await page.locator('.reader-screen-controls button[aria-pressed]').count(),0);
  await page.getByRole('button',{name:'Open navigation menu'}).click();await page.getByRole('button',{name:'Saved for later',exact:true}).click();await page.locator('.reader-active').waitFor();await page.locator('.reader-active').getByRole('button',{name:'Save for later',exact:true}).click();await page.waitForTimeout(100);assert.equal(await page.locator('.cinematic-card').count(),0);
  await page.getByRole('button',{name:'Open navigation menu'}).click();await page.getByRole('button',{name:'Newspapers',exact:true}).click();await page.locator('.reader-active').waitFor();await page.reload();await page.locator('.reader-active').waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mf-preferences')).newspapers.topics.length),2);assert.ok((await page.locator('script[type=module]').getAttribute('src')).includes('?v='));
  if(name==='iPhone'){
   await page.route('**/version.json',route=>route.fulfill({json:{version:'next-test-build'}}));await page.evaluate(()=>window.dispatchEvent(new Event('online')));
   await page.getByRole('button',{name:'Open navigation menu'}).click();await page.locator('#reload-app').filter({hasText:'Install latest app update'}).waitFor();
   await Promise.all([page.waitForURL('**/?update=*'),page.locator('#reload-app').click()]);await page.locator('.reader-active').waitFor();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mf-preferences')).newspapers.topics.length),2,'Updating UI must preserve stored preferences');
  }
  assert.deepEqual(errors,[]);
  await page.screenshot({path:'.cache/review-'+name+'.png'});console.log(name+': top-aligned directional header, live refresh, offline fallback, search and saved settings passed');await context.close();
 }
}finally{await browser.close();server.kill();}
