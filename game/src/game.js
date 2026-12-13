// MOONPETAL — a complete original roguelike deckbuilder.
// You are Wren, a gardener climbing the Night Garden to restart the dawn.
// Climb a branching map of 12 floors, build your deck card by card, gather
// relics and potions, and defeat the Night Gardener at the top.
//
// Signature systems:
//  * BLOOM — playing cards grows Petals; at 5 Petals a Bloom bursts, dealing
//    damage to every enemy, healing you and refunding Energy.
//  * MOON PHASES — the moon turns every turn (New / Crescent / Full / Waning),
//    each phase bending your cards a different way.
//  * Intents — every enemy telegraphs exactly what it will do next.
import { CARDS, REWARD_POOL, ENEMIES, RELICS, POTIONS, EVENTS, MOON_PHASES } from './data.js';
import { heroSVG, enemySVG } from './art.js';
import { initAudio, toggleMute, isMuted, sfx } from './audio.js';

// ---------- tiny seeded RNG (same seed = same run, ?seed=123) ----------
let rngState = 1;
function seedRng(s) { rngState = (s >>> 0) || 1; }
function rnd() { rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = arr => arr[Math.floor(rnd() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let uidSeq = 1;
const mkCard = (id, up = false) => ({ uid: uidSeq++, id, up });
export const eff = c => { const d = CARDS[c.id]; return c.up && d.up ? { ...d, ...d.up } : d; };
export function cardName(c) { return CARDS[c.id].name + (c.up ? '+' : ''); }
export function describe(c) {
  const d = eff(c), lines = [];
  if (d.text && !c.up) lines.push(d.text);
  else if (d.text && c.up) lines.push(d.text.replace('<b>3</b>', '<b>4</b>'));
  else {
    if (d.dmg) lines.push(`Deal <b>${d.dmg}</b> damage${d.hits ? ` <b>${d.hits}</b> times` : ''}${d.aoe ? ' to <b>ALL</b> enemies' : ''}.`);
    if (d.moonDmg) lines.push(`<b>+${d.moonDmg}</b> damage under a Full Moon.`);
    if (d.block) lines.push(`Gain <b>${d.block}</b> Block.`);
    if (d.petals) lines.push(`Gain <b>${d.petals}</b> Petals 🌸.`);
    if (d.draw) lines.push(`Draw <b>${d.draw}</b> card${d.draw > 1 ? 's' : ''}.`);
    if (d.energy) lines.push(`Gain <b>${d.energy}</b> Energy.`);
    if (d.heal) lines.push(`Heal <b>${d.heal}</b> HP.`);
    if (d.weak) lines.push(`Apply <b>${d.weak}</b> Weak${d.aoe ? ' to ALL' : ''}.`);
    if (d.vuln) lines.push(`Apply <b>${d.vuln}</b> Vulnerable.`);
    if (d.poison) lines.push(`Apply <b>${d.poison}</b> Poison.`);
    if (d.thorns) lines.push(`Gain <b>${d.thorns}</b> Thorns.`);
    if (d.selfDmg) lines.push(`Lose <b>${d.selfDmg}</b> HP.`);
  }
  if (d.exhaust) lines.push('<i>Exhaust.</i>');
  return lines.join('<br>');
}
const needsTarget = c => { const d = eff(c);
  return !d.aoe && (d.dmg || d.weak || d.vuln || d.poison || d.special); };

// ---------- game state ----------
const S = { screen: 'title', run: null, combat: null, sel: -1, target: 0, busy: false,
            reward: null, shop: null, event: null, log: '', fx: [], seed: 1 };
const hasRelic = id => S.run && S.run.relics.includes(id);
const bloomAt = () => hasRelic('dawnbell') ? 4 : 5;
const potionSlots = () => 3 + (hasRelic('vial') ? 1 : 0);

function genMap() {
  const nodes = [], byFloor = [];
  for (let f = 0; f < 12; f++) {
    const count = f === 11 ? 1 : f === 0 ? 3 : ri(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (f === 11) type = 'boss';
      else if (f === 10) type = i === 0 ? 'rest' : pick(['rest', 'shop', 'battle']);
      else if (f > 0) {
        const r = rnd();
        if (f >= 3 && r < 0.16) type = 'elite';
        else if (r < 0.30) type = 'event';
        else if (r < 0.40) type = 'rest';
        else if (r < 0.50) type = 'shop';
        else if (r < 0.57) type = 'treasure';
      }
      const spread = Math.min(0.66, count * 0.19);
      const x = count === 1 ? 0.5 : 0.5 - spread / 2 + (spread * i) / (count - 1) + (rnd() - 0.5) * 0.04;
      const node = { id: `n${f}-${i}`, floor: f, x, type, edges: [], done: false };
      row.push(node); nodes.push(node);
    }
    byFloor.push(row);
  }
  for (let f = 0; f < 11; f++) {
    for (const n of byFloor[f]) {
      const next = [...byFloor[f + 1]].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.edges.push(next[0].id);
      if (next[1] && rnd() < 0.55) n.edges.push(next[1].id);
    }
    for (const m of byFloor[f + 1]) {
      if (!byFloor[f].some(n => n.edges.includes(m.id))) {
        const near = [...byFloor[f]].sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        near.edges.push(m.id);
      }
    }
  }
  return { nodes, byFloor };
}
const nodeById = id => S.run.map.nodes.find(n => n.id === id);
function availableNodes() {
  const r = S.run;
  if (!r.current) return r.map.byFloor[0].map(n => n.id);
  const cur = nodeById(r.current);
  return cur && cur.done ? cur.edges : [];
}

function newRun(seed) {
  seedRng(seed); S.seed = seed;
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(mkCard('cut'));
  for (let i = 0; i < 4; i++) deck.push(mkCard('guard'));
  deck.push(mkCard('seedling'));
  S.run = { hp: 72, maxHp: 72, gold: 99, deck, relics: [], potions: ['ember'],
            map: genMap(), current: null, floor: 0,
            stats: { battles: 0, elites: 0, cardsPlayed: 0, blooms: 0, goldEarned: 0, dmgDealt: 0 } };
  S.combat = null; S.screen = 'map'; S.sel = -1;
}
function gainGold(n) { S.run.gold += n; S.run.stats.goldEarned += n; }
function heal(n) { S.run.hp = Math.min(S.run.maxHp, S.run.hp + n); }
function gainRelic(id) {
  if (!id || S.run.relics.includes(id)) return null;
  S.run.relics.push(id);
  if (id === 'heartroot') { S.run.maxHp += 12; heal(12); }
  return RELICS[id];
}
function randomRelic() {
  const pool = Object.keys(RELICS).filter(id => !S.run.relics.includes(id));
  return pool.length ? pick(pool) : null;
}
function gainPotion(id) {
  if (S.run.potions.length >= potionSlots()) return false;
  S.run.potions.push(id || pick(Object.keys(POTIONS))); return true;
}
function rewardCards(n, rareBoost = 0) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const r = rnd();
    const want = r < 0.10 + rareBoost ? 'rare' : r < 0.45 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === want && !seen.has(id));
    if (!pool.length) continue;
    const id = pick(pool); seen.add(id); out.push(mkCard(id));
  }
  return out;
}

