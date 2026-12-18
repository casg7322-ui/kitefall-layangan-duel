// Five named kite masters on the rooftop ladder, each with a readable habit.
export const RIVALS = [
  { id:'bimo', name:'BIMO', title:'the Rooftop Kid', life:16, habit:'spread',
    habitText:'Spreads thin: one kite per lane, saves his best.',
    quote:'My kite has never touched a roof. Today neither will yours!',
    skin:'#c98a5a', shirt:'#ffb703', hat:'#0e9bb5', hair:'#2b2118', fav:'gale', skill:0.55 },
  { id:'sari', name:'SARI', title:'the Market Hawk', life:19, habit:'counter',
    habitText:'Reads your last suit and counters it next round.',
    quote:'I watch hands, not kites. Yours already told me everything.',
    skin:'#a96b3f', shirt:'#f2603c', hat:'#8a4fd3', hair:'#191410', fav:'ember', skill:0.68 },
  { id:'dewa', name:'DEWA', title:'the Rain Reader', life:22, habit:'stack',
    habitText:'Stacks one lane hard and dares you to match it.',
    quote:'The rain decides. I merely hold the string.',
    skin:'#8a5a34', shirt:'#2f6fd6', hat:'#ffd23f', hair:'#101010', fav:'rain', skill:0.78 },
  { id:'ratna', name:'RATNA', title:'the Glass Dancer', life:25, habit:'bluff',
    habitText:'Bluffs: heavy feint in one lane, real cut in another.',
    quote:'Pretty kites cut deepest, darling. Watch the sparkle.',
    skin:'#d9a06b', shirt:'#8a4fd3', hat:'#f2603c', hair:'#3a2314', fav:'glass', skill:0.88 },
  { id:'aji', name:'AJI SAKA', title:'the Sky Champion', life:29, habit:'champion',
    habitText:'Counters, stacks and bluffs. No string wasted.',
    quote:'Five rooftops. One sky. Come and take it from me.',
    skin:'#b57a48', shirt:'#0e9bb5', hat:'#f2603c', hair:'#241a12', fav:'gale', skill:1.0 },
];
export function rivalAt(index){ return RIVALS[Math.min(index, RIVALS.length-1)]; }
