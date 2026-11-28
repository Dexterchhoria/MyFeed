import {chronologicalNews} from './news-order.js';
import {searchMatches} from './search.js';
import {displayText} from './text.js';
export function normalizeItems(input){
 const seen=new Set();
 return chronologicalNews((Array.isArray(input)?input:[]).flatMap(item=>{
  if(!item||typeof item.id!=='string'||typeof item.title!=='string'||!/^https:\/\//i.test(item.url||''))return [];
  const key=item.url.replace(/#.*$/,'').replace(/[?&](?:utm_[^=]*|fbclid)=[^&]*/g,'');
  if(seen.has(key))return [];seen.add(key);
  return [{...item,title:displayText(item.title),source:displayText(item.source||'News'),summary:displayText(item.summary),sourceText:displayText(item.sourceText)}];
 }));
}
export function mergeItems(fresh,previous,layout){
 const prior=new Map(previous.map(item=>[item.id,item]));
 return normalizeItems([...fresh.map(item=>{
  const old=prior.get(item.id);
  return old?.preparedBrief?.layout===layout&&old.title===item.title?{...item,summary:old.summary,preparedBrief:old.preparedBrief}:item;
 }),...previous]).slice(0,300);
}
export function filterItems(items,pref={},query=''){
 return items.filter(item=>(!pref.sources?.length||pref.sources.some(source=>searchMatches(source,item.source)))&&(!pref.topics?.length||pref.topics.some(topic=>searchMatches(topic,item.title,item.summary,item.sourceText)))&&searchMatches(query,item.title,item.source,item.summary,item.sourceText));
}
export function viewKey(section,region,layout){return (section==='newspapers'?region:section)+'-'+layout;}
export function loadStored(storage,key,fallback){try{return JSON.parse(storage.getItem('mf-'+key))??fallback;}catch{return fallback;}}
export function saveStored(storage,key,value){try{storage.setItem('mf-'+key,JSON.stringify(value));return true;}catch{return false;}}
