/* 小猫插画：日历贴纸（含节日装扮）、节日底纹图标、小国旗、整只小猫场景 */
(function(root){
const FUR = '#ffcf8a', STRIPE = '#f0a050', INK = '#2b2622';
// 40×40 的猫脸，缩小一点给帽子留位置
const face = `<g transform="translate(3 5) scale(.85)">
<path d="M8 17L8.5 4L18 11Z" fill="${FUR}"/><path d="M10 14L10.4 7.5L15.5 11.3Z" fill="#ffb3a7"/>
<path d="M32 17L31.5 4L22 11Z" fill="${FUR}"/><path d="M30 14L29.6 7.5L24.5 11.3Z" fill="#ffb3a7"/>
<ellipse cx="20" cy="23" rx="15.5" ry="13.5" fill="${FUR}"/>
<path d="M20 10.5v4M15.8 11.5l1 3M24.2 11.5l-1 3" stroke="${STRIPE}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M12.5 22q2.5-3 5 0M22.5 22q2.5-3 5 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<ellipse cx="11" cy="27" rx="2.6" ry="1.6" fill="#ff8f7a" opacity=".65"/><ellipse cx="29" cy="27" rx="2.6" ry="1.6" fill="#ff8f7a" opacity=".65"/>
<path d="M18.9 25.3h2.2l-1.1 1.3z" fill="#ff7f8a"/>
<path d="M20 26.6q-1.4 2-2.9.9M20 26.6q1.4 2 2.9.9" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
<path d="M2 24l6.5 1M2.5 28.5l6-1.3M38 24l-6.5 1M37.5 28.5l-6-1.3" stroke="#c98a4a" stroke-width=".9" stroke-linecap="round"/></g>`;
const star = (x, y, r, c) => `<path d="M${x} ${y - r}l${r * .29} ${r * .6} ${r * .66} .1-${r * .48} ${r * .46} ${r * .12} ${r * .66}-${r * .59}-${r * .31}-${r * .59} ${r * .31} ${r * .12}-${r * .66}-${r * .48}-${r * .46} ${r * .66}-.1z" fill="${c}"/>`;
const COS = {
  none: ['', ''],
  santa: ['', `<path d="M8.5 15Q13 3 24 3.5Q31 4.5 33.5 10L31.5 15Z" fill="#e53935"/><rect x="6.5" y="13" width="27" height="5" rx="2.5" fill="#fff"/><circle cx="33.5" cy="10" r="3" fill="#fff"/>`],
  moon: [`<circle cx="30" cy="11" r="10" fill="#ffe27a"/><circle cx="26" cy="8" r="1.8" fill="#f5cf55"/><circle cx="33" cy="14" r="2.4" fill="#f5cf55"/><circle cx="34" cy="6.5" r="1.2" fill="#f5cf55"/>`, `<circle cx="7" cy="33" r="4.6" fill="#d9903d"/><circle cx="7" cy="33" r="3" fill="none" stroke="#b8732a" stroke-width=".8"/>`],
  cny: ['', `<path d="M5 9.5l5 2.5-5 2.5zM15 9.5l-5 2.5 5 2.5z" fill="#e53935"/><circle cx="10" cy="12" r="1.8" fill="#ffc83d"/><rect x="31.5" y="22" width="4.5" height="11" rx="1.2" fill="#e53935"/><rect x="31.5" y="24.5" width="4.5" height="1.2" fill="#ffc83d"/><rect x="31.5" y="29" width="4.5" height="1.2" fill="#ffc83d"/><path d="M33.7 22q.8-3 3-4" stroke="#7a4a20" stroke-width=".9" fill="none"/>${star(37.5, 17.5, 2.3, '#ffc83d')}`],
  bunny: [`<ellipse cx="14" cy="6.5" rx="3.4" ry="8" fill="#fff" stroke="#f3c6cf" transform="rotate(-12 14 6.5)"/><ellipse cx="14" cy="7" rx="1.5" ry="5.5" fill="#f8c8d4" transform="rotate(-12 14 7)"/><ellipse cx="26" cy="6.5" rx="3.4" ry="8" fill="#fff" stroke="#f3c6cf" transform="rotate(12 26 6.5)"/><ellipse cx="26" cy="7" rx="1.5" ry="5.5" fill="#f8c8d4" transform="rotate(12 26 7)"/>`, `<path d="M9 14Q20 8.5 31 14" stroke="#f3a6b8" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  party: ['', `<path d="M15.5 13.5L21.5 0.8L26.5 13.5Z" fill="#2448c4"/><path d="M17.6 9l6.6-.3M19.4 5.2l3.9-.2" stroke="#ffc83d" stroke-width="1.3"/><circle cx="21.5" cy="1.3" r="2" fill="#ffc83d"/><rect x="4" y="6" width="2" height="3.5" rx=".5" fill="#ff5a36" transform="rotate(-25 5 8)"/><rect x="33" y="4" width="2" height="3.5" rx=".5" fill="#2bb673" transform="rotate(30 34 6)"/><circle cx="36" cy="13" r="1" fill="#ff5a36"/><circle cx="7" cy="2.5" r="1" fill="#ffc83d"/>`],
  tyrol: ['', `<ellipse cx="20" cy="13.2" rx="13.5" ry="3" fill="#2e6b3f"/><path d="M12 13.2Q12.6 4 20 4Q27.4 4 28 13.2Z" fill="#3f8a55"/><rect x="12.4" y="10" width="15.2" height="2.4" fill="#8a5a2b"/><path d="M26.5 10.5Q33 2 31.5 .5Q28.5 4.5 25.5 10Z" fill="#fff" stroke="#c9c9c9" stroke-width=".5"/>`],
  dragon: ['', `<path d="M7 16.5Q20 9.5 33 16.5" stroke="#e53935" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M9 15.3Q20 9.6 31 15.3" stroke="#ffc83d" stroke-width=".9" fill="none"/><path d="M7.5 16.5l-5.5-1.5M7.5 16.8l-4.5 3.4" stroke="#e53935" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="12.4" r="1.6" fill="#ffc83d"/>`],
  heart: ['', `<path d="M33 15c-5-3.2-5-7.2-2.2-7.6 1.1-.1 1.8.7 2.2 1.4.4-.7 1.1-1.5 2.2-1.4 2.8.4 2.8 4.4-2.2 7.6Z" fill="#ff5c8a"/><path d="M6 10.5c-3.4-2.2-3.4-4.9-1.5-5.2.8-.1 1.2.5 1.5 1 .3-.5.7-1.1 1.5-1 1.9.3 1.9 3-1.5 5.2Z" fill="#ff9ab6"/>`],
  lantern: ['', `<path d="M34 9v4" stroke="#8a5a2b" stroke-width=".9"/><rect x="31.5" y="12.5" width="5" height="1.6" rx=".5" fill="#ffc83d"/><ellipse cx="34" cy="19" rx="4.6" ry="5.2" fill="#e53935"/><path d="M34 14v10M31.2 15.3q-1 3.7 0 7.4M36.8 15.3q1 3.7 0 7.4" stroke="#b71c1c" stroke-width=".6" fill="none"/><rect x="31.5" y="23.8" width="5" height="1.6" rx=".5" fill="#ffc83d"/><path d="M34 25.4v3.6" stroke="#ffc83d" stroke-width="1"/>`],
  scarfcn: ['', `<path d="M8.5 32.5Q20 38 31.5 32.5L32 36Q20 41.5 8 36Z" fill="#e53935"/><path d="M25.5 36l1.6 4h3.4l-1.9-4.6Z" fill="#c62828"/>${star(13, 35.3, 1.3, '#ffc83d')}`],
  scarfde: ['', `<path d="M8.5 32Q20 37.5 31.5 32L31.7 33.3Q20 38.8 8.3 33.3Z" fill="#222"/><path d="M8.3 33.3Q20 38.8 31.7 33.3L31.9 34.7Q20 40.2 8.1 34.7Z" fill="#dd2c2c"/><path d="M8.1 34.7Q20 40.2 31.9 34.7L32 36Q20 41.5 8 36Z" fill="#ffcc00"/><path d="M25.8 37l1.3 3h3l-1.6-3.6Z" fill="#dd2c2c"/>`],
  flower: ['', `<g transform="translate(9.5 11.5)"><circle cx="0" cy="-3" r="2.4" fill="#ff8fb5"/><circle cx="2.9" cy="-.9" r="2.4" fill="#ff8fb5"/><circle cx="1.8" cy="2.4" r="2.4" fill="#ff8fb5"/><circle cx="-1.8" cy="2.4" r="2.4" fill="#ff8fb5"/><circle cx="-2.9" cy="-.9" r="2.4" fill="#ff8fb5"/><circle r="1.7" fill="#ffd23f"/></g>`],
  sunhat: ['', `<ellipse cx="20" cy="13.5" rx="15.5" ry="3.6" fill="#e9c46a"/><path d="M12 13.5Q12.6 5 20 5Q27.4 5 28 13.5Z" fill="#f4d58d"/><rect x="12.3" y="10.6" width="15.4" height="2.3" fill="#ff5a36"/>`],
  wreath: ['', `<path d="M8 16Q20 6 32 16" stroke="#6fbf6f" stroke-width="2.2" fill="none" stroke-linecap="round"/><g fill="#8fd18f"><ellipse cx="10" cy="13.4" rx="2.2" ry="1.1" transform="rotate(-40 10 13.4)"/><ellipse cx="14.5" cy="10.6" rx="2.2" ry="1.1" transform="rotate(-20 14.5 10.6)"/><ellipse cx="20" cy="9.6" rx="2.2" ry="1.1"/><ellipse cx="25.5" cy="10.6" rx="2.2" ry="1.1" transform="rotate(20 25.5 10.6)"/><ellipse cx="30" cy="13.4" rx="2.2" ry="1.1" transform="rotate(40 30 13.4)"/></g>`],
};
const ICON = {
  tree: `<path d="M20 4L30.5 16H25.5L33.5 28H24V34H16V28H6.5L14.5 16H9.5Z" fill="#2e8b57"/><rect x="17" y="28" width="6" height="6" fill="#8a5a2b"/>${star(20, 3.6, 3.4, '#ffc83d')}<circle cx="15" cy="23" r="1.6" fill="#e53935"/><circle cx="25" cy="20" r="1.6" fill="#ffc83d"/><circle cx="22" cy="26" r="1.6" fill="#2448c4"/>`,
  firecracker: `<rect x="10" y="13" width="8" height="21" rx="2" fill="#e53935"/><rect x="21" y="9" width="8" height="21" rx="2" fill="#e53935"/><rect x="10" y="17" width="8" height="2" fill="#ffc83d"/><rect x="10" y="28" width="8" height="2" fill="#ffc83d"/><rect x="21" y="13" width="8" height="2" fill="#ffc83d"/><rect x="21" y="24" width="8" height="2" fill="#ffc83d"/><path d="M14 13q1-5 5-6M25 9q1-4 4-5" stroke="#7a4a20" stroke-width="1.2" fill="none"/>${star(30, 3.5, 3, '#ffc83d')}`,
  lantern: `<path d="M20 2v5" stroke="#8a5a2b" stroke-width="1.2"/><rect x="14" y="7" width="12" height="3" rx="1" fill="#ffc83d"/><ellipse cx="20" cy="19.5" rx="13" ry="10.5" fill="#e53935"/><path d="M20 9v21M13 10.5q-3 9 0 18M27 10.5q3 9 0 18" stroke="#b71c1c" stroke-width="1" fill="none"/><rect x="14" y="29" width="12" height="3" rx="1" fill="#ffc83d"/><path d="M20 32v6M18 33v4M22 33v4" stroke="#ffc83d" stroke-width="1.2"/>`,
  zongzi: `<path d="M7 31L20 7L33 31Z" fill="#4caf50"/><path d="M20 7L16 31M20 7L26 31" stroke="#2e7d32" stroke-width="1"/><path d="M9.5 26.5h21" stroke="#a0522d" stroke-width="2.4"/>`,
  heart: `<path d="M20 34C5 24.5 5 11.5 13.5 10.5c3.3-.3 5.3 2 6.5 4.2 1.2-2.2 3.2-4.5 6.5-4.2C35 11.5 35 24.5 20 34Z" fill="#ff7aa2"/>${star(33, 6, 2.6, '#ffc83d')}${star(7, 7, 2, '#ffc83d')}`,
  moon: `<circle cx="20" cy="19" r="14" fill="#ffd54f"/><circle cx="15" cy="15" r="2.6" fill="#f2c13d"/><circle cx="25" cy="23" r="3.4" fill="#f2c13d"/><circle cx="24" cy="12" r="1.6" fill="#f2c13d"/><path d="M6 33q3-4 7-2 3-4 8-1 4-2 6 2Z" fill="#fff"/>`,
  chrys: `<g transform="translate(20 20)" fill="#ffb300">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<ellipse cx="0" cy="-9" rx="2.6" ry="7" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#ff8f00"/></g>`,
  bowl: `<path d="M5 19H35Q34 33 20 34Q6 33 5 19Z" fill="#b5651d"/><ellipse cx="20" cy="19" rx="15" ry="3.6" fill="#e8c79a"/><circle cx="14" cy="18.6" r="1.2" fill="#8d2a2a"/><circle cx="20" cy="19.6" r="1.2" fill="#6d4c41"/><circle cx="25" cy="18.3" r="1.2" fill="#8d2a2a"/><path d="M14 13q-2-3 0-6M20 13q-2-3 0-6M26 13q-2-3 0-6" stroke="#bbb" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
  fireworks: `<g stroke-width="2" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<path d="M20 20l0 -11" stroke="${['#ff5a36', '#ffc83d', '#2448c4', '#2bb673'][i % 4]}" transform="rotate(${a} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="2.5" fill="#ffc83d"/>${star(7, 8, 2.4, '#ff5a36')}${star(33, 32, 2.4, '#2448c4')}`,
  willow: `<path d="M6 6Q20 2 34 8" stroke="#6d4c41" stroke-width="1.6" fill="none"/><g stroke="#66bb6a" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M10 5.5q-1 12 1 24"/><path d="M16 4.5q-1 13 1 27"/><path d="M22 4.6q-1 12 1 25"/><path d="M28 6q-1 10 1 21"/></g>`,
  flower: `<g transform="translate(20 17)"><circle cx="0" cy="-7" r="5.5" fill="#ff8fb5"/><circle cx="6.7" cy="-2.2" r="5.5" fill="#ff8fb5"/><circle cx="4.1" cy="5.7" r="5.5" fill="#ff8fb5"/><circle cx="-4.1" cy="5.7" r="5.5" fill="#ff8fb5"/><circle cx="-6.7" cy="-2.2" r="5.5" fill="#ff8fb5"/><circle r="4" fill="#ffd23f"/></g><path d="M20 26v11" stroke="#4caf50" stroke-width="2"/>`,
  egg: `<ellipse cx="20" cy="21" rx="11.5" ry="14.5" fill="#8ecbff"/><path d="M8.8 18l3.7-3 3.7 3 3.8-3 3.7 3 3.7-3 3.7 3" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="15" cy="27" r="1.6" fill="#ffc83d"/><circle cx="21" cy="29" r="1.6" fill="#ff7aa2"/><circle cx="26" cy="25.5" r="1.6" fill="#ffc83d"/>`,
  mask: `<path d="M5 15Q20 11 35 15Q35 26 26 26Q22 26 20 22Q18 26 14 26Q5 26 5 15Z" fill="#9c27b0"/><ellipse cx="13.5" cy="18.5" rx="3.4" ry="2.4" fill="#fff"/><ellipse cx="26.5" cy="18.5" rx="3.4" ry="2.4" fill="#fff"/><rect x="8" y="4" width="2.5" height="4.5" rx=".6" fill="#ffc83d" transform="rotate(-25 9 6)"/><rect x="30" y="31" width="2.5" height="4.5" rx=".6" fill="#2bb673" transform="rotate(25 31 33)"/><circle cx="31" cy="6" r="1.4" fill="#ff5a36"/>`,
  beer: `<rect x="9" y="12" width="17" height="22" rx="2.5" fill="#ffc83d"/><path d="M26 16h3.5a3.5 3.5 0 0 1 3.5 3.5v5a3.5 3.5 0 0 1-3.5 3.5H26" stroke="#e0a800" stroke-width="2.6" fill="none"/><path d="M8 13q0-6 5-5 2-4 6-2 4-3 7 1 3 1 1 6Z" fill="#fff"/><path d="M14 17v13M20 17v13" stroke="#f2b300" stroke-width="1.4"/>`,
  pretzel: `<path d="M20 31C8 31 5 16 13 12.5C20 9.5 23.5 21 20 31C16.5 21 20 9.5 27 12.5C35 16 32 31 20 31Z" stroke="#a0522d" stroke-width="4.2" fill="none" stroke-linejoin="round"/><g fill="#fff"><circle cx="11" cy="20" r=".9"/><circle cx="28" cy="18" r=".9"/><circle cx="20" cy="27" r=".9"/><circle cx="15" cy="14.5" r=".9"/></g>`,
  deheart: `<path d="M20 34C5 24.5 5 11.5 13.5 10.5c3.3-.3 5.3 2 6.5 4.2 1.2-2.2 3.2-4.5 6.5-4.2C35 11.5 35 24.5 20 34Z" fill="url(#gde)"/>`,
  cnheart: `<path d="M20 34C5 24.5 5 11.5 13.5 10.5c3.3-.3 5.3 2 6.5 4.2 1.2-2.2 3.2-4.5 6.5-4.2C35 11.5 35 24.5 20 34Z" fill="#e53935"/>${star(20, 18.5, 5.5, '#ffc83d')}`,
  boot: `<path d="M13 6H25V24Q33 24 34 30V34H11V24Z" fill="#e53935"/><rect x="11" y="4" width="16" height="6" rx="2" fill="#fff"/><circle cx="17" cy="19" r="1.5" fill="#ffc83d"/>${star(29, 15, 2.4, '#ffc83d')}`,
};
const FLAG = {
  de: `<rect width="15" height="3.34" fill="#222"/><rect y="3.33" width="15" height="3.34" fill="#dd2c2c"/><rect y="6.66" width="15" height="3.34" fill="#ffcc00"/>`,
  cn: `<rect width="15" height="10" fill="#de2910"/>${star(2.6, 2.6, 1.8, '#ffde00')}<circle cx="5.2" cy="1" r=".45" fill="#ffde00"/><circle cx="6" cy="2" r=".45" fill="#ffde00"/><circle cx="6" cy="3.3" r=".45" fill="#ffde00"/><circle cx="5.2" cy="4.3" r=".45" fill="#ffde00"/>`,
};
function defs(){
  let s = '<linearGradient id="gde" x1="0" y1="0" x2="0" y2="1"><stop offset=".33" stop-color="#222"/><stop offset=".33" stop-color="#dd2c2c"/><stop offset=".66" stop-color="#dd2c2c"/><stop offset=".66" stop-color="#ffcc00"/></linearGradient>';
  for(const [k, [b, f]] of Object.entries(COS)) s += `<symbol id="cat-${k}" viewBox="0 0 40 40">${b}${face}${f}</symbol>`;
  for(const [k, v] of Object.entries(ICON)) s += `<symbol id="hi-${k}" viewBox="0 0 40 40">${v}</symbol>`;
  for(const [k, v] of Object.entries(FLAG)) s += `<symbol id="fl-${k}" viewBox="0 0 15 10">${v}</symbol>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${s}</defs></svg>`;
}
// 独立的贴纸 SVG（不依赖 <use>，可画进总结图）
const sticker = (cos, icon) => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">${icon ? `<defs><linearGradient id="gde" x1="0" y1="0" x2="0" y2="1"><stop offset=".33" stop-color="#222"/><stop offset=".33" stop-color="#dd2c2c"/><stop offset=".66" stop-color="#dd2c2c"/><stop offset=".66" stop-color="#ffcc00"/></linearGradient></defs><g opacity=".3">${ICON[icon]}</g>` : ''}${(COS[cos] || COS.none)[0]}${face}${(COS[cos] || COS.none)[1]}</svg>`;

// 整只小猫（160×110 场景）：kind = cheer 加油 / ok 成功 / bad 鼓励
function mascot(kind){
  const happy = kind !== 'bad';
  const cat = `<path d="M100 93Q124 90 118 68Q116 61 110 64" stroke="${FUR}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M117 74l-5 1M118 81l-5-.5" stroke="${STRIPE}" stroke-width="2" stroke-linecap="round"/>
<path d="M58 97Q55 66 80 64Q105 66 102 97Z" fill="${FUR}"/><ellipse cx="80" cy="86" rx="12" ry="10" fill="#fff3e0"/>
<ellipse cx="69" cy="97" rx="7.5" ry="4.6" fill="${FUR}"/><ellipse cx="91" cy="97" rx="7.5" ry="4.6" fill="${FUR}"/><path d="M67 96v2.5M71 96v2.5M89 96v2.5M93 96v2.5" stroke="${STRIPE}" stroke-width="1" stroke-linecap="round"/>
<path d="M59 47L59 22L75 33Z" fill="${FUR}"/><path d="M62 42L62.5 28L71.5 34Z" fill="#ffb3a7"/><path d="M101 47L101 22L85 33Z" fill="${FUR}"/><path d="M98 42L97.5 28L88.5 34Z" fill="#ffb3a7"/>
<ellipse cx="80" cy="49" rx="25" ry="21" fill="${FUR}"/>
<path d="M57 40Q80 27 103 40" stroke="#ff5a36" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M58 40l-8-3M58 41l-7 4" stroke="#ff5a36" stroke-width="2.6" stroke-linecap="round"/>
<path d="M80 41v5M74.5 42l1.2 3.5M85.5 42l-1.2 3.5" stroke="${STRIPE}" stroke-width="2" stroke-linecap="round"/>
${happy ? `<path d="M67 51q4-4.5 8 0M85 51q4-4.5 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : `<ellipse cx="71" cy="51" rx="2.8" ry="3.4" fill="${INK}"/><ellipse cx="89" cy="51" rx="2.8" ry="3.4" fill="${INK}"/><circle cx="72" cy="49.8" r="1" fill="#fff"/><circle cx="90" cy="49.8" r="1" fill="#fff"/>`}
<ellipse cx="65" cy="57" rx="4" ry="2.4" fill="#ff8f7a" opacity=".6"/><ellipse cx="95" cy="57" rx="4" ry="2.4" fill="#ff8f7a" opacity=".6"/>
<path d="M78.4 55h3.2l-1.6 1.8z" fill="#ff7f8a"/>
${kind === 'ok' ? `<path d="M76 58.5Q80 64 84 58.5Z" fill="#c4453a"/>` : `<path d="M80 56.8q-2 2.8-4 1.2M80 56.8q2 2.8 4 1.2" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`}
<path d="M53 55l10 1.2M54 61l9-1.6M107 55l-10 1.2M106 61l-9-1.6" stroke="#c98a4a" stroke-width="1.1" stroke-linecap="round"/>`;
  const ground = '<path d="M0 98Q40 90 80 97T160 95V110H0Z" fill="#cfe9c8"/>';
  const sun = `<circle cx="138" cy="20" r="10" fill="#ffd23f"/><path d="M138 4v4M138 32v4M122 20h4M150 20h4M126.5 8.5l3 3M146.5 28.5l3 3M126.5 31.5l3-3M146.5 11.5l3-3" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round"/>`;
  const flag = '<path d="M140 95V60" stroke="#2b2622" stroke-width="2.4" stroke-linecap="round"/><path d="M141 61l15 6-15 6Z" fill="#ff5a36"/>';
  const heart = (x, y) => `<path d="M${x} ${y}c-3-5-10-2-7 3l7 6 7-6c3-5-4-8-7-3Z" fill="#ff5a36"/>`;
  const confetti = `<g><rect x="18" y="18" width="6" height="10" rx="1" fill="#ff5a36" transform="rotate(-20 21 23)"/><rect x="128" y="12" width="6" height="10" rx="1" fill="#2448c4" transform="rotate(25 131 17)"/><rect x="36" y="6" width="5" height="9" rx="1" fill="#ffd23f" transform="rotate(15 38 10)"/><rect x="146" y="44" width="5" height="9" rx="1" fill="#ff5a36" transform="rotate(-30 148 48)"/><rect x="10" y="52" width="5" height="9" rx="1" fill="#2448c4" transform="rotate(35 12 56)"/><circle cx="112" cy="10" r="3" fill="#ffd23f"/><circle cx="48" cy="24" r="2.5" fill="#ff5a36"/><circle cx="150" cy="72" r="2.5" fill="#ffd23f"/><circle cx="20" cy="80" r="2.5" fill="#2bb673"/></g>`;
  const medal = `<path d="M74 66l4 12M86 66l-4 12" stroke="#ff5a36" stroke-width="3.2"/><circle cx="80" cy="81" r="7" fill="#ffc83d" stroke="#e0a800" stroke-width="1.5"/>${star(80, 81, 3.6, '#fff')}`;
  const rainbow = `<g fill="none" stroke-width="6" opacity=".75"><path d="M10 98A70 70 0 0 1 150 98" stroke="#ff8f7a"/><path d="M18 98A62 62 0 0 1 142 98" stroke="#ffd23f"/><path d="M26 98A54 54 0 0 1 134 98" stroke="#8fd1a8"/><path d="M34 98A46 46 0 0 1 126 98" stroke="#86a2ff"/></g><g fill="#fff"><circle cx="16" cy="94" r="9"/><circle cx="26" cy="90" r="10"/><circle cx="36" cy="95" r="8"/><circle cx="128" cy="94" r="8"/><circle cx="138" cy="89" r="10"/><circle cx="150" cy="94" r="8"/></g>`;
  let body;
  if(kind === 'ok') body = confetti + ground + cat + medal + heart(118, 40);
  else if(kind === 'bad') body = rainbow + ground + cat + heart(126, 42);
  else body = sun + ground + flag + cat + heart(40, 40) + star(24, 66, 4, '#ffd23f');
  return `<svg class="turtle" viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}
root.ART = {defs, mascot, sticker, COS, ICON};
})(window);
