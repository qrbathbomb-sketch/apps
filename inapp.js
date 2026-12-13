(function(){
  var ua=navigator.userAgent||'';
  var inApp=/TikTok|musical_ly|Bytedance|Instagram|FBAN|FBAV|Line\/|Twitter/i.test(ua);
  var ios=/iPhone|iPad|iPod/.test(ua);
  document.querySelectorAll('[data-inapp]').forEach(function(el){el.hidden=!inApp});
  document.querySelectorAll('[data-ios-only]').forEach(function(el){el.hidden=!ios});
  function bind(btn,url){
    btn.addEventListener('click',function(){
      var t=url||location.href;
      btn.setAttribute('aria-live','polite');
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){btn.textContent='コピーしました'},function(){prompt(t.charAt(0)==='@'?'このIDをコピーしてください':'このURLをコピーしてください',t)});
    });
  }
  var copy=document.getElementById('copy');
  if(copy)bind(copy);
  document.querySelectorAll('[data-copy-url]').forEach(function(b){bind(b,b.getAttribute('data-copy-url'))});
})();
