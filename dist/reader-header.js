// Track both the full-page feed and scrollable article text. Small finger
// movements and rubber-band overscroll must not make navigation flicker.
export function attachReaderHeader(root,header){
 let hidden=false,direction=0,distance=0,touchY=null,touchX=null;
 const positions=new WeakMap();
 function showHide(value){
  if(hidden===value)return;
  hidden=value;header.classList.toggle('reader-header-hidden',value);
  header.inert=value;header.setAttribute('aria-hidden',String(value));
 }
 function move(delta){
  if(Math.abs(delta)<1)return;
  const next=delta>0?1:-1;
  if(next!==direction){direction=next;distance=0;}
  distance+=Math.abs(delta);
  if(direction<0&&distance>=6)showHide(false);
  else if(direction>0&&distance>=18&&!(header.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible')))showHide(true);
 }
 function scroll(event){
  const target=event.target;
  if(target!==root&&!target.classList?.contains('reader-body'))return;
  const maximum=Math.max(0,target.scrollHeight-target.clientHeight);
  const top=Math.max(0,Math.min(maximum,target.scrollTop));
  const previous=positions.get(target)??0;positions.set(target,top);
  if(target===root&&top<=1){direction=0;distance=0;showHide(false);return;}
  move(top-previous);
 }
 function touchStart(event){touchY=event.touches[0]?.clientY??null;touchX=event.touches[0]?.clientX??null;}
 function touchMove(event){
  const y=event.touches[0]?.clientY;
  if(y===undefined||touchY===null)return;
  const x=event.touches[0]?.clientX;if(touchX!==null&&x!==undefined&&Math.abs(x-touchX)>Math.abs(touchY-y)*1.4){touchX=x;touchY=y;return;}move(touchY-y);touchY=y;touchX=x;
 }
 const reset=()=>{touchY=null;};
 const focus=()=>showHide(false);
 root.addEventListener('scroll',scroll,{capture:true,passive:true});
 root.addEventListener('touchstart',touchStart,{passive:true});
 root.addEventListener('touchmove',touchMove,{passive:true});
 root.addEventListener('touchend',reset,{passive:true});
 root.addEventListener('touchcancel',reset,{passive:true});
 header.addEventListener('focusin',focus);
 return ()=>{
  root.removeEventListener('scroll',scroll,true);
  root.removeEventListener('touchstart',touchStart);
  root.removeEventListener('touchmove',touchMove);
  root.removeEventListener('touchend',reset);
  root.removeEventListener('touchcancel',reset);
  header.removeEventListener('focusin',focus);
 };
}
