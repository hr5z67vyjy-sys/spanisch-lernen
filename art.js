/* Grafik: Icons, Maskottchen, Landschaften, Karte */
(function(){
const A = window.A;
const P = {
speaker:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none"/>',
turtle:'<path d="M5 15c0-4 3-7 7-7s7 3 7 7H5z"/><path d="M19 13h2.5M6 15l-1 3M18 15l1 3M9 8.5 12 12l3-3.5" fill="none"/><circle cx="21.5" cy="12.5" r="1.2"/>',
close:'<path d="M6 6l12 12M18 6 6 18" fill="none"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
"heart-o":'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none"/>',
fire:'<path d="M12 21c-4 0-6.5-2.7-6.5-6 0-4 3.5-5.5 3.5-10 3 1.5 4.5 4 4.5 6 1-1 1.5-2 1.5-3.5 2 1.5 3.5 4.3 3.5 7.5 0 3.3-2.5 6-6.5 6z"/>',
star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
"star-o":'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="none"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5" fill="none"/>',
pin:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" fill="none"/><circle cx="12" cy="10" r="2.2"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none"/>',
send:'<path d="M4 12 20 4l-6 16-2.5-6.5z"/>',
bulb:'<path d="M9 17h6M10 20h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="none"/>',
target:'<circle cx="12" cy="12" r="8" fill="none"/><circle cx="12" cy="12" r="4" fill="none"/><circle cx="12" cy="12" r="1.3"/>',
gem:'<path d="M6 4h12l3 5-9 11L3 9z" fill="none"/><path d="M3 9h18M9 4l-1.5 5L12 20l4.5-11L15 4" fill="none"/>',
book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" fill="none"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" fill="none"/>',
crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
path:'<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" fill="none"/>',
sword:'<path d="M14.5 4H20v5.5L10 19.5 4.5 14z" fill="none"/><path d="M3 21l3-3M6 13l5 5" fill="none"/>',
flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none"/>',
plane:'<path d="M21 15.5v-2L13 9V4.5a1.5 1.5 0 0 0-3 0V9l-8 4.5v2l8-2.5V18l-2.5 1.5V21l4-1 4 1v-1.5L13 18v-5z"/>',
chat:'<path d="M4 5h16v11H9l-5 4z" fill="none"/>',
repeat:'<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" fill="none"/>',
bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" fill="none"/>',
map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="none"/><path d="M9 4v14M15 6v14" fill="none"/>',
home:'<path d="M3 11 12 4l9 7M5 9.5V20h5v-6h4v6h5V9.5" fill="none"/>',
user:'<circle cx="12" cy="8" r="4" fill="none"/><path d="M4 21a8 8 0 0 1 16 0" fill="none"/>',
chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/>',
play:'<path d="M7 4v16l13-8z"/>',
gear:'<circle cx="12" cy="12" r="3" fill="none"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" fill="none"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2" fill="none"/><path d="M3 10h18M8 3v4M16 3v4" fill="none"/>',
trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6" fill="none"/>',
globe:'<circle cx="12" cy="12" r="9" fill="none"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none"/>',
grad:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" fill="none"/>',
"chev":'<path d="M9 5l7 7-7 7" fill="none"/>',
"back":'<path d="M15 5l-7 7 7 7" fill="none"/>'
};
A.icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]||""}</svg>`;

const art = A.art = {};
/* Maskottchen: Lama „Lupe" */
art.mascot = (mood="happy", size=120) => { const mouth = mood==="sad" ? '<path d="M53 62q7-5 14 0" fill="none" stroke="#3b1f2b" stroke-width="2.5" stroke-linecap="round"/>' : mood==="think" ? '<path d="M54 61h12" stroke="#3b1f2b" stroke-width="2.5" stroke-linecap="round"/>' : '<path d="M52 58q8 8 16 0" fill="none" stroke="#3b1f2b" stroke-width="2.5" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="mascot ${mood}" aria-hidden="true">
  <ellipse cx="60" cy="112" rx="30" ry="5" fill="rgba(0,0,0,.12)"/>
  <path d="M36 70q-4 30 6 40h36q10-10 6-40z" fill="#fff4e6" stroke="#3b1f2b" stroke-width="2.5"/>
  <path d="M36 82h48v10H36z" fill="#e8336b"/><path d="M36 86h48" stroke="#ffc21a" stroke-width="3" stroke-dasharray="5 4"/><path d="M36 82h48M36 92h48" stroke="#13a89e" stroke-width="2"/>
  <path d="M42 38q-2-22 4-26 4 6 4 16M78 38q2-22-4-26-4 6-4 16" fill="#fff4e6" stroke="#3b1f2b" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M46 16q2 6 2 12M74 16q-2 6-2 12" stroke="#e8336b" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="60" cy="50" rx="22" ry="24" fill="#fff4e6" stroke="#3b1f2b" stroke-width="2.5"/>
  <path d="M42 34q6-8 18-8t18 8q-6-4-18-4t-18 4z" fill="#f7e2c8"/>
  <circle cx="51" cy="46" r="3.4" fill="#3b1f2b"/><circle cx="69" cy="46" r="3.4" fill="#3b1f2b"/><circle cx="52.2" cy="44.8" r="1.1" fill="#fff"/><circle cx="70.2" cy="44.8" r="1.1" fill="#fff"/>
  <ellipse cx="45" cy="55" rx="4" ry="2.5" fill="#ff9db8" opacity=".7"/><ellipse cx="75" cy="55" rx="4" ry="2.5" fill="#ff9db8" opacity=".7"/>
  <ellipse cx="60" cy="56" rx="6" ry="4" fill="#f1cfae"/>${mouth}
  ${mood==="think"?'<circle cx="92" cy="22" r="4" fill="#ffc21a"/><circle cx="100" cy="12" r="6" fill="#ffc21a"/>':""}</svg>`; };

