// ゲームを いちじ とめる しくみ（わるものが でたときに つかう）
// ほかの スクリプトより さきに よみこむこと。とめて いない ときは ふつうに うごく。
(function () {
  if (window.__gamePause) return;
  let paused = false, pausedAt = 0, total = 0;

  const realDateNow = Date.now.bind(Date);
  const realPerfNow = performance.now.bind(performance);
  const offset = () => total + (paused ? realDateNow() - pausedAt : 0);
  Date.now = () => realDateNow() - offset();
  performance.now = () => realPerfNow() - offset();

  const raf = window.requestAnimationFrame.bind(window);
  const caf = window.cancelAnimationFrame.bind(window);
  const st = window.setTimeout.bind(window);
  const ct = window.clearTimeout.bind(window);
  const si = window.setInterval.bind(window);
  const ci = window.clearInterval.bind(window);
  const rmap = {}, tmap = {};
  let rc = 1e6, tc = 2e6;

  window.requestAnimationFrame = (cb) => {
    const id = ++rc;
    const run = (ts) => {
      if (paused) { rmap[id] = raf(run); return; }
      delete rmap[id];
      cb(ts - offset());
    };
    rmap[id] = raf(run);
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    if (rmap[id] !== undefined) { caf(rmap[id]); delete rmap[id]; } else caf(id);
  };

  window.setTimeout = (fn, ms, ...args) => {
    if (typeof fn !== 'function') return st(fn, ms, ...args);
    const id = ++tc;
    const run = () => {
      if (paused) { tmap[id] = st(run, 100); return; }
      delete tmap[id];
      fn(...args);
    };
    tmap[id] = st(run, ms);
    return id;
  };
  window.clearTimeout = (id) => {
    if (tmap[id] !== undefined) { ct(tmap[id]); delete tmap[id]; } else ct(id);
  };
  window.setInterval = (fn, ms, ...args) => {
    if (typeof fn !== 'function') return si(fn, ms, ...args);
    return si(() => { if (!paused) fn(...args); }, ms);
  };
  window.clearInterval = (id) => {
    if (tmap[id] !== undefined) { ct(tmap[id]); delete tmap[id]; } else ci(id);
  };

  // とまっている あいだ、キーボードは ゲームに とどかない
  ['keydown', 'keyup', 'keypress'].forEach(ev => {
    window.addEventListener(ev, (e) => {
      if (paused && !(e.target && e.target.closest && e.target.closest('.hero-enc'))) e.stopImmediatePropagation();
    }, true);
  });

  const style = document.createElement('style');
  style.textContent = '.__paused *, .__paused *::before, .__paused *::after { animation-play-state: paused !important; }';
  document.head.appendChild(style);

  // ゲームの おとの とけい（AudioContext）も いっしょに とめる。
  // とめないと、おとの とけいだけ すすんで、もどった とき リズムの おとが きこえなく なる。
  const gameCtxs = [];
  const OrigAC = window.AudioContext || window.webkitAudioContext;
  if (OrigAC) {
    const WrapAC = function (...a) {
      const c = new OrigAC(...a);
      let stack = '';
      try { stack = new Error().stack || ''; } catch (e) {}
      // hero.js と audio.js の おとは わるもの たたかい でも つかうので とめない
      if (!/hero\.js|audio\.js/.test(stack)) gameCtxs.push(c);
      return c;
    };
    WrapAC.prototype = OrigAC.prototype;
    window.AudioContext = WrapAC;
    if (window.webkitAudioContext) window.webkitAudioContext = WrapAC;
  }

  window.__gamePause = (v) => {
    v = !!v;
    if (v === paused) return;
    if (v) {
      pausedAt = realDateNow(); paused = true; document.documentElement.classList.add('__paused');
      gameCtxs.forEach(c => { try { c.suspend(); } catch (e) {} });
    } else {
      total += realDateNow() - pausedAt; paused = false; document.documentElement.classList.remove('__paused');
      gameCtxs.forEach(c => { try { c.resume(); } catch (e) {} });
    }
  };
  window.__gameIsPaused = () => paused;
  // とまっていても うごく ほんとうの タイマー（わるもの たたかい など で つかう）
  window.__realTimers = { setTimeout: st, setInterval: si, clearInterval: ci, clearTimeout: ct };
})();
