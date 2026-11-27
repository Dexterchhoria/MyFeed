import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
export function publicAddress(address){
 if(isIP(address)===6)return !/^(::|fc|fd|fe[89ab]|ff)/i.test(address)&&!address.toLowerCase().includes('ffff:');
 const [a,b]=address.split('.').map(Number);return isIP(address)===4&&a!==0&&a!==10&&a!==127&&a!==169&&a<224&&!(a===172&&b>=16&&b<=31)&&!(a===192&&b===168)&&!(a===100&&b>=64&&b<=127)&&!(a===198&&(b===18||b===19));
}
export async function publicFetch(input){
 let url=new URL(input);
 for(let redirects=0;redirects<=4;redirects++){
 if(url.protocol!=='https:'||url.username||url.password||(url.port&&url.port!=='443'))throw new Error('Use a public HTTPS feed URL.');
 const answers=await lookup(url.hostname,{all:true});if(!answers.length||answers.some(a=>!publicAddress(a.address)))throw new Error('Private network addresses are not supported.');
 const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'MyFeed/1.0 RSS Reader'}});
 if([301,302,303,307,308].includes(response.status)){const location=response.headers.get('location');if(!location)throw new Error('Invalid feed redirect.');url=new URL(location,url);continue;}
 return response;
 }
 throw new Error('Too many redirects.');
}
export async function limitedText(response){
 if(!response.ok)throw new Error('Feed is unavailable.');
 const reader=response.body.getReader();let size=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2*1024*1024)throw new Error('Feed is too large.');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 return Buffer.concat(chunks).toString('utf8');
}
