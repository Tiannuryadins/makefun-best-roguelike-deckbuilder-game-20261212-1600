// MOONPETAL content: every card, enemy, relic, potion and event in the game.
// Cards are data; the engine in game.js interprets the effect fields, so a new
// card is one line here. `up` holds the upgraded (+) values.
export const CARDS = {
  // ---- starter deck ----
  cut:      { name:'Petal Cut', cost:1, type:'attack', rarity:'starter', art:'🌸', hue:['#7a2b4d','#3a1230'], dmg:6, up:{dmg:9} },
  guard:    { name:'Leaf Guard', cost:1, type:'skill', rarity:'starter', art:'🍃', hue:['#1d5c4d','#0e2e2a'], block:5, up:{block:8} },
  seedling: { name:'Seedling', cost:0, type:'skill', rarity:'starter', art:'🌱', hue:['#2e6b34','#122e18'], petals:2, draw:1, up:{petals:3} },
  // ---- common attacks ----
  thornlash:{ name:'Thorn Lash', cost:1, type:'attack', rarity:'common', art:'🌿', hue:['#3f6b2e','#182e12'], dmg:7, weak:1, up:{dmg:10, weak:2} },
  twinbloom:{ name:'Twin Bloom', cost:1, type:'attack', rarity:'common', art:'🌺', hue:['#8a2b5c','#3d1230'], dmg:4, hits:2, up:{dmg:5} },
  sapsip:   { name:'Sap Sip', cost:1, type:'attack', rarity:'common', art:'🍯', hue:['#8a5c14','#3d2808'], dmg:5, heal:3, up:{dmg:7, heal:4} },
  shears:   { name:'Pruning Shears', cost:2, type:'attack', rarity:'common', art:'✂️', hue:['#5c4a7a','#241a3d'], dmg:13, up:{dmg:17} },
  crescent: { name:'Crescent Slash', cost:1, type:'attack', rarity:'common', art:'🌙', hue:['#2b3a7a','#121a3d'], dmg:7, moonDmg:5, up:{dmg:9, moonDmg:7} },
  rootspike:{ name:'Root Spike', cost:1, type:'attack', rarity:'common', art:'🪵', hue:['#5c3d1d','#2b1a0c'], dmg:6, poison:3, up:{dmg:8, poison:4} },
  petalstorm:{ name:'Petal Storm', cost:1, type:'attack', rarity:'common', art:'🌪️', hue:['#7a2b6b','#33122e'], dmg:5, aoe:true, up:{dmg:7} },
  rake:     { name:'Triple Rake', cost:1, type:'attack', rarity:'uncommon', art:'🪮', hue:['#6b4a2e','#2e1e12'], dmg:3, hits:3, up:{dmg:4} },
  moonfall: { name:'Moonfall', cost:2, type:'attack', rarity:'uncommon', art:'☄️', hue:['#3d2b7a','#1a123d'], dmg:10, aoe:true, weak:1, up:{dmg:13} },
  vinewhip: { name:'Vine Whip', cost:0, type:'attack', rarity:'uncommon', art:'🌀', hue:['#2e6b5c','#12302a'], dmg:4, petals:1, up:{dmg:6} },
  // ---- common / uncommon skills ----
  moonshade:{ name:'Moonshade', cost:1, type:'skill', rarity:'common', art:'🌚', hue:['#2b2b5c','#12122e'], block:8, up:{block:11} },
  dew:      { name:'Dew Gather', cost:1, type:'skill', rarity:'common', art:'💧', hue:['#1d4d6b','#0c2433'], draw:2, up:{draw:3} },
  fertilize:{ name:'Fertilize', cost:0, type:'skill', rarity:'common', art:'✨', hue:['#6b5c14','#332b08'], energy:1, draw:1, exhaust:true, up:{draw:2} },
  tanglevine:{ name:'Tangle Vine', cost:1, type:'skill', rarity:'common', art:'🪢', hue:['#2e5c34','#122b18'], weak:2, vuln:1, up:{weak:3, vuln:2} },
  barkskin: { name:'Barkskin', cost:1, type:'skill', rarity:'uncommon', art:'🛡️', hue:['#5c451d','#2b200c'], block:6, thorns:3, up:{block:9, thorns:4} },
  moonwell: { name:'Moonwell', cost:1, type:'skill', rarity:'uncommon', art:'⛲', hue:['#1d5c6b','#0c2b33'], heal:6, exhaust:true, up:{heal:9} },
  nightbloom:{ name:'Night Bloom', cost:1, type:'skill', rarity:'uncommon', art:'🪷', hue:['#6b2b5c','#2e1230'], petals:4, up:{petals:6} },
  secondwind:{ name:'Second Spring', cost:1, type:'skill', rarity:'uncommon', art:'🍀', hue:['#2e7a4d','#12331e'], block:4, draw:2, up:{block:7} },
  compost:  { name:'Compost', cost:0, type:'skill', rarity:'uncommon', art:'♻️', hue:['#4d5c2e','#202b12'], energy:2, exhaust:true, selfDmg:3, up:{selfDmg:0} },
  stargaze: { name:'Stargaze', cost:2, type:'skill', rarity:'uncommon', art:'🔭', hue:['#2b2b6b','#121233'], draw:3, petals:2, up:{cost:1} },
  // ---- powers ----
  perennial:{ name:'Perennial', cost:1, type:'power', rarity:'uncommon', art:'🌻', hue:['#8a6b14','#3d3008'], power:'perennial', up:{cost:0},
              text:'At the start of your turn, gain <b>1</b> Petal.' },
  moonarmor:{ name:'Moonlit Armor', cost:1, type:'power', rarity:'uncommon', art:'🌕', hue:['#5c5c2e','#2b2b12'], power:'moonarmor', up:{cost:0},
              text:'At the start of your turn, gain <b>3</b> Block.' },
  thorncrown:{ name:'Thorn Crown', cost:1, type:'power', rarity:'uncommon', art:'👑', hue:['#6b2e3d','#2e121a'], power:'thorncrown', up:{cost:0},
              text:'Gain <b>3</b> Thorns. Attackers take 3 damage.' },
  deeproots:{ name:'Deep Roots', cost:2, type:'power', rarity:'uncommon', art:'🌳', hue:['#2e5c2e','#122b12'], power:'deeproots', up:{cost:1},
              text:'Gain <b>2</b> Strength. Attacks deal +2 damage.' },
  bloomheart:{ name:'Blooming Heart', cost:1, type:'power', rarity:'rare', art:'💗', hue:['#8a2b4d','#3d1224'], power:'bloomheart', up:{cost:0},
              text:'Your <b>Blooms</b> deal +6 damage and heal +4 more.' },
  lunar:    { name:'Lunar Attunement', cost:1, type:'power', rarity:'rare', art:'🔮', hue:['#4d2b8a','#20123d'], power:'lunar', up:{cost:0},
              text:'Moon phase bonuses are <b>doubled</b> for you.' },
  // ---- rares ----
  eclipse:  { name:'Eclipse', cost:3, type:'attack', rarity:'rare', art:'🌑', hue:['#1a1a33','#08081a'], dmg:20, vuln:2, up:{dmg:26} },
  thousand: { name:'Thousand Petals', cost:1, type:'attack', rarity:'rare', art:'🎆', hue:['#8a2b6b','#3d1230'], special:'dmgPerPetal', up:{special:'dmgPerPetalUp'},
              text:'Deal <b>3</b> damage for each Petal you have.' },
  dawn:     { name:'Garden of Dawn', cost:2, type:'skill', rarity:'rare', art:'🌅', hue:['#8a4d14','#3d2008'], heal:10, draw:3, exhaust:true, up:{heal:14} },
  supernova:{ name:'Supernova Bloom', cost:2, type:'attack', rarity:'rare', art:'💥', hue:['#8a3d14','#3d1a08'], dmg:12, aoe:true, petals:5, up:{dmg:16} },
  bulwark:  { name:'Bulwark Bash', cost:1, type:'attack', rarity:'rare', art:'🧱', hue:['#5c5c5c','#2b2b2b'], special:'dmgEqBlock', up:{special:'dmgEqBlockUp'},
              text:'Deal damage equal to your <b>Block</b>.' },
  curse:    { name:'Wilt', cost:0, type:'skill', rarity:'curse', art:'🥀', hue:['#3d3d3d','#1a1a1a'], unplayable:true,
              text:'Unplayable. A withered curse clogs your hand.' },
};
export const REWARD_POOL = Object.keys(CARDS).filter(id =>
  ['common','uncommon','rare'].includes(CARDS[id].rarity));

