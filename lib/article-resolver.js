import {publicFetch,limitedText} from './public-fetch.js';
import {plainText} from './article-text.js';
const words=value=>plainText(value).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/u).filter(Boolean);
export function headlineMatch(a,b){const first=new Set(words(a)),second=new Set(words(b));if(!first.size||!second.size)return 0;return [...first].filter(w=>second.has(w)).length/Math.max(first.size,second.size);}
export function publisherArticleLink(html,title,domain){
 let best=null,score=0;for(const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){try{const url=new URL(match[1],'https://'+domain);if(url.hostname.replace(/^www\./,'')!==domain||!url.pathname.startsWith('/news/'))continue;const candidate=headlineMatch(plainText(match[2]),title);if(candidate>score){score=candidate;best=url.href;}}catch{}}
 return score>=.8?best:null;
}
export async function resolveArticleUrl(url,title,publisherUrl=''){
 try{const input=new URL(url);if(input.hostname!=='news.google.com')return url;
 // Use the publisher's ordinary public search, never an access-control bypass.
 const publisher=publisherUrl?new URL(publisherUrl).hostname.replace(/^www\./,''):'';
 if(publisher!=='tribuneindia.com'&&!/\s-\sThe Tribune$/i.test(title))return url;
 const query=title.replace(/\s-\sThe Tribune$/i,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
 const response=await publicFetch('https://www.tribuneindia.com/topic/'+encodeURIComponent(query));return publisherArticleLink(await limitedText(response),query,'tribuneindia.com')||url;
 }catch{return url;}
}
