export const REGION_ORDER=['india','world','upsc','editorial'];
export function adjacentRegion(region,delta){const index=REGION_ORDER.indexOf(region);return index<0?null:REGION_ORDER[(index+delta+REGION_ORDER.length)%REGION_ORDER.length];}
export function attachRegionSwipe(root,region,onRegion){
 let gesture=null;
 function start(event){
  if(event.touches.length!==1||event.target.closest?.('button,input,textarea,select,[contenteditable=true]')){gesture=null;return;}
  const touch=event.touches[0];gesture={x:touch.clientX,y:touch.clientY,axis:null};
 }
 function move(event){
  if(!gesture||event.touches.length!==1){gesture=null;return;}
  const touch=event.touches[0],dx=touch.clientX-gesture.x,dy=touch.clientY-gesture.y;
  if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=12)gesture.axis=Math.abs(dx)>Math.abs(dy)*1.4?'horizontal':'vertical';
  if(gesture.axis==='horizontal'&&event.cancelable)event.preventDefault();
 }
 function end(event){
  const current=gesture;gesture=null;if(!current||current.axis==='vertical'||event.touches.length)return;
  const touch=event.changedTouches[0];if(!touch)return;
  const dx=touch.clientX-current.x,dy=touch.clientY-current.y;
  if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.6)return;
  onRegion(adjacentRegion(region,dx>0?1:-1));
 }
 const cancel=()=>{gesture=null;};
 root.addEventListener('touchstart',start,{passive:true});root.addEventListener('touchmove',move,{passive:false});root.addEventListener('touchend',end,{passive:true});root.addEventListener('touchcancel',cancel,{passive:true});
 return ()=>{root.removeEventListener('touchstart',start);root.removeEventListener('touchmove',move);root.removeEventListener('touchend',end);root.removeEventListener('touchcancel',cancel);};
}