// Enemy move kinds: attack / defend / buff / debuff / summon / heal.
export const ENEMIES = {
  imp:      { name:'Bramble Imp', kind:'imp', hp:[28,34], moves:[
    {k:'attack',dmg:7,w:3},{k:'attack',dmg:4,hits:2,w:2},{k:'debuff',weak:1,w:1}] },
  moth:     { name:'Gloam Moth', kind:'moth', hp:[24,30], moves:[
    {k:'attack',dmg:6,w:3},{k:'debuff',frail:1,w:2},{k:'buff',str:2,w:1}] },
  toadstool:{ name:'Grump Toadstool', kind:'shroom', hp:[36,44], moves:[
    {k:'attack',dmg:9,w:3},{k:'defend',block:10,w:2},{k:'attack',dmg:6,poison:2,w:1}] },
  scarecrow:{ name:'Old Scarecrow', kind:'scare', hp:[42,50], moves:[
    {k:'attack',dmg:11,w:3},{k:'debuff',weak:2,w:1},{k:'buff',str:3,w:1}] },
  wolf:     { name:'Shade Wolf', kind:'wolf', hp:[34,42], moves:[
    {k:'attack',dmg:5,hits:2,w:3},{k:'attack',dmg:13,w:2},{k:'buff',str:2,w:1}] },
  golem:    { name:'Stone Gardener', kind:'golem', hp:[58,68], moves:[
    {k:'attack',dmg:14,w:3},{k:'defend',block:16,w:2},{k:'attack',dmg:8,hits:2,w:1}] },
  sprite:   { name:'Mirror Sprite', kind:'sprite', hp:[30,36], moves:[
    {k:'attack',dmg:8,w:2},{k:'debuff',vuln:2,w:2},{k:'defend',block:8,w:1},{k:'buff',str:2,w:1}] },
  bee:      { name:'Thorn Hornet', kind:'bee', hp:[26,32], moves:[
    {k:'attack',dmg:4,hits:3,w:2},{k:'attack',dmg:9,poison:2,w:2}] },
  knight:   { name:'Thorn Knight', kind:'knight', hp:[86,96], elite:true, moves:[
    {k:'attack',dmg:12,w:3},{k:'attack',dmg:6,hits:2,w:2},{k:'defend',block:14,buffStr:2,w:1},{k:'debuff',weak:2,w:1}] },
  matron:   { name:'Gloam Matron', kind:'matron', hp:[78,88], elite:true, moves:[
    {k:'attack',dmg:10,w:2},{k:'summon',w:1,maxSummons:2},{k:'debuff',frail:2,w:1},{k:'attack',dmg:7,hits:2,w:2}] },
  boss:     { name:'The Night Gardener', kind:'boss', hp:[185,185], boss:true, moves:[
    {k:'attack',dmg:14,w:3},{k:'attack',dmg:7,hits:3,w:2},{k:'debuff',weak:2,w:1},
    {k:'defend',block:20,buffStr:2,w:1},{k:'summon',w:1,maxSummons:2}] },
};
export const RELICS = {
  wateringcan:{ name:'Silver Watering Can', icon:'🫗', desc:'Heal 6 HP after every battle.' },
  moonstone:  { name:'Moonstone', icon:'💎', desc:'Start each battle with 3 Petals.' },
  sunseed:    { name:'Sun Seed', icon:'🌰', desc:'Start each battle with +1 Energy on turn 1.' },
  thornring:  { name:'Thorn Ring', icon:'💍', desc:'Start each battle with 2 Thorns.' },
  oldgloves:  { name:'Old Gardening Gloves', icon:'🧤', desc:'Draw 1 extra card on turn 1 of each battle.' },
  beehive:    { name:'Pocket Beehive', icon:'🐝', desc:'At the start of your turn, deal 2 damage to a random enemy.' },
  starlantern:{ name:'Star Lantern', icon:'🏮', desc:'Card rewards offer 4 choices instead of 3.' },
  ironbark:   { name:'Ironbark Charm', icon:'🪵', desc:'Start each battle with 8 Block.' },
  goldleaf:   { name:'Gold Leaf', icon:'🍂', desc:'Gain 25% more gold from battles.' },
  dawnbell:   { name:'Dawn Bell', icon:'🔔', desc:'Blooms trigger at 4 Petals instead of 5.' },
  vial:       { name:'Bottomless Vial', icon:'🧪', desc:'Gain a random potion after every elite battle. +1 potion slot.' },
  heartroot:  { name:'Heartroot', icon:'❤️', desc:'+12 Max HP. Heal 12 now.' },
};
export const POTIONS = {
  ember:  { name:'Ember Draught', icon:'🔥', desc:'Deal 14 damage to an enemy.', targeted:true },
  stoneskin:{ name:'Stoneskin Tonic', icon:'🪨', desc:'Gain 14 Block.' },
  starlight:{ name:'Starlight Phial', icon:'⭐', desc:'Gain 2 Energy.' },
  moonmilk:{ name:'Moonmilk', icon:'🥛', desc:'Heal 12 HP.' },
  petalburst:{ name:'Petal Burst', icon:'🌸', desc:'Gain 5 Petals (trigger a Bloom!).' },
  swift:  { name:'Swiftdew', icon:'💨', desc:'Draw 3 cards.' },
};
export const EVENTS = [
  { id:'fountain', icon:'⛲', title:'The Moonlit Fountain',
    body:'Silver water bubbles under a stone crescent. It smells of rain and old wishes.',
    choices:[
      { label:'Drink deeply', desc:'Heal <b>18 HP</b>.', fx:'heal18' },
      { label:'Toss in 40 gold', desc:'The fountain gifts you a <b>relic</b>.', fx:'fountainRelic', needGold:40 },
      { label:'Bottle the water', desc:'Gain a random <b>potion</b>.', fx:'potion' } ] },
  { id:'shrine', icon:'🗿', title:'Shrine of the First Gardener',
    body:'A mossy statue holds out two hands: one open, one clenched around something sharp.',
    choices:[
      { label:'Take the sharp gift', desc:'Lose <b>7 HP</b>, gain a <b>rare card</b>.', fx:'shrineRare' },
      { label:'Pray', desc:'<b>Upgrade</b> a random card in your deck.', fx:'upgradeRandom' },
      { label:'Leave an offering', desc:'Remove a card from your deck.', fx:'removeCard' } ] },
  { id:'fox', icon:'🦊', title:'The Lantern Fox',
    body:'A fox with a lantern tail circles you, grinning. "Trade?" it asks, in perfect grammar.',
    choices:[
      { label:'Trade 60 gold', desc:'Gain a <b>relic</b> from its satchel.', fx:'foxRelic', needGold:60 },
      { label:'Trade a card', desc:'Lose a random card, gain <b>90 gold</b>.', fx:'foxGold' },
      { label:'Scratch its ears', desc:'It purrs. Heal <b>8 HP</b>.', fx:'heal8' } ] },
  { id:'greenhouse', icon:'🏚️', title:'The Abandoned Greenhouse',
    body:'Glass panes, wild roses, and something glinting in the compost heap. Something also rustles.',
    choices:[
      { label:'Dig in the compost', desc:'Gain <b>70 gold</b>, but add a <b>Wilt</b> curse to your deck.', fx:'compostGold' },
      { label:'Pick the wild roses', desc:'Gain <b>2 potions</b>.', fx:'twoPotions' },
      { label:'Rest among the ferns', desc:'Heal <b>12 HP</b>.', fx:'heal12' } ] },
];
export const MOON_PHASES = [
  { name:'🌑 New Moon', desc:'Skills gain +2 Block', key:'new' },
  { name:'🌒 Crescent Moon', desc:'Draw +1 card this turn', key:'crescent' },
  { name:'🌕 Full Moon', desc:'Attacks deal +2 damage', key:'full' },
  { name:'🌘 Waning Moon', desc:'Gain +1 Petal when you play a card', key:'waning' },
];