// ---------- toast + floating fx ----------
let toastTimer = null;
function toast(msg, ms = 1900) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}
function queueFx(sel, text, color, size = 30) { S.fx.push({ sel, text, color, size }); }
function flushFx() {
  const app = $('#app').getBoundingClientRect();
  for (const f of S.fx) {
    const el = document.querySelector(f.sel); if (!el) continue;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'floatnum'; d.textContent = f.text;
    d.style.cssText = `left:${r.left - app.left + r.width / 2}px;top:${r.top - app.top + r.height * 0.3}px;color:${f.color};font-size:${f.size}px;`;
    $('#app').appendChild(d); setTimeout(() => d.remove(), 1100);
    if (f.shake) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  S.fx = [];
}
function petalRain() {
  const app = $('#app');
  for (let i = 0; i < 26; i++) {
    const d = document.createElement('div');
    d.className = 'petalfx'; d.textContent = pick(['🌸', '🌺', '🪷', '✿']);
    d.style.cssText = `left:${8 + rnd() * 84}%;top:${6 + rnd() * 22}%;font-size:${18 + rnd() * 22}px;animation-delay:${rnd() * 0.35}s;`;
    app.appendChild(d); setTimeout(() => d.remove(), 2100);
  }
}

// ---------- rendering ----------
function renderTopbar() {
  const r = S.run;
  const stats = r && S.screen !== 'title' ? `
    <div class="pill">❤️ <span>${r.hp}/${r.maxHp}</span>
      <span class="hpbar"><i style="width:${Math.max(0, r.hp / r.maxHp * 100)}%"></i></span></div>
    <div class="pill">🪙 <span>${r.gold}</span><span class="lab">GOLD</span></div>
    <div class="pill">🗺️ <span>Floor ${Math.min(12, r.floor + 1)}/12</span></div>
    <div id="relics">${r.relics.map(id => `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].desc)}">${RELICS[id].icon}</div>`).join('')}</div>`
    : '';
  $('#topbar').innerHTML = `
    <div class="brand">MOONPETAL<small>A ROGUELIKE DECKBUILDER</small></div>${stats}
    <div class="spacer"></div>
    ${r && S.screen !== 'title' ? `<button class="tbtn" data-act="deck">🂡 Deck (${r.deck.length}) [D]</button>` : ''}
    <button class="tbtn" data-act="mute">${isMuted() ? '🔇 Sound off' : '🔊 Sound on'}</button>
    ${S.screen !== 'title' ? '<button class="tbtn" data-act="title">⌂ Title</button>' : ''}`;
}
function cardHTML(c, opts = {}) {
  const d = eff(c);
  const playable = opts.playable !== false;
  return `<div class="card ${d.type} ${d.rarity === 'rare' ? 'rare' : ''} ${opts.cls || ''} ${playable ? '' : 'unplayable'} ${opts.sel ? 'sel' : ''}"
      ${opts.attrs || ''} style="${opts.style || ''}">
    <div class="cost">${d.unplayable ? '—' : d.cost}</div>
    ${d.rarity === 'rare' ? '<div class="rarity">⭐</div>' : d.rarity === 'uncommon' ? '<div class="rarity">◆</div>' : ''}
    <div class="cname">${esc(cardName(c))}</div>
    <div class="cart" style="background:radial-gradient(circle at 50% 38%, ${d.hue[0]}, ${d.hue[1]} 78%)">${d.art}</div>
    <div class="ctype"><span>${d.type.toUpperCase()}</span></div>
    <div class="ctext">${describe(c)}</div>
    ${opts.key ? `<div class="ckey">[${opts.key}]</div>` : ''}
  </div>`;
}
function statusChips(f, isPlayer) {
  const chips = [];
  if (f.str) chips.push(`<span class="st good">💪 Strength ${f.str}</span>`);
  if (f.thorns) chips.push(`<span class="st good">🌵 Thorns ${f.thorns}</span>`);
  if (f.weak) chips.push(`<span class="st bad">🌀 Weak ${f.weak}</span>`);
  if (f.vuln) chips.push(`<span class="st bad">💔 Vulnerable ${f.vuln}</span>`);
  if (f.frail) chips.push(`<span class="st bad">🍂 Frail ${f.frail}</span>`);
  if (f.poison) chips.push(`<span class="st poison">☠️ Poison ${f.poison}</span>`);
  if (isPlayer && S.combat) for (const p of S.combat.powers)
    chips.push(`<span class="st good">${CARDS[p].art} ${CARDS[p].name}</span>`);
  return `<div class="statuses">${chips.join('')}</div>`;
}
function intentHTML(e) {
  const m = e.intent; if (!m) return '';
  let icon, label, cls = '';
  if (m.k === 'attack') { icon = `⚔️ ${m.dmg + e.str}${m.hits ? '×' + m.hits : ''}${m.poison ? ' ☠️' + m.poison : ''}`; label = 'ATTACK'; }
  else if (m.k === 'defend') { icon = `🛡️ ${m.block}${m.buffStr ? ' 💪+' + m.buffStr : ''}`; label = 'DEFEND'; cls = 'def'; }
  else if (m.k === 'buff') { icon = `💪 +${m.str} STR`; label = 'BUFF'; cls = 'buff'; }
  else if (m.k === 'summon') { icon = '🌿 Summon'; label = 'SUMMON'; cls = 'buff'; }
  else { icon = m.weak ? `🌀 Weak ${m.weak}` : m.frail ? `🍂 Frail ${m.frail}` : `💔 Vuln ${m.vuln}`; label = 'DEBUFF'; cls = 'debuff'; }
  return `<div class="intent ${cls}">${icon} <small>${label}</small></div>`;
}
const NODE_ICON = { battle: '⚔️', elite: '👑', event: '❓', rest: '🔥', shop: '🛒', treasure: '🎁', boss: '🌑' };
const NODE_NAME = { battle: 'Battle', elite: 'ELITE', event: 'Event', rest: 'Rest', shop: 'Shop', treasure: 'Treasure', boss: 'BOSS' };

