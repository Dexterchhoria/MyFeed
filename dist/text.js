const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'\u2019',lsquo:'\u2018',rdquo:'\u201d',ldquo:'\u201c',ndash:'\u2013',mdash:'\u2014',hellip:'\u2026',bull:'\u2022'};
export function decodeEntities(value){
 let text=String(value||'');
 for(let i=0;i<2;i++)text=text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(match,entity)=>{
  if(entity[0]!=='#')return entities[entity.toLowerCase()]??match;
  const point=entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):Number(entity.slice(1));
  return Number.isInteger(point)&&point>0&&point<=0x10ffff&&!(point>=0xd800&&point<=0xdfff)?String.fromCodePoint(point):match;
 });return text;
}
export function displayText(value){return decodeEntities(value).normalize('NFC').replace(/\u0000/g,'').trim();}
