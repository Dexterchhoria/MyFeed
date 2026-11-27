import {briefSpec,validBrief,meaningfulSummary,summaryLimit} from './brief-text.js';
export const NEWS_REGIONS=['india','world','upsc','editorial'];
export const NEWS_LAYOUTS=['phone','tablet','laptop','desktop-large'];
export function readyStory(item,layout){return !!item&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.source==='string'&&item.preparedBrief?.layout===layout&&validBrief(item.summary,layout)&&meaningfulSummary(item.summary,item.title,summaryLimit(layout))&&/^https:\/\//.test(item.url||'');}
export function validateSnapshot(snapshot,region,layout){if(snapshot?.version!==1||snapshot.region!==region||snapshot.layout!==layout||!Array.isArray(snapshot.items))return null;const items=snapshot.items.filter(item=>readyStory(item,layout)&&(region!=='upsc'||(Array.isArray(item.upsc?.tags)&&item.upsc.tags.length&&item.upsc.tags.every(tag=>['GS1','GS2','GS3','GS4','Prelims'].includes(tag)))));if(!items.length)return null;return {...snapshot,items};}
export function preparedText(item,layout){return readyStory(item,layout)?item.summary:null;}
export function snapshotFile(region,layout){if(!NEWS_REGIONS.includes(region)||!NEWS_LAYOUTS.includes(layout))throw new Error('Unsupported news view');return region+'-'+layout+'.json';}
