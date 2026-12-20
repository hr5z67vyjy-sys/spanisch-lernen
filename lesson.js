/* Übungs-Engine: erzeugt Übungen aus Kursdaten und spielt Sitzungen ab */
(function(){
const A = window.A, esc = A.esc;
const PUN = /[¿¡?!.,;:"„“”«»()…]/g;
const toks = s => s.split("|")[0].split(/\s+/).map(w=>w.replace(PUN,"")).filter(Boolean);
const first = s => s.split("|")[0].trim();
const spk = (t, lang, cls="") => `<button class="spk ${cls}" data-say="${esc(first(t))}" data-lang="${lang||"es"}" aria-label="Anhören">${A.icon("speaker")}</button>`;
const slow = (t, lang) => `<button class="spk slow" data-say="${esc(first(t))}" data-lang="${lang||"es"}" data-slow="1" aria-label="Langsam anhören">${A.icon("turtle")}</button>`;
A.spk = spk;

/* Pools für Ablenker */
function unitPool(u){ const lang = A.lang(u); const near = A.units.filter(x => A.lang(x)===lang && Math.abs(x.ui-u.ui)<=2);
  const w = [], x = [], d = []; near.forEach(n => n.L.forEach(l => { w.push(...l.w); x.push(...l.x); l.d.forEach(line => line[0]==="B" && d.push(line)); })); return {w, x, d}; }
const pick = (arr, n, avoid=[]) => { const out = []; for (const v of A.shuffle(arr)) { if (out.length>=n) break; if (!avoid.includes(v) && !out.includes(v)) out.push(v); } return out; };
function mcWord(w, dir, u, card){ const own = u.L.flatMap(l=>l.w); const pool = own.length>=8 ? own : own.concat(unitPool(u).w); const lang = A.lang(u);
  if (dir === "de-es" ) { const opts = A.shuffle([w[0], ...pick(pool.map(p=>p[0]), 3, [w[0]]).filter(o=>o!==w[0])]).slice(0,4); if (!opts.includes(w[0])) opts[0]=w[0]; return {t:"mc", dir, q:w[1], a:w[0], opts:A.shuffle(opts), card, lang, skill:"vocab", es:w[0], de:w[1]}; }
  const opts = [w[1], ...pick(pool.map(p=>p[1]), 3, [w[1]])]; return {t:"mc", dir, q:w[0], a:w[1], opts:A.shuffle(opts), card, lang, skill: dir==="listen"?"listen":"vocab", es:w[0], de:w[1]}; }
function buildEx(x, dir, u){ const pool = unitPool(u).x; const lang = A.lang(u);
  if (dir === "de") { const ans = toks(x[1].replace(/[„“]/g,"")); const extra = pick(pool.flatMap(p=>toks(p[1])).filter(t=>!ans.includes(t)), ans.length>5?3:2);
    return {t:"build", dir, prompt:x[0], ans:x[1], tiles:A.shuffle(ans.concat(extra)), lang, skill:"grammar", es:x[0], de:x[1]}; }
  const ans = toks(x[0]); const extra = pick(pool.flatMap(p=>toks(p[0])).filter(t=>!ans.includes(t)), ans.length>5?3:2);
  return {t:"build", dir, prompt: dir==="listen" ? "" : x[1], ans:x[0], tiles:A.shuffle(ans.concat(extra)), lang, skill: dir==="listen"?"listen":"grammar", es:x[0], de:x[1]}; }
function gapEx(x, l){ const words = toks(x[0]); const lw = l.w.map(w=>w[0].toLowerCase()).filter(w=>!w.includes(" "));
  let idx = words.findIndex(w => lw.includes(w.toLowerCase())); if (idx<0) { let best=-1; words.forEach((w,i)=>{ if (w.length>(best<0?2:words[best].length) && i>0) best=i; }); idx = best<0?0:best; }
  const target = words[idx]; const cap = /^[A-ZÁÉÍÓÚÑ]/.test(target); const pool = [...new Set(unitPool(l.u).x.flatMap(p=>toks(p[0])).filter(t=>/^[a-záéíóúñü]/.test(t) || /^[A-ZÁÉÍÓÚÑ][a-z]/.test(t)).map(t=>cap ? t : (t===t.toUpperCase()&&t.length>1 ? t : t.charAt(0).toLowerCase()+t.slice(1))))].filter(t=>t.toLowerCase()!==target.toLowerCase() && t.length>=Math.max(2,target.length-3));
  const raw = first(x[0]); const re = new RegExp("(^|[\\s¿¡\"„])("+target.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?=[\\s.,!?;:\"“]|$)"); const m = raw.match(re);
  let before = raw, after = ""; if (m) { const p = m.index + m[1].length; before = raw.slice(0,p); after = raw.slice(p+target.length); }
  return {t:"gap", before, after, a:target, opts:A.shuffle([target, ...pick(pool,3)]), de:x[1], lang:A.lang(l.u), skill:"grammar", es:x[0]}; }
function dlgEx(l, i, u){ const line = l.d[i], prev = l.d[i-1]; const pool = unitPool(u).d.filter(d=>d[1]!==line[1]);
  return {t:"dlg", ctx:prev, a:line[1], de:line[2], opts:A.shuffle([line[1], ...pick(pool.map(p=>p[1]),2)]), lang:A.lang(u), skill:"listen", es:line[1]}; }
function cardEx(id, c){ const s = A.strength(c); const u = c.lg==="pt" ? A.unitById("u26") : A.currentUnit(); const w = [c.es, c.de, c.n];
  if (s <= 1) return {...mcWord(w, Math.random()<.5?"es-de":"listen", u, id), review:true};
  if (s === 2) return {...mcWord(w, "de-es", u, id), review:true};
  if (c.es.split(" ").length > 6) return {...buildEx([c.es,c.de], "es", u), card:id, review:true};
  return Math.random()<.7 || c.lg==="pt" ? {t:"type", prompt:c.de, ans:c.es, card:id, lang:c.lg, skill:"write", es:c.es, de:c.de, review:true}
                         : {t:"type", listen:true, prompt:"", ans:c.es, card:id, lang:c.lg, skill:"listen", es:c.es, de:c.de, review:true}; }
A.cardEx = cardEx;

function recentAcc(){ const arr = Object.values(A.S.lessons).filter(x=>x.last).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,3); return arr.length ? arr.reduce((s,x)=>s+(x.acc||0),0)/arr.length : .8; }
A.difficulty = () => A.S.set.hard ? "hart" : recentAcc() >= .92 ? "hart" : recentAcc() < .7 ? "leicht" : "normal";

A.genLesson = l => { const u = l.u, lang = A.lang(u), out = []; const diff = A.difficulty();
  const weakListen = (A.skillPct("listen")??100) < (A.skillPct("vocab")??100) - 8;
  if (l.gr) out.push({t:"tip", gr:l.gr, lang});
  const words = l.w.slice(); const known = w => (A.S.cards[A.cardId(w[0],lang)]?.r||0) >= 2;
  for (let i=0;i<words.length;i+=3) { const grp = words.slice(i,i+3);
    grp.forEach(w => { if (!known(w)) out.push({t:"intro", w, lang, region:u.c, ex:l.x.find(x=>A.norm(x[0]).includes(A.norm(w[0].split("|")[0])))}); });
    grp.forEach((w,k) => { if ((i/3+k)%2===0) out.push(mcWord(w, ["es-de","listen","de-es"][(i+k)%3], u, A.cardId(w[0],lang))); }); }
  out.push({t:"pairs", pairs:pick(words, Math.min(5, words.length)).map(w=>[first(w[0]), w[1]]), lang, skill:"vocab"});
  const xs = A.shuffle(l.x);
  const plan = diff==="hart" ? ["build","type","listen","gap","speak","type"] : diff==="leicht" ? ["build","gap","builde","listen","speak","build"] : ["build","gap","listen","builde","speak","type"];
  if (weakListen) plan[3] = "listen";
  xs.forEach((x,i) => { const k = plan[i % plan.length];
    if (k==="build") out.push(buildEx(x,"es",u)); else if (k==="builde") out.push(buildEx(x,"de",u)); else if (k==="listen") out.push(diff==="hart" && toks(x[0]).length<=6 ? {t:"type", listen:true, prompt:"", ans:x[0], lang, skill:"listen", es:x[0], de:x[1]} : buildEx(x,"listen",u));
    else if (k==="gap") out.push(gapEx(x,l)); else if (k==="speak") out.push({t:"speak", es:x[0], de:x[1], lang, skill:"speak"}); else out.push({t:"type", prompt:x[1], ans:x[0], lang, skill:"write", es:x[0], de:x[1]}); });
  pick(words.filter(w=>w[0].split(" ").length<=3), diff==="leicht"?1:2).forEach(w => out.push({t:"type", prompt:w[1], ans:w[0], card:A.cardId(w[0],lang), lang, skill:"write", es:w[0], de:w[1]}));
  const bIdx = l.d.map((d,i)=>d[0]==="B" && i>0 ? i : -1).filter(i=>i>0); pick(bIdx, 2).sort((a,b)=>a-b).forEach(i => out.push(dlgEx(l,i,u)));
  A.dueCards().filter(([id])=>!l.w.some(w=>A.cardId(w[0],lang)===id)).slice(0,2).forEach(([id,c]) => out.push(cardEx(id,c)));
  if (l.task) out.push({t:"write", prompt:l.task[0], kw:l.task[1], lang, ex:l.x.slice(0,3).map(x=>first(x[0])), skill:"write"});
  out.push({t:"dialog", lines:l.d, lang, region:u.c, title:l.s});
  /* Intro-Karten bleiben vorne gebündelt, Rest leicht mischen */
  return out; };

A.genBoss = u => { const lang = A.lang(u), out = []; const all = u.L.flatMap(l => l.x.map(x=>({x,l}))); const ws = u.L.flatMap(l=>l.w);
  A.shuffle(all).slice(0,9).forEach(({x,l},i) => { const k = ["type","listen","gap","speak","build","type","listen","gap","type"][i];
    if (k==="type") out.push({t:"type", prompt:x[1], ans:x[0], lang, skill:"write", es:x[0], de:x[1]}); else if (k==="listen") out.push(toks(x[0]).length<=6 ? {t:"type", listen:true, prompt:"", ans:x[0], lang, skill:"listen", es:x[0], de:x[1]} : buildEx(x,"listen",u));
    else if (k==="gap") out.push(gapEx(x,l)); else if (k==="speak") out.push({t:"speak", es:x[0], de:x[1], lang, skill:"speak"}); else out.push(buildEx(x,"es",u)); });
  pick(ws.filter(w=>w[0].split(" ").length<=3),3).forEach(w=>out.push({t:"type", prompt:w[1], ans:w[0], card:A.cardId(w[0],lang), lang, skill:"write", es:w[0], de:w[1]}));
  u.L.forEach(l => { const b = l.d.map((d,i)=>d[0]==="B"&&i>0?i:-1).filter(i=>i>0); if (b.length && out.length<16) out.push(dlgEx(l, A.rnd(b), u)); });
  return A.shuffle(out).slice(0,15); };

A.genReview = (n=15) => { let list = A.dueCards(); if (list.length < 5) list = list.concat(A.weakCards(n).filter(([id])=>!list.some(x=>x[0]===id))); return list.slice(0,n).map(([id,c])=>cardEx(id,c)); };
A.genMistakes = (n=12) => A.openMistakes().slice(0,n).map(m => {
  if (m.ty==="chat") return {t:"fix", you:m.you, ans:m.es, why:m.why, de:m.de, mk:m.k, lang:m.lg, skill:"grammar", es:m.es};
  if (m.es.split(" ").length > 5) { const u = m.lg==="pt"?A.unitById("u26"):A.currentUnit(); return {...buildEx([m.es,m.de],"es",u), mk:m.k}; }
  return {t:"type", prompt:m.de, ans:m.es, mk:m.k, lang:m.lg, skill:"write", es:m.es, de:m.de}; });
A.genCheck = () => { const done = A.lessons.filter(l=>A.S.lessons[l.id]?.done && !l.u.lang); const out = [];
  A.shuffle(done).slice(0,12).forEach((l,i) => { const x = A.rnd(l.x); const k = ["type","listen","gap","build","dlg","speak"][i%6];
    if (k==="type") out.push({t:"type", prompt:x[1], ans:x[0], lang:"es", skill:"write", es:x[0], de:x[1]}); else if (k==="listen") out.push(buildEx(x,"listen",l.u)); else if (k==="gap") out.push(gapEx(x,l)); else if (k==="build") out.push(buildEx(x,"es",l.u));
    else if (k==="dlg") { const b = l.d.map((d,j)=>d[0]==="B"&&j>0?j:-1).filter(j=>j>0); out.push(b.length ? dlgEx(l,A.rnd(b),l.u) : buildEx(x,"es",l.u)); } else out.push({t:"speak", es:x[0], de:x[1], lang:"es", skill:"speak"}); });
  return out; };
A.genPlacement = () => { const cps = [1,3,5,7,9,11,13,16,18]; const out = [];
  cps.forEach(ui => { const u = A.units[ui]; A.shuffle(u.L).slice(0,2).forEach(l => { const x = A.rnd(l.x); const pool = unitPool(u).x.filter(p=>p!==x);
    out.push({t:"mc", dir:"es-de", q:x[0], a:x[1], opts:A.shuffle([x[1], ...pick(pool.map(p=>p[1]),3)]), lang:"es", skill:"vocab", es:x[0], de:x[1], cp:ui, noLog:true}); }); });
  return out; };

/* ---------- Abspieler ---------- */
let S = null; /* aktuelle Sitzung */
A.session = () => S;
A.start = (kind, items, o={}) => {
  if (!items.length) { A.toast("Dafür gibt es gerade nichts zu üben.", ""); return; }
  S = {kind, items, i:0, ok:0, bad:0, xp:0, combo:0, maxCombo:0, t0:Date.now(), hearts: kind==="boss"?3:null, retried:new Set(), stats:{listen:0,speak:0,type:0}, wrong:[], log:[], ...o};
  if (kind==="duel") { S.end = Date.now()+60000; }
  document.body.classList.add("playing"); A.$("#play").hidden = false; renderEx(); };
A.quit = () => { if (!S) return; if (S.kind!=="duel" && S.i>2 && !S.done && !confirmQuit()) return; closePlay(); };
function confirmQuit(){ const p = A.$("#play"); if (p.querySelector(".quitask")) return true;
  const d = document.createElement("div"); d.className="quitask sheet"; d.innerHTML = `<p><b>Wirklich aufhören?</b><br>Dein Fortschritt in dieser Sitzung geht verloren.</p><div class="row"><button class="btn ghost" id="qno">Weiterlernen</button><button class="btn danger" id="qyes">Beenden</button></div>`;
  p.appendChild(d); d.querySelector("#qno").onclick = () => d.remove(); d.querySelector("#qyes").onclick = () => closePlay(); return false; }
function closePlay(){ A.stopSay(); try { A.micActive() && A.micStop(); } catch(e){} clearInterval(S && S.timer); S = null; A.$("#play").hidden = true; A.$("#play").innerHTML=""; document.body.classList.remove("playing"); A.render(); }

function header(){ const pct = S.kind==="duel" ? Math.max(0,(S.end-Date.now())/600) : Math.round(100*S.i/S.items.length);
  const right = S.kind==="boss" ? `<span class="hearts">${[0,1,2].map(i=>A.icon(i<S.hearts?"heart":"heart-o")).join("")}</span>` : S.kind==="duel" ? `<span class="duelscore"><b id="dsc">${S.ok}</b> / Rekord ${A.S.duel.best}</span>` : `<span class="combo ${S.combo>=3?"hot":""}">${S.combo>=3? A.icon("fire")+S.combo : ""}</span>`;
  return `<header class="ph"><button class="x" id="quit" aria-label="Beenden">${A.icon("close")}</button><div class="bar"><i style="width:${pct}%"></i></div>${right}</header>`; }

function renderEx(){ const p = A.$("#play"); if (!S) return;
  if (S.kind==="duel" && Date.now()>=S.end) return finish();
  if (S.i >= S.items.length) { if (S.kind==="duel") { S.items.push(...A.genDuelItems()); } else return finish(); }
  const e = S.items[S.i]; S.answered = false;
  p.innerHTML = header() + `<main class="pbody" id="pb">${body(e)}</main><footer class="pfoot" id="pf">${foot(e)}</footer>`;
  A.$("#quit").onclick = A.quit; bind(e);
  if (S.kind==="duel" && !S.timer) S.timer = setInterval(() => { const b = p.querySelector(".bar i"); if (b) b.style.width = Math.max(0,(S.end-Date.now())/600)+"%"; if (Date.now()>=S.end) { clearInterval(S.timer); if (!S.done) finish(); } }, 250);
  const must = (e.t==="build"&&e.dir==="listen") || (e.t==="type"&&e.listen) || (e.t==="mc"&&e.dir==="listen");
  const opt = A.S.set.auto && (e.t==="intro" || (e.t==="mc"&&e.dir==="es-de"&&!e.cp) || e.t==="dlg" || e.t==="speak" || (e.t==="type"&&e.ctx));
  if (must || opt) { const t = e.t==="intro" ? e.w[0] : e.t==="dlg" ? e.ctx[1] : (e.t==="type"&&e.ctx) ? e.ctx[1] : (e.t==="type"||e.t==="build") && must ? e.ans : e.es || e.q; setTimeout(()=>A.say(t,{lang:e.lang, region:e.region}), 250); } }

const kicker = t => `<p class="kick">${t}</p>`;
function body(e){ const L = e.lang;
  switch (e.t) {
  case "tip": return `${kicker("Grammatik-Tipp")}<h2>${esc(e.gr[0])}</h2><p class="tiptext">${esc(e.gr[1])}</p><ul class="exlist">${e.gr[2].map(x=>`<li>${spk(x[0],L,"sm")}<span><b>${esc(x[0])}</b><br><small>${esc(x[1])}</small></span></li>`).join("")}</ul>`;
  case "intro": return `${kicker("Neues Wort")}<div class="introcard"><div class="big">${esc(first(e.w[0]))}</div><div class="row c">${spk(e.w[0],L,"lg")}${slow(e.w[0],L)}</div><div class="mean">${esc(e.w[1])}</div>${e.w[2]?`<p class="note">${A.icon("pin")} ${esc(e.w[2])}</p>`:""}${e.ex?`<div class="exs">${spk(e.ex[0],L,"sm")}<span><i>${esc(first(e.ex[0]))}</i><br><small>${esc(e.ex[1])}</small></span></div>`:""}</div>`;
  case "mc": { const head = e.dir==="listen" ? `${kicker("Was hörst du?")}<div class="row c">${spk(e.q,L,"xl")}${slow(e.q,L)}</div><p class="sub">Wähle die richtige Bedeutung</p>` : e.dir==="es-de" ? `${kicker(e.cp?"Einstufung":"Was bedeutet das?")}<h2 class="q">${e.cp?"":spk(e.q,L,"sm")} ${esc(first(e.q))}</h2>` : `${kicker("Wie sagt man das?")}<h2 class="q">${esc(e.q)}</h2>`;
    return head + `<div class="opts">${e.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span>${esc(first(o))}</button>`).join("")}</div>`; }
  case "pairs": { const L1 = A.shuffle(e.pairs.map((p,i)=>({i,t:p[0]}))), L2 = A.shuffle(e.pairs.map((p,i)=>({i,t:p[1]})));
    return `${kicker("Finde die Paare")}<div class="pairs"><div>${L1.map(x=>`<button class="pr" data-s="es" data-i="${x.i}">${esc(x.t)}</button>`).join("")}</div><div>${L2.map(x=>`<button class="pr" data-s="de" data-i="${x.i}">${esc(x.t)}</button>`).join("")}</div></div>`; }
  case "type": return e.listen ? `${kicker("Schreib, was du hörst")}<div class="row c">${spk(e.ans,L,"xl")}${slow(e.ans,L)}</div><textarea id="inp" class="inp" rows="2" placeholder="Auf ${L==="pt"?"Portugiesisch":"Spanisch"} schreiben …" autocapitalize="sentences" spellcheck="false"></textarea>${accentBar(L)}`
    : e.ctx ? `${kicker("Antworte im Dialog")}<div class="bubble them">${spk(e.ctx[1],L,"sm")}<span>${esc(e.ctx[1])}<small>${esc(e.ctx[2])}</small></span></div><p class="sub">Sag auf Spanisch: <b>${esc(e.prompt)}</b></p><textarea id="inp" class="inp" rows="2" placeholder="Deine Antwort …" autocapitalize="sentences" spellcheck="false"></textarea>${accentBar(L)}`
    : `${kicker(L==="pt"?"Übersetze ins Portugiesische":"Übersetze ins Spanische")}<h2 class="q">${esc(e.prompt)}</h2><textarea id="inp" class="inp" rows="2" placeholder="Deine Übersetzung …" autocapitalize="sentences" spellcheck="false"></textarea>${accentBar(L)}`;
  case "build": { const head = e.dir==="listen" ? `${kicker("Hör zu und bau den Satz")}<div class="row c">${spk(e.ans,L,"xl")}${slow(e.ans,L)}</div>` : e.dir==="de" ? `${kicker("Übersetze ins Deutsche")}<h2 class="q">${spk(e.prompt,L,"sm")} ${esc(first(e.prompt))}</h2>` : `${kicker("Bau den Satz auf "+(L==="pt"?"Portugiesisch":"Spanisch"))}<h2 class="q">${esc(e.prompt)}</h2>`;
    return head + `<div class="line" id="line"></div><div class="tiles" id="tiles">${e.tiles.map((t,i)=>`<button class="tile" data-i="${i}">${esc(t)}</button>`).join("")}</div>`; }
  case "gap": return `${kicker("Ergänze die Lücke")}<h2 class="q gapq">${esc(e.before)}<span class="gap" id="gap">&nbsp;&nbsp;&nbsp;&nbsp;</span>${esc(e.after)}</h2><p class="sub">${esc(e.de)}</p><div class="opts two">${e.opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
  case "speak": { const mic = A.micAvailable();
    return `${kicker("Sprich nach")}<h2 class="q">${spk(e.es,L,"sm")} ${esc(first(e.es))}</h2><p class="sub">${esc(e.de)}</p>
      ${mic ? `<button class="micbtn" id="mic">${A.icon("mic")}<span>Tippen und sprechen</span></button><p class="said" id="said"></p>`
            : `<p class="hint">${A.icon("mic")} Tippe ins Feld und nutze die <b>Mikrofon-Taste deiner Tastatur</b> (am iPhone: spanische Tastatur hinzufügen unter Einstellungen › Allgemein › Tastatur). Die App vergleicht, was erkannt wurde, mit dem Satz.</p><textarea id="inp" class="inp" rows="2" placeholder="Hier diktieren …" autocapitalize="sentences"></textarea>`}
      <button class="link" id="nospeak">Kann gerade nicht sprechen</button>`; }
  case "dlg": return `${kicker("Wie antwortest du?")}<div class="bubble them">${spk(e.ctx[1],L,"sm")}<span>${esc(e.ctx[1])}<small>${esc(e.ctx[2])}</small></span></div><div class="opts">${e.opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
  case "write": return `${kicker("Eigene Sätze bilden")}<h2 class="q">${esc(e.prompt)}</h2><p class="sub">Schreib 1–3 Sätze auf ${L==="pt"?"Portugiesisch":"Spanisch"}. ${A.aiReady?"Die KI gibt dir Feedback.":"Achte darauf, die Lektionswörter zu benutzen."}</p><textarea id="inp" class="inp" rows="4" placeholder="Schreib frei …" autocapitalize="sentences"></textarea>${accentBar(L)}`;
  case "fix": return `${kicker("Aus deinem Gespräch: verbessere den Satz")}<div class="bubble me wrongb"><span>${esc(e.you)}</span></div>${e.why?`<p class="sub">${A.icon("bulb")} ${esc(e.why)}</p>`:""}<textarea id="inp" class="inp" rows="2" placeholder="Verbesserte Version …" autocapitalize="sentences"></textarea>${accentBar(L)}`;
  case "dialog": return `${kicker("Der ganze Dialog")}<h2>${esc(e.title||"")}</h2><div class="dlgall">${e.lines.map(d=>`<div class="bubble ${d[0]==="B"?"me":"them"}">${spk(d[1],L,"sm")}<span>${esc(d[1])}<small>${esc(d[2])}</small></span></div>`).join("")}</div><button class="btn ghost" id="playall">${A.icon("speaker")} Ganzen Dialog anhören</button>`;
  } }
const accentBar = L => `<div class="accents">${(L==="pt"?["á","â","ã","à","ç","é","ê","í","ó","ô","õ","ú"]:["á","é","í","ó","ú","ñ","ü","¿","¡"]).map(c=>`<button class="acc" data-c="${c}">${c}</button>`).join("")}</div>`;
function foot(e){ if (["intro","tip","dialog"].includes(e.t)) return `<button class="btn primary wide" id="go">Weiter</button>`;
  if (["mc","gap","dlg","pairs"].includes(e.t)) return `<button class="btn ghost wide" id="skipq">Überspringen</button>`;
  return `<button class="btn primary wide" id="chk" disabled>Prüfen</button>`; }

function bind(e){ const pb = A.$("#pb"), pf = A.$("#pf");
  const go = A.$("#go"); if (go) go.onclick = () => { if (e.t==="intro" && e.lang) A.addCard(e.w[0], e.w[1], {n:e.w[2], lang:e.lang, src:"lesson"}) ; next(); };
  const sk = A.$("#skipq"); if (sk) sk.onclick = () => answer(false, 0, {skip:true});
  A.$$(".acc", pb).forEach(b => b.onclick = () => { const i = A.$("#inp"); if (!i) return; const s = i.selectionStart ?? i.value.length; i.value = i.value.slice(0,s)+b.dataset.c+i.value.slice(i.selectionEnd ?? s); i.focus(); i.selectionStart = i.selectionEnd = s+1; i.dispatchEvent(new Event("input")); });
  const inp = A.$("#inp"), chk = A.$("#chk");
  if (inp && chk) { inp.oninput = () => chk.disabled = !inp.value.trim(); inp.onkeydown = ev => { if (ev.key==="Enter" && !ev.shiftKey) { ev.preventDefault(); if (!chk.disabled) chk.click(); } }; setTimeout(()=>{ if (window.innerWidth>700) inp.focus(); }, 50); }
  if (e.t==="mc" || e.t==="gap" || e.t==="dlg") A.$$(".opt", pb).forEach(b => b.onclick = () => { if (S.answered) return; const o = e.opts[+b.dataset.i]; const ok = o===e.a;
    if (e.t==="gap") A.$("#gap").textContent = o; b.classList.add(ok?"right":"wrong"); if (!ok) A.$$(".opt",pb).forEach(x=>{ if (e.opts[+x.dataset.i]===e.a) x.classList.add("right"); }); answer(ok, ok?2:0, {you:o}); });
  if (e.t==="pairs") { let sel = null, left = e.pairs.length, errs = 0;
    A.$$(".pr", pb).forEach(b => b.onclick = () => { if (b.classList.contains("done")) return; if (b.dataset.s==="es") A.say(e.pairs[+b.dataset.i][0],{lang:e.lang});
      if (!sel || sel.dataset.s===b.dataset.s) { sel && sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
      if (sel.dataset.i===b.dataset.i) { [sel,b].forEach(x=>{x.classList.remove("sel"); x.classList.add("done");}); A.sfx("tap"); left--; sel=null; if (!left) answer(errs<=1, errs?1:2, {pairs:true}); }
      else { const s0 = sel; [s0,b].forEach(x=>x.classList.add("shake")); setTimeout(()=>[s0,b].forEach(x=>x.classList.remove("shake","sel")),400); errs++; sel=null; A.sfx("bad"); } }); }
  if (e.t==="build") { const line = A.$("#line"), tiles = A.$("#tiles"); const chosen = [];
    const upd = () => { chk.disabled = !chosen.length; };
    tiles.onclick = ev => { const b = ev.target.closest(".tile"); if (!b || b.classList.contains("used") || S.answered) return; b.classList.add("used"); chosen.push(+b.dataset.i);
      const c = document.createElement("button"); c.className="tile in"; c.textContent = e.tiles[+b.dataset.i]; c.dataset.i = b.dataset.i; line.appendChild(c); A.sfx("tap"); upd(); };
    line.onclick = ev => { const c = ev.target.closest(".tile"); if (!c || S.answered) return; const i = +c.dataset.i; chosen.splice(chosen.indexOf(i),1); c.remove(); tiles.querySelector(`.tile[data-i="${i}"]`).classList.remove("used"); upd(); };
    chk.onclick = () => { const said = chosen.map(i=>e.tiles[i]).join(" "); const target = e.dir==="de" ? e.ans : e.ans; const r = A.check(said, target); answer(r.ok, r.ok?2:0, {you:said, note:r.note}); }; }
  if (e.t==="type" || e.t==="fix") chk.onclick = () => { const r = A.check(inp.value, e.ans); answer(r.ok, r.grade, {you:inp.value, note:r.note, typed:true}); };
  if (e.t==="write") chk.onclick = () => writeCheck(e, inp.value);
  if (e.t==="speak") bindSpeak(e);
  const pa = A.$("#playall"); if (pa) pa.onclick = async () => { pa.disabled = true; for (const d of e.lines) { if (!S) break; await A.say(d[1], {lang:e.lang, region:e.region}); } pa.disabled = false; };
}

function bindSpeak(e){ const chk = A.$("#chk"); const ns = A.$("#nospeak");
  ns.onclick = () => { A.S.set.nospeak = Date.now()+3600e3; A.touch(); S.items = S.items.filter((x,k)=>k<=S.i || x.t!=="speak"); next(); };
  const evalSaid = said => { const m = A.wordMatch(said, e.es); const pct = Math.round(m.score*100);
    const marked = m.words.map((w,k)=>`<span class="${m.hits[k]?"hit":"miss"}">${esc(w)}</span>`).join(" ");
    A.S.cnt.speak++; S.stats.speak++; A.dayInc("speak");
    answer(m.score >= .6, m.score>=.85?2:1, {you:said, speak:true, note: (pct>=85?"Sehr gut ausgesprochen! ":pct>=60?"Gut verständlich. Achte auf die roten Wörter: ":"Noch nicht ganz. Hör nochmal genau hin und achte auf: ") + "", marked, pct}); };
  const mic = A.$("#mic");
  if (mic) { let text = ""; const said = A.$("#said");
    A.onDictPartial = t => { said.textContent = (text + " " + t).trim(); };
    A.onDictFinal = t => { text = (text + t).trim(); said.textContent = text; };
    A.onDictState = ev => { mic.classList.toggle("on", ev.state==="listening" || ev.state==="starting"); mic.querySelector("span").textContent = ev.state==="listening" ? "Ich höre zu … tippen zum Beenden" : ev.state==="finishing" ? "Einen Moment …" : "Tippen und sprechen";
      if (ev.state==="idle" && text && !S.answered) evalSaid(text); };
    mic.onclick = () => { if (A.micActive()) { A.micStop(); return; } text = ""; said.textContent = "";
      A.micStart(e.lang).catch(err => { if (err.retry) A.toast("Bitte noch einmal tippen.", ""); else if (err.code==="not_granted") A.toast("Mikrofon nicht erlaubt – du kannst die Übung überspringen.", ""); else if (err.code!=="stopped") A.toast("Mikrofon gerade nicht verfügbar.", ""); }); };
  } else chk.onclick = () => evalSaid(A.$("#inp").value);
}

async function writeCheck(e, text){ const chk = A.$("#chk"); chk.disabled = true; chk.textContent = "Wird geprüft …";
  let res = null;
  if (A.aiReady) { res = await A.aiWriteCheck(e, text).catch(()=>null); }
  if (!res) { const nt = A.normNoAcc(text); const hits = e.kw.filter(k=>nt.includes(A.normNoAcc(k))); const words = nt.split(" ").length;
    res = {ok: hits.length>=1 && words>=3, feedback: hits.length===e.kw.length ? "Du hast die wichtigen Ausdrücke benutzt." : "Versuche, diese Ausdrücke einzubauen: "+e.kw.join(", ")+".", better: e.ex.join(" "), local:true}; }
  A.dayInc("type"); S.stats.type++;
  answer(res.ok, res.ok?2:1, {you:text, write:res}); }

function answer(ok, grade, info={}){ if (S.answered) return; S.answered = true; const e = S.items[S.i];
  if (info.skip) ok = false;
  if (e.cp != null) S.log.push({cp:e.cp, ok});
  if (e.skill) A.skill(e.skill, ok);
  if (e.skill==="listen") { S.stats.listen++; A.dayInc("listen"); }
  if (info.typed) { S.stats.type++; A.dayInc("type"); }
  if (e.card) { A.grade(e.card, ok ? grade : 0); if (e.review) { A.S.cnt.rev++; A.dayInc("rev"); } }
  if (e.mk && ok) A.fixMistake(e.mk);
  if (ok) { S.ok++; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); S.xp += (S.kind==="duel"?1:1) + (S.combo>0 && S.combo%5===0 ? 2 : 0); A.sfx("ok"); }
  else { S.bad++; S.combo = 0; A.sfx("bad");
    if (!e.noLog && !info.speak && e.es && S.kind!=="placement") { A.logMistake({es:first(e.es), de:e.de||"", you:info.you||"", ty:e.t, cat: e.skill==="listen"?"Hörverstehen":e.skill==="grammar"?"Satzbau & Grammatik":e.skill==="write"?"Schreiben":"Wortschatz", lg:e.lang}); S.wrong.push(e); }
    if (S.kind==="lesson" && !S.retried.has(S.i) && !["intro","tip","dialog","write","speak"].includes(e.t)) { S.retried.add(S.items.length); S.items.push({...e, retry:true, opts: e.opts ? A.shuffle(e.opts) : e.opts, tiles: e.tiles ? A.shuffle(e.tiles) : e.tiles}); }
    if (S.kind==="boss" && !info.speak) { S.hearts--; } }
  if (S.kind==="duel") { const d = A.$("#dsc"); if (d) d.textContent = S.ok; setTimeout(next, ok?250:900); if (!ok) showFeedback(ok, e, info, true); return; }
  showFeedback(ok, e, info); }

function showFeedback(ok, e, info, mini){ const pf = A.$("#pf"); const sol = e.t==="mc"||e.t==="gap"||e.t==="dlg" ? e.a : e.t==="pairs" ? "" : e.t==="write" ? "" : e.ans || e.es;
  let html = `<div class="fb ${ok?"good":"badf"}"><div class="fbh">${A.icon(ok?"check":"close")}<b>${ok ? A.rnd(["Richtig!","Genau!","Sehr gut!","¡Perfecto!","¡Excelente!","¡Bien hecho!"]) : info.skip ? "Übersprungen" : "Nicht ganz"}</b></div>`;
  if (info.marked) html += `<p class="said">${info.marked}</p><p>${esc(info.note||"")} <b>${info.pct}%</b></p>`;
  else if (info.note) html += `<p>${esc(info.note)}</p>`;
  if (info.write) { const w = info.write; html += `<p>${esc(w.feedback||"")}</p>${w.better?`<p class="sol">${w.local?"Beispiele aus der Lektion":"Natürlicher"}: <b>${esc(w.better)}</b></p>`:""}${(w.errors||[]).slice(0,3).map(x=>`<p class="err"><s>${esc(x.you)}</s> → <b>${esc(x.better)}</b><br><small>${esc(x.why)}</small></p>`).join("")}`; }
  if (!ok && sol && !info.marked) html += `<p class="sol">Richtig: <b>${esc(first(sol))}</b>${e.de && e.t!=="build"?` <small>(${esc(e.de)})</small>`:""}</p>`;
  if (e.t==="build" && e.dir!=="de" && ok) html += `<p><small>${esc(e.de)}</small></p>`;
  html += `<div class="row">`;
  if (sol && e.lang && !mini) html += spk(e.t==="build"&&e.dir==="de" ? e.prompt : sol, e.lang, "sm");
  if (!ok && !mini && A.aiReady && (info.typed || e.t==="build")) html += `<button class="btn ghost sm" id="aiok">Meine Antwort ist auch richtig?</button>`;
  if (!ok && !mini && A.aiReady && sol) html += `<button class="btn ghost sm" id="why">Warum?</button>`;
  if (!ok && !mini && !A.aiReady && info.typed) html += `<button class="btn ghost sm" id="typo">War nur ein Tippfehler</button>`;
  html += `</div><p class="aiout" id="aiout"></p>`;
  if (!mini) html += `<button class="btn ${ok?"primary":"danger"} wide" id="nx">Weiter</button>`;
  html += `</div>`; pf.innerHTML = html;
  const nx = A.$("#nx"); if (nx) { nx.onclick = next; setTimeout(()=>nx.focus(),30); }
  const typo = A.$("#typo"); if (typo) typo.onclick = () => overrideOk(e);
  const why = A.$("#why"); if (why) why.onclick = async () => { why.disabled = true; const out = A.$("#aiout"); out.textContent = "Einen Moment …"; out.textContent = await A.aiExplain(e, info.you).catch(()=>"Erklärung gerade nicht verfügbar."); };
  const aiok = A.$("#aiok"); if (aiok) aiok.onclick = async () => { aiok.disabled = true; const out = A.$("#aiout"); out.textContent = "Ich prüfe deine Antwort …"; const r = await A.aiJudge(e, info.you).catch(()=>null);
    if (!r) { out.textContent = "Prüfung gerade nicht möglich."; return; } out.textContent = r.reason || ""; if (r.correct) { overrideOk(e); A.toast("Als richtig gewertet!", "quest"); } };
  if (S.kind==="boss" && S.hearts<=0) { nx && (nx.textContent = "Ergebnis ansehen"); }
}
function overrideOk(e){ S.bad = Math.max(0,S.bad-1); S.ok++; if (e.card) A.grade(e.card, 1); if (e.skill){ const s=A.S.sk[e.skill]; if (s){ s[1]=Math.max(0,s[1]-1); s[0]++; } }
  const m = A.S.mist[0]; if (m && A.norm(m.es)===A.norm(first(e.es||""))) { A.S.mist.shift(); }
  if (S.kind==="boss") S.hearts = Math.min(3, S.hearts+1);
  if (S.kind==="lesson" && S.retried.has(S.items.length-1) && S.items[S.items.length-1].retry) { S.items.pop(); }
  const fb = A.$(".fb"); if (fb) { fb.className = "fb good"; fb.querySelector(".fbh b").textContent = "Als richtig gewertet"; } }

function next(){ if (!S) return; if (S.kind==="boss" && S.hearts<=0) return finish(); S.i++; renderEx(); }

/* ---------- Abschluss ---------- */
function finish(){ if (!S || S.done) return; S.done = true; clearInterval(S.timer); const S0 = A.S; const graded = S.ok + S.bad; const acc = graded ? S.ok/graded : 1; const mins = (Date.now()-S.t0)/60000;
  A.addMinutes(Math.min(mins, 45)); let xp = S.xp, extra = [], title = "", sub = "", won = true;
  if (S.kind==="lesson") { const l = S.lesson; const prev = S0.lessons[l.id]; const stars = acc>=.95?3:acc>=.8?2:1; xp += 10 + (acc===1?5:0);
    S0.lessons[l.id] = {done:true, acc: Math.max(acc, prev?.acc||0), stars: Math.max(stars, prev?.stars||0), n:(prev?.n||0)+1, last:A.today(), ts:Date.now(), best: Math.max(S.ok, prev?.best||0)};
    let added = 0; l.w.forEach(w => { if (A.addCard(w[0], w[1], {n:w[2], lang:A.lang(l.u), src:"lesson"})) added++; });
    S0.cnt.lessons++; A.dayInc("lesson"); if (acc>=.9) A.dayInc("acc"); if (acc===1) { S0.cnt.perfect++; A.award("perfect"); }
    if (prev && acc > (prev.acc||0)) extra.push("Neuer Bestwert für diese Lektion – du hast dein altes Ich geschlagen!");
    title = acc===1 ? "Perfekte Lektion!" : acc>=.8 ? "Lektion geschafft!" : "Geschafft – weiter üben!"; sub = l.t + (added? ` · ${added} neue Wörter im Vokabeltrainer` : "");
    if (acc < .7) extra.push("Unter 70 % – die App plant diese Wörter häufiger zur Wiederholung ein."); }
  else if (S.kind==="boss") { const u = S.unit; won = S.hearts > 0; const pb = S0.bosses[u.id];
    if (won) { xp += 30 + S.hearts*5; const skipping = !A.unitDone(u);
      S0.bosses[u.id] = {won:true, best:Math.max(acc, pb?.best||0), d:A.today(), skip:skipping && !pb};
      if (skipping) { u.L.forEach((l,k) => { if (!S0.lessons[l.id]?.done) { S0.lessons[l.id] = {done:true, acc:acc, stars:1, n:0, last:A.today(), ts:Date.now(), skip:true}; l.w.forEach((w,j)=>A.addCard(w[0],w[1],{n:w[2],lang:A.lang(u),src:"lesson",due:A.addDays(A.today(), 1+((k*3+j)%10))})); } }); extra.push("Einheit per Bosskampf übersprungen – die Wörter kommen nach und nach in die Wiederholung."); }
      title = "Boss besiegt!"; sub = u.boss[0]; A.sfx("boss");
      const nu = A.units[u.ui+1]; if (nu && A.unitUnlocked(nu)) extra.push("Freigeschaltet: "+nu.t+" ("+REGIONS[nu.c].n+")"); }
    else { title = "Knapp verloren"; sub = "Der Boss war diesmal stärker. Wiederhole die Fehler und versuch es nochmal!"; xp = Math.round(xp/2); } }
  else if (S.kind==="review") { xp += 5; title = "Wiederholung erledigt!"; sub = S.ok+" von "+graded+" gewusst"; }
  else if (S.kind==="mist") { xp += 5; title = "Fehler trainiert!"; sub = S.ok+" Fehler ausgebügelt"; }
  else if (S.kind==="check") { xp += 15; const by = {}; S.items.forEach(()=>{}); S0.checks.push({d:A.today(), acc:Math.round(acc*100)}); if (S0.checks.length>60) S0.checks.shift();
    title = "Wochencheck: "+Math.round(acc*100)+" %"; sub = acc>=.85 ? "Stark! Du kannst im Plan Gas geben." : acc>=.7 ? "Solide. Weiter so – der Plan bleibt." : "Der Plan legt jetzt mehr Wiederholung ein, bevor es Neues gibt."; }
  else if (S.kind==="duel") { const best = S0.duel.best; S0.duel.hist.push({d:A.today(), s:S.ok}); if (S0.duel.hist.length>50) S0.duel.hist.shift();
    if (S.ok > best) { S0.duel.best = S.ok; if (best>0) { A.award("duel"); extra.push("Rekord gebrochen! Vorher: "+best); } } title = S.ok > best ? "Neuer Rekord: "+S.ok+"!" : S.ok+" Punkte"; sub = "Dein Rekord: "+S0.duel.best; xp = Math.min(S.ok, 30); }
  else if (S.kind==="placement") { return A.finishPlacement(S); }
  A.addXP(xp); A.checkAch(); A.touch(); A.save();
  const lv = A.levelUp; A.levelUp = null; const stars = S.kind==="lesson" ? (acc>=.95?3:acc>=.8?2:1) : 0;
  A.$("#play").innerHTML = `<main class="pbody done ${won?"":"lost"}"><div class="trophy">${A.art.mascot(won?"happy":"sad")}</div><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p>
   ${stars?`<div class="stars">${[1,2,3].map(i=>A.icon(i<=stars?"star":"star-o")).join("")}</div>`:""}
   <div class="tiles3"><div><b>+${xp}</b><span>XP</span></div><div><b>${Math.round(acc*100)}%</b><span>Genauigkeit</span></div><div><b>${Math.max(1,Math.round(mins))}</b><span>Minuten</span></div>${S.maxCombo>=3?`<div><b>${S.maxCombo}</b><span>Beste Serie</span></div>`:""}</div>
   ${lv?`<div class="lvup">${A.icon("crown")} Level ${lv} erreicht!</div>`:""}
   ${extra.map(x=>`<p class="extra">${esc(x)}</p>`).join("")}
   ${S.wrong.length?`<details class="wrongs"><summary>${S.wrong.length} Fehler – landen in „Meine Fehler“</summary>${S.wrong.slice(0,8).map(w=>`<p>${spk(w.es,w.lang,"sm")} <b>${esc(first(w.es))}</b> <small>${esc(w.de||"")}</small></p>`).join("")}</details>`:""}
  </main><footer class="pfoot"><div class="row">${S.kind==="lesson"||S.kind==="boss"?`<button class="btn ghost" id="again">Nochmal</button>`:""}<button class="btn primary" id="pcont">Weiter</button></div></footer>`;
  if (won) { A.sfx(lv?"lvl":"done"); A.confetti(); } const kind = S.kind, L = S.lesson, U = S.unit;
  A.$("#pcont").onclick = closePlay; const ag = A.$("#again"); if (ag) ag.onclick = () => { closePlay(); kind==="lesson" ? A.startLesson(L) : A.startBoss(U); }; }

A.startLesson = l => A.start("lesson", A.genLesson(l), {lesson:l, unit:l.u});
A.startBoss = u => { A.sfx("boss"); A.start("boss", A.genBoss(u), {unit:u}); };
A.genDuelItems = () => { const ids = Object.keys(A.S.cards); let pool = ids.length >= 8 ? A.shuffle(ids).slice(0,20).map(id=>{ const c=A.S.cards[id]; return {w:[c.es,c.de], id, lg:c.lg}; }) : A.lessons.slice(0,4).flatMap(l=>l.w.map(w=>({w,id:null,lg:"es"})));
  return A.shuffle(pool).slice(0,20).map(p => { const e = mcWord(p.w, Math.random()<.5?"es-de":"de-es", p.lg==="pt"?A.unitById("u26"):A.currentUnit(), null); e.noLog = true; return e; }); };
A.startDuel = () => A.start("duel", A.genDuelItems());
A.confetti = () => { const c = document.createElement("canvas"); c.className="confetti"; document.body.appendChild(c); const x = c.getContext("2d"); const W = c.width = innerWidth, H = c.height = innerHeight;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { c.remove(); return; }
  const cols = ["#e8336b","#13a89e","#ffc21a","#6a3fb5","#ff7a1a"]; const P = Array.from({length:120},()=>({x:W/2,y:H/3,vx:(Math.random()-.5)*12,vy:Math.random()*-12-3,s:4+Math.random()*6,c:A.rnd(cols),r:Math.random()*6}));
  let f = 0; (function loop(){ x.clearRect(0,0,W,H); P.forEach(p=>{ p.vy+=.35; p.x+=p.vx; p.y+=p.vy; p.r+=.1; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); x.restore(); }); if (++f<110) requestAnimationFrame(loop); else c.remove(); })(); };
})();
