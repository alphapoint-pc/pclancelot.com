(function(){
  try{ if(sessionStorage.getItem('cfStickerX')==='1') return; }catch(e){}
  var css=document.createElement('style');
  css.textContent=
  '#cfSticker{position:fixed;left:16px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:12px;max-width:290px;padding:10px 38px 10px 10px;border-radius:16px;background:linear-gradient(135deg,#4a0f13,#1a0506);color:#F7F1E8;text-decoration:none;font-family:Inter,"Segoe UI",Arial,sans-serif;box-shadow:0 14px 36px rgba(0,0,0,.35),0 0 0 1px rgba(227,181,91,.55);transform:rotate(-2deg) translateY(140%);opacity:0;transition:transform .7s cubic-bezier(.2,.9,.3,1.2),opacity .5s}'+
  '#cfSticker.on{transform:rotate(-2deg);opacity:1;animation:cfBob 3.4s 1s ease-in-out infinite}'+
  '#cfSticker:hover{transform:rotate(0) scale(1.04);animation:none}'+
  '#cfSticker img{width:52px;height:83px;object-fit:cover;border-radius:3px;box-shadow:0 6px 14px rgba(0,0,0,.5);flex:none}'+
  '#cfSticker .t{display:block;line-height:1.2}'+
  '#cfSticker .n{display:inline-block;background:#DC2F26;color:#fff;font-size:.62rem;font-weight:800;letter-spacing:.14em;padding:3px 8px;border-radius:999px;margin-bottom:5px}'+
  '#cfSticker .h{font-family:Lora,Georgia,serif;font-weight:700;font-size:1rem;color:#fff}'+
  '#cfSticker .s{font-size:.76rem;color:#F3D28A;margin-top:3px}'+
  '#cfSticker .x{position:absolute;top:6px;right:8px;width:24px;height:24px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:15px;line-height:24px;text-align:center;cursor:pointer}'+
  '@keyframes cfBob{0%,100%{transform:rotate(-2deg) translateY(0)}50%{transform:rotate(-2deg) translateY(-6px)}}'+
  '@media(max-width:560px){#cfSticker{max-width:250px;left:10px;bottom:10px}#cfSticker img{width:44px;height:70px}#cfSticker .h{font-size:.92rem}}'+
  '@media(prefers-reduced-motion:reduce){#cfSticker.on{animation:none}}';
  css.textContent+='#cfSticker .h,#cfSticker .s{display:block}';
  document.head.appendChild(css);
  var a=document.createElement('a');
  a.id='cfSticker';a.href='/books/';a.setAttribute('aria-label','New free book: The Compelling Force');
  a.innerHTML='<img src="/books/cover.jpg" alt=""><span class="t"><span class="n">NEW · FREE BOOK</span><span class="h">The Compelling Force</span><span class="s">Download your free copy →</span></span><button class="x" aria-label="Close" type="button">×</button>';
  a.querySelector('.x').addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();a.remove();
    try{sessionStorage.setItem('cfStickerX','1')}catch(_){}
  });
  document.body.appendChild(a);
  // only show on the home page (the site swaps pages without reloading)
  function sync(){var home=(location.pathname==='/'||location.pathname==='/index.html');a.style.display=home?'flex':'none';}
  sync();setInterval(sync,500);
  setTimeout(function(){a.classList.add('on')},2500);
})();
