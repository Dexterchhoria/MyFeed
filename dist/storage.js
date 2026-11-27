export function readStored(key,fallback,storage){
 try{return JSON.parse((storage||localStorage).getItem(key))??fallback;}catch{return fallback;}
}
export function writeStored(key,value,storage){
 try{(storage||localStorage).setItem(key,JSON.stringify(value));return true;}catch{return false;}
}
export function removeStored(key,storage){
 try{(storage||localStorage).removeItem(key);return true;}catch{return false;}
}
