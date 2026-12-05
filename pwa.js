/* PC Lancelot: install-as-app helper (Android prompt + iPhone guide) and service worker */
(function(){
  if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}
  var KEY='pcl_install_dismissed', dp=null;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
  var standalone=function(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true;};
  var ua=navigator.userAgent||'';
  var isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var isAndroid=/Android/i.test(ua);
  var isMobile=isIOS||isAndroid;
  var css='#pclBar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99990;background:#fff;border:1px solid #D5DDEE;border-radius:16px;box-shadow:0 10px 32px rgba(20,33,61,.22);padding:12px 12px 12px 14px;display:flex;align-items:center;gap:12px;font-family:Inter,system-ui,sans-serif;transform:translateY(140%);transition:transform .35s ease;max-width:520px;margin:0 auto}'+
  '#pclBar.show{transform:none}#pclBar img{width:46px;height:46px;border-radius:11px;flex:none}#pclBar .t{flex:1;min-width:0;line-height:1.25}#pclBar b{display:block;font-size:16px;color:#14213D}'+
  '#pclBar button.go{background:#1E40AF;color:#fff;border:0;border-radius:10px;padding:11px 16px;font-weight:700;font-size:14px;cursor:pointer;flex:none}#pclBar button.x{background:none;border:0;font-size:22px;line-height:1;color:#7a86a3;cursor:pointer;padding:4px 6px;flex:none}'+
  '#pclSheet{position:fixed;inset:0;z-index:99995;background:rgba(20,33,61,.6);display:none;align-items:center;padding:0 14px;justify-content:center;font-family:Inter,system-ui,sans-serif}#pclSheet.show{display:flex}'+
  '#pclSheet .box{background:#fff;width:100%;max-width:520px;border-radius:20px;padding:22px 20px;animation:pclUp .3s ease}@keyframes pclUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}'+
  '#pclSheet h3{margin:0 0 12px;font-size:20px;color:#14213D}#pclSheet ol{list-style:none;margin:0 0 16px;padding:0}#pclSheet li{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px solid #E3EAF6;font-size:15px;color:#1F2A44}'+
  '#pclSheet li i{font-style:normal;width:28px;height:28px;border-radius:50%;background:#1E40AF;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;flex:none}#pclSheet svg{vertical-align:-4px}'+
  '#pclSheet .ok{width:100%;background:#1E40AF;color:#fff;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:16px;cursor:pointer}#pclArrow{position:fixed;z-index:99996;width:64px;height:64px;border-radius:50%;background:#EDB93A;color:#14213D;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:pclBounce 1s ease-in-out infinite;pointer-events:none}@keyframes pclBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(12px)}}#pclArrow.up{animation-name:pclBounceUp}@keyframes pclBounceUp{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}#pclArrow small{position:absolute;white-space:nowrap;font-size:14px;font-weight:700;background:#fff;color:#14213D;padding:5px 10px;border-radius:8px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var SHARE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E40AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 002 2h10a2 2 0 002-2v-8"/></svg>';
  var PLUS='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E40AF" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var bar,sheet;
  function build(){
    if(bar)return;
    bar=document.createElement('div');bar.id='pclBar';
    bar.innerHTML='<img src="/icons/icon-192.png" alt=""><div class="t"><b>Takes less than 10 seconds</b></div><button class="go" type="button">Install</button><button class="x" type="button" aria-label="Not now">&times;</button>';
    document.body.appendChild(bar);
    bar.querySelector('.go').onclick=function(){install();};
    bar.querySelector('.x').onclick=function(){hideBar();ls(KEY,String(Date.now()));};
    sheet=document.createElement('div');sheet.id='pclSheet';
    var chromeIOS=/CriOS|EdgiOS|FxiOS/.test(ua), ipad=/iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), top=chromeIOS||ipad||isAndroid;
    var steps=isAndroid?
     '<li><i>1</i><span>Tap the <b>menu</b> <b>&#8942;</b> (top right)</span></li><li><i>2</i><span>Tap <b>Install app</b> or <b>Add to Home screen</b> '+PLUS+'</span></li>':
     '<li><i>1</i><span>Tap <b>Share</b> '+SHARE+(top?' (top right)':' (bottom of screen)')+'</span></li><li><i>2</i><span>Tap <b>Add to Home Screen</b> '+PLUS+'</span></li>';
    sheet.innerHTML='<div class="box"><h3>'+(isAndroid?'Install the app':'Add to Home Screen')+'</h3><ol>'+steps+
     '<li><i>3</i><span>Tap <b>'+(isAndroid?'Install':'Add')+'</b></span></li></ol><button class="ok" type="button">Got it</button></div>'+
     '<div id="pclArrow" class="'+(top?'up':'')+'" style="'+(top?'top:calc(8px + env(safe-area-inset-top));right:10px':'bottom:calc(14px + env(safe-area-inset-bottom));left:50%;margin-left:-32px')+'">'+(top?'&uarr;':'&darr;')+'<small style="'+(top?'right:72px;top:20px':'bottom:72px;left:50%;transform:translateX(-50%)')+'">'+(isAndroid?'Menu':'Share')+'</small></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('.ok').onclick=function(){sheet.classList.remove('show');};
    sheet.addEventListener('click',function(e){if(e.target===sheet)sheet.classList.remove('show');});
  }
  function showBar(){build();setTimeout(function(){bar.classList.add('show');},50);}
  function hideBar(){if(bar)bar.classList.remove('show');}
  function install(){
    if(dp){dp.prompt();dp.userChoice.then(function(c){dp=null;hideBar();if(c&&c.outcome==='accepted')ls(KEY,String(Date.now()+3650*864e5));});return;}
    build();hideBar();sheet.classList.add('show');
  }
  window.pcInstall=install;
  window.pcInstallBanner=function(){if(standalone())return;build();bar.classList.remove('show');setTimeout(function(){bar.classList.add('show');},30);};
  function toast(t){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:99999;background:#14213D;color:#fff;padding:14px 16px;border-radius:12px;font:600 15px Inter,system-ui,sans-serif;text-align:center;max-width:520px;margin:0 auto';document.body.appendChild(d);setTimeout(function(){d.remove();},6000);}
  function recently(){var t=parseInt(ls(KEY)||'0',10);return t&&(Date.now()-t)<14*864e5;}
  function wireLinks(){
    var on=!standalone()&&(!!dp||isIOS);
    [].forEach.call(document.querySelectorAll('[data-install-menu]'),function(a){a.style.display=standalone()?'none':'';});
    [].forEach.call(document.querySelectorAll('[data-install]'),function(a){a.style.display=on?'':'none';if(!a._w){a._w=1;a.addEventListener('click',function(e){e.preventDefault();install();});}});
  }
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;wireLinks();if(!standalone()&&!recently())setTimeout(showBar,2500);});
  window.addEventListener('appinstalled',function(){hideBar();dp=null;wireLinks();toast('Installed! Open PC Lancelot from your home screen.');});
  document.addEventListener('DOMContentLoaded',function(){
    wireLinks();
    if(standalone())return;
    if(isIOS&&!recently())setTimeout(showBar,3500);
  });
  setTimeout(wireLinks,1500);
})();
