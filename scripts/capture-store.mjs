import {webkit} from '@playwright/test';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
const port=String(20000+Math.floor(Math.random()*20000)),server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port},stdio:'inherit'});await new Promise(r=>setTimeout(r,1000));const browser=await webkit.launch();
try{for(const view of [{name:'phone',width:360,height:640,scale:3,layout:'phone',regions:['india','world','editorial']},{name:'tablet',width:800,height:1280,scale:1,layout:'tablet',regions:['upsc']}]){
 const context=await browser.newContext({viewport:{width:view.width,height:view.height},deviceScaleFactor:view.scale,isMobile:true,hasTouch:true,serviceWorkers:'block'});const page=await context.newPage();
 await page.route('**/api/**',async route=>{const url=new URL(route.request().url());if(url.pathname==='/api/feed'){const region=url.searchParams.get('region')||'india';const data=JSON.parse(await readFile('dist/feeds/'+region+'-'+view.layout+'.json','utf8'));return route.fulfill({json:{...data,errors:[],partial:false}});}return route.fulfill({json:{skip:true}});});
 for(const region of view.regions){await page.addInitScript(value=>{localStorage.setItem('mf-section',JSON.stringify('newspapers'));localStorage.setItem('mf-region',JSON.stringify(value));},region);await page.goto('http://127.0.0.1:'+port+'/');await page.locator('.reader-active .article-summary').waitFor();await page.locator('#feed-status').filter({hasText:'Synced'}).waitFor();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'play-store/assets/'+view.name+'-'+region+'.png'});console.log('Captured real prepared '+region+' feed at '+view.width*view.scale+'x'+view.height*view.scale);}
 await context.close();
}}finally{await browser.close();server.kill();}
