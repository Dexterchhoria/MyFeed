import assert from 'node:assert/strict';
import {validBrief,wordCount,sourceBrief} from './dist/brief-text.js';
import {generateBrief} from './api/brief.js';
const good='India announced a new infrastructure programme to improve regional transport links, support local businesses and strengthen access to essential services across several districts over the coming years. Officials said the initiative would prioritise underserved areas, with project schedules and funding decisions subject to further review. Communities will receive updates as planning progresses and authorities publish implementation information for public consideration.';
assert.equal(wordCount(good),60);assert.equal(validBrief(good),true);assert.equal(validBrief('Too short.'),false);assert.equal(validBrief(good.slice(0,-1)),false);assert.equal(validBrief(Array(61).fill('word').join(' ')+'.'),false);assert.equal(sourceBrief(good),good);
const oldFetch=globalThis.fetch;const names=['LLM_PROVIDER','LLM_API_KEY','LLM_MODEL','LLM_BASE_URL'];const old=Object.fromEntries(names.map(k=>[k,process.env[k]]));
try{
Object.assign(process.env,{LLM_PROVIDER:'openai-compatible',LLM_API_KEY:'test',LLM_MODEL:'test',LLM_BASE_URL:'https://example.invalid/v1'});
let calls=0;globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({choices:[{message:{content:calls===1?'Too short.':good}}]})};};
const item={title:'Infrastructure announcement',text:'The infrastructure programme connects districts through improved transport services and access to essential facilities for local communities. Funding plans will support transport upgrades across the region. Officials said planning work includes consultation with affected communities and businesses.'};
assert.equal(await generateBrief(item),good);assert.equal(calls,2);assert.equal(await generateBrief(item),good);assert.equal(calls,2);
assert.equal(await generateBrief({title:'Sparse report',text:'A headline only'}),'');
 globalThis.fetch=async()=>({ok:false,status:503});assert.ok((await generateBrief({...item,title:'Provider unavailable'})).startsWith('The infrastructure programme'));
 globalThis.fetch=async()=>({ok:true,json:async()=>({choices:[{message:{content:'A concise supported summary.'}}]})});assert.ok((await generateBrief({...item,title:'Flexible length'})).startsWith('The infrastructure programme'));
}finally{globalThis.fetch=oldFetch;for(const k of names){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}}
console.log('Passed 60-word complete brief validation, retry, source extraction and cache checks.');

const {articleText}=await import('./lib/article-text.js');
assert.equal(articleText('<script type="application/ld+json">{"@type":"NewsArticle","articleBody":"Real article body from the publisher."}</script><nav>Ignore menu</nav>'),'Real article body from the publisher.');
const html='<nav><p>'+('Navigation text '.repeat(20))+'</p></nav><article><p>'+good+'</p></article>';
assert.equal(articleText(html),good);
assert.equal(articleText('<script>document.write("bad")</script><p>Short</p>'),'');
console.log('Passed public article text and structured articleBody extraction checks.');

const {fallbackSummary}=await import('./dist/brief-text.js');
assert.equal(fallbackSummary({title:'A new policy announced'}),'');
assert.equal(fallbackSummary({title:'Headline',sourceText:'Officials announced a transport plan. Funding details follow next week.'}),'');
console.log('Passed source fallback on unavailable provider, sparse article and flexible summary length.');

const {meaningfulSummary}=await import('./dist/brief-text.js');
assert.equal(meaningfulSummary('Europe’s quiet rise in India’s strategic autonomy The Tribune.','Europe’s quiet rise in India’s strategic autonomy - The Tribune'),false);
const {publisherArticleLink}=await import('./lib/article-resolver.js');
assert.equal(publisherArticleLink('<a href="https://www.tribuneindia.com/news/delhi/europes-quiet-rise/">Europe’s quiet rise in India’s strategic autonomy</a>','Europe’s quiet rise in India’s strategic autonomy','tribuneindia.com'),'https://www.tribuneindia.com/news/delhi/europes-quiet-rise/');
assert.equal(publisherArticleLink('<a href="https://evil.test/news/fake">Europe’s quiet rise in India’s strategic autonomy</a>','Europe’s quiet rise in India’s strategic autonomy','tribuneindia.com'),null);
const {parseRSS}=await import('./api/feed.js');const rss=parseRSS('<rss><channel><item><title>Headline</title><link>https://example.com/story</link><description>&lt;a href=&quot;https://example.com/story&quot;&gt;Headline&lt;/a&gt;&amp;nbsp;&amp;nbsp;&lt;font&gt;Publisher&lt;/font&gt;</description></item></channel></rss>');assert.equal(rss[0].sourceText,'Headline Publisher');
console.log('Passed screenshot headline-only rejection, encoded Google RSS cleanup and same-publisher article recovery.');
