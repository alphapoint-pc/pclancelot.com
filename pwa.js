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
  '#pclSheet .box{background:#fff;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px;padding:20px 18px;animation:pclUp .3s ease}@keyframes pclUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}'+
  '#pclSheet h3{margin:0 0 12px;font-size:20px;color:#14213D}#pclSheet ol{list-style:none;margin:0 0 16px;padding:0}#pclSheet li{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:11px 0;border-top:1px solid #E3EAF6;font-size:15px;color:#1F2A44}'+
  '#pclSheet li i{font-style:normal;width:28px;height:28px;border-radius:50%;background:#1E40AF;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;flex:none}#pclSheet svg{vertical-align:-4px}'+
  '#pclSheet .pclPic{flex:0 0 100%;background:#F1F5FB;border-radius:12px;padding:6px 4px}#pclSheet .pclPic img{width:100%;height:auto;display:block;border-radius:8px}#pclSheet .pclPic svg{width:100%;height:auto;display:block;overflow:visible}#pclSheet .ok{width:100%;background:#1E40AF;color:#fff;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:16px;cursor:pointer}#pclArrow{position:fixed;z-index:99996;width:64px;height:64px;border-radius:50%;background:#EDB93A;color:#14213D;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:pclBounce 1s ease-in-out infinite;pointer-events:none}@keyframes pclBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(12px)}}#pclArrow.up{animation-name:pclBounceUp}@keyframes pclBounceUp{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}#pclArrow small{position:absolute;white-space:nowrap;font-size:14px;font-weight:700;background:#fff;color:#14213D;padding:5px 10px;border-radius:8px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var SHARE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E40AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 002 2h10a2 2 0 002-2v-8"/></svg>';
  var PLUS='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E40AF" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var bar,sheet;
  function build(){
    if(bar)return;
    bar=document.createElement('div');bar.id='pclBar';
    bar.innerHTML='<img src="/icons/icon-192.png" alt=""><div class="t"><b>Get the App</b></div><button class="go" type="button">Install</button><button class="x" type="button" aria-label="Not now">&times;</button>';
    document.body.appendChild(bar);
    bar.querySelector('.go').onclick=function(){install();};
    bar.querySelector('.x').onclick=function(){hideBar();ls(KEY,String(Date.now()));};
    sheet=document.createElement('div');sheet.id='pclSheet';
    var chromeIOS=/CriOS|EdgiOS|FxiOS/.test(ua), ipad=/iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), top=chromeIOS||ipad;
    var Y='#EDB93A',N='#14213D',B='#1E40AF';
    function arrow(x,y,r){return '<g transform="translate('+x+','+y+') rotate('+r+')"><path d="M0 0L-13 -15H-5V-34H5V-15H13Z" fill="'+Y+'" stroke="'+N+'" stroke-width="1.6" stroke-linejoin="round"/></g>';}
    function svg(inner,h){return '<svg viewBox="0 0 320 '+h+'" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">'+inner+'</svg>';}
    function shareIc(cx,cy,c){return '<g stroke="'+c+'" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M'+cx+' '+(cy-4)+'V'+(cy-16)+'"/><path d="M'+(cx-6)+' '+(cy-11)+'L'+cx+' '+(cy-17)+'L'+(cx+6)+' '+(cy-11)+'"/><path d="M'+(cx-9)+' '+(cy-8)+'V'+(cy+9)+'H'+(cx+9)+'V'+(cy-8)+'"/></g>';}
    function plusIc(cx,cy,c){return '<g stroke="'+c+'" stroke-width="2.2" fill="none" stroke-linecap="round"><rect x="'+(cx-10)+'" y="'+(cy-10)+'" width="20" height="20" rx="5"/><path d="M'+cx+' '+(cy-5)+'V'+(cy+5)+'M'+(cx-5)+' '+cy+'H'+(cx+5)+'"/></g>';}
    var pic1,pic2,pic3,t1,t2,t3;
    if(isAndroid){
      t1='Tap the <b>menu</b> <b>&#8942;</b> at the top right';
      pic1=svg('<rect x="6" y="38" width="308" height="38" rx="19" fill="#E9ECF3"/><rect x="20" y="46" width="208" height="22" rx="11" fill="#fff"/><text x="34" y="62" font-size="12" fill="#444">pclancelot.com</text><circle cx="284" cy="57" r="19" fill="'+Y+'"/><g fill="'+N+'"><circle cx="284" cy="49" r="2.6"/><circle cx="284" cy="57" r="2.6"/><circle cx="284" cy="65" r="2.6"/></g>'+arrow(284,34,0),84);
      t2='Tap <b>Install app</b> (or <b>Add to Home screen</b>)';
      pic2=svg('<rect x="70" y="4" width="240" height="112" rx="10" fill="#fff" stroke="#CBD3E6"/><text x="86" y="28" font-size="13" fill="#888">New tab</text><rect x="72" y="40" width="236" height="32" fill="#FFF3CC"/><text x="86" y="61" font-size="14" font-weight="700" fill="'+N+'">Install app</text><text x="86" y="96" font-size="13" fill="#888">Share…</text>'+arrow(62,56,-90),120);
      t3='Tap <b>Install</b>';
      pic3=svg('<rect x="40" y="6" width="240" height="96" rx="14" fill="#fff" stroke="#CBD3E6"/><text x="58" y="34" font-size="14" font-weight="700" fill="'+N+'">Install app?</text><rect x="58" y="44" width="30" height="30" rx="7" fill="'+B+'"/><text x="73" y="64" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">PC</text><text x="96" y="64" font-size="12" fill="#444">PC Lancelot</text><text x="140" y="92" font-size="13" fill="#888">Cancel</text><rect x="212" y="76" width="58" height="22" rx="11" fill="'+B+'"/><text x="241" y="91" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">Install</text>'+arrow(241,74,0),110);
    } else if(top){
      t1='Tap <b>Share</b> '+SHARE+' at the top right';
      pic1=svg('<rect x="6" y="44" width="308" height="36" rx="18" fill="#E9ECF3"/><rect x="18" y="50" width="214" height="24" rx="12" fill="#fff"/><text x="32" y="66" font-size="12" fill="#444">pclancelot.com</text><circle cx="276" cy="62" r="19" fill="'+Y+'"/>'+shareIc(276,66,N)+arrow(276,38,0),86);
    } else {
      t1='Tap <b>Share</b> '+SHARE+' at the bottom of Safari';
      pic1=svg('<rect x="6" y="40" width="308" height="44" rx="22" fill="#E9ECF3"/><path d="M46 54l-8 8 8 8" stroke="#555" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 54l8 8-8 8" stroke="#aaa" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="160" cy="62" r="19" fill="'+Y+'"/>'+shareIc(160,66,N)+'<g stroke="#555" stroke-width="2.2" fill="none" stroke-linejoin="round"><path d="M214 52h12q5 0 6 4v14q-1-4-6-4h-12zM232 56q1-4 6-4h12v18h-12q-5 0-6 4z"/></g><g stroke="#555" stroke-width="2.2" fill="none"><rect x="270" y="54" width="18" height="16" rx="3"/><rect x="276" y="50" width="18" height="16" rx="3" fill="#E9ECF3"/></g>'+arrow(160,36,0),90);
    }
    function img(n,alt){return '<img src="/guide/ios-safari-'+n+'.png" alt="'+alt+'">';}
    if(!isAndroid&&!top){pic1=img(1,'Tap the Share button');}
    if(!isAndroid){
      t2='Tap <b>Add to Home Screen</b> '+PLUS;
      pic2=svg('<rect x="50" y="4" width="264" height="116" rx="12" fill="#fff" stroke="#CBD3E6"/><text x="64" y="28" font-size="13" fill="#999">Copy</text><rect x="52" y="40" width="260" height="36" fill="#FFF3CC"/><text x="64" y="63" font-size="14" font-weight="700" fill="'+N+'">Add to Home Screen</text>'+plusIc(290,58,N)+'<text x="64" y="102" font-size="13" fill="#999">Add Bookmark</text>'+arrow(46,58,-90),124);
      t3='Tap <b>Add</b> at the top right';
      pic3=svg('<rect x="6" y="4" width="308" height="104" rx="14" fill="#fff" stroke="#CBD3E6"/><text x="22" y="30" font-size="13" fill="#888">Cancel</text><text x="160" y="30" font-size="13" font-weight="700" fill="'+N+'" text-anchor="middle">Add to Home Screen</text><rect x="262" y="12" width="44" height="26" rx="13" fill="'+B+'"/><text x="284" y="30" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">Add</text><rect x="22" y="52" width="40" height="40" rx="9" fill="'+B+'"/><text x="42" y="78" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">PC</text><text x="74" y="77" font-size="14" fill="'+N+'">PC Lancelot</text>'+arrow(284,42,180),112);
    }
    if(!isAndroid&&!top){pic2=img(2,'Tap Add to Home Screen');pic3=img(3,'Tap Add');}
    function li(n,t,p){return '<li><i>'+n+'</i><span>'+t+'</span><div class="pclPic">'+p+'</div></li>';}
    sheet.innerHTML='<div class="box"><h3>Takes less than 10 seconds</h3><ol>'+li(1,t1,pic1)+li(2,t2,pic2)+li(3,t3,pic3)+'</ol><button class="ok" type="button">Got it</button></div>';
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