function render() {
  renderTopbar();
  const el = $('#screen');
  const scr = S.screen;
  if (scr === 'title') el.innerHTML = titleHTML();
  else if (scr === 'map') el.innerHTML = mapHTML();
  else if (scr === 'combat') el.innerHTML = combatHTML();
  else if (scr === 'reward') el.innerHTML = rewardHTML();
  else if (scr === 'rest') el.innerHTML = restHTML();
  else if (scr === 'shop') el.innerHTML = shopHTML();
  else if (scr === 'event') el.innerHTML = eventHTML();
  else if (scr === 'treasure') el.innerHTML = treasureHTML();
  else if (scr === 'win' || scr === 'lose') el.innerHTML = endHTML(scr === 'win');
  flushFx();
}
function titleHTML() {
  return `<div class="center-col">
    <div style="display:flex;align-items:center;gap:26px">
      <div style="width:190px">${heroSVG()}</div>
      <div>
        <h1 class="title">MOONPETAL</h1>
        <p class="subtitle" style="text-align:left;margin-top:10px">The Night Garden has swallowed the dawn.
        You are <b>Wren</b>, its last gardener. Climb <b>12 floors</b> of thorns and moonlight,
        build your deck card by card, and prune the <b>Night Gardener</b> at the top.</p>
      </div>
    </div>
    <div class="howto">
      <div class="h"><div class="ic">🌸</div><h3>BLOOM</h3><p>Cards grow <b>Petals</b>. At <b>${5} Petals</b> a Bloom bursts:
        damage to <b>every</b> enemy, heal, +1 Energy.</p></div>
      <div class="h"><div class="ic">🌙</div><h3>MOON PHASES</h3><p>The moon turns each turn — New, Crescent, Full, Waning —
        each bending your cards a different way.</p></div>
      <div class="h"><div class="ic">⚔️</div><h3>READ INTENTS</h3><p>Every enemy shows its next move above its head.
        Block the big hits, punish the buffs.</p></div>
      <div class="h"><div class="ic">🗺️</div><h3>CHOOSE YOUR PATH</h3><p>Branching map: elites for relics, rests to heal or upgrade,
        shops, strange events… and the boss.</p></div>
    </div>
    <div style="display:flex;gap:14px;align-items:center">
      <button class="bigbtn" data-act="start">🌱 BEGIN THE CLIMB</button>
      <button class="ghostbtn" data-act="howto">How to play</button>
    </div>
    <div class="keys">Mouse: click a card, then click a target &nbsp;·&nbsp; <b>1–9</b> play card &nbsp; <b>←→</b> target &nbsp;
      <b>Enter</b> confirm &nbsp; <b>E</b> end turn &nbsp; <b>D</b> deck &nbsp; <b>Esc</b> cancel</div>
  </div>`;
}
function mapHTML() {
  const r = S.run, avail = new Set(availableNodes());
  const pos = n => ({ x: n.x * 100, y: 94 - n.floor * (86 / 11) });
  let lines = '';
  for (const n of r.map.nodes) for (const eid of n.edges) {
    const m = nodeById(eid), a = pos(n), b = pos(m);
    const hot = avail.has(eid) && (r.current === n.id || !r.current);
    const walked = n.done && m.done;
    lines += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
      stroke="${hot ? '#f2c14e' : walked ? '#7be495' : 'rgba(185,174,214,.35)'}"
      stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="${hot || walked ? 'none' : '6 7'}" stroke-linecap="round"/>`;
  }
  const nodes = r.map.nodes.map(n => {
    const p = pos(n);
    return `<div class="node ${n.type} ${n.done ? 'done' : ''} ${avail.has(n.id) ? 'avail' : ''}"
      style="left:${p.x}%;top:${p.y}%" ${avail.has(n.id) ? `data-act="node" data-id="${n.id}"` : ''}
      title="${NODE_NAME[n.type]} — floor ${n.floor + 1}">${NODE_ICON[n.type]}
      <span class="fl">${NODE_NAME[n.type].toUpperCase()}</span></div>`;
  }).join('');
  return `<div class="map-wrap">
    <div class="map-head"><h2>🗺️ THE NIGHT GARDEN</h2>
      <span class="hint">${r.current ? 'Choose your next room — the glowing paths are open.' :
        'Pick a starting room on the ground floor. <b>Elites 👑</b> drop relics; the <b>Night Gardener 🌑</b> waits at the top.'}</span></div>
    <div id="mapbox"><svg>${lines}</svg>${nodes}</div>
    <div class="legend"><span><b>⚔️</b> Battle</span><span><b>👑</b> Elite (relic!)</span><span><b>❓</b> Event</span>
      <span><b>🔥</b> Rest</span><span><b>🛒</b> Shop</span><span><b>🎁</b> Treasure</span><span><b>🌑</b> Boss</span></div>
  </div>`;
}
function combatHTML() {
  const c = S.combat, r = S.run, phase = MOON_PHASES[c.phase];
  const spots = { 1: [70], 2: [57, 78], 3: [47, 65, 83] }[c.enemies.length] || [70];
  const enemies = c.enemies.map((e, i) => `
    <div class="fighter enemy ${e.kind === 'boss' ? 'bossfig' : ''} ${e.hp > 0 && (S.sel >= 0 || S.potionSel != null) ? 'targetable' : ''} ${e.hp <= 0 ? 'dead' : ''}"
         id="enemy-${i}" data-act="enemy" data-i="${i}" style="left:calc(${spots[i]}% - 105px)">
      ${intentHTML(e)}
      <div class="art">${enemySVG(e.kind)}</div>
      <div class="fname">${esc(e.name)}</div>
      <div class="fhp"><div class="bar"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i>
        <span>❤️ ${Math.max(0, e.hp)}/${e.maxHp}</span></div></div>
      ${e.block ? `<div class="blockchip">🛡️ ${e.block} Block</div>` : ''}
      ${statusChips(e, false)}
    </div>`).join('');
  const hand = c.hand.map((card, i) => {
    const d = eff(card), mid = (c.hand.length - 1) / 2, off = i - mid;
    return cardHTML(card, { playable: !d.unplayable && d.cost <= c.energy, sel: S.sel === i, key: i + 1,
      attrs: `data-act="card" data-i="${i}"`,
      style: `transform:rotate(${off * 4}deg) translateY(${Math.abs(off) * 7}px);z-index:${10 + i}` });
  }).join('');
  const potions = Array.from({ length: potionSlots() }, (_, i) => {
    const p = r.potions[i];
    return p ? `<div class="potion" data-act="potion" data-i="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].desc)} (click${POTIONS[p].targeted ? ', then click an enemy' : ' to use'})">${POTIONS[p].icon}</div>`
             : '<div class="potion empty">·</div>';
  }).join('');
  const petals = Array.from({ length: bloomAt() }, (_, i) =>
    `<span class="pt ${i < c.petals ? 'on' : ''}">🌸</span>`).join('');
  return `<div class="combat">
    <div class="arena">
      <div class="ground"></div>
      <div id="potions">${potions}</div>
      <div id="dial"><div class="phase">${phase.name}</div><div class="pdesc">${phase.desc} · Turn ${c.turn}</div>
        <div id="petals"><span class="plab">BLOOM</span>${petals}<span class="plab">${c.petals}/${bloomAt()}</span></div></div>
      <div class="pill" id="turnchip">⚔️ ${esc(c.title)}</div>
      <div class="fighter" id="hero" style="left:calc(13% - 105px)">
        <div class="art">${heroSVG()}</div>
        <div class="fname">Wren, the Gardener</div>
        <div class="fhp"><div class="bar"><i style="width:${Math.max(0, r.hp / r.maxHp * 100)}%"></i>
          <span>❤️ ${Math.max(0, r.hp)}/${r.maxHp}</span></div></div>
        ${c.player.block ? `<div class="blockchip">🛡️ ${c.player.block} Block</div>` : ''}
        ${statusChips(c.player, true)}
      </div>
      ${enemies}
      <div id="log">${S.log}</div>
    </div>
    <div class="handzone">
      <div class="pile" id="drawpile" data-act="pile" data-p="draw" title="Your draw pile">
        <div class="pic">🂡</div><div class="pnum">${c.draw.length}</div><div class="plab2">DECK · DRAW</div></div>
      <div id="energy"><div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elab">⚡ ENERGY</div></div>
      <div id="hand">${hand || '<div style="color:var(--dim);font-weight:800;padding-bottom:70px">No cards in hand — end your turn.</div>'}</div>
      <button id="endturn" data-act="endturn" ${S.busy ? 'disabled' : ''}>END TURN ▸</button>
      <div id="exhaustchip" data-act="pile" data-p="exhaust">🔥 Exhaust ${c.exhaust.length}</div>
      <div class="pile" id="discardpile" data-act="pile" data-p="discard" title="Your discard pile">
        <div class="pic">🗑️</div><div class="pnum">${c.discard.length}</div><div class="plab2">DISCARD</div></div>
    </div>
  </div>`;
}
function rewardHTML() {
  const rw = S.reward;
  return `<div class="center-col"><div class="panel">
    <div class="banner" style="font-size:40px">${rw.title}</div>
    <p class="sub">${rw.sub}</p>
    <div class="loot">${rw.loot.map(l => `<div class="li">${l}</div>`).join('')}</div>
    <p class="sub" style="margin-top:10px">Choose a card to add to your deck (${S.run.deck.length} cards):</p>
    <div class="choices">${rw.cards.map((c, i) =>
      cardHTML(c, { cls: 'static', attrs: `data-act="reward-card" data-i="${i}"` })).join('')}</div>
    <button class="ghostbtn" data-act="reward-skip">Skip — keep the deck lean</button>
  </div></div>`;
}
function restHTML() {
  const healAmt = Math.floor(S.run.maxHp * 0.3);
  return `<div class="center-col"><div class="panel">
    <div style="font-size:64px">🔥</div><h2>A QUIET CLEARING</h2>
    <p class="sub">Fireflies. Warm stones. A moment to breathe before the thorns close in again.</p>
    <div class="bigchoice">
      <button class="choice" data-act="rest-heal"><div class="ic">💤</div><h3>Rest</h3>
        <p>Heal <b>${healAmt} HP</b> (30% of max).<br>Currently ${S.run.hp}/${S.run.maxHp} HP.</p></button>
      <button class="choice" data-act="rest-upgrade"><div class="ic">🔨</div><h3>Sharpen</h3>
        <p><b>Upgrade</b> a card in your deck — bigger numbers, forever.</p></button>
    </div>
  </div></div>`;
}
function shopHTML() {
  const sh = S.shop;
  const priceBtn = (act, i, price, sold) =>
    `<button class="price" data-act="${act}" data-i="${i}" ${sold || S.run.gold < price ? 'disabled' : ''}>${sold ? 'SOLD' : '🪙 ' + price}</button>`;
  return `<div class="center-col"><div class="panel" style="width:min(1060px,96vw)">
    <h2>🛒 THE MOLE'S NIGHT MARKET</h2>
    <p class="sub">"No refunds, no questions, no dawn," squeaks the mole. You have <b>🪙 ${S.run.gold}</b>.</p>
    <div class="shopgrid">
      ${sh.cards.map((it, i) => `<div class="shopitem">${cardHTML(it.card, { cls: 'static mini' })}${priceBtn('shop-card', i, it.price, it.sold)}</div>`).join('')}
      <div class="shopitem"><div class="choice" style="width:150px;padding:16px 10px;cursor:default">
        <div class="ic">${sh.relic ? RELICS[sh.relic.id].icon : '✨'}</div>
        <h3 style="font-size:15px">${sh.relic ? esc(RELICS[sh.relic.id].name) : 'Relic'}</h3>
        <p>${sh.relic ? esc(RELICS[sh.relic.id].desc) : 'Sold out.'}</p></div>
        ${sh.relic ? priceBtn('shop-relic', 0, sh.relic.price, sh.relic.sold) : ''}</div>
      <div class="shopitem"><div class="choice" style="width:150px;padding:16px 10px;cursor:default">
        <div class="ic">${POTIONS[sh.potion.id].icon}</div>
        <h3 style="font-size:15px">${esc(POTIONS[sh.potion.id].name)}</h3>
        <p>${esc(POTIONS[sh.potion.id].desc)}</p></div>
        ${priceBtn('shop-potion', 0, sh.potion.price, sh.potion.sold)}</div>
      <div class="shopitem"><div class="choice" style="width:150px;padding:16px 10px;cursor:default">
        <div class="ic">🧹</div><h3 style="font-size:15px">Card Removal</h3>
        <p>The mole eats one card from your deck. Permanently.</p></div>
        ${priceBtn('shop-remove', 0, sh.removePrice, sh.removed)}</div>
    </div>
    <button class="bigbtn" data-act="leave" style="padding:12px 38px;font-size:18px">LEAVE THE MARKET ▸</button>
  </div></div>`;
}
function eventHTML() {
  const ev = S.event;
  return `<div class="center-col"><div class="panel">
    <div style="font-size:64px">${ev.icon}</div><h2>${esc(ev.title).toUpperCase()}</h2>
    <p class="sub">${esc(ev.body)}</p>
    <div class="bigchoice">${ev.choices.map((ch, i) => `
      <button class="choice" data-act="event-choice" data-i="${i}"
        ${ch.needGold && S.run.gold < ch.needGold ? 'disabled style="opacity:.45"' : ''}>
        <h3>${esc(ch.label)}</h3><p>${ch.desc}</p></button>`).join('')}
    </div>
  </div></div>`;
}
function treasureHTML() {
  const t = S.treasure;
  return `<div class="center-col"><div class="panel">
    <div style="font-size:72px">🎁</div><h2>A HOLLOW STUMP</h2>
    <p class="sub">Inside, wrapped in spider silk, someone left their treasures for the next gardener.</p>
    <div class="loot">${t.loot.map(l => `<div class="li">${l}</div>`).join('')}</div>
    <div style="margin-top:18px"><button class="bigbtn" data-act="leave">TAKE IT ALL ▸</button></div>
  </div></div>`;
}
function endHTML(won) {
  const r = S.run, st = r.stats;
  const score = st.battles * 100 + st.elites * 250 + st.blooms * 40 + (won ? 1000 : 0) + r.hp * 5 + r.gold;
  return `<div class="center-col">
    <div style="font-size:76px">${won ? '🌅' : '🥀'}</div>
    <div class="banner">${won ? 'DAWN RETURNS!' : 'THE GARDEN KEEPS YOU'}</div>
    <p class="subtitle">${won
      ? 'The Night Gardener bows, sets down his shears, and the first sunbeam in a hundred years touches the petals. <b>You did it, Wren.</b>'
      : `Wren falls on floor ${r.floor + 1}, and the thorns close gently overhead. The garden will wait for the next gardener…`}</p>
    <div class="stats">
      <div class="s"><div class="v">${st.battles}</div><div class="k">BATTLES WON</div></div>
      <div class="s"><div class="v">${st.elites}</div><div class="k">ELITES PRUNED</div></div>
      <div class="s"><div class="v">${st.blooms}</div><div class="k">BLOOMS</div></div>
      <div class="s"><div class="v">${r.deck.length}</div><div class="k">DECK SIZE</div></div>
      <div class="s"><div class="v">${r.relics.length}</div><div class="k">RELICS</div></div>
      <div class="s"><div class="v">${score}</div><div class="k">SCORE</div></div>
    </div>
    <div style="display:flex;gap:14px">
      <button class="bigbtn" data-act="start">🌱 NEW RUN</button>
      <button class="ghostbtn" data-act="deck">View final deck</button>
    </div>
  </div>`;
}
function openOverlay(html) { const o = $('#overlay'); o.innerHTML = html; o.classList.add('open'); }
function closeOverlay() { const o = $('#overlay'); o.classList.remove('open'); o.innerHTML = ''; }
function deckOverlay(cards, title, act) {
  const sorted = [...cards].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || cardName(a).localeCompare(cardName(b)));
  openOverlay(`<div class="panel"><h2>${title}</h2>
    <p class="sub">${cards.length} cards${act ? ' — click one' : ''}</p>
    <div class="deckgrid">${sorted.map(c => cardHTML(c, { cls: 'static mini',
      attrs: act ? `data-act="${act}" data-uid="${c.uid}"` : '' })).join('') ||
      '<p class="sub">Empty.</p>'}</div>
    <button class="ghostbtn" data-act="close-overlay" style="margin-top:12px">Close [Esc]</button></div>`);
}

// ---------- combat ----------
function spawnEnemy(defId, floorScale = 0) {
  const d = ENEMIES[defId];
  const hp = ri(d.hp[0], d.hp[1]) + floorScale;
  const e = { defId, name: d.name, kind: d.kind, hp, maxHp: hp, block: 0, str: 0,
              weak: 0, vuln: 0, frail: 0, poison: 0, thorns: 0, summons: 0, intent: null };
  chooseIntent(e); return e;
}
function chooseIntent(e) {
  const d = ENEMIES[e.defId];
  let moves = d.moves.filter(m => m.k !== 'summon' ||
    (e.summons < (m.maxSummons || 2) && S.combat && S.combat.enemies.filter(x => x.hp > 0).length < 3));
  if (e.intent && moves.length > 1 && rnd() < 0.7)
    moves = moves.filter(m => m !== e.intent);
  const total = moves.reduce((s, m) => s + (m.w || 1), 0);
  let roll = rnd() * total;
  for (const m of moves) { roll -= (m.w || 1); if (roll <= 0) { e.intent = m; return; } }
  e.intent = moves[moves.length - 1];
}
function encounterFor(node) {
  const f = node.floor, scale = Math.floor(f * 1.6);
  if (node.type === 'boss') return { title: '🌑 THE NIGHT GARDENER', foes: ['boss'] };
  if (node.type === 'elite') return { title: '👑 ELITE BATTLE', foes: [pick(['knight', 'matron'])] };
  const pools = f < 3 ? [['imp'], ['moth'], ['imp', 'moth'], ['bee']]
    : f < 6 ? [['toadstool'], ['wolf'], ['imp', 'bee'], ['scarecrow'], ['moth', 'moth']]
    : [['golem'], ['sprite', 'wolf'], ['scarecrow', 'bee'], ['toadstool', 'sprite'], ['wolf', 'wolf']];
  return { title: `⚔️ Floor ${f + 1} Battle`, foes: pick(pools), scale };
}
function startCombat(node) {
  const enc = encounterFor(node);
  S.combat = { title: enc.title, nodeType: node.type, turn: 0, phase: ri(0, 3),
    energy: 3, maxEnergy: 3, petals: 0, powers: [],
    player: { block: 0, str: 0, weak: 0, vuln: 0, frail: 0, poison: 0, thorns: 0 },
    hand: [], draw: shuffle(S.run.deck.map(c => ({ ...c }))), discard: [], exhaust: [],
    enemies: [] };
  S.combat.enemies = enc.foes.map(id => spawnEnemy(id, enc.scale || 0));
  if (hasRelic('moonstone')) S.combat.petals += 3;
  if (hasRelic('ironbark')) S.combat.player.block += 8;
  if (hasRelic('thornring')) S.combat.player.thorns += 2;
  S.screen = 'combat'; S.sel = -1; S.potionSel = null; S.busy = false;
  S.log = `${enc.title} — read the intents, spend your Energy, grow a Bloom! 🌸`;
  startPlayerTurn(true);
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { if (!c.discard.length) break; c.draw = shuffle(c.discard); c.discard = []; }
    if (c.hand.length >= 10) { c.discard.push(c.draw.pop()); continue; }
    c.hand.push(c.draw.pop());
  }
  sfx.draw();
}
function startPlayerTurn(first = false) {
  const c = S.combat, p = c.player;
  c.turn++;
  if (!first) c.phase = (c.phase + 1) % 4;
  if (p.poison > 0) { damagePlayer(p.poison, true); p.poison--; if (S.run.hp <= 0) return loseRun(); }
  p.block = 0;
  c.energy = c.maxEnergy + (first && hasRelic('sunseed') ? 1 : 0);
  if (c.powers.includes('moonarmor')) p.block += 3;
  if (c.powers.includes('perennial')) gainPetals(1);
  if (hasRelic('beehive')) { const alive = c.enemies.filter(e => e.hp > 0);
    if (alive.length) damageEnemy(pick(alive), 2); }
  let draw = 5 + (MOON_PHASES[c.phase].key === 'crescent' ? (c.powers.includes('lunar') ? 2 : 1) : 0)
             + (first && hasRelic('oldgloves') ? 1 : 0);
  drawCards(draw);
  for (const e of c.enemies) if (e.hp > 0) chooseIntent(e);
  S.log = `Turn ${c.turn} · ${MOON_PHASES[c.phase].name}: ${MOON_PHASES[c.phase].desc}.`;
  render();
}
function gainPetals(n) {
  const c = S.combat; if (!c) return;
  c.petals += n;
  while (c.petals >= bloomAt()) {
    c.petals -= bloomAt(); S.run.stats.blooms++;
    const heart = c.powers.includes('bloomheart');
    const dmg = 8 + (heart ? 6 : 0);
    toast(`🌸 BLOOM! ${dmg} damage to ALL enemies, heal ${3 + (heart ? 4 : 0)}, +1 Energy!`);
    sfx.bloom(); petalRain();
    for (const e of [...c.enemies]) if (e.hp > 0) damageEnemy(e, dmg);
    heal(3 + (heart ? 4 : 0)); c.energy += 1;
    queueFx('#hero', `+${3 + (heart ? 4 : 0)} ❤️`, '#7be495', 26);
  }
}
function damageEnemy(e, raw) {
  const c = S.combat, i = c.enemies.indexOf(e);
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg); e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; S.run.stats.dmgDealt += dmg;
  queueFx(`#enemy-${i}`, blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg}`, dmg >= 14 ? '#ff6b6b' : '#ffd9e2', dmg >= 14 ? 42 : 32);
  S.fx[S.fx.length - 1].shake = true;
  if (dmg >= 14) sfx.bigHit(); else sfx.hit();
  if (e.hp <= 0 && !e.counted) { e.counted = true; sfx.enemyDie();
    queueFx(`#enemy-${i}`, '💀', '#f2c14e', 40); }
}
function damagePlayer(raw, pierce = false) {
  const c = S.combat, p = c.player;
  let dmg = raw;
  if (!pierce && p.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!pierce) { const blocked = Math.min(p.block, dmg); p.block -= blocked; dmg -= blocked;
    if (blocked && !dmg) queueFx('#hero', `🛡️ Blocked ${blocked}`, '#43d9c3', 24); }
  if (dmg > 0) { S.run.hp -= dmg; queueFx('#hero', `-${dmg} ❤️`, '#ff6b6b', 34);
    S.fx[S.fx.length - 1].shake = true; sfx.hurt(); }
  return dmg;
}
function checkCombatEnd() {
  const c = S.combat;
  if (S.run.hp <= 0) { loseRun(); return true; }
  if (c.enemies.every(e => e.hp <= 0)) { winCombat(); return true; }
  return false;
}
async function playCard(idx, targetIdx) {
  const c = S.combat; if (!c || S.busy) return;
  const card = c.hand[idx]; if (!card) return;
  const d = eff(card);
  if (d.unplayable) { toast('🥀 Wilt is unplayable — it just clogs your hand.'); return; }
  if (d.cost > c.energy) { toast('⚡ Not enough Energy!'); return; }
  const alive = c.enemies.map((e, i) => e.hp > 0 ? i : -1).filter(i => i >= 0);
  if (needsTarget(card) && (targetIdx == null || c.enemies[targetIdx].hp <= 0)) {
    S.sel = idx; S.log = `Choose a target for <b>${esc(cardName(card))}</b> — click an enemy (or ←→ + Enter).`;
    render(); return;
  }
  S.busy = true; S.sel = -1;
  c.energy -= d.cost; c.hand.splice(idx, 1); S.run.stats.cardsPlayed++;
  sfx.card();
  const p = c.player, phase = MOON_PHASES[c.phase].key, lunar = c.powers.includes('lunar');
  const targets = d.aoe ? c.enemies.filter(e => e.hp > 0)
                : needsTarget(card) ? [c.enemies[targetIdx]] : [];
  // damage
  let baseDmg = d.dmg || 0;
  if (d.special === 'dmgPerPetal') baseDmg = 3 * c.petals;
  if (d.special === 'dmgPerPetalUp') baseDmg = 4 * c.petals;
  if (d.special === 'dmgEqBlock') baseDmg = p.block;
  if (d.special === 'dmgEqBlockUp') baseDmg = p.block + 4;
  if (d.moonDmg && phase === 'full') baseDmg += d.moonDmg * (lunar ? 2 : 1);
  if (baseDmg || d.dmg) {
    let per = baseDmg + p.str + (phase === 'full' ? (lunar ? 4 : 2) : 0);
    if (p.weak > 0) per = Math.floor(per * 0.75);
    for (const t of targets) for (let h = 0; h < (d.hits || 1); h++) {
      if (t.hp > 0) damageEnemy(t, per);
      render(); await sleep(150);
    }
  }
  for (const t of targets) {
    if (d.weak) t.weak += d.weak;
    if (d.vuln) t.vuln += d.vuln;
    if (d.poison) t.poison += d.poison;
  }
  if (d.block) { let b = d.block + (phase === 'new' ? (lunar ? 4 : 2) : 0);
    if (p.frail > 0) b = Math.floor(b * 0.75);
    p.block += b; queueFx('#hero', `🛡️ +${b}`, '#43d9c3', 26); sfx.block(); }
  if (d.thorns) p.thorns += d.thorns;
  if (d.heal) { heal(d.heal); queueFx('#hero', `+${d.heal} ❤️`, '#7be495', 26); sfx.heal(); }
  if (d.energy) c.energy += d.energy;
  if (d.selfDmg) damagePlayer(d.selfDmg, true);
  if (d.power) { c.powers.push(d.power);
    if (d.power === 'thorncrown') p.thorns += 3;
    if (d.power === 'deeproots') p.str += 2;
    toast(`${d.art} ${d.name} — power active for this battle!`); }
  if (d.draw) drawCards(d.draw);
  // petals last, so Thousand Petals counts the petals you had
  gainPetals((d.petals || 0) + (phase === 'waning' ? (lunar ? 2 : 1) : 0));
  if (d.type === 'power') { /* powers leave the deck for this battle */ }
  else if (d.exhaust) c.exhaust.push(card);
  else c.discard.push(card);
  S.log = `Played <b>${esc(cardName(card))}</b>.`;
  S.busy = false;
  if (!checkCombatEnd()) render();
}
async function endTurn() {
  const c = S.combat; if (!c || S.busy) return;
  S.busy = true; S.sel = -1; S.potionSel = null;
  c.discard.push(...c.hand); c.hand = [];
  const p = c.player;
  if (p.weak > 0) p.weak--; if (p.vuln > 0) p.vuln--; if (p.frail > 0) p.frail--;
  S.log = 'The garden stirs…'; render(); await sleep(420);
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.poison > 0) { damageEnemy(e, e.poison); e.poison--; render(); await sleep(380);
      if (e.hp <= 0) continue; }
    e.block = 0;
    const m = e.intent;
    if (m.k === 'attack') {
      let per = m.dmg + e.str; if (e.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (m.hits || 1); h++) {
        const dealt = damagePlayer(per);
        if (p.thorns > 0 && dealt >= 0) damageEnemy(e, p.thorns);
        render(); await sleep(340);
        if (S.run.hp <= 0) { S.busy = false; return loseRun(); }
        if (e.hp <= 0) break;
      }
      if (m.poison) p.poison += m.poison;
      S.log = `${esc(e.name)} attacks!`;
    } else if (m.k === 'defend') { e.block += m.block; if (m.buffStr) e.str += m.buffStr;
      S.log = `${esc(e.name)} defends${m.buffStr ? ' and grows stronger' : ''}.`; sfx.block(); }
    else if (m.k === 'buff') { e.str += m.str; S.log = `${esc(e.name)} grows stronger (+${m.str} Strength)!`; }
    else if (m.k === 'summon') { e.summons++;
      const baby = spawnEnemy(pick(['imp', 'bee', 'moth'])); c.enemies.push(baby);
      S.log = `${esc(e.name)} summons a ${esc(baby.name)}!`; }
    else { if (m.weak) p.weak += m.weak; if (m.frail) p.frail += m.frail; if (m.vuln) p.vuln += m.vuln;
      S.log = `${esc(e.name)} curses you!`; }
    if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--;
    render(); await sleep(430);
    if (checkCombatEnd()) { S.busy = false; return; }
  }
  S.busy = false;
  if (!checkCombatEnd()) { sfx.turn(); startPlayerTurn(); }
}
function winCombat() {
  const c = S.combat, r = S.run;
  r.stats.battles++;
  if (c.nodeType === 'elite') r.stats.elites++;
  if (c.nodeType === 'boss') { S.screen = 'win'; sfx.victory(); petalRain(); render(); return; }
  let gold = c.nodeType === 'elite' ? ri(55, 80) : ri(18, 34);
  if (hasRelic('goldleaf')) gold = Math.floor(gold * 1.25);
  gainGold(gold);
  const loot = [`🪙 +${gold} gold`];
  if (hasRelic('wateringcan')) { heal(6); loot.push('🫗 +6 HP (Watering Can)'); }
  if (c.nodeType === 'elite' || rnd() < 0.35) {
    const pid = pick(Object.keys(POTIONS));
    if (gainPotion(pid)) loot.push(`${POTIONS[pid].icon} ${POTIONS[pid].name}`);
  }
  if (c.nodeType === 'elite') {
    const rid = randomRelic();
    if (rid && gainRelic(rid)) loot.push(`${RELICS[rid].icon} RELIC: ${RELICS[rid].name}`);
    if (hasRelic('vial')) { const pid = pick(Object.keys(POTIONS));
      if (gainPotion(pid)) loot.push(`🧪 ${POTIONS[pid].name} (Vial)`); }
  }
  S.reward = { title: c.nodeType === 'elite' ? '👑 ELITE PRUNED!' : '⚔️ VICTORY!',
    sub: 'The thorns retreat. Take your spoils, gardener.', loot,
    cards: rewardCards(hasRelic('starlantern') ? 4 : 3, c.nodeType === 'elite' ? 0.15 : 0) };
  S.screen = 'reward'; sfx.victory(); sfx.coin(); render();
}
function loseRun() { S.screen = 'lose'; sfx.defeat(); render(); }
async function usePotion(i, targetIdx) {
  const r = S.run, pid = r.potions[i]; if (!pid || S.busy) return;
  const d = POTIONS[pid], c = S.combat;
  if (d.targeted && targetIdx == null) { S.potionSel = i; S.sel = -1;
    S.log = `Choose a target for <b>${esc(d.name)}</b>.`; render(); return; }
  r.potions.splice(i, 1); S.potionSel = null; sfx.potion();
  if (pid === 'ember') damageEnemy(c.enemies[targetIdx], 14);
  else if (pid === 'stoneskin') { c.player.block += 14; queueFx('#hero', '🛡️ +14', '#43d9c3', 28); }
  else if (pid === 'starlight') c.energy += 2;
  else if (pid === 'moonmilk') { heal(12); queueFx('#hero', '+12 ❤️', '#7be495', 28); sfx.heal(); }
  else if (pid === 'petalburst') gainPetals(5);
  else if (pid === 'swift') drawCards(3);
  toast(`${d.icon} ${d.name} used!`);
  if (!checkCombatEnd()) render();
}

// ---------- map nodes / rooms ----------
function enterNode(id) {
  const node = nodeById(id), r = S.run;
  r.current = id; r.floor = node.floor; node.done = true;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') { S.screen = 'rest'; render(); }
  else if (node.type === 'shop') {
    const rid = randomRelic();
    S.shop = { cards: rewardCards(3).map(card => ({ card, sold: false,
                 price: { common: ri(45, 60), uncommon: ri(70, 90), rare: ri(130, 160) }[CARDS[card.id].rarity] || 60 })),
               relic: rid ? { id: rid, price: ri(140, 175), sold: false } : null,
               potion: { id: pick(Object.keys(POTIONS)), price: ri(35, 50), sold: false },
               removePrice: 75, removed: false };
    S.screen = 'shop'; render();
  }
  else if (node.type === 'event') { S.event = pick(EVENTS); S.screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    const gold = ri(45, 85); gainGold(gold);
    const loot = [`🪙 +${gold} gold`];
    const rid = randomRelic();
    if (rid && gainRelic(rid)) loot.push(`${RELICS[rid].icon} RELIC: ${RELICS[rid].name} — ${RELICS[rid].desc}`);
    const pid = pick(Object.keys(POTIONS));
    if (gainPotion(pid)) loot.push(`${POTIONS[pid].icon} ${POTIONS[pid].name}`);
    S.treasure = { loot }; S.screen = 'treasure'; sfx.coin(); render();
  }
}
function backToMap() { S.screen = 'map'; S.combat = null; S.sel = -1; render(); }
function eventChoice(i) {
  const ch = S.event.choices[i], r = S.run;
  const fx = ch.fx;
  if (ch.needGold) r.gold -= ch.needGold;
  if (fx === 'heal18') { heal(18); toast('⛲ The silver water mends you. +18 HP'); }
  else if (fx === 'heal12') { heal(12); toast('🌿 You rest among the ferns. +12 HP'); }
  else if (fx === 'heal8') { heal(8); toast('🦊 The fox purrs. +8 HP'); }
  else if (fx === 'fountainRelic' || fx === 'foxRelic') {
    const rid = randomRelic();
    if (rid && gainRelic(rid)) toast(`${RELICS[rid].icon} Relic gained: ${RELICS[rid].name}!`);
    else { gainGold(80); toast('🪙 No relic left — you get 80 gold instead.'); } }
  else if (fx === 'potion') { const pid = pick(Object.keys(POTIONS));
    toast(gainPotion(pid) ? `${POTIONS[pid].icon} Gained ${POTIONS[pid].name}!` : '🧪 Potion slots full!'); }
  else if (fx === 'twoPotions') { let n = 0;
    for (let k = 0; k < 2; k++) if (gainPotion(pick(Object.keys(POTIONS)))) n++;
    toast(`🌹 Gained ${n} potion${n === 1 ? '' : 's'}!`); }
  else if (fx === 'shrineRare') { r.hp -= 7;
    const rare = mkCard(pick(REWARD_POOL.filter(id => CARDS[id].rarity === 'rare')));
    r.deck.push(rare); toast(`🗿 The statue takes 7 HP and gives ${cardName(rare)} ⭐`);
    if (r.hp <= 0) return loseRun(); }
  else if (fx === 'upgradeRandom') {
    const pool = r.deck.filter(c => !c.up && CARDS[c.id].rarity !== 'curse');
    if (pool.length) { const c = pick(pool); c.up = true; toast(`🗿 ${cardName(c)} upgraded!`); }
    else toast('🗿 Nothing left to upgrade.'); }
  else if (fx === 'removeCard') { deckOverlay(r.deck, '🧹 REMOVE A CARD', 'pick-remove'); S.afterPick = 'map'; return; }
  else if (fx === 'foxGold') { if (r.deck.length > 1) r.deck.splice(ri(0, r.deck.length - 1), 1);
    gainGold(90); toast('🦊 The fox takes a card and leaves 90 gold.'); }
  else if (fx === 'compostGold') { gainGold(70); r.deck.push(mkCard('curse'));
    toast('🪙 +70 gold… and a Wilt curse joins your deck.'); }
  sfx.coin(); backToMap();
}

