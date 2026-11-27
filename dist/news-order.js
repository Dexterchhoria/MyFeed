export function publicationTime(value){const time=Date.parse(value);return Number.isFinite(time)?time:null;}
export function chronologicalNews(items){return [...items].sort((a,b)=>{const first=publicationTime(a.publishedAt),second=publicationTime(b.publishedAt);if(first===null)return second===null?0:1;if(second===null)return -1;return second-first;});}
