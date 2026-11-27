import {webkit,devices} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'3417'},stdio:'inherit'});
await new Promise(resolve=>setTimeout(resolve,1000));
try{


const browser=await webkit.launch();
for(const [name,options] of [['iPhone',devices['iPhone 13']],['iPad',devices['iPad Mini']],['Desktop',{viewport:{width:1440,height:900}}]]){
 const context=await browser.newContext(options);const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:3417/');await page.locator('.reader-active').waitFor();await assert.equal(await page.locator('.reader-screen-controls button').count(),6);await assert.equal(await page.locator('.reader-active .article-summary').getAttribute('data-brief-state'),'ready');await assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.getByRole('button',{name:'Open navigation menu'}).click();await page.getByRole('button',{name:'Manage sources & topics'}).click();await page.locator('#topic-names').fill('economy, policy');await page.getByRole('button',{name:'Save settings',exact:true}).click();await page.reload();await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mf-preferences')).newspapers.topics.length),2);assert.deepEqual(errors,[]);await page.screenshot({path:'.cache/'+name+'.png'});console.log(name+' reader, prepared brief, responsive width and settings persistence passed');await context.close();
}
await browser.close();


}finally{server.kill()}