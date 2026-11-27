import {publicFetch,limitedText} from './public-fetch.js';
export function plainText(value){return String(value||'').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
export function articleText(html){
 const bodies=[];
 for(const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
 try{const walk=value=>{if(!value||typeof value!=='object')return;if(typeof value.articleBody==='string')bodies.push(plainText(value.articleBody));for(const child of Object.values(value))if(child&&typeof child==='object')Array.isArray(child)?child.forEach(walk):walk(child);};walk(JSON.parse(match[1]));}catch{}
 }
 if(bodies.length)return bodies.sort((a,b)=>b.length-a.length)[0].slice(0,14000);
 const cleaned=html.replace(/<(script|style|nav|footer|header|aside)\b[\s\S]*?<\/\1>/gi,' ');
 const area=cleaned.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]||cleaned.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||cleaned;
 const paragraphs=[...area.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>plainText(m[1])).filter(s=>s.length>=70&&!/^(subscribe|sign in|copyright|all rights reserved|accept cookies|advertisement)/i.test(s));
 return [...new Set(paragraphs)].join('\n\n').slice(0,14000);
}
const articleCache=new Map(),articlePending=new Map();
export async function fetchArticle(url){if(!url)return '';const cached=articleCache.get(url);if(cached&&Date.now()-cached.time<30*60000)return cached.text;if(articlePending.has(url))return articlePending.get(url);const work=(async()=>{try{const response=await publicFetch(url);const text=articleText(await limitedText(response));if(text){if(articleCache.size>=200)articleCache.delete(articleCache.keys().next().value);articleCache.set(url,{text,time:Date.now()});}return text;}catch{return '';}})();articlePending.set(url,work);try{return await work;}finally{articlePending.delete(url);}}