// ---------- input ----------
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  initAudio();
  const act = el.dataset.act, i = Number(el.dataset.i);
  if (act === 'mute') { toast(toggleMute() ? '🔇 Sound off' : '🔊 Sound on', 900); render(); }
  else if (act === 'title') { S.screen = 'title'; render(); }
  else if (act === 'start') { newRun((Math.random() * 1e9) | 0); toast('🌱 The climb begins. Pick a starting room!'); render(); }
  else if (act === 'howto') openOverlay(`<div class="panel"><h2>🌙 HOW TO PLAY</h2>
    <p class="sub" style="text-align:left;line-height:1.75">
    <b>Goal:</b> climb 12 floors and defeat the Night Gardener. If your HP hits 0, the run ends.<br>
    <b>Combat:</b> you have <b>3 Energy ⚡</b> per turn and draw 5 cards. Click a card to play it;
    attacks then ask for a target — click an enemy. Numbers above enemies are their <b>intents</b>:
    ⚔️ attack, 🛡️ defend, 💪 buff, 🌀 debuff. Block absorbs damage and resets each turn.<br>
    <b>Bloom 🌸:</b> cards grow Petals; at 5 a Bloom bursts — 8 damage to ALL enemies, heal 3, +1 Energy.<br>
    <b>Moon phases 🌙</b> rotate every turn: New (+Block), Crescent (+draw), Full (+attack), Waning (+Petals).<br>
    <b>Statuses:</b> Weak = attacks deal 25% less · Vulnerable = takes 50% more · Frail = Block 25% less ·
    Poison ticks down each turn · Thorns hurt attackers.<br>
    <b>Deckbuilding:</b> after each battle pick 1 of 3 cards (or skip). Elites and treasure give <b>relics</b>.
    Rest to heal or upgrade. Shops sell cards, relics, potions and card removal. Potions are clicked in combat.<br>
    <b>Keys:</b> 1–9 play card · ←/→ choose target · Enter confirm · E end turn · D view deck · Esc cancel.</p>
    <button class="bigbtn" data-act="close-overlay" style="margin-top:16px">GOT IT ▸</button></div>`);
  else if (act === 'close-overlay') closeOverlay();
  else if (act === 'deck') { if (S.run) deckOverlay(S.run.deck, '🂡 YOUR DECK'); }
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'card') { if (S.sel === i) { S.sel = -1; render(); } else playCard(i, null); }
  else if (act === 'enemy') {
    if (S.potionSel != null) usePotion(S.potionSel, i);
    else if (S.sel >= 0) playCard(S.sel, i); }
  else if (act === 'endturn') endTurn();
  else if (act === 'potion') usePotion(i, null);
  else if (act === 'pile') { const c = S.combat;
    deckOverlay(c[el.dataset.p], { draw: '🂡 DRAW PILE', discard: '🗑️ DISCARD PILE', exhaust: '🔥 EXHAUSTED' }[el.dataset.p]); }
  else if (act === 'reward-card') { const c = S.reward.cards[i]; S.run.deck.push(c);
    toast(`🂡 ${cardName(c)} added to your deck (${S.run.deck.length} cards)`); sfx.card(); backToMap(); }
  else if (act === 'reward-skip') backToMap();
  else if (act === 'rest-heal') { const n = Math.floor(S.run.maxHp * 0.3); heal(n);
    toast(`💤 Rested. +${n} HP`); sfx.heal(); backToMap(); }
  else if (act === 'rest-upgrade') { deckOverlay(S.run.deck.filter(c => !c.up && CARDS[c.id].rarity !== 'curse'),
    '🔨 UPGRADE A CARD', 'pick-upgrade'); S.afterPick = 'map'; }
  else if (act === 'pick-upgrade' || act === 'pick-remove') {
    const uid = Number(el.dataset.uid), idx = S.run.deck.findIndex(c => c.uid === uid);
    if (idx >= 0) { if (act === 'pick-upgrade') { S.run.deck[idx].up = true;
        toast(`🔨 ${cardName(S.run.deck[idx])} upgraded!`); }
      else { const [gone] = S.run.deck.splice(idx, 1); toast(`🧹 ${cardName(gone)} removed from your deck.`); } }
    closeOverlay(); sfx.coin();
    if (S.afterPick === 'shop') { S.screen = 'shop'; render(); } else backToMap(); }
  else if (act === 'shop-card') { const it = S.shop.cards[i];
    if (!it.sold && S.run.gold >= it.price) { S.run.gold -= it.price; it.sold = true;
      S.run.deck.push(it.card); toast(`🂡 Bought ${cardName(it.card)}!`); sfx.coin(); render(); } }
  else if (act === 'shop-relic') { const it = S.shop.relic;
    if (it && !it.sold && S.run.gold >= it.price) { S.run.gold -= it.price; it.sold = true;
      gainRelic(it.id); toast(`${RELICS[it.id].icon} Relic: ${RELICS[it.id].name}!`); sfx.coin(); render(); } }
  else if (act === 'shop-potion') { const it = S.shop.potion;
    if (!it.sold && S.run.gold >= it.price && S.run.potions.length < potionSlots()) {
      S.run.gold -= it.price; it.sold = true; gainPotion(it.id);
      toast(`${POTIONS[it.id].icon} Bought ${POTIONS[it.id].name}!`); sfx.coin(); render(); }
    else if (S.run.potions.length >= potionSlots()) toast('🧪 Potion slots full!'); }
  else if (act === 'shop-remove') { if (!S.shop.removed && S.run.gold >= S.shop.removePrice) {
      S.run.gold -= S.shop.removePrice; S.shop.removed = true; S.afterPick = 'shop';
      deckOverlay(S.run.deck, '🧹 THE MOLE EATS A CARD', 'pick-remove'); } }
  else if (act === 'leave') backToMap();
  else if (act === 'event-choice') eventChoice(i);
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { closeOverlay(); S.sel = -1; S.potionSel = null; if (S.screen === 'combat') render(); return; }
  if (ev.key.toLowerCase() === 'd' && S.run && S.screen !== 'title') { deckOverlay(S.run.deck, '🂡 YOUR DECK'); return; }
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
    ev.preventDefault(); initAudio(); newRun((Math.random() * 1e9) | 0); render(); return; }
  if (S.screen !== 'combat' || S.busy) return;
  const c = S.combat, alive = c.enemies.map((e, i) => e.hp > 0 ? i : -1).filter(i => i >= 0);
  if (ev.key >= '1' && ev.key <= '9') { initAudio(); playCard(Number(ev.key) - 1, null); }
  else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
    const dir = ev.key === 'ArrowRight' ? 1 : -1;
    let t = S.target; do { t = (t + dir + c.enemies.length) % c.enemies.length; } while (c.enemies[t].hp <= 0);
    S.target = t; toast(`🎯 Target: ${c.enemies[t].name}`, 700); }
  else if (ev.key === 'Enter') { initAudio();
    if (S.potionSel != null) usePotion(S.potionSel, alive.includes(S.target) ? S.target : alive[0]);
    else if (S.sel >= 0) playCard(S.sel, alive.includes(S.target) ? S.target : alive[0]); }
  else if (ev.key.toLowerCase() === 'e' || ev.key === ' ') { ev.preventDefault(); initAudio(); endTurn(); }
});

// ---------- staged screenshot scenes (?shot=combat|map|reward|boss) ----------
function stageShot(kind) {
  newRun(20261213);
  const r = S.run;
  r.hp = 54; r.gold = 187;
  r.deck.push(mkCard('twinbloom'), mkCard('crescent', true), mkCard('nightbloom'),
              mkCard('moonfall'), mkCard('barkskin'), mkCard('perennial'), mkCard('eclipse'));
  r.relics = ['moonstone', 'wateringcan', 'dawnbell'];
  r.potions = ['ember', 'petalburst', 'moonmilk'];
  if (kind === 'map') {
    let cur = r.map.byFloor[0][1];
    for (let f = 0; f < 6; f++) { cur.done = true; r.current = cur.id; r.floor = f;
      cur = cur.edges.map(nodeById).sort((a, b) => Math.abs(a.x - 0.46) - Math.abs(b.x - 0.46))[0]; }
    S.screen = 'map'; render(); return;
  }
  if (kind === 'reward') {
    S.reward = { title: '👑 ELITE PRUNED!', sub: 'The Thorn Knight kneels and offers up its spoils.',
      loot: ['🪙 +68 gold', '🔥 Ember Draught', '🏮 RELIC: Star Lantern'],
      cards: [mkCard('supernova'), mkCard('bloomheart'), mkCard('thousand', true)] };
    S.screen = 'reward'; render(); return;
  }
  const boss = kind === 'boss';
  const node = { id: 'shot', floor: boss ? 11 : 5, type: boss ? 'boss' : 'battle', x: .5, edges: [], done: true };
  r.floor = node.floor;
  startCombat(node);
  const c = S.combat;
  if (!boss) { c.enemies = [spawnEnemy('scarecrow'), spawnEnemy('wolf'), spawnEnemy('moth')];
    c.enemies[0].hp = 31; c.enemies[0].vuln = 2; c.enemies[1].hp = 24; c.enemies[1].weak = 1; c.enemies[1].poison = 3;
    c.title = '⚔️ Floor 6 Battle'; }
  else { c.enemies.push(spawnEnemy('imp')); c.enemies[0].hp = 132; c.enemies[0].str = 2; c.enemies[1].hp = 19; }
  for (const e of c.enemies) chooseIntent(e);
  c.turn = boss ? 7 : 3; c.phase = 2; c.energy = 2; c.petals = 4;
  c.player.block = 9; c.player.thorns = 3; c.powers = ['perennial'];
  c.hand = [mkCard('crescent', true), mkCard('nightbloom'), mkCard('twinbloom'),
            mkCard('moonshade'), mkCard('eclipse')];
  c.draw = r.deck.slice(0, 9); c.discard = r.deck.slice(9, 13); c.exhaust = [mkCard('fertilize')];
  S.log = boss ? '🌑 The Night Gardener raises his shears — one more Bloom could end this!'
               : '🌕 Full Moon: attacks +2. One Petal from a Bloom! 🌸';
  render();
}
// ---------- boot ----------
(function boot() {
  const stars = $('#stars');
  let html = '';
  for (let i = 0; i < 130; i++)
    html += `<i style="left:${(i * 37.7) % 100}%;top:${(i * 23.3) % 62}%;width:${1 + (i % 3)}px;height:${1 + (i % 3)}px;animation-delay:${(i % 17) * 0.19}s"></i>`;
  stars.innerHTML = html;
  const q = new URLSearchParams(location.search);
  if (q.get('shot')) stageShot(q.get('shot'));
  else render();
})();
