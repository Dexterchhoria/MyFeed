import {chronologicalNews} from './news-order.js';
export function cleanEditorialTitle(title){return String(title||'').replace(/^The Guardian view on\s+/i,'').replace(/^(?:(?:The Hindu|The Indian Express)\s+)?Editorial\s*(?:on\s+|[:|–—-]\s*)/i,'').replace(/\s*[|–—-]\s*Editorial\s*$/i,'').trim();}
export function editorialFeed(items){return chronologicalNews(items.map(item=>({...item,originalTitle:item.originalTitle||item.title,title:cleanEditorialTitle(item.title)})));}
