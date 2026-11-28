import {readingCard,initializeReader,clearReader} from './reader.js';
import {deviceBriefLayout} from './brief-text.js';
import {initializeInstall} from './install.js';
import {filterItems,mergeItems,normalizeItems,viewKey,loadStored,saveStored} from './feed-state.js';
import {debounce} from './search.js';
import {initializeAppUpdates} from './app-update.js';
const $=selector=>document.querySelector(selector),grid=$('#grid');
const read=(key,fallback)=>loadStored(localStorage,key,fallback);
const write=(key,value)=>{if(!saveStored(localStorage,key,value))announce('Device storage is full. Your latest changes could not be saved.','error');};
let section=read('section','newspapers'),region=read('region','india');
if(!['newspapers','hackernews','substack','saved'].includes(section))section='newspapers';
if(!['india','world','upsc','editorial'].includes(region))region='india';
let preferences=read('preferences',{}),saved=normalizeItems(read('saved',[])),votes=read('votes',{});
if(!preferences||typeof preferences!=='object'||Array.isArray(preferences))preferences={};
if(!votes||typeof votes!=='object'||Array.isArray(votes))votes={};
for(const name of ['newspapers','hackernews','substack','saved']){const pref=preferences[name]||{};preferences[name]={sources:Array.isArray(pref.sources)?pref.sources.filter(x=>typeof x==='string'):[],topics:Array.isArray(pref.topics)?pref.topics.filter(x=>typeof x==='string'):[],feeds:Array.isArray(pref.feeds)?pref.feeds.filter(x=>x&&typeof x.name==='string'&&typeof x.url==='string'):[]};}
let items=[],query='',generation=0,controller=null,loading=false,lastSync=null,lastActivation=0;
const layout=()=>deviceBriefLayout({width:innerWidth,height:innerHeight,coarse:matchMedia('(pointer: coarse)').matches});
const label=()=>({newspapers:'Newspapers',hackernews:'Hacker News',substack:'Substack',saved:'Saved articles'})[section];
function announce(message,state='normal'){$('#feed-status').textContent=message;$('#feed-status').dataset.state=state;$('#status').textContent=message;}
function statusText(count){return count+' stories'+(lastSync?' / Synced '+new Date(lastSync).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'');}
function actionIcon(name){const paths={save:'M6 3h12v18l-6-4-6 4z',like:'M7 10v11H3V10zm0 0 5-7c2-1 3 1 2 6h6l1 2-3 10H7',dislike:'M7 14V3H3v11zm0 0 5 7c2 1 3-1 2-6h6l1-2-3-10H7'};return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';}
function syncActions(id){for(const card of grid.querySelectorAll('.cinematic-card')){if(card.dataset.itemId!==id)continue;for(const button of card.querySelectorAll('[data-action]'))button.setAttribute('aria-pressed',String(button.dataset.action==='save'?saved.some(item=>item.id===id):votes[id]===button.dataset.action));}}
function createCard(item){
 const card=document.createElement('article');card.className='article-card';
 card.innerHTML='<span class="article-source-tag"></span><h3><a target="_blank" rel="noopener noreferrer"></a></h3><p class="article-summary"></p><div class="card-summary" hidden></div><footer class="article-footer"></footer><button class="summarize-btn">Ask me</button><div class="card-icon-actions"></div>';
 card.querySelector('.article-source-tag').textContent=item.source;const link=card.querySelector('a');link.textContent=item.title;link.href=item.url;
 for(const name of ['like','dislike','save']){
  const button=document.createElement('button');button.type='button';button.className='card-action-icon';button.dataset.action=name;button.innerHTML=actionIcon(name);button.setAttribute('aria-label',name==='save'?'Save for later':name==='like'?'Like article':'Dislike article');button.setAttribute('aria-pressed',String(name==='save'?saved.some(x=>x.id===item.id):votes[item.id]===name));
  button.onclick=()=>{if(name==='save'){saved=saved.some(x=>x.id===item.id)?saved.filter(x=>x.id!==item.id):[item,...saved];write('saved',saved);if(section==='saved'){items=saved;render();return;}}else{votes[item.id]=votes[item.id]===name?null:name;write('votes',votes);}syncActions(item.id);};
  card.querySelector('.card-icon-actions').append(button);
 }return card;
}
function render({preserve=true}={}){
 const anchor=preserve?grid.querySelector('.reader-active')?.dataset.itemId:null;
 const visible=filterItems(items,preferences[section],query);
 clearReader(grid);grid.replaceChildren(...visible.map(item=>readingCard(item,createCard)));
 initializeReader(grid,{sectionLabel:section==='newspapers'?null:label(),region:section==='newspapers'?region:null,loading:loading&&!visible.length,onRegion:value=>{if(region===value)return;region=value;query='';$('#search').value='';write('region',region);load();},onMenu:()=>$('#mobile-menu').showModal(),onSearch:()=>{$('#search-dialog').showModal();$('#search').focus();},emptyMessage:query?'No matching stories. Try a different search.':section==='saved'?'No saved articles yet. Tap the bookmark on a story to save it.':'No matching stories. Change your sources or topics, or refresh the feed.'});
 grid.scrollTop=0;if(anchor){const target=[...grid.children].find(card=>card.dataset.itemId===anchor);if(target)grid.scrollTop=target.offsetTop;}
 $('#search-status').textContent=visible.length+' matching stories';for(const button of $('#sections').querySelectorAll('button'))button.setAttribute('aria-current',button.dataset.section===section?'page':'false');$('#sources').disabled=section==='saved';
}
async function json(url,signal){const response=await fetch(url,{signal,cache:'no-store'});if(!response.ok)throw Error('Feed request failed');const data=await response.json();if(!Array.isArray(data.items))throw Error('Invalid feed response');return data;}
async function load({quiet=false,showLatest=false}={}){
 const token=++generation;controller?.abort();controller=new AbortController();const signal=controller.signal,currentSection=section,currentRegion=region,currentLayout=layout(),key=viewKey(section,region,currentLayout);
 write('section',section);lastActivation=Date.now();
 if(section==='saved'){loading=false;items=saved;lastSync=null;render();announce(saved.length+' saved articles');return;}
 const timeout=setTimeout(()=>controller?.signal===signal&&controller.abort(),100000);const cached=read('feed-'+key,null);lastSync=cached?.syncedAt||null;
 if(!quiet){items=normalizeItems(cached?.items);loading=true;render({preserve:false});}else loading=true;
 $('#refresh').disabled=true;announce(items.length?statusText(items.length)+' / Updating...':'Loading latest stories...');
 const keep=data=>{if(token!==generation)return;items=mergeItems(normalizeItems(data.items),items,currentLayout);write('feed-'+key,{items,syncedAt:lastSync});render({preserve:!showLatest&&quiet});};
 // Packaged snapshots are a first-paint fallback, never the refresh endpoint.
 const seed=currentSection==='newspapers'&&!normalizeItems(cached?.items).length?json('/feeds/'+key+'.json',signal).then(data=>{if(token===generation&&!lastSync)keep(data);}).catch(()=>{}):Promise.resolve();
 const params=new URLSearchParams({type:currentSection,region:currentRegion});if(preferences[currentSection]?.feeds?.length)params.set('sources',JSON.stringify(preferences[currentSection].feeds));
 try{
  let data;
  if(currentSection==='newspapers'&&currentRegion!=='upsc'){
   const preview=await json('/api/feed?'+params+'&preview=1',signal);if(token!==generation)return;
   if(preview.items.length){lastSync=Date.now();keep(preview);}
   data=preview.partial?await json('/api/feed?'+params,signal):preview;
  }else data=await json('/api/feed?'+params,signal);
  if(token!==generation)return;await seed;
  if(!data.items.length&&data.errors?.length)throw Error('Publishers are temporarily unavailable');
  lastSync=Date.now();keep(data);loading=false;render({preserve:!showLatest});announce(statusText(items.length)+(data.errors?.length?' / Some publishers are unavailable':''));
 }catch(error){
  if(token!==generation)return;await seed;loading=false;render();announce(items.length?'Offline or feed unavailable / Showing saved stories'+(lastSync?' / Last sync '+new Date(lastSync).toLocaleString('en-IN'):''):'Could not connect. Check your connection and tap refresh.','error');
 }finally{clearTimeout(timeout);if(token===generation){loading=false;$('#refresh').disabled=false;}}
}
function closeDialogs(){for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();}
$('#sections').onclick=event=>{const value=event.target.closest('[data-section]')?.dataset.section;if(!value)return;section=value;query='';search.cancel();$('#search').value='';closeDialogs();load();};
$('#sources').onclick=()=>{const pref=preferences[section]||{};$('#settings-title').textContent=label()+' sources & topics';$('#source-names').value=(pref.sources||[]).join(', ');$('#topic-names').value=(pref.topics||[]).join(', ');$('#custom-feeds').value=(pref.feeds||[]).map(feed=>feed.name+' | '+feed.url).join('\n');closeDialogs();$('#settings-error').textContent='';$('#settings').showModal();};
$('#save-settings').onclick=()=>{
 const split=text=>[...new Set(text.split(/[,\n]+/).map(s=>s.trim()).filter(Boolean))];const feeds=[];
 try{for(const line of $('#custom-feeds').value.split('\n').filter(line=>line.trim())){const [name,url,...extra]=line.split('|').map(s=>s.trim());if(!name||!url||extra.length||name.length>120||url.length>1500)throw Error();const parsed=new URL(url);if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error();feeds.push({name,url});}if(feeds.length>(section==='newspapers'?50:15))throw Error();}catch{$('#settings-error').textContent='Use one Name | https://... RSS feed per line (up to 15, or 50 newspapers).';return;}
 preferences[section]={sources:split($('#source-names').value),topics:split($('#topic-names').value),feeds};write('preferences',preferences);$('#settings').close();load();
};
const search=debounce(value=>{query=value;render({preserve:false});},150);
$('#search').oninput=event=>search(event.target.value);$('#search-dialog').addEventListener('close',()=>search.flush($('#search').value));$('#clear-search').onclick=()=>{search.cancel();query='';$('#search').value='';render({preserve:false});};
$('#refresh').onclick=()=>{closeDialogs();load({quiet:true,showLatest:true});};$('#quick-refresh').onclick=()=>load({quiet:true,showLatest:true});
grid.addEventListener('news-layout-changed',()=>load({quiet:true}));window.addEventListener('online',()=>load({quiet:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastActivation>5*60000)load({quiet:true});});setInterval(()=>{if(!document.hidden&&!loading&&section!=='saved')load({quiet:true});},5*60000);
initializeInstall();initializeAppUpdates();load();