const AV = {taxi:["#ffc21a","R"],hostel:["#e8336b","R"],market:["#6a3fb5","E"],waiter:["#3a7bd5","M"],backpacker:["#13a89e","C"],guide:["#2f8f4e","F"],local:["#ff7a1a","S"],doctor:["#0b7bbf","Q"],border:["#5b6577","M"],free:["#e8336b","L"]};
art.avatar = id => { const [c,l] = AV[id]||["#888","?"]; return `<span class="av" style="background:${c}">${l}</span>`; };

/* Landschaften je Land */
const SC = {
 pe:{sky:["#ffd9a8","#ff9a6b"],m:["#7d5a8c","#5b3f73","#2e6b4f"],extra:'<path d="M200 118l8-22 6 6 8-26 10 30 8-6 8 18z" fill="#24543d"/><path d="M150 132h30v-6h40v-6h40v6h30v6" fill="none" stroke="#c9a46a" stroke-width="3"/><path d="M168 126h16v-8h16v8h16" fill="#d8b77e"/>'},
 bo:{sky:["#bfe4ff","#7cc3f0"],m:["#b98a6a","#8a5f4a","#e8e3da"],extra:'<path d="M0 128h360v32H0z" fill="#f4f1ea"/><path d="M0 128h360" stroke="#fff" stroke-width="2"/><path d="M230 128l30-40 30 40z" fill="#9c6b54"/><path d="M230 128l30 30 30-30z" fill="#9c6b54" opacity=".25"/><path d="M252 96l8-8 8 8-4 3-4-3-4 3z" fill="#fff"/>'},
 cl:{sky:["#cfe8ff","#8ec5ff"],m:["#6d7f99","#4a5a72","#2f7d6d"],extra:'<path d="M150 120l10-50 6 4 6-34 8 34 8-26 8 30 6 42z" fill="#3c4658"/><path d="M160 70l6 4 6-34 8 34" fill="none" stroke="#fff" stroke-width="2"/><path d="M0 132h360v28H0z" fill="#3fb0c9"/>'},
 ar:{sky:["#ffe6c2","#ffb36b"],m:["#8b8fb5","#5c6190","#d8eef7"],extra:'<path d="M120 124l20-30 10 8 16-46 10 30 12-18 18 56z" fill="#4b4f7d"/><path d="M156 56l10 30 12-18" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M0 134q90-10 180 0t180 0v26H0z" fill="#a8dbe8"/>'},
 br:{sky:["#ffe0a8","#ff8f6b"],m:["#3f9f6b","#2c7d55","#1f5f43"],extra:'<path d="M210 132q10-70 40-70t20 70z" fill="#2b6e4c"/><path d="M150 132q6-30 22-30t14 30z" fill="#2b6e4c"/><path d="M172 104l78-38" stroke="#555" stroke-width="1"/><path d="M0 134h360v26H0z" fill="#2aa7c9"/><path d="M0 140q30-4 60 0t60 0 60 0 60 0 60 0 60 0" stroke="#fff" fill="none" opacity=".6"/>'}
};
art.scene = (c, h=150) => { const s = SC[c]||SC.pe; const id = "g"+c+Math.random().toString(36).slice(2,6);
  return `<svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" class="scene-svg" style="height:${h}px" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[0]}"/><stop offset="1" stop-color="${s.sky[1]}"/></linearGradient></defs>
  <rect width="360" height="160" fill="url(#${id})"/><circle cx="292" cy="40" r="18" fill="#fff6d6" opacity=".9"/>
  <path d="M0 110l50-46 40 30 50-52 60 56 40-34 60 40 60-30v86H0z" fill="${s.m[0]}"/>
  <path d="M0 124l70-34 50 26 70-40 60 40 50-24 60 30v38H0z" fill="${s.m[1]}"/>${s.extra}
  <path d="M0 150q90-14 180-4t180-6v20H0z" fill="${s.m[2]}"/></svg>`; };

