// ソウスケゲーム広場：しゅじんこう（キャラ・けいけんち・レベル・ぶき・ぼうぐ）
(function () {
  const KEY = 'soutaHero';
  const BEST_KEY = 'soutaGameBest';
  const MONEY_KEY = 'soutaMoneyCount';

  const AVATARS = ['🧒', '👦', '👧', '🧑', '🐱', '🐶', '🐰', '🐻', '🦊', '🐼', '🦁', '🐯'];
  const COLORS = ['#ff8a80', '#ffb74d', '#fff176', '#81c784', '#4fc3f7', '#ba68c8'];

  const WEAPONS = [
    { id: 'w0', emoji: '🏏', name: 'きのぼう', price: 0, lv: 1, power: 1 },
    { id: 'w1', emoji: '🗡️', name: 'てつのけん', price: 300, lv: 2, power: 3 },
    { id: 'w2', emoji: '🪓', name: 'おの', price: 800, lv: 4, power: 6 },
    { id: 'w3', emoji: '🏹', name: 'ゆみ', price: 1500, lv: 6, power: 10 },
    { id: 'w4', emoji: '🔱', name: 'ほこ', price: 3000, lv: 9, power: 16 },
    { id: 'w5', emoji: '⚔️', name: 'でんせつのけん', price: 8000, lv: 13, power: 30 },
  ];
  const ARMORS = [
    { id: 'a0', emoji: '👕', name: 'ぬののふく', price: 0, lv: 1, power: 1 },
    { id: 'a1', emoji: '🧥', name: 'かわのふく', price: 300, lv: 2, power: 3 },
    { id: 'a2', emoji: '🪖', name: 'てつのかぶと', price: 800, lv: 4, power: 6 },
    { id: 'a3', emoji: '🛡️', name: 'てつのたて', price: 1500, lv: 6, power: 10 },
    { id: 'a4', emoji: '👑', name: 'きんのよろい', price: 3000, lv: 9, power: 16 },
    { id: 'a5', emoji: '🐉', name: 'ドラゴンのよろい', price: 8000, lv: 13, power: 30 },
  ];

  // ゲームごとの けいけんち（きほん10）。むずかしい ゲームは おおめ。
  const XP_BASE = { 'sumo-battle': 25, 'sousuke-level2': 30, 'prison-escape': 20, 'secret-tunnels': 20, 'game-maker': 15, 'world-wreck': 15, 'piano-play': 15, 'sniper-target': 15, 'steak-cut': 15, 'ai-quiz': 15, 'country-quiz': 15 };
  // ランキングに のらない ゲーム（はいったら すこし もらえる）
  const NO_SCORE = ['app-maker', 'coloring', 'eating-asmr', 'favorite-quiz', 'find-phone', 'hide-homework', 'janken', 'katanuki', 'keyboard-paint', 'movie-theater', 'my-phone', 'outfit-picker', 'squishy', 'stage-quest', 'tictactoe'];

  function load() {
    try { return Object.assign({ created: false, name: 'ソウスケ', avatar: '🧒', color: COLORS[4], xp: 0, weapon: 'w0', armor: 'a0', owned: ['w0', 'a0'] }, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return { created: false, name: 'ソウスケ', avatar: '🧒', color: COLORS[4], xp: 0, weapon: 'w0', armor: 'a0', owned: ['w0', 'a0'] }; }
  }
  function save(h) { localStorage.setItem(KEY, JSON.stringify(h)); }
  function money() { return parseInt(localStorage.getItem(MONEY_KEY) || '0', 10); }
  function setMoney(n) { localStorage.setItem(MONEY_KEY, String(n)); }

  const xpForLevel = (n) => 25 * (n - 1) * (n - 1);
  const levelOf = (xp) => Math.floor(Math.sqrt(xp / 25)) + 1;
  const find = (list, id) => list.find(x => x.id === id) || list[0];

  function stats() {
    const h = load();
    const lv = levelOf(h.xp);
    const w = find(WEAPONS, h.weapon), a = find(ARMORS, h.armor);
    return { hero: h, level: lv, atk: w.power + lv, def: a.power + lv, weapon: w, armor: a,
      into: h.xp - xpForLevel(lv), need: xpForLevel(lv + 1) - xpForLevel(lv) };
  }
  const look = () => { const s = stats(); return s.hero.avatar + s.weapon.emoji + s.armor.emoji; };

  // ---- ひょうじ ----
  let cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style');
    st.textContent = `
      .hero-toast { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 99999; background: #fff8dc; color: #5a3a00; border: 3px solid #f2b705; border-radius: 16px; padding: 10px 18px; font-weight: bold; font-size: 1.05rem; box-shadow: 0 6px 16px rgba(0,0,0,0.3); text-align: center; pointer-events: none; }
      .hero-modal { position: fixed; inset: 0; z-index: 9998; background: rgba(0,0,0,0.65); display: flex; align-items: center; justify-content: center; padding: 12px; box-sizing: border-box; }
      .hero-box { width: 100%; max-width: 440px; max-height: 100%; overflow-y: auto; background: #fff; color: #333; border-radius: 22px; padding: 16px; box-sizing: border-box; text-align: center; font-family: inherit; }
      .hero-box h2 { margin: 4px 0 8px; font-size: 1.3rem; }
      .hero-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 8px 0; }
      .hero-pick { font-size: 2rem; width: 54px; height: 54px; border: 3px solid #ddd; border-radius: 14px; background: #fff; cursor: pointer; padding: 0; }
      .hero-pick.sel { border-color: #ff7043; background: #fff3e0; }
      .hero-color { width: 38px; height: 38px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 2px #bbb; cursor: pointer; padding: 0; }
      .hero-color.sel { box-shadow: 0 0 0 4px #ff7043; }
      .hero-input { font-size: 1.2rem; padding: 8px 12px; border: 3px solid #ddd; border-radius: 12px; width: 70%; text-align: center; }
      .hero-btn { font-size: 1.05rem; font-weight: bold; padding: 10px 22px; border: none; border-radius: 999px; background: #FF9A56; color: #fff; cursor: pointer; box-shadow: 0 4px 0 #c96e2e; margin: 4px; }
      .hero-btn.sub { background: #bbb; box-shadow: 0 4px 0 #888; }
      .hero-btn:disabled { opacity: 0.5; cursor: default; }
      .hero-preview { font-size: 3.4rem; padding: 10px; border-radius: 18px; display: inline-block; }
      .hero-item { display: flex; align-items: center; gap: 10px; text-align: left; border: 2px solid #eee; border-radius: 14px; padding: 8px 10px; margin: 6px 0; }
      .hero-item .em { font-size: 2.2rem; }
      .hero-item .info { flex: 1; font-size: 0.9rem; line-height: 1.4; }
      .hero-item .info b { font-size: 1rem; }
      .hero-item.on { background: #e8f5e9; border-color: #66bb6a; }
    `;
    document.head.appendChild(st);
  }
  function toast(text, ms) {
    css();
    const t = document.createElement('div'); t.className = 'hero-toast'; t.innerHTML = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 2600);
  }

  // ---- けいけんち ----
  function giveXp(gain, extra) {
    const before = levelOf(load().xp);
    const h = load(); h.xp += gain; save(h);
    const after = levelOf(h.xp);
    let msg = `⭐ けいけんち +${gain}`;
    if (extra) msg += `　${extra}`;
    if (after > before) msg += `<br>🎉 レベルアップ！ Lv${after} になったよ！`;
    toast(msg, after > before ? 3600 : 2600);
    return { gain, before, after };
  }
  function award({ gameId, score, higherIsBetter }) {
    const base = XP_BASE[gameId] || 10;
    let bests; try { bests = JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch (e) { bests = {}; }
    const prev = bests[gameId];
    let gain, tag = '';
    if (prev === undefined) { gain = base + 5; bests[gameId] = score; tag = '🆕 はじめて！'; }
    else {
      const better = higherIsBetter ? score > prev : score < prev;
      if (better) { gain = base * 2; bests[gameId] = score; tag = '🏆 じこベスト！'; }
      else {
        const ratio = (higherIsBetter ? score / (prev || 1) : (prev || 1) / (score || 1));
        gain = base * (0.5 + 0.5 * Math.max(0, Math.min(1, ratio)));
      }
    }
    localStorage.setItem(BEST_KEY, JSON.stringify(bests));
    const s = stats();
    gain = Math.max(1, Math.round(gain * (1 + s.atk / 100)));
    const bonus = Math.floor(s.def / 2);
    if (bonus > 0) setMoney(money() + bonus);
    return giveXp(gain, tag + (bonus > 0 ? ` 💰+${bonus}` : ''));
  }
  function participate(gameId) {
    if (!NO_SCORE.includes(gameId)) return null;
    return giveXp(Math.max(1, Math.round(8 * (1 + stats().atk / 100))));
  }

  // ---- モーダル ----
  function modal(build) {
    css();
    const m = document.createElement('div'); m.className = 'hero-modal';
    const b = document.createElement('div'); b.className = 'hero-box';
    m.appendChild(b); document.body.appendChild(m);
    m.addEventListener('pointerdown', (e) => { if (e.target === m) m.remove(); });
    build(b, () => m.remove());
    return m;
  }

  function openCreator(onDone) {
    const h = load();
    modal((box, close) => {
      box.innerHTML = `<h2>✏️ キャラを つくろう</h2>
        <div class="hero-preview" id="hcPrev"></div>
        <div><input class="hero-input" id="hcName" maxlength="8" placeholder="なまえ"></div>
        <div class="hero-row" id="hcAv"></div>
        <div class="hero-row" id="hcCol"></div>
        <button class="hero-btn" id="hcOk">✅ これで いく！</button>
        <button class="hero-btn sub" id="hcNo">やめる</button>`;
      const cur = { avatar: h.avatar, color: h.color };
      const prev = box.querySelector('#hcPrev'), nameEl = box.querySelector('#hcName');
      nameEl.value = h.created ? h.name : '';
      const draw = () => { prev.style.background = cur.color; prev.textContent = cur.avatar; box.querySelectorAll('.hero-pick').forEach(b => b.classList.toggle('sel', b.dataset.v === cur.avatar)); box.querySelectorAll('.hero-color').forEach(b => b.classList.toggle('sel', b.dataset.v === cur.color)); };
      AVATARS.forEach(a => { const b = document.createElement('button'); b.className = 'hero-pick'; b.textContent = a; b.dataset.v = a; b.onclick = () => { cur.avatar = a; draw(); }; box.querySelector('#hcAv').appendChild(b); });
      COLORS.forEach(c => { const b = document.createElement('button'); b.className = 'hero-color'; b.style.background = c; b.dataset.v = c; b.onclick = () => { cur.color = c; draw(); }; box.querySelector('#hcCol').appendChild(b); });
      draw();
      box.querySelector('#hcNo').onclick = close;
      box.querySelector('#hcOk').onclick = () => {
        const n = nameEl.value.trim();
        if (!n) { nameEl.focus(); nameEl.placeholder = 'なまえを いれてね'; return; }
        const hh = load(); hh.created = true; hh.name = n; hh.avatar = cur.avatar; hh.color = cur.color; save(hh);
        close(); if (onDone) onDone();
      };
    });
  }

  function openShop(kind, onChange) {
    const list = kind === 'weapon' ? WEAPONS : ARMORS;
    const slot = kind === 'weapon' ? 'weapon' : 'armor';
    modal((box, close) => {
      function render() {
        const s = stats(), h = s.hero;
        box.innerHTML = `<h2>${kind === 'weapon' ? '⚔️ ぶきや' : '🛡️ ぼうぐや'}</h2>
          <div>Lv${s.level}　💰 ${money()}　${kind === 'weapon' ? '⚔️ こうげき' : '🛡️ ぼうぎょ'} ${kind === 'weapon' ? s.atk : s.def}</div>
          <div id="hsList"></div>
          <button class="hero-btn sub" id="hsClose">✖ とじる</button>`;
        const wrap = box.querySelector('#hsList');
        list.forEach(it => {
          const owned = h.owned.includes(it.id), equipped = h[slot] === it.id;
          const row = document.createElement('div'); row.className = 'hero-item' + (equipped ? ' on' : '');
          row.innerHTML = `<div class="em">${it.emoji}</div><div class="info"><b>${it.name}</b><br>${kind === 'weapon' ? 'ちから' : 'まもり'} +${it.power}　${it.price ? '💰' + it.price : 'さいしょから もってる'}　Lv${it.lv}〜</div>`;
          const btn = document.createElement('button'); btn.className = 'hero-btn';
          if (equipped) { btn.textContent = 'そうびちゅう'; btn.disabled = true; }
          else if (owned) { btn.textContent = 'そうび する'; btn.onclick = () => { const x = load(); x[slot] = it.id; save(x); render(); if (onChange) onChange(); }; }
          else if (s.level < it.lv) { btn.textContent = `Lv${it.lv}で かえるよ`; btn.disabled = true; }
          else if (money() < it.price) { btn.textContent = 'おかねが たりない'; btn.disabled = true; }
          else { btn.textContent = 'かう'; btn.onclick = () => { setMoney(money() - it.price); const x = load(); x.owned.push(it.id); x[slot] = it.id; save(x); toast(`${it.emoji} ${it.name} を かったよ！`); render(); if (onChange) onChange(); }; }
          row.appendChild(btn); wrap.appendChild(row);
        });
        box.querySelector('#hsClose').onclick = close;
      }
      render();
    });
  }

  window.Hero = { load, save, stats, look, award, participate, openCreator, openShop, toast, levelOf, xpForLevel, WEAPONS, ARMORS, NO_SCORE };
})();
