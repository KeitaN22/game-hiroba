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
    'sakana-tsuri': { min: 5 }, 'sansuu': { min: 3 }, 'santa-gift': { min: 10 }, 'sniper-target': { min: 3 }, 'snow-tower': { min: 4 }, 'tetris': { min: 200 }, 'frog-jump': { min: 8 }, 'tug-of-war': { min: 2 }, 'animal-race': { min: 2 }, 'elevator-monster': { min: 4 }, 'space-dodge': { min: 60 }, 'block-breaker': { min: 150 }, 'ghost-light': { min: 8 }, 'mama-juice': { min: 30 }, 'snake-apple': { min: 5 }, 'crossy-road': { min: 10 }, 'tennis': { min: 3 }, 'jigsaw': { min: 500 }, 'rhythm-tweezers': { min: 100 }, 'veggie-prep': { min: 100 }, 'moon-ghost': { min: 60 }, 'hoop-jump': { min: 50 }, 'okashi-clock': { min: 20 }, 'seesaw': { min: 60 }, 'yurayura': { min: 40 }, 'brothers': { min: 80 },
    'sousuke-level2': { min: 15 }, 'spider-patrol': { min: 3 }, 'steak-cut': { min: 120 }, 'sumo-battle': { min: 1 }, 'sushi-belt': { min: 5 },
    'tablet-smash': { min: 3 }, 'tidy-room': { min: 1 }, 'toilet-rush': { min: 2 }, 'tooth-brush': { min: 3 }, 'town-walk': { min: 1 },
    'whack-a-mole': { min: 5 }, 'who-is-this': { min: 3 }, 'would-you-rather': { min: 1 }, 'zombie': { min: 3 },
    // ひくい ほうが よい（じかん など）
    'grow-plant': { max: 180 }, 'hero-battle': { max: 180 }, 'keycap-clean': { max: 180 }, 'mama-sleep': { max: 180 }, 'mario': { max: 180 },
    'maze-cheese': { max: 180 }, 'missile-attack': { max: 180 }, 'piano-play': { max: 120 }, 'prison-escape': { max: 300 },
    'red-green-light': { max: 180 }, 'secret-tunnels': { max: 300 }, 'suika-wari': { max: 120 }, 'timer-stop': { max: 2 }, 'memory-match': { max: 90 },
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
    return { hero: h, level: lv, atk: weapon.power + lv, def: defPower + lv + (localStorage.getItem('soutaHeldPrize') ? 1 : 0), weapon, worn,
      into: h.xp - xpForLevel(lv), need: xpForLevel(lv + 1) - xpForLevel(lv) };
  }

  // ---- ぜんしんの キャラ（つながった SVG）----
  let figId = 0;
  const SKIN = '#f2c9a5';
  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(pct >= 0 ? c + (255 - c) * pct / 100 : c * (100 + pct) / 100)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const tierOf = (item) => parseInt(item.id.slice(1), 10);

  function weaponSvg(id) {
    switch (id) {
      case 'w1': return `<polygon points="-6,-4 6,-4 5,-48 0,-56 -5,-48" fill="#e0e6ee" stroke="#8a94a3" stroke-width="1"/><polygon points="0,-54 0,-4 -5,-4 -5,-48" fill="#fff" opacity="0.55"/><rect x="-11" y="-5" width="22" height="5" rx="2" fill="#c9a24a" stroke="#8a6d1f" stroke-width="1"/><rect x="-2.8" y="0" width="5.6" height="15" rx="2" fill="#6d4423"/><circle cx="0" cy="17" r="3.2" fill="#c9a24a"/>`;
      case 'w2': return `<rect x="-2.8" y="-50" width="5.6" height="68" rx="2.5" fill="#7a4b24"/><path d="M 2 -48 Q 26 -54 24 -28 Q 12 -32 2 -26 Z" fill="#aab4c2" stroke="#6b7685" stroke-width="1.2"/><path d="M 24 -28 Q 25 -46 6 -48" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.7"/>`;
      case 'w3': return `<path d="M 0 -46 Q 26 0 0 46" fill="none" stroke="#7a4b24" stroke-width="5" stroke-linecap="round"/><line x1="0" y1="-46" x2="0" y2="46" stroke="#f1f1f1" stroke-width="1.2"/><rect x="-3" y="-8" width="6" height="16" rx="3" fill="#4e2e14"/><line x1="0" y1="-26" x2="0" y2="-2" stroke="#8d6e63" stroke-width="1.6"/><polygon points="0,-32 -3,-24 3,-24" fill="#9e9e9e"/>`;
      case 'w4': return `<rect x="-2.6" y="-44" width="5.2" height="64" rx="2.3" fill="#7a4b24"/><path d="M -11 -58 L -11 -44 Q -11 -38 0 -38 Q 11 -38 11 -44 L 11 -58" fill="none" stroke="#e0b83a" stroke-width="3.2" stroke-linecap="round"/><line x1="0" y1="-62" x2="0" y2="-38" stroke="#e0b83a" stroke-width="3.2" stroke-linecap="round"/><polygon points="-11,-62 -14,-54 -8,-54" fill="#e0b83a"/><polygon points="11,-62 8,-54 14,-54" fill="#e0b83a"/><polygon points="0,-68 -3.5,-60 3.5,-60" fill="#e0b83a"/>`;
      case 'w5': return `<polygon points="-8,-4 8,-4 6,-60 0,-74 -6,-60" fill="#7fd6ff" opacity="0.35"/><polygon points="-5.5,-4 5.5,-4 4.2,-58 0,-70 -4.2,-58" fill="#d8f3ff" stroke="#3fa9e0" stroke-width="1"/><polygon points="0,-68 0,-4 -5.5,-4 -4.2,-58" fill="#fff" opacity="0.6"/><path d="M -14 0 Q 0 -10 14 0 L 11 5 Q 0 -3 -11 5 Z" fill="#f2c200" stroke="#a87c00" stroke-width="1"/><rect x="-3" y="2" width="6" height="14" rx="2" fill="#4a2c7a"/><circle cx="0" cy="-1" r="2.4" fill="#e53935"/><circle cx="0" cy="18" r="3.4" fill="#f2c200"/>`;
      default: return `<rect x="-3.4" y="-46" width="6.8" height="64" rx="3.2" fill="#9a6130"/><rect x="-3.4" y="-46" width="2.4" height="64" rx="1.2" fill="#c78b4e" opacity="0.7"/><ellipse cx="0" cy="-46" rx="3.4" ry="2.4" fill="#7a4a22"/>`;
    }
  }

  function figure(sizePx, sit, noWeapon) {
    css();
    const s = stats(), h = s.hero, w = s.worn;
    const u = 'f' + (++figId);
    const defs = {};
    const grad = (c) => {
      const k = u + c.slice(1);
      if (!defs[k]) defs[k] = `<linearGradient id="${k}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${shade(c, 28)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -32)}"/></linearGradient>`;
      return `url(#${k})`;
    };
    const tH = tierOf(w.head), tB = tierOf(w.body), tA = tierOf(w.arms), tL = tierOf(w.legs);
    const cH = tH === 0 ? h.color : w.head.color, cB = tB === 0 ? h.color : w.body.color, cA = tA === 0 ? h.color : w.arms.color, cL = tL === 0 ? h.color : w.legs.color;
    const dark = (c) => shade(c, -45);
    let g = '';

    // かげ
    g += `<ellipse cx="45" cy="164" rx="30" ry="4.5" fill="rgba(0,0,0,0.25)"/>`;

    // ---- あし ----
    const legX = [34, 46];
    legX.forEach((x, i) => {
      g += `<rect x="${x}" y="98" width="11" height="${sit ? 28 : 54}" rx="4.5" fill="${tL === 0 ? SKIN : grad(cL)}" stroke="${dark(tL === 0 ? SKIN : cL)}" stroke-width="0.8"/>`;
      if (tL === 0) g += `<rect x="${x - 0.5}" y="98" width="12" height="26" rx="4.5" fill="${grad(cL)}"/>`;               // みじかい ズボン
      // すわっている とき：ひざから したを そとがわに まげる
      if (sit) g += `<g transform="rotate(${i === 0 ? 16 : -16} ${x + 5.5} 122)"><rect x="${x}" y="120" width="11" height="32" rx="4.5" fill="${tL === 0 ? SKIN : grad(cL)}" stroke="${dark(tL === 0 ? SKIN : cL)}" stroke-width="0.8"/><circle cx="${x + 5.5}" cy="122" r="6" fill="${tL === 0 ? SKIN : grad(cL)}"/>`;
      if (tL === 2) g += `<circle cx="${x + 5.5}" cy="124" r="6" fill="${shade(cL, 30)}" stroke="${dark(cL)}" stroke-width="1"/>`;      // ひざあて
      if (tL === 4) g += `<polygon points="${x + 5.5},114 ${x + 2},124 ${x + 9},124" fill="#ffd54f" stroke="#a87c00" stroke-width="0.8"/>`; // ひざの とげ
      // くつ
      const bootC = tL === 0 ? '#ffffff' : tL === 1 ? '#5d4037' : tL === 2 ? '#546e7a' : tL === 3 ? '#26c6da' : '#7f0000';
      const bx = i === 0 ? 31 : 45;
      g += `<path d="M ${bx} 142 L ${bx + 14} 142 L ${bx + 14} 152 Q ${bx + 14} 156 ${bx + 10} 156 L ${bx + 2} 156 Q ${bx - 1} 156 ${bx - 1} 152 Z" fill="${grad(bootC)}" stroke="${dark(bootC)}" stroke-width="0.9"/>`;
      if (tL === 3) g += `<path d="M ${bx + (i === 0 ? 0 : 14)} 146 l ${i === 0 ? -7 : 7} -4 l 0 8 z" fill="#fff" stroke="#8ecbd6" stroke-width="0.8"/>`; // はね
      if (tL === 4) g += `<rect x="${bx}" y="142" width="14" height="3" fill="#ffd54f"/>`;
      if (sit) g += '</g>';
    });

    // ---- くび ----
    g += `<rect x="40" y="38" width="10" height="16" rx="3" fill="${SKIN}" stroke="${dark(SKIN)}" stroke-width="0.8"/>`;

    // ---- うで（ひだり：さがってる / みぎ：ぶきを もつ）----
    function arm(S, E, H, withHand) {
      let a = '';
      a += `<polyline points="${S} ${E} ${H}" fill="none" stroke="${dark(SKIN)}" stroke-width="11.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      a += `<polyline points="${S} ${E} ${H}" fill="none" stroke="${SKIN}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
      const [ex, ey] = E.split(',').map(Number), [hx, hy] = H.split(',').map(Number), [sx, sy] = S.split(',').map(Number);
      const mid = (ax, ay, bx, by, t) => `${(ax + (bx - ax) * t).toFixed(1)},${(ay + (by - ay) * t).toFixed(1)}`;
      if (tA >= 2) a += `<polyline points="${E} ${H}" fill="none" stroke="${dark(cA)}" stroke-width="12.6" stroke-linecap="round"/><polyline points="${E} ${H}" fill="none" stroke="${grad(cA)}" stroke-width="11" stroke-linecap="round"/>`;
      else if (tA === 1) a += `<polyline points="${mid(ex, ey, hx, hy, 0.45)} ${H}" fill="none" stroke="${dark(cA)}" stroke-width="12.2" stroke-linecap="round"/><polyline points="${mid(ex, ey, hx, hy, 0.45)} ${H}" fill="none" stroke="${grad(cA)}" stroke-width="10.6" stroke-linecap="round"/>`;
      if (tA >= 2) { // てくびの わ
        const [cx2, cy2] = mid(ex, ey, hx, hy, 0.55).split(',').map(Number);
        a += `<circle cx="${cx2}" cy="${cy2}" r="6" fill="none" stroke="${shade(cA, 35)}" stroke-width="1.6"/>`;
      }
      if (tA === 3) a += `<circle cx="${ex}" cy="${ey + 6}" r="2.6" fill="#ffd54f" stroke="#a87c00" stroke-width="0.7"/>`;
      if (tA === 4) a += `<polygon points="${ex - 6},${ey - 2} ${ex - 12},${ey + 3} ${ex - 6},${ey + 5}" fill="#ffd54f" stroke="#a87c00" stroke-width="0.7"/>`;
      // かたの そで
      const sleeveEnd = tB === 0 ? mid(sx, sy, ex, ey, 0.55) : E;
      a += `<polyline points="${S} ${sleeveEnd}" fill="none" stroke="${dark(cB)}" stroke-width="13.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${S} ${sleeveEnd}" fill="none" stroke="${grad(cB)}" stroke-width="11.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      return { svg: a, hand: () => `<circle cx="${hx}" cy="${hy}" r="${tA === 0 ? 5.6 : 6.2}" fill="${tA === 0 ? SKIN : grad(cA)}" stroke="${dark(tA === 0 ? SKIN : cA)}" stroke-width="0.9"/>` };
    }
    const L = arm('30,58', '24,80', '22,101');
    const R = arm('60,58', '69,79', '73,98');
    g += L.svg + L.hand();

    // ---- どうたい ----
    const torso = 'M 28 55 Q 45 47 62 55 L 64 74 L 61 105 L 29 105 L 26 74 Z';
    g += `<path d="${torso}" fill="${grad(cB)}" stroke="${dark(cB)}" stroke-width="1"/>`;
    if (tB === 0) g += `<path d="M 38 51 Q 45 62 52 51" fill="none" stroke="${dark(cB)}" stroke-width="1.6"/><line x1="29" y1="101" x2="61" y2="101" stroke="${dark(cB)}" stroke-width="1"/>`;
    if (tB === 1) g += `<line x1="45" y1="56" x2="45" y2="96" stroke="${dark(cB)}" stroke-width="1.2" stroke-dasharray="2.4 2"/><rect x="28" y="94" width="34" height="7" fill="#4e342e"/><rect x="41" y="93.5" width="8" height="8" rx="1.5" fill="#e0b83a" stroke="#a87c00" stroke-width="0.8"/>`;
    if (tB === 2) {
      defs[u + 'mail'] = `<pattern id="${u}mail" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.8" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="0.7"/></pattern>`;
      g += `<path d="${torso}" fill="url(#${u}mail)"/><rect x="28" y="95" width="34" height="6" fill="#455a64"/>`;
    }
    if (tB === 3) g += `<path d="M 30 58 Q 45 52 60 58 L 58 76 Q 45 82 32 76 Z" fill="${shade(cB, 30)}" opacity="0.85"/><line x1="45" y1="56" x2="45" y2="95" stroke="${dark(cB)}" stroke-width="1.2"/><circle cx="45" cy="70" r="4" fill="#e0b83a" stroke="#a87c00" stroke-width="0.8"/><rect x="28" y="94" width="34" height="8" fill="${dark(cB)}"/><rect x="41" y="94" width="8" height="8" rx="1.5" fill="#e0b83a"/>`;
    if (tB === 4) {
      defs[u + 'scale'] = `<pattern id="${u}scale" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M 0 6 Q 3.5 0 7 6" fill="none" stroke="rgba(255,200,200,0.65)" stroke-width="0.9"/></pattern>`;
      g += `<path d="${torso}" fill="url(#${u}scale)"/><path d="M 34 53 Q 45 66 56 53" fill="none" stroke="#ffd54f" stroke-width="2.6"/><rect x="28" y="94" width="34" height="8" fill="#ffd54f" stroke="#a87c00" stroke-width="0.8"/><polygon points="45,93 41,98 45,103 49,98" fill="#e53935" stroke="#7f0000" stroke-width="0.8"/>`;
    }
    // かたあて
    if (tB >= 3) [[30, 58], [60, 58]].forEach(([x, y], i) => {
      g += `<circle cx="${x}" cy="${y}" r="8" fill="${grad(cB)}" stroke="${dark(cB)}" stroke-width="1"/>`;
      if (tB === 4) g += `<polygon points="${x + (i ? 4 : -4)},${y - 7} ${x + (i ? 9 : -9)},${y - 15} ${x + (i ? 11 : -11)},${y - 3}" fill="#ffd54f" stroke="#a87c00" stroke-width="0.8"/>`;
    });

    // ---- みぎうで と ぶき（ぐりっぷを にぎる）----
    g += R.svg;
    if (!noWeapon) g += `<g transform="translate(73 98) rotate(12)">${weaponSvg(h.eq.weapon)}</g>`;
    g += R.hand();
    // にぎった ゆび
    g += `<path d="M 69 96 Q 73 99 77 96" fill="none" stroke="${dark(tA === 0 ? SKIN : cA)}" stroke-width="1"/>`;

    // ---- あたま ----
    g += `<text x="45" y="37" font-size="38" text-anchor="middle" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${h.avatar}</text>`;

    // ---- かぶりもの ----
    if (tH === 0) g += `<path d="M 27 17 Q 27 2 45 2 Q 63 2 63 17 Z" fill="${grad(cH)}" stroke="${dark(cH)}" stroke-width="1"/><path d="M 23 17 L 67 17 Q 70 20 64 21 L 26 21 Q 20 20 23 17 Z" fill="${shade(cH, -15)}" stroke="${dark(cH)}" stroke-width="0.9"/>`;
    if (tH === 1) g += `<path d="M 25 20 Q 25 0 45 0 Q 65 0 65 20 L 65 22 L 25 22 Z" fill="${grad(cH)}" stroke="${dark(cH)}" stroke-width="1.1"/><rect x="42.5" y="16" width="5" height="14" rx="2" fill="${shade(cH, -10)}" stroke="${dark(cH)}" stroke-width="0.8"/><path d="M 32 8 Q 38 3 46 4" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.6"/>`;
    if (tH === 2) g += `<path d="M 22 18 L 68 18 Q 60 14 56 4 L 50 -14 Q 46 -18 40 -12 L 33 4 Q 28 13 22 18 Z" fill="${grad(cH)}" stroke="${dark(cH)}" stroke-width="1.1"/><path d="M 28 14 Q 45 19 62 14" fill="none" stroke="#ffd54f" stroke-width="2.4"/><circle cx="45" cy="-2" r="2.4" fill="#ffd54f"/>`;
    if (tH === 3) g += `<path d="M 27 13 L 29 -3 L 37 8 L 45 -6 L 53 8 L 61 -3 L 63 13 Z" fill="#ffd54f" stroke="#a87c00" stroke-width="1.1"/><rect x="27" y="11" width="36" height="5" rx="1.5" fill="#f2c200" stroke="#a87c00" stroke-width="0.9"/><circle cx="45" cy="13.5" r="2" fill="#e53935"/><circle cx="35" cy="13.5" r="1.4" fill="#42a5f5"/><circle cx="55" cy="13.5" r="1.4" fill="#66bb6a"/>`;
    if (tH === 4) g += `<path d="M 25 20 Q 25 0 45 0 Q 65 0 65 20 L 65 22 L 25 22 Z" fill="${grad(cH)}" stroke="${dark(cH)}" stroke-width="1.1"/><path d="M 27 10 Q 18 6 17 -6 Q 25 0 32 5 Z" fill="#fff3d6" stroke="#a89466" stroke-width="0.9"/><path d="M 63 10 Q 72 6 73 -6 Q 65 0 58 5 Z" fill="#fff3d6" stroke="#a89466" stroke-width="0.9"/><rect x="25" y="17" width="40" height="4" fill="#ffd54f" stroke="#a87c00" stroke-width="0.7"/><polygon points="45,5 41,13 49,13" fill="#ffd54f"/>`;

    const hpx = Math.round(sizePx * 4.7), wpx = Math.round(hpx * 100 / 186);
    return `<svg class="hf-svg" width="${wpx}" height="${hpx}" viewBox="0 -16 100 186" style="display:block;overflow:visible" aria-hidden="true"><defs>${Object.values(defs).join('')}</defs>${g}</svg>`;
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
  function modal(build, onClose) {
    css();
    const m = document.createElement('div'); m.className = 'hero-modal';
    const b = document.createElement('div'); b.className = 'hero-box';
    m.appendChild(b); document.body.appendChild(m);
    const close = () => { if (!m.isConnected) return; m.remove(); if (onClose) onClose(); };
    m.addEventListener('pointerdown', (e) => { if (e.target === m) close(); });
    build(b, close);
    return m;
  }

  // ---- けいけんちの せつめい ----
  const UNITS = { 'ai-quiz': 'もん', 'airplane-pack': 'こ', 'balloon-blow': 'ポイント', 'basketball': 'ゴール', 'block-craft': 'こ', 'body-maze': 'ステージ', 'bowling': 'ほん', 'boxing': 'びょう のこし', 'brazil-explore': 'おみせ', 'car-fix': 'ステージ', 'chameleon': 'びょう', 'conbini-baito': 'てん', 'country-quiz': 'もん', 'dot-muncher': 'てん', 'friend-collect': 'にん', 'fruit-merge': 'てん', 'grandma-escape': 'びょう のこし', 'heist': '円', 'hide-and-seek': 'かい たえる', 'home-life': 'こ', 'janken-champ': 'れんしょう', 'marble-cup': 'びょう', 'pika-memory': 'こ', 'pizza-delivery': 'm', 'restaurant': 'にん', 'sakana-tsuri': 'ポイント', 'sansuu': 'もん', 'santa-gift': 'ポイント', 'sniper-target': 'てん', 'snow-tower': 'だん', 'tetris': 'てん', 'frog-jump': 'かい', 'tennis': 'てん', 'jigsaw': 'てん', 'rhythm-tweezers': 'てん', 'veggie-prep': 'てん', 'moon-ghost': 'てん', 'hoop-jump': 'てん', 'okashi-clock': 'てん', 'seesaw': 'てん', 'yurayura': 'てん', 'brothers': 'てん', 'tug-of-war': 'かい', 'animal-race': 'かい', 'elevator-monster': 'かい', 'space-dodge': 'てん', 'block-breaker': 'てん', 'ghost-light': 'ひき', 'mama-juice': '%', 'snake-apple': 'こ', 'crossy-road': 'マス', 'sousuke-level2': 'びょう', 'spider-patrol': 'ひき', 'steak-cut': 'てん', 'sumo-battle': 'しょう', 'sushi-belt': 'ポイント', 'tablet-smash': 'だい', 'tidy-room': 'びょう のこし', 'toilet-rush': 'ステージ', 'tooth-brush': 'ほん', 'town-walk': 'まち', 'whack-a-mole': 'かい', 'who-is-this': 'もん', 'would-you-rather': 'ステージ', 'zombie': 'たい' };

  function gameRule(gameId) {
    if (gameId === 'drive-mall') return '🚗 うんてんして かいものを する ゲームだよ。ここでは けいけんちは もらえないよ。';
    if (gameId === 'block-breaker') return '🧱 ★スターブロックを くずすと けいけんち <b>50</b> もらえるよ！ 150てん いじょうでも もらえるよ。';
    if (gameId === 'house-tycoon') return '🏘️ コンビニで かせいで おうちを かう ゲームだよ。ここでは けいけんちは もらえないよ。';
    if (gameId === 'pet-care') return '🐶 ペットの おせわを する ゲームだよ。ここでは けいけんちは もらえないよ。';
    if (gameId === 'youtuber') return '📺 ユーチューバーに なって とうろくしゃを ふやす ゲームだよ。ここでは けいけんちは もらえないよ。';
    if (gameId === 'secret-base') return '🏕️ ひみつきちを じゆうに つくる ゲームだよ。ここでは けいけんちは もらえないよ。';
    if (gameId === 'dig-treasure') return '📦 たからばこを みつけて あけると けいけんち <b>100</b> もらえるよ！（おかしと おかねも はいってるよ）';
    const base = XP_BASE[gameId] || 10;
    const p = PASS[gameId];
    if (!p) return `🎮 このゲームは、ひらいたまま 90びょう あそぶと けいけんち <b>8</b> もらえるよ。`;
    const line = p.max !== undefined
      ? `<b>${p.max}${UNITS[gameId] || 'びょう'} いか</b>`
      : `<b>${p.min}${UNITS[gameId] || ''} いじょう</b>`;
    return `🎯 このゲームは ${line} で けいけんち がもらえるよ！<br>
      ・ふつうは <b>${base}</b>　・はじめて あそぶと <b>${base + 5}</b><br>
      ・じぶんの ベストを こえると <b>${base * 2}</b>（2ばい！）`;
  }

  function showRules(gameId, first) {
    if (window.__gamePause) window.__gamePause(true);
    modal((box, close) => {
      box.innerHTML = `<h2>⭐ けいけんち の ひみつ</h2>
        <div style="text-align:left;font-size:0.98rem;line-height:1.75">
          ${first ? 'ゲームを あそんで けいけんちを ためると、<b>レベルアップ</b> して つよくなるよ！<br><br>' : ''}
          ${gameRule(gameId)}<br><br>
          ・ラインに とどかなかったり、すぐ やめると もらえないよ。<br>
          ・レベルが あがると <b>ぶきや ぼうぐや</b> で いい そうびが かえるよ。<br>
          ・あそんでいる とちゅうで <b>わるもの</b> が でるよ。たたかうか にげるか えらんでね。
        </div>
        <button class="hero-btn" id="hrOk">👍 わかった！</button>`;
      box.querySelector('#hrOk').onclick = close;
    }, () => { if (window.__gamePause) window.__gamePause(false); });
  }

  function setupRulesUi() {
    const m = /\/games\/([^\/]+)\//.exec(location.pathname);
    if (!m) return;
    const gameId = m[1];
    const b = document.createElement('button');
    b.textContent = '⭐'; b.title = 'けいけんちの せつめい';
    b.style.cssText = 'position:fixed;right:10px;top:58px;z-index:9990;width:38px;height:38px;border-radius:50%;border:2px solid #f2b705;background:#fff8dc;font-size:1.2rem;cursor:pointer;box-shadow:0 3px 6px rgba(0,0,0,0.3);padding:0;';
    b.addEventListener('click', () => showRules(gameId, false));
    document.body.appendChild(b);
    if (!localStorage.getItem('soutaXpIntroSeen')) {
      localStorage.setItem('soutaXpIntroSeen', '1');
      setTimeout(() => showRules(gameId, true), 300);
    }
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
  const ENEMY_INFO = { '👹': ['おに', 45], '👺': ['てんぐ', 40], '🧟': ['ゾンビ', 50], '🦹': ['あくとう', 35], '👾': ['うちゅうじん', 30], '🐲': ['ドラゴン', 60] };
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
      const pMax = s.level * 100, eMax = 40 + eLv * 50;
      let pHp = pMax, eHp = eMax;
      const eName = ENEMY_INFO[enemy][0], eBase = ENEMY_INFO[enemy][1];
      ov.innerHTML = `<div style="font-size:1.5rem;font-weight:bold;margin-bottom:6px">きみは レベル${s.level} の プレイヤーだよ！</div>
        <div style="display:flex;align-items:flex-end;justify-content:center;gap:28px;margin:6px 0">
          <div>${figure(18)}<div style="font-size:0.9rem;margin-top:4px">⚔️${s.atk}　🛡️${s.def}</div><div class="heBar" style="width:120px;height:12px;background:#555;border-radius:6px;overflow:hidden;margin:4px auto"><div id="hePb" style="height:100%;width:100%;background:#66bb6a"></div></div><div id="hePt" style="font-size:0.9rem;font-weight:bold">HP ${pMax} / ${pMax}</div></div>
          <div style="font-size:1.8rem;font-weight:bold">VS</div>
          <div><div id="heEm" style="font-size:4.2rem">${enemy}</div><div style="font-size:0.9rem;margin-top:4px">${eName} Lv${eLv}</div><div class="heBar" style="width:120px;height:12px;background:#555;border-radius:6px;overflow:hidden;margin:4px auto"><div id="heEb" style="height:100%;width:100%;background:#ef5350"></div></div><div id="heEt" style="font-size:0.9rem;font-weight:bold">HP ${eMax} / ${eMax}</div></div>
        </div>
        <div id="heLog" style="min-height:30px;font-size:1.2rem;font-weight:bold;margin:8px 0">たたかい かいし！</div><div id="heBtns"></div>`;
      const pb = ov.querySelector('#hePb'), eb = ov.querySelector('#heEb'), log = ov.querySelector('#heLog'), em = ov.querySelector('#heEm');
      let turn = 0;
      const timer = RT().setInterval(() => {
        turn++;
        if (turn % 2 === 1) {
          const dmg = Math.max(10, Math.round(s.atk * 10 * rnd(0.8, 1.2)));
          eHp = Math.max(0, eHp - dmg); eb.style.width = (100 * eHp / eMax) + '%'; ov.querySelector('#heEt').textContent = `HP ${eHp} / ${eMax}`;
          log.textContent = `⚔️ こうげき！ ${dmg} ダメージ！`;
          em.style.transform = 'translateX(8px)'; RT().setTimeout(() => { em.style.transform = ''; }, 120);
        } else {
          const dmg = Math.max(5, Math.round(eBase * (0.4 + eLv * 0.07) * (1 - Math.min(0.5, s.def * 0.01)) * rnd(0.9, 1.1)));
          pHp = Math.max(0, pHp - dmg); pb.style.width = (100 * pHp / pMax) + '%'; ov.querySelector('#hePt').textContent = `HP ${pHp} / ${pMax}`;
          log.textContent = `${enemy} ${eName}の こうげき… ${dmg} ダメージ`;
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
      if (document.hidden || encounterOpen || document.querySelector('.hero-modal')) return;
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
    if (document.body) setupRulesUi(); else document.addEventListener('DOMContentLoaded', setupRulesUi);
  }

  window.Hero = { load, save, stats, figure, award, giveXp, playTimer, openCreator, openShop, toast, levelOf, xpForLevel, levelUpSound, encounter, WEAPONS, PASS };
})();