/* Karte */
const K = Math.cos(22*Math.PI/180);
const proj = (lat, lon) => [Math.round((lon+82)*K*10), Math.round((13-lat)*10)];
const CITY = {"Lima":[-12.05,-77.04],"Arequipa":[-16.4,-71.54],"Cusco":[-13.53,-71.97],"Valle Sagrado":[-13.33,-72.08],"La Paz":[-16.5,-68.15],"Sucre":[-19.05,-65.26],"Potosí":[-19.58,-65.75],"Uyuni":[-20.46,-66.83],"Copacabana":[-16.17,-69.09],"Grenze Bolivien–Chile":[-22.9,-67.8],"Huaraz":[-9.53,-77.53],"Santiago":[-33.45,-70.67],"San Pedro de Atacama":[-22.91,-68.2],"El Chaltén":[-49.33,-72.89],"Buenos Aires":[-34.6,-58.38],"Mendoza":[-32.89,-68.84],"Valparaíso":[-33.05,-71.62],"überall":[-30,-64],"Rio de Janeiro":[-22.9,-43.2]};
art.cityXY = n => proj(...(CITY[n]||[-20,-65]));
art.map = (o={}) => { const M = window.SA_SVG; const cur = A.currentUnit();
  const paths = M.c.map(c => { const active = ["pe","bo","cl","ar","br"].includes(c.id); const un = active && A.countryUnlocked(c.id);
    return `<path d="${c.d}" class="cty ${active?"act":""} ${un?"un":""} ${cur.c===c.id?"cur":""}" data-c="${active?c.id:""}"><title>${A.esc(c.n)}</title></path>`; }).join("");
  const units = A.units.filter(u=>u.city!=="überall");
  const pts = units.map(u => ({u, xy: art.cityXY(u.city)}));
  const route = pts.filter(p=>p.u.id!=="u26").map(p=>p.xy.join(",")).join(" ");
  const dots = pts.map(p => { const st = A.S.bosses[p.u.id] ? "won" : A.unitUnlocked(p.u) ? "open" : "lock"; return `<g class="ucity ${st} ${p.u===cur?"now":""}" data-u="${p.u.id}" transform="translate(${p.xy[0]},${p.xy[1]})"><circle r="${p.u===cur?7:5}"/>${p.u===cur?'<circle r="12" class="pulse"/>':""}</g>`; }).join("");
  const labels = o.labels ? [["pe","Peru",-9,-75],["bo","Bolivien",-17,-64.5],["cl","Chile",-38,-71.8],["ar","Argentinien",-36,-64],["br","Brasilien",-10,-52]].map(([c,n,la,lo])=>{ const [x,y]=proj(la,lo); return `<text x="${x}" y="${y}" class="mlabel ${A.countryUnlocked(c)?"":"dim"}">${n}</text>`; }).join("") : "";
  return `<svg viewBox="${M.vb}" class="samap" role="img" aria-label="Karte von Südamerika mit deinen Lernstationen">${paths}${dots}${labels}</svg>`; };
})();
