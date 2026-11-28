export const maxDuration=120;
import {editorialFeed} from '../dist/editorials.js';
import {collectWithin} from '../lib/feed-preview.js';
import {selectUPSC} from '../lib/news-ai.js';
import {chronologicalNews} from '../dist/news-order.js';
import {NEWSPAPERS,uniqueSources,uniqueArticles,indexedFeed,sourceIdentity} from '../dist/newspapers.js';
import {publicFetch,limitedText} from '../lib/public-fetch.js';
import {decodeEntities} from '../dist/text.js';
function clean(s){
  return decodeEntities((s || '')
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1')

    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim());
}

export function parseRSS(xml, defaultSource = ''){
  const items = [];
  const srcMatch = xml.match(/<channel[\s>][\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/i) || xml.match(/<feed[\s>][\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/i);
  const feedTitle = srcMatch ? clean(srcMatch[1]) : defaultSource;
  const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];

  for(const block of itemMatches.slice(0, 30)){
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? clean(titleMatch[1]) : '';
    const linkMatch = block.match(/<link[^>]*href=["']([^"']+)["']/i) || block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const url = linkMatch ? clean(linkMatch[1]) : '';
    // Publication time takes priority over Atom update time, regardless of tag order.
    const dateMatch = block.match(/<(pubDate|published|dc:date)[^>]*>([\s\S]*?)<\/\1>/i) || block.match(/<(updated)[^>]*>([\s\S]*?)<\/\1>/i);
    const timestamp = dateMatch ? Date.parse(clean(dateMatch[2])) : NaN;
    const publishedAt = Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : '';
    const descMatch = block.match(/<(description|summary|content:encoded|content)[^>]*>([\s\S]*?)<\/\1>/i);
    const textOptions=[...block.matchAll(/<(description|summary|content:encoded|content)[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>clean(m[2]));
    const sourceText=textOptions.sort((a,b)=>b.length-a.length)[0]||'';
    const summary=sourceText.slice(0,320);
    const encMatch = block.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["'](audio\/[^"']+)["']/i) ||
                     block.match(/<enclosure[^>]*type=["'](audio\/[^"']+)["'][^>]*url=["']([^"']+)["']/i);
    const audioUrl = encMatch ? (encMatch[1].startsWith('audio/') ? encMatch[2] : encMatch[1]) : '';
    const durMatch = block.match(/<(itunes:duration|duration)[^>]*>([\s\S]*?)<\/\1>/i);
    const duration = durMatch ? clean(durMatch[2]) : '';
    const imgMatch = block.match(/<(itunes:image|media:thumbnail)[^>]*href=["']([^"']+)["']/i) ||
                     block.match(/<media:content[^>]*url=["']([^"']+)["'][^>]*medium=["']image["']/i);
    const thumbnail = imgMatch ? (imgMatch[2] || imgMatch[1]) : '';

    if(title && url){
      items.push({
        id: url,
        title,
        url,
        source: feedTitle || defaultSource,
        publishedAt,
        summary,
        sourceText:sourceText.slice(0,14000),
        publisherUrl:block.match(/<source[^>]*url=["']([^"']+)/i)?.[1]||'',
        audioUrl,
        duration,
        thumbnail
      });
    }
  }
  return items;
}

export const DEFAULT_SOURCES = {
  newspapers: NEWSPAPERS.india,
  substack: [
    {url: 'https://takshashila.substack.com/feed', name: 'Takshashila Dispatch'},
    {url: 'https://indiadevelopmentreview.org/feed/', name: 'India Development Review'},
    {url: 'https://noahpinion.substack.com/feed', name: 'Noahpinion'}
  ],

};

async function fetchHN(){
  try{
    const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {signal: AbortSignal.timeout(6000)});
    if(!idsRes.ok) return [];
    const ids = (await idsRes.json()).slice(0, 30);
    const items = await Promise.all(ids.map(async id => {
      try{
        const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {signal: AbortSignal.timeout(4000)});
        if(!r.ok) return null;
        const d = await r.json();
        if(!d || !d.title) return null;
        return {
          id: `hn:${d.id}`,
          title: d.title,
          url: d.url || `https://news.ycombinator.com/item?id=${d.id}`,
          source: 'Hacker News',
          publishedAt: new Date((d.time || Date.now() / 1000) * 1000).toISOString(),
          summary: `${d.score || 0} points by ${d.by || 'anonymous'} / ${d.descendants || 0} comments`,
          commentsUrl: `https://news.ycombinator.com/item?id=${d.id}`,
          score: d.score || 0,
          author: d.by || ''
        };
      }catch{
        return null;
      }
    }));
    return items.filter(Boolean);
  }catch{
    return [];
  }
}

const feedResults=new Map(),feedPending=new Map();
async function fetchFeed(url,name){
 const key=url+'|'+name,prior=feedResults.get(key);if(prior&&Date.now()-prior.savedAt<(prior.empty?30000:5*60000))return prior.result;if(feedPending.has(key))return feedPending.get(key);
 const work=(async()=>{try{const response=await publicFetch(url);const xml=await limitedText(response);const items=parseRSS(xml,name).map(item=>({...item,source:name}));const result={items,error:items.length?null:`${name}: no articles available from this feed.`};if(items.length){if(feedResults.size>=150)feedResults.delete(feedResults.keys().next().value);feedResults.set(key,{savedAt:Date.now(),result});}else if(!prior){if(feedResults.size>=150)feedResults.delete(feedResults.keys().next().value);feedResults.set(key,{savedAt:Date.now(),result,empty:true});}return result;}catch{if(prior&&Date.now()-prior.savedAt<3600000)return {...prior.result,error:`${name}: showing cached articles while its feed is unavailable.`};return {items:[],error:`${name}: feed unavailable or invalid. Check the feed URL or try later.`};}})();feedPending.set(key,work);try{return await work;}finally{feedPending.delete(key);}
}
export default async function handler(req, res){
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  if(req.method !== 'GET') return res.status(405).json({error: 'Method not allowed'});

  const url = new URL(req.url, 'http://localhost');
  const type = url.searchParams.get('type') || 'newspapers';
  const customUrl = url.searchParams.get('url');
  const region=['world','upsc','editorial'].includes(url.searchParams.get('region'))?url.searchParams.get('region'):'india';
  const defaults=type==='newspapers'?NEWSPAPERS[region]:DEFAULT_SOURCES[type];

  try{
    if(url.searchParams.has('catalog'))return res.status(200).json({sources:defaults|| (type==='hackernews'?[{name:'Hacker News',url:'https://news.ycombinator.com/'}]:[])});
    if(customUrl)return res.status(400).json({error:'Use section source settings to add a named RSS feed.'});
    let sources=defaults;
    if(type!=='hackernews'&&!sources)return res.status(400).json({error:'Unsupported feed type.'});
    const selection=url.searchParams.get('sources');
    if(selection!==null&&!(type==='newspapers'&&region==='upsc')){
      try{sources=JSON.parse(selection);if(!Array.isArray(sources)||sources.length>(type==='newspapers'?50:15)||sources.some(s=>typeof s.name!=='string'||!s.name.trim()||s.name.length>120||typeof s.url!=='string'||s.url.length>1500))throw new Error();}catch{return res.status(400).json({error:'Select up to 50 newspapers or 15 sources in other sections.'});}
    }
    if(type==='hackernews'){const enabled=selection===null||sources.some(s=>s.name==='Hacker News');return res.status(200).json({type,items:enabled?await fetchHN():[],errors:[]});}
    const jobs = (type==='newspapers'?(region==='upsc'?[...new Map(sources.map(s=>[s.url,s])).values()]:uniqueSources(sources)).map(s=>{const known=NEWSPAPERS[region].find(known=>sourceIdentity(known)===sourceIdentity(s));const merged={...known,...s};if(known?.discovery==='Publisher RSS'&&s.url.startsWith('https://news.google.com/'))return {...merged,url:known.url,discovery:known.discovery};return merged;}):sources).map(async s => {let result=await fetchFeed(s.url,s.name);if(type==='newspapers'&&region!=='editorial'&&!result.items.length&&s.domain&&s.discovery==='Publisher RSS'){result=await fetchFeed(indexedFeed(s.domain),s.name);return {...result,items:result.items.map(item=>({...item,discovery:'Google News index'}))};}return {...result,items:result.items.map(item=>({...item,discovery:s.discovery||'Custom RSS'}))};});
    const preview=url.searchParams.get('preview')==='1'&&region!=='upsc';
    const {results,pending:remaining}=preview?await collectWithin(jobs,1800):{results:await Promise.all(jobs),pending:0};
    if(preview)res.setHeader('Cache-Control','public, max-age=30, s-maxage=60');
    let merged = chronologicalNews(uniqueArticles(results.flatMap(r=>r.items)));

    if(type==='newspapers'&&region==='editorial')merged=editorialFeed(merged);
    const errors=results.map(r=>r.error).filter(Boolean);if(type==='newspapers'&&region==='upsc'){try{merged=chronologicalNews(await selectUPSC(merged));}catch{merged=[];errors.push('UPSC selection is being prepared. Please refresh shortly.');}}
    return res.status(200).json({type,region,items:merged.slice(0,preview?120:300).map(item=>({...item,sourceText:String(item.sourceText||'').slice(0,5000)})),errors,partial:remaining>0,fetchedAt:new Date().toISOString()});
  }catch{
    return res.status(502).json({error: 'Unable to fetch feed items.'});
  }
}
