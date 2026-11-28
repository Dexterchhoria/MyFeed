export function initializeAppUpdates(){
 const current=document.querySelector('meta[name="myfeed-build"]')?.content;
 const button=document.querySelector('#reload-app'),status=document.querySelector('#app-version');
 if(status)status.textContent=current?'App build '+current:'Offline copy';
 let checking=false;
 async function check(){
  if(checking||document.hidden||!current)return;
  checking=true;
  try{
   const response=await fetch('/version.json',{cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(!response.ok)return;
   const data=await response.json();
   if(typeof data.version==='string'&&data.version!==current&&button){
    button.textContent='Install latest app update';button.dataset.available='true';
    if(status)status.textContent='A new app update is available';
   }
  }catch{}finally{checking=false;}
 }
 if(button)button.onclick=()=>location.replace('/?update='+Date.now());
 document.addEventListener('visibilitychange',check);
 window.addEventListener('online',check);
 setInterval(check,60000);check();
}
