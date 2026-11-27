export function installPlatform(nav){const ua=nav.userAgent||'';return {apple:/iPad|iPhone|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&nav.maxTouchPoints>1),embedded:/Instagram|FBAN|FBAV|GSA\//i.test(ua)};}
export function initializeInstall(){
 const buttons=[document.querySelector('#install-app'),document.querySelector('#menu-install')].filter(Boolean);
 const dialog=document.querySelector('#install-dialog'),status=document.querySelector('#install-status');let prompt=null;
 const mode=matchMedia('(display-mode: standalone)'),platform=installPlatform(navigator);
 const installed=()=>mode.matches||navigator.standalone===true;
 const update=()=>buttons.forEach(b=>b.hidden=installed());
 const apple=document.querySelector('#install-apple'),other=document.querySelector('#install-other');if(apple)apple.hidden=!platform.apple;if(other)other.hidden=platform.apple;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;update();});
 window.addEventListener('appinstalled',()=>{prompt=null;if(dialog.open)dialog.close();update();});window.addEventListener('pageshow',update);mode.addEventListener?.('change',update);
 for(const button of buttons)button.onclick=async()=>{
 const menu=document.querySelector('#mobile-menu');if(menu?.open)menu.close();
 if(prompt&&!platform.apple){const event=prompt;prompt=null;try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')return;status.textContent='Installation was dismissed. Use your browser menu to try again.';}catch{status.textContent='Use your browser menu to install the app.';}}
 else status.textContent=platform.apple?(platform.embedded?'Open this website in Safari first, then follow these steps.':'Install on your Home Screen to open MyFeed in its own app window.'):'Use the steps below to install MyFeed.';
 if(!dialog.open)dialog.showModal();
 };
 const copy=document.querySelector('#copy-app-link');if(copy)copy.onclick=async()=>{const url=location.origin+'/';try{await navigator.clipboard.writeText(url);status.textContent='App link copied. Open it in Safari on your iPhone.';}catch{status.textContent='Open this link in Safari: '+url;}};
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{status.textContent='Connect to the internet and refresh to finish app setup.';});
 update();
}
