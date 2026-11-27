export function wordCount(text){return String(text||'').trim().split(/\s+/u).filter(Boolean).length;}
export function validBrief(text,layout='desktop'){const spec=briefSpec(layout),parts=String(text||'').trim().split(/\n\s*\n/);const count=wordCount(text);return count===spec.words&&parts.length===spec.paragraphs&&parts.every(p=>wordCount(p)===spec.paragraphWords)&&/[.!?।。！？]["”’')\]]?$/u.test(String(text).trim())&&!/[<>]/u.test(text);}
export function sourceBrief(text){const sentences=String(text||'').replace(/\s+/gu,' ').trim().match(/[^.!?।。！？]+[.!?।。！？]+/gu)||[];for(let start=0;start<sentences.length;start++){let value='';for(let end=start;end<sentences.length;end++){value=(value+' '+sentences[end].trim()).trim();if(validBrief(value))return value;if(wordCount(value)>60)break;}}return null;}
// Keep a useful source-based summary when an exact-length AI brief is unavailable.
export function fallbackSummary(item){
 const clean=value=>String(value||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/gu,' ').trim();
 const text=clean(item.sourceText||item.text||item.summary);
 const sentences=text.match(/[^.!?।。！？]+[.!?।。！？]+["”’')\]]?/gu)||[];
 let summary='';for(const sentence of sentences){const next=(summary+' '+sentence.trim()).trim();if(wordCount(next)>100)break;summary=next;if(wordCount(summary)>=55)break;}
 if(meaningfulSummary(summary,item.title))return summary;
 const short=text&&wordCount(text)<=100?text:'';
 const completed=short?short.replace(/[.…]+$/u,'')+(/[!?।。！？]$/u.test(short)?'':'.'):'';
 return meaningfulSummary(completed,item.title)?completed:'';
}
export function usableSummary(text,maxWords=120){return typeof text==='string'&&wordCount(text)>0&&wordCount(text)<=maxWords&&/[.!?।。！？]["”’')\]]?$/u.test(text.trim())&&!/[<>]/u.test(text);}

export function meaningfulSummary(text,title='',maxWords=120){if(!usableSummary(text,maxWords)||wordCount(text)<35)return false;const normalize=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();const body=normalize(text),headline=normalize(title);if(!headline)return true;const headlineWords=new Set(headline.split(' '));const addedWords=new Set(body.split(' ').filter(word=>!headlineWords.has(word)));return addedWords.size>=8;}
export function briefSpec(layout='desktop'){if(layout==='laptop')return {id:'laptop',words:120,paragraphs:2,paragraphWords:60};if(layout==='desktop-large')return {id:'desktop-large',words:180,paragraphs:2,paragraphWords:90};return layout==='tablet'?{id:'tablet',words:140,paragraphs:2,paragraphWords:70}:layout==='phone'?{id:'phone',words:70,paragraphs:1,paragraphWords:70}:{id:'desktop',words:60,paragraphs:1,paragraphWords:60};}
export function deviceBriefLayout({width,height,coarse=false}){if(width<=600||(coarse&&Math.min(width,height)<=600))return 'phone';if(width<=1180||coarse)return 'tablet';return width>=1600&&height>=900?'desktop-large':'laptop';}

export function summaryLimit(layout){return Math.max(120,briefSpec(layout).words+40);}
