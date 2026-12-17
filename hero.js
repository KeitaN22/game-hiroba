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
  // ぼうぐは 4ばしょ：あたま・からだ・うで・あし
  const TIER = [
    { price: 0, lv: 1, power: 1 }, { price: 300, lv: 2, power: 3 }, { price: 800, lv: 4, power: 6 },
    { price: 2000, lv: 7, power: 10 }, { price: 5000, lv: 11, power: 16 },
  ];
  const SLOT_DEF = {
    head: { label: 'あたま', pre: 'h', items: [['🧢', 'ぼうし', '#90caf9'], ['🪖', 'てつのかぶと', '#90a4ae'], ['🎩', 'まほうのぼうし', '#7e57c2'], ['👑', 'きんのおうかん', '#ffd54f'], ['🐲', 'ドラゴンのかぶと', '#e53935']] },
    body: { label: 'からだ', pre: 'b', items: [['👕', 'ぬののふく', '#90caf9'], ['🧥', 'かわのふく', '#a1887f'], ['🦺', 'くさりかたびら', '#90a4ae'], ['🛡️', 'てつのよろい', '#607d8b'], ['🐉', 'ドラゴンのよろい', '#e53935']] },
    arms: { label: 'うで', pre: 'r', items: [['🧶', 'ぬののそで', '#90caf9'], ['🧤', 'かわのてぶくろ', '#a1887f'], ['🥊', 'てつのこて', '#90a4ae'], ['✨', 'まほうのこて', '#7e57c2'], ['🔥', 'ドラゴンのこて', '#e53935']] },
    legs: { label: 'あし', pre: 'l', items: [['🩳', 'ぬののズボン', '#90caf9'], ['👖', 'かわのズボン', '#a1887f'], ['👢', 'てつのブーツ', '#90a4ae'], ['👟', 'かぜのくつ', '#26c6da'], ['🐾', 'ドラゴンのくつ', '#e53935']] },
  };
  const SLOTS = ['head', 'body', 'arms', 'legs'];
  const ARMOR = {}; // id -> item
  SLOTS.forEach(sl => SLOT_DEF[sl].items.forEach((it, i) => {
    ARMOR[SLOT_DEF[sl].pre + i] = Object.assign({ id: SLOT_DEF[sl].pre + i, slot: sl, emoji: it[0], name: it[1], color: it[2] }, TIER[i]);
  }));
  const slotItems = (sl) => SLOT_DEF[sl].items.map((_, i) => ARMOR[SLOT_DEF[sl].pre + i]);

  // ゲームごとの けいけんち（きほん10）。むずかしい ゲームは おおめ。
  const XP_BASE = { 'sumo-battle': 25, 'sousuke-level2': 30, 'prison-escape': 20, 'secret-tunnels': 20, 'game-maker': 15, 'world-wreck': 15, 'piano-play': 15, 'sniper-target': 15, 'steak-cut': 15, 'ai-quiz': 15, 'country-quiz': 15 };

  // けいけんちが もらえる ラインの てん（ひくい ほうが よい ゲームは max）。かんたんめ。
  const PASS = {
    'ai-quiz': { min: 3 }, 'airplane-pack': { min: 3 }, 'balloon-blow': { min: 100 }, 'basketball': { min: 3 }, 'block-craft': { min: 3 },
    'body-maze': { min: 2 }, 'bowling': { min: 3 }, 'boxing': { min: 1 }, 'brazil-explore': { min: 1 }, 'car-fix': { min: 2 },
    'chameleon': { min: 10 }, 'conbini-baito': { min: 3 }, 'country-quiz': { min: 3 }, 'dot-muncher': { min: 30 }, 'friend-collect': { min: 2 },
    'fruit-merge': { min: 50 }, 'grandma-escape': { min: 1 }, 'heist': { min: 100 }, 'hide-and-seek': { min: 1 }, 'home-life': { min: 1 },
    'janken-champ': { min: 2 }, 'marble-cup': { min: 10 }, 'pika-memory': { min: 3 }, 'pizza-delivery': { min: 50 }, 'restaurant': { min: 3 },
    'sakana-tsuri': { min: 5 }, 'sansuu': { min: 3 }, 'santa-gift': { min: 10 }, 'sniper-target': { min: 3 }, 'snow-tower': { min: 4 },
    'sousuke-level2': { min: 15 }, 'spider-patrol': { min: 3 }, 'steak-cut': { min: 120 }, 'sumo-battle': { min: 1 }, 'sushi-belt': { min: 5 },
    'tablet-smash': { min: 3 }, 'tidy-room': { min: 1 }, 'toilet-rush': { min: 2 }, 'tooth-brush': { min: 3 }, 'town-walk': { min: 1 },
    'whack-a-mole': { min: 5 }, 'who-is-this': { min: 3 }, 'would-you-rather': { min: 1 }, 'zombie': { min: 3 },
    // ひくい ほうが よい（じかん など）
    'grow-plant': { max: 180 }, 'hero-battle': { max: 180 }, 'keycap-clean': { max: 180 }, 'mama-sleep': { max: 180 }, 'mario': { max: 180 },
    'maze-cheese': { max: 180 }, 'missile-attack': { max: 180 }, 'piano-play': { max: 120 }, 'prison-escape': { max: 300 },
    'red-green-light': { max: 180 }, 'secret-tunnels': { max: 300 }, 'suika-wari': { max: 120 }, 'timer-stop': { max: 2 },
  };

  const DEFAULT_EQ = { weapon: 'w0', head: 'h0', body: 'b0', arms: 'r0', legs: 'l0' };
  function fresh() { return { created: false, name: 'ソウスケ', avatar: '🧒', color: COLORS[4], xp: 0, eq: Object.assign({}, DEFAULT_EQ), owned: ['w0', 'h0', 'b0', 'r0', 'l0'] }; }
  function load() {
    let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    const h = Object.assign(fresh(), d);
    h.eq = Object.assign({}, DEFAULT_EQ, d.eq || {});
    // むかしの ぼうぐ（a0〜a5）から ひきつぎ
    if (d.weapon && !(d.eq && d.eq.weapon)) h.eq.weapon = d.weapon;
    if (!Array.isArray(h.owned)) h.owned = [];
    h.owned = h.owned.map(id => { const m = /^a(\d)$/.exec(id); return m ? 'b' + Math.min(4, +m[1]) : id; });
    DEFAULT_EQ && Object.values(DEFAULT_EQ).forEach(id => { if (!h.owned.includes(id)) h.owned.push(id); });
    if (d.armor && /^a(\d)$/.test(d.armor) && !(d.eq && d.eq.body)) h.eq.body = 'b' + Math.min(4, +d.armor[1]);
    delete h.weapon; delete h.armor;
    return h;
  }
  function save(h) { localStorage.setItem(KEY, JSON.stringify(h)); }
  function money() { return parseInt(localStorage.getItem(MONEY_KEY) || '0', 10); }
  function setMoney(n) { localStorage.setItem(MONEY_KEY, String(n)); }

  const xpForLevel = (n) => 25 * (n - 1) * (n - 1);
  const levelOf = (xp) => Math.floor(Math.sqrt(xp / 25)) + 1;
  const weaponOf = (id) => WEAPONS.find(w => w.id === id) || WEAPONS[0];

  function stats() {
    const h = load();
    const lv = levelOf(h.xp);
    const weapon = weaponOf(h.eq.weapon);
    const worn = {}; let defPower = 0;
    SLOTS.forEach(sl => { worn[sl] = ARMOR[h.eq[sl]] || ARMOR[SLOT_DEF[sl].pre + '0']; defPower += worn[sl].power; });
    return { hero: h, level: lv, atk: weapon.power + lv, def: defPower + lv, weapon, worn,
      into: h.xp - xpForLevel(lv), need: xpForLevel(lv + 1) - xpForLevel(lv) };
  }

  // ぜんしんの ずを つくる（font-size で おおきさを きめる）
  function figure(sizePx) {
    css();
    const s = stats(), h = s.hero, w = s.worn;
    return `<div class="hf" style="font-size:${sizePx}px">
      <div class="hf-hat" style="background:${w.head.color}">${w.head.emoji}</div>
      <div class="hf-head" style="background:${h.color}">${h.avatar}</div>
      <div class="hf-mid">
        <div class="hf-arm" style="background:${w.arms.color}">${w.arms.emoji}</div>
        <div class="hf-body" style="background:${w.body.color}">${w.body.emoji}</div>
        <div class="hf-arm" style="background:${w.arms.color}">${w.arms.emoji}</div>
        <div class="hf-wpn">${s.weapon.emoji}</div>
      </div>
      <div class="hf-legs"><div style="background:${w.legs.color}">${w.legs.emoji}</div><div style="background:${w.legs.color}">${w.legs.emoji}</div></div>
    </div>`;
  }

  // ---- ひょうじ ----
  let cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style');
    st.textContent = `
      .hero-toast { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 99999; background: #fff8dc; color: #5a3a00; border: 3px solid #f2b705; border-radius: 16px; padding: 10px 18px; font-weight: bold; font-size: 1.05rem; box-shadow: 0 6px 16px rgba(0,0,0,0.3); text-align: center; pointer-events: none; max-width: 92vw; }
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
      .hero-tabs { display: flex; gap: 6px; justify-content: center; margin: 8px 0; flex-wrap: wrap; }
      .hero-tab { font-size: 0.95rem; font-weight: bold; padding: 7px 14px; border: 3px solid #ddd; border-radius: 999px; background: #fff; cursor: pointer; }
      .hero-tab.sel { border-color: #ff7043; background: #fff3e0; }
      .hero-item { display: flex; align-items: center; gap: 10px; text-align: left; border: 2px solid #eee; border-radius: 14px; padding: 8px 10px; margin: 6px 0; }
      .hero-item .em { font-size: 2.2rem; }
      .hero-item .info { flex: 1; font-size: 0.9rem; line-height: 1.4; }
      .hero-item .info b { font-size: 1rem; }
      .hero-item.on { background: #e8f5e9; border-color: #66bb6a; }
      .hero-prevwrap { display: flex; justify-content: center; margin: 6px 0; }
      /* ぜんしんの ずる */
      .hf { display: inline-flex; flex-direction: column; align-items: center; line-height: 1; position: relative; padding-right: 0.7em; }
      .hf-hat { font-size: 0.8em; width: 1.2em; height: 0.9em; border-radius: 0.5em 0.5em 0 0; display: flex; align-items: center; justify-content: center; margin-bottom: -0.25em; z-index: 2; }
      .hf-head { font-size: 1.2em; width: 1.4em; height: 1.4em; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 0.08em solid #fff; box-shadow: 0 0.06em 0.12em rgba(0,0,0,0.35); }
      .hf-mid { display: flex; align-items: flex-start; gap: 0.1em; margin-top: 0.05em; position: relative; }
      .hf-body { font-size: 1em; width: 1.35em; height: 1.4em; border-radius: 0.35em; display: flex; align-items: center; justify-content: center; }
      .hf-arm { font-size: 0.6em; width: 0.9em; height: 2em; border-radius: 0.5em; display: flex; align-items: flex-start; justify-content: center; padding-top: 0.2em; box-sizing: border-box; }
      .hf-wpn { position: absolute; right: -0.9em; top: 0.4em; font-size: 0.95em; transform: rotate(20deg); }
      .hf-legs { display: flex; gap: 0.15em; margin-top: 0.05em; }
      .hf-legs div { font-size: 0.6em; width: 0.95em; height: 1.7em; border-radius: 0.4em; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 0.1em; box-sizing: border-box; }
    `;
    document.head.appendChild(st);
  }
  function toast(text, ms) {
    css();
    const t = document.createElement('div'); t.className = 'hero-toast'; t.innerHTML = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 2600);
  }

  // レベルアップの おと（かならず ならす）
  let actx = null;
  function levelUpSound() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      const t0 = actx.currentTime + 0.05;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'square'; o.frequency.value = f;
        const t = t0 + i * 0.12, d = i === notes.length - 1 ? 0.6 : 0.14;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + d + 0.05);
      });
    } catch (e) {}
  }

  // ---- けいけんち ----
  function giveXp(gain, extra) {
    const before = levelOf(load().xp);
    const h = load(); h.xp += gain; save(h);
    const after = levelOf(h.xp);
    let msg = `⭐ けいけんち +${gain}`;
    if (extra) msg += `　${extra}`;
    if (after > before) { msg += `<br>🎉 レベルアップ！ Lv${after} になったよ！`; levelUpSound(); }
    toast(msg, after > before ? 3800 : 2600);
    return { gain, before, after };
  }
  function passed(gameId, score) {
    const p = PASS[gameId];
    if (!p) return true;
    return p.max !== undefined ? score <= p.max : score >= p.min;
  }
  function award({ gameId, score, higherIsBetter, unit }) {
    if (!passed(gameId, score)) {
      const p = PASS[gameId];
      const need = p.max !== undefined ? `${p.max}${unit || ''} いかなら` : `${p.min}${unit || ''} いじょうなら`;
      toast(`💪 おしい！ ${need} けいけんちが もらえるよ`, 3200);
      return null;
    }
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
    const bonus = Math.floor(s.def / 4);
    if (bonus > 0) setMoney(money() + bonus);
    return giveXp(gain, tag + (bonus > 0 ? ` 💰+${bonus}` : ''));
  }

  // ランキングが ない ゲーム：さわって 90びょう あそんだら けいけんち（1かいの ひらきで 1かい）
  function playTimer(gameId, seconds) {
    const need = seconds || 90;
    let active = 0, lastAct = 0, done = false;
    const mark = () => { lastAct = Date.now(); };
    ['pointerdown', 'keydown', 'pointermove', 'touchstart'].forEach(ev => window.addEventListener(ev, mark, { passive: true }));
    setInterval(() => {
      if (done || document.hidden) return;
      if (Date.now() - lastAct < 8000) active++;
      if (active >= need) {
        done = true;
        const gain = Math.max(1, Math.round(8 * (1 + stats().atk / 100)));
        giveXp(gain, '🎮 たっぷり あそんだね！');
      }
    }, 1000);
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
        <div class="hero-prevwrap" id="hcPrev"></div>
        <div><input class="hero-input" id="hcName" maxlength="8" placeholder="なまえ"></div>
        <div class="hero-row" id="hcAv"></div>
        <div class="hero-row" id="hcCol"></div>
        <button class="hero-btn" id="hcOk">✅ これで いく！</button>
        <button class="hero-btn sub" id="hcNo">やめる</button>`;
      const cur = { avatar: h.avatar, color: h.color };
      const prev = box.querySelector('#hcPrev'), nameEl = box.querySelector('#hcName');
      nameEl.value = h.created ? h.name : '';
      const draw = () => {
        const x = load(); x.avatar = cur.avatar; x.color = cur.color; save(x); // ぷれびゅー ように いちど ほぞん
        prev.innerHTML = figure(34);
        box.querySelectorAll('.hero-pick').forEach(b => b.classList.toggle('sel', b.dataset.v === cur.avatar));
        box.querySelectorAll('.hero-color').forEach(b => b.classList.toggle('sel', b.dataset.v === cur.color));
      };
      const orig = { avatar: h.avatar, color: h.color };
      AVATARS.forEach(a => { const b = document.createElement('button'); b.className = 'hero-pick'; b.textContent = a; b.dataset.v = a; b.onclick = () => { cur.avatar = a; draw(); }; box.querySelector('#hcAv').appendChild(b); });
      COLORS.forEach(c => { const b = document.createElement('button'); b.className = 'hero-color'; b.style.background = c; b.dataset.v = c; b.onclick = () => { cur.color = c; draw(); }; box.querySelector('#hcCol').appendChild(b); });
      draw();
      box.querySelector('#hcNo').onclick = () => { const x = load(); x.avatar = orig.avatar; x.color = orig.color; save(x); close(); };
      box.querySelector('#hcOk').onclick = () => {
        const n = nameEl.value.trim();
        if (!n) { nameEl.focus(); nameEl.placeholder = 'なまえを いれてね'; return; }
        const hh = load(); hh.created = true; hh.name = n; hh.avatar = cur.avatar; hh.color = cur.color; save(hh);
        close(); if (onDone) onDone();
      };
    });
  }

  function openShop(kind, onChange) {
    let slot = kind === 'weapon' ? 'weapon' : 'head';
    modal((box, close) => {
      function render() {
        const s = stats(), h = s.hero;
        const list = slot === 'weapon' ? WEAPONS : slotItems(slot);
        const stat = kind === 'weapon' ? `⚔️ こうげき ${s.atk}` : `🛡️ ぼうぎょ ${s.def}`;
        box.innerHTML = `<h2>${kind === 'weapon' ? '⚔️ ぶきや' : '🛡️ ぼうぐや'}</h2>
          <div class="hero-prevwrap">${figure(26)}</div>
          <div>Lv${s.level}　💰 ${money()}　${stat}</div>
          ${kind === 'armor' ? '<div class="hero-tabs" id="hsTabs"></div>' : ''}
          <div id="hsList"></div>
          <button class="hero-btn sub" id="hsClose">✖ とじる</button>`;
        if (kind === 'armor') {
          const tabs = box.querySelector('#hsTabs');
          SLOTS.forEach(sl => { const b = document.createElement('button'); b.className = 'hero-tab' + (sl === slot ? ' sel' : ''); b.textContent = `${s.worn[sl].emoji} ${SLOT_DEF[sl].label}`; b.onclick = () => { slot = sl; render(); }; tabs.appendChild(b); });
        }
        const wrap = box.querySelector('#hsList');
        list.forEach(it => {
          const owned = h.owned.includes(it.id), equipped = h.eq[slot] === it.id;
          const row = document.createElement('div'); row.className = 'hero-item' + (equipped ? ' on' : '');
          row.innerHTML = `<div class="em">${it.emoji}</div><div class="info"><b>${it.name}</b><br>${kind === 'weapon' ? 'ちから' : 'まもり'} +${it.power}　${it.price ? '💰' + it.price : 'さいしょから もってる'}　Lv${it.lv}〜</div>`;
          const btn = document.createElement('button'); btn.className = 'hero-btn';
          if (equipped) { btn.textContent = 'そうびちゅう'; btn.disabled = true; }
          else if (owned) { btn.textContent = 'そうび する'; btn.onclick = () => { const x = load(); x.eq[slot] = it.id; save(x); render(); if (onChange) onChange(); }; }
          else if (s.level < it.lv) { btn.textContent = `Lv${it.lv}で かえるよ`; btn.disabled = true; }
          else if (money() < it.price) { btn.textContent = 'おかねが たりない'; btn.disabled = true; }
          else { btn.textContent = 'かう'; btn.onclick = () => { setMoney(money() - it.price); const x = load(); x.owned.push(it.id); x.eq[slot] = it.id; save(x); toast(`${it.emoji} ${it.name} を かったよ！`); render(); if (onChange) onChange(); }; }
          row.appendChild(btn); wrap.appendChild(row);
        });
        box.querySelector('#hsClose').onclick = close;
      }
      render();
    });
  }

  // ---- わるものが でた！（あそんでいる とちゅうで でる）----
  const RT = () => window.__realTimers || { setTimeout: window.setTimeout.bind(window), setInterval: window.setInterval.bind(window), clearInterval: window.clearInterval.bind(window) };
  const ENEMIES = ['👹', '👺', '🧟', '🦹', '👾', '🐲'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let encounterOpen = false;

  function encounter() {
    if (encounterOpen) return;
    encounterOpen = true;
    css();
    if (window.__gamePause) window.__gamePause(true);
    const ov = document.createElement('div'); ov.className = 'hero-enc';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(20,0,30,0.88);display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;text-align:center;padding:16px;box-sizing:border-box;font-family:inherit;';
    document.body.appendChild(ov);
    const s0 = stats();
    const eLv = Math.max(1, s0.level + Math.floor(Math.random() * 3) - 1);
    const enemy = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
    const finish = () => { ov.remove(); encounterOpen = false; if (window.__gamePause) window.__gamePause(false); };

    function btn(label, bg, fn) {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText = `font-size:1.4rem;font-weight:bold;padding:14px 28px;margin:8px;border:none;border-radius:999px;color:#fff;background:${bg};box-shadow:0 5px 0 rgba(0,0,0,0.4);cursor:pointer;`;
      b.addEventListener('click', fn);
      return b;
    }

    function ask() {
      ov.innerHTML = `<div style="font-size:5.5rem;animation:heroShake .3s infinite alternate">${enemy}</div>
        <div style="font-size:2.4rem;font-weight:bold;color:#ff5252;text-shadow:0 0 12px #f00;margin:6px 0">わるものが でた！！</div>
        <div style="font-size:1.1rem;margin-bottom:10px">どうする？</div><div id="heBtns"></div>`;
      const row = ov.querySelector('#heBtns');
      row.appendChild(btn('⚔️ たたかう', '#e53935', fight));
      row.appendChild(btn('🏃 にげる', '#1e88e5', () => { finish(); toast('🏃 うまく にげたよ！'); }));
    }

    function fight() {
      const s = stats();
      const pMax = 20 + s.def * 3, eMax = 20 + eLv * 8;
      let pHp = pMax, eHp = eMax;
      ov.innerHTML = `<div style="font-size:1.5rem;font-weight:bold;margin-bottom:6px">きみは レベル${s.level} の プレイヤーだよ！</div>
        <div style="display:flex;align-items:flex-end;justify-content:center;gap:28px;margin:6px 0">
          <div>${figure(18)}<div style="font-size:0.9rem;margin-top:4px">⚔️${s.atk}　🛡️${s.def}</div><div class="heBar" style="width:120px;height:12px;background:#555;border-radius:6px;overflow:hidden;margin:4px auto"><div id="hePb" style="height:100%;width:100%;background:#66bb6a"></div></div></div>
          <div style="font-size:1.8rem;font-weight:bold">VS</div>
          <div><div id="heEm" style="font-size:4.2rem">${enemy}</div><div style="font-size:0.9rem;margin-top:4px">わるもの Lv${eLv}</div><div class="heBar" style="width:120px;height:12px;background:#555;border-radius:6px;overflow:hidden;margin:4px auto"><div id="heEb" style="height:100%;width:100%;background:#ef5350"></div></div></div>
        </div>
        <div id="heLog" style="min-height:30px;font-size:1.2rem;font-weight:bold;margin:8px 0">たたかい かいし！</div><div id="heBtns"></div>`;
      const pb = ov.querySelector('#hePb'), eb = ov.querySelector('#heEb'), log = ov.querySelector('#heLog'), em = ov.querySelector('#heEm');
      let turn = 0;
      const timer = RT().setInterval(() => {
        turn++;
        if (turn % 2 === 1) {
          const dmg = Math.max(1, Math.round(s.atk * 3 * rnd(0.8, 1.2)));
          eHp = Math.max(0, eHp - dmg); eb.style.width = (100 * eHp / eMax) + '%';
          log.textContent = `⚔️ こうげき！ ${dmg} ダメージ！`;
          em.style.transform = 'translateX(8px)'; RT().setTimeout(() => { em.style.transform = ''; }, 120);
        } else {
          const dmg = Math.max(1, Math.round((eLv * 2 + 2 - s.def * 0.5) * rnd(0.8, 1.2)));
          pHp = Math.max(0, pHp - dmg); pb.style.width = (100 * pHp / pMax) + '%';
          log.textContent = `${enemy} の こうげき… ${dmg} ダメージ`;
        }
        if (eHp <= 0 || pHp <= 0 || turn > 60) {
          RT().clearInterval(timer);
          const win = eHp <= 0 || (pHp > 0 && eHp / eMax < pHp / pMax);
          RT().setTimeout(() => result(win), 700);
        }
      }, 650);
    }

    function result(win) {
      const row = ov.querySelector('#heBtns'), log = ov.querySelector('#heLog');
      if (win) {
        const money1 = 20 + eLv * 10, xp = 10 + eLv * 4;
        setMoney(money() + money1);
        log.innerHTML = `🎉 かったよ！！ 💰+${money1}`;
        ov.querySelector('#heEm').textContent = '💫';
        row.appendChild(btn('▶ つづける', '#43a047', () => { finish(); giveXp(xp, '🗡️ わるものを たおした！'); }));
      } else {
        log.innerHTML = '😢 まけちゃった… ぶきや ぼうぐを そろえて また ちょうせんしてね！';
        row.appendChild(btn('▶ つづける', '#757575', finish));
      }
    }

    ask();
  }

  function startEncounters() {
    let active = 0, lastAct = 0, count = 0;
    let nextAt = rnd(20, 45);
    const mark = () => { lastAct = Date.now(); };
    ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, mark, { passive: true }));
    RT().setInterval(() => {
      if (document.hidden || encounterOpen) return;
      if (Date.now() - lastAct > 8000) return;
      if (document.querySelector('.lb-overlay')) return; // ランキングが でているときは でない
      active++;
      if (active >= nextAt && count < 3) {
        count++; nextAt = active + rnd(60, 100);
        encounter();
      }
    }, 1000);
  }
  if (/\/games\//.test(location.pathname)) {
    const kf = document.createElement('style');
    kf.textContent = '@keyframes heroShake { from { transform: rotate(-6deg) scale(1); } to { transform: rotate(6deg) scale(1.12); } }';
    document.head.appendChild(kf);
    startEncounters();
  }

  window.Hero = { load, save, stats, figure, award, playTimer, openCreator, openShop, toast, levelOf, xpForLevel, levelUpSound, encounter, WEAPONS, PASS };
})();
