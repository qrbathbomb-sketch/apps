/* 体験ページの効果音。音源ファイルは使わず、Web Audio でその場で鳴らす。
   iPhone ではマナーモードのとき鳴らさず、ほかのアプリの音楽も止めない（ambient）。 */
(function(){
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, noise = null;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}
  var waiting = false;
  /* 鳴らせる状態なら fn を呼ぶ。止まっているときは一度だけ再開を試み、再開できたら鳴らす。
     再開待ちの間の音は捨てる（復帰後にまとめて鳴らないように）。 */
  function play(fn, skipIfIdle){
    try {
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'running'){ fn(); return; }
      if (skipIfIdle || waiting) return;
      waiting = true;
      Promise.resolve(ctx.resume()).then(function(){
        waiting = false;
        if (ctx.state === 'running') try { fn(); } catch (e) {}
      }, function(){ waiting = false; });
    } catch (e) { AC = null; }
  }
  function ready(){ return ctx; }
  function tone(f0, f1, t0, dur, vol, type){
    var c = ready(); if (!c) return;
    var t = c.currentTime + (t0 || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function burst(t0, dur, vol, freq){
    var c = ready(); if (!c) return;
    if (!noise){
      noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
      var d = noise.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var t = c.currentTime + (t0 || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t); s.stop(t + dur + 0.02);
  }
  var lastTick = 0;
  var SFX = {
    tap: function(){ play(function(){ tone(1400, 900, 0, 0.05, 0.05); }); },
    tick: function(){
      var n = Date.now(); if (n - lastTick < 45) return; lastTick = n;
      play(function(){ tone(2400, 2400, 0, 0.018, 0.025, 'square'); }, true);
    },
    shutter: function(){ play(function(){ burst(0, 0.05, 0.5, 3200); burst(0.07, 0.07, 0.35, 1800); }); },
    done: function(){ play(function(){ tone(1047, 1047, 0, 0.18, 0.08, 'triangle'); tone(1568, 1568, 0.09, 0.32, 0.08, 'triangle'); }); }
  };
  window.SFX = SFX;
  /* ボタンを押したときの軽い音。data-sfx で別の音に変えられ、data-sfx="none" で鳴らさない */
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('button,[role=button],label[for],a[href],[data-sfx]');
    if (!el || el.disabled) return;
    var k = el.getAttribute('data-sfx') || 'tap';
    if (SFX[k]) SFX[k]();
  }, true);
})();
