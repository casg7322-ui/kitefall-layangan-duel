// Inline SVG art: kite-master portraits, kite glyphs, sky decorations. No assets.
import { SUITS } from './cards.js';

export function kiteSvg(suit, size=64){
  const c=SUITS[suit];
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 4 L88 42 L50 82 L12 42 Z" fill="${c.color}" stroke="${c.dark}" stroke-width="4"/>
    <path d="M50 4 L50 82 M12 42 L88 42" stroke="#ffffff" stroke-width="3" opacity=".75"/>
    <path d="M50 82 q-8 10 2 14" fill="none" stroke="${c.dark}" stroke-width="3"/>
    <circle cx="50" cy="42" r="9" fill="#fff7e0" stroke="${c.dark}" stroke-width="3"/>
  </svg>`;
}
export function portraitSvg(rival, size=72){
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <rect x="2" y="2" width="96" height="96" rx="18" fill="#bfe9f7"/>
    <circle cx="78" cy="20" r="11" fill="#ffd23f"/>
    <path d="M14 100 q6-34 36-34 q30 0 36 34 Z" fill="${rival.shirt}"/>
    <circle cx="50" cy="46" r="21" fill="${rival.skin}"/>
    <path d="M29 44 q2-24 21-24 q19 0 21 24 q-10-9-21-9 q-11 0-21 9Z" fill="${rival.hair}"/>
    <path d="M24 34 q26-16 52 0 l-4 8 q-22-10-44 0Z" fill="${rival.hat}"/>
    <circle cx="42" cy="48" r="2.8" fill="#241a12"/><circle cx="58" cy="48" r="2.8" fill="#241a12"/>
    <circle cx="34" cy="55" r="3.4" fill="#f2603c" opacity=".45"/><circle cx="66" cy="55" r="3.4" fill="#f2603c" opacity=".45"/>
    <path d="M42 59 q8 6 16 0" fill="none" stroke="#241a12" stroke-width="3" stroke-linecap="round"/>
    <path d="M74 66 L90 50 L84 76 L70 82Z" fill="${SUITS[rival.fav].color}" stroke="${SUITS[rival.fav].dark}" stroke-width="2"/>
  </svg>`;
}
export function heroKitesSvg(){
  return `<svg viewBox="0 0 560 210" class="hero-kites" aria-hidden="true">
    <circle cx="492" cy="42" r="30" fill="#ffd23f"/><circle cx="492" cy="42" r="42" fill="#ffd23f" opacity=".25"/>
    <g fill="#ffffff" opacity=".9"><ellipse cx="90" cy="46" rx="58" ry="18"/><ellipse cx="430" cy="86" rx="66" ry="20"/><ellipse cx="250" cy="30" rx="46" ry="14"/></g>
    ${[['gale',120,96,86],['ember',268,70,104],['rain',396,112,80],['glass',190,150,58]].map(([s,x,y,z])=>{
      const c=SUITS[s];
      return `<g transform="translate(${x-z/2},${y-z/2}) scale(${z/100})">
        <path d="M50 4 L88 42 L50 82 L12 42Z" fill="${c.color}" stroke="${c.dark}" stroke-width="4"/>
        <path d="M50 4 L50 82 M12 42 L88 42" stroke="#fff" stroke-width="3" opacity=".8"/>
        <circle cx="50" cy="42" r="9" fill="#fff7e0" stroke="${c.dark}" stroke-width="3"/>
        <path d="M50 82 q-14 18 0 30 q12 10 2 24" fill="none" stroke="${c.dark}" stroke-width="3"/></g>`;
    }).join('')}
    <path d="M0 210 L70 176 L150 196 L240 168 L340 194 L440 172 L560 198 L560 210Z" fill="#f2603c" opacity=".85"/>
    <path d="M0 210 L110 188 L260 204 L410 186 L560 206 L560 210Z" fill="#b53a1e"/>
  </svg>`;
}
export function cardBackSvg(size=54){
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 6 L86 42 L50 80 L14 42Z" fill="#17324a"/>
    <path d="M50 6 L50 80 M14 42 L86 42" stroke="#ffd23f" stroke-width="4"/>
    <circle cx="50" cy="42" r="8" fill="#ffd23f"/>
  </svg>`;
}
