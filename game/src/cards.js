// KITEFALL card catalogue: 40 original kite cards, 4 suits, counter wheel.
// Gale shreds Ember, Ember boils Rain, Rain fogs Glass, Glass slices Gale.
export const SUITS = {
  gale:  { id:'gale',  name:'GALE',  icon:'🌀', color:'#0e9bb5', dark:'#076b7d', soft:'#d9f4f8', beats:'ember', preyLabel:'Ember' },
  ember: { id:'ember', name:'EMBER', icon:'🔥', color:'#f2603c', dark:'#b53a1e', soft:'#ffe3d9', beats:'rain',  preyLabel:'Rain' },
  rain:  { id:'rain',  name:'RAIN',  icon:'💧', color:'#2f6fd6', dark:'#1d4c99', soft:'#ddeaff', beats:'glass', preyLabel:'Glass' },
  glass: { id:'glass', name:'GLASS', icon:'◆',  color:'#8a4fd3', dark:'#5f2f99', soft:'#efe2ff', beats:'gale',  preyLabel:'Gale' },
};
export const SUIT_ORDER = ['gale','ember','rain','glass'];
export function suitBeats(a,b){ return SUITS[a] && SUITS[a].beats===b; }
export function counterSuit(suit){ return SUIT_ORDER.find(s=>SUITS[s].beats===suit); }

// effect: glimpse reveal a rival card · mend heal on lane win · strike direct cut
// gust +2 lane power · anchor cap lane loss at 2 · mirror copy best foe value bonus
const NAMES = {
  gale:['Pipit Kecil','Daun Pisang','Sapu Lidi','Kincir Bambu','Elang Sawah','Badai Pasar','Sayap Garuda','Topan Kecil','Raja Angin','Naga Langit'],
  ember:['Bara Dapur','Cabai Rawit','Sate Arang','Mercon Banting','Lava Merapi','Api Unggun','Banteng Merah','Kawah Ijen','Surya Pagi','Garuda Api'],
  rain:['Gerimis Pagi','Payung Daun','Kodok Sawah','Sungai Kecil','Hujan Pasar','Perahu Kertas','Air Terjun','Danau Toba','Badai Musim','Naga Air'],
  glass:['Kaca Pecah','Cermin Pasar','Kristal Garam','Beling Tajam','Intan Kecil','Prisma Senja','Menara Kaca','Bintang Jatuh','Ratu Beling','Mahkota Kaca'],
};
const EFFECTS = ['none','glimpse','gust','mend','none','strike','anchor','gust','mirror','strike'];
const EFFECT_TEXT = {
  none:'Clean flyer. No trick — pure pull.',
  glimpse:'GLIMPSE: reveal a face-down rival kite.',
  gust:'GUST: +2 power in its lane.',
  mend:'MEND: heal 2 if you win its lane.',
  strike:'STRIKE: cut rival string for 1.',
  anchor:'ANCHOR: this lane can lose by at most 2.',
  mirror:'MIRROR: +half the best rival kite here.',
};
export const CARDS = [];
for (const suit of SUIT_ORDER){
  NAMES[suit].forEach((name,i)=>{
    const value = i+1;                       // 1..10
    const effect = EFFECTS[i];
    CARDS.push({
      id:`${suit}-${value}`, suit, name, value,
      cost: value<=3?1:value<=6?2:value<=8?3:4,
      effect, text:EFFECT_TEXT[effect],
      rarity: value>=9?'LEGEND':value>=7?'RARE':value>=4?'FINE':'COMMON',
    });
  });
}
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c=>[c.id,c]));
export function cardLabel(c){ return `${c.name} ${c.value}`; }

// Boons drafted 1-of-3 between duels.
export const BOONS = [
  { id:'longstring', icon:'🧵', name:'Longer String', text:'+5 max LIFE and heal 5 now.' },
  { id:'taut',       icon:'🎯', name:'Taut Hands',    text:'+1 TENSION every round.' },
  { id:'razor',      icon:'✂️', name:'Razor Glass',   text:'Counter bonus +3 instead of +2.' },
  { id:'tailwind',   icon:'🌬️', name:'Tailwind Charm',text:'Weather match +2 instead of +1.' },
  { id:'spool',      icon:'🪀', name:'Spare Spool',   text:'Draw +1 card each round.' },
  { id:'patch',      icon:'🩹', name:'Patch Kit',     text:'Heal 8 LIFE now.' },
  { id:'legend',     icon:'👑', name:'Champion Kite', text:'Add a random LEGEND kite to your deck.' },
  { id:'steady',     icon:'⚓', name:'Steady Wrist',  text:'You take at most 4 damage per lane.' },
];
export const LANES = [
  { id:0, name:'SEA BREEZE',    icon:'🌊', blurb:'salt wind off the bay' },
  { id:1, name:'ROOFTOP THERMAL',icon:'🏠', blurb:'hot air over the tiles' },
  { id:2, name:'STORM EDGE',    icon:'⛈️', blurb:'the dark rim of the sky' },
];
