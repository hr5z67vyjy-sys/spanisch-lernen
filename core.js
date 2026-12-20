/* Kern: Zustand, Speicherung, Wiederholungssystem, XP, Serien, Lernplan */
(function(){
const A = window.A = {};
const $ = A.$ = (s, r=document) => r.querySelector(s);
A.$$ = (s, r=document) => [...r.querySelectorAll(s)];
A.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
A.rnd = a => a[Math.floor(Math.random()*a.length)];
A.shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pad = n => String(n).padStart(2,"0");
A.dstr = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
A.today = () => A.dstr(new Date());
A.parseD = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
A.addDays = (s,n) => { const d=A.parseD(s); d.setDate(d.getDate()+n); return A.dstr(d); };
A.diffDays = (a,b) => Math.round((A.parseD(b)-A.parseD(a))/864e5);
A.fmtDate = s => A.parseD(s).toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"});
A.fmtShort = s => A.parseD(s).toLocaleDateString("de-DE",{day:"numeric",month:"short"});

/* Text-Normalisierung für Antwortvergleich */
A.strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ñ/g,"n");
A.norm = s => String(s).toLowerCase().replace(/[¿¡?!.,;:"“”„«»()…]/g," ").replace(/[-–—]/g," ").replace(/\s+/g," ").trim();
A.normNoAcc = s => A.norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
A.lev = (a,b) => { const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=Array.from({length:n+1},(_,i)=>i); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; };
/* Vergleich: liefert {ok, grade:0..3, note} */
A.check = (input, targets) => {
  const alts = [].concat(targets).flatMap(t => String(t).split("|"));
  const ni = A.norm(input); if (!ni) return {ok:false, grade:0};
  for (const t of alts) if (A.norm(t) === ni) return {ok:true, grade:2};
  for (const t of alts) if (A.normNoAcc(t) === A.normNoAcc(input)) return {ok:true, grade:1, note:"Achte auf die Akzente: „"+t.trim()+"“"};
  for (const t of alts) { const a=A.normNoAcc(t), b=A.normNoAcc(input); const d=A.lev(a,b); if (d <= Math.max(1, Math.floor(a.length/12))) return {ok:true, grade:1, note:"Fast! Kleiner Tippfehler – richtig: „"+t.trim()+"“"}; }
  return {ok:false, grade:0, best: alts[0].trim()};
};
/* Wort-Übereinstimmung für Sprechübungen */
A.wordMatch = (said, target) => {
  const t = A.normNoAcc(target).split(" ").filter(Boolean), s = A.normNoAcc(said).split(" ").filter(Boolean);
  const used = new Array(s.length).fill(false);
  const hits = t.map(w => { const i = s.findIndex((x,k)=>!used[k] && (x===w || (w.length>4 && A.lev(x,w)<=1))); if (i>=0){ used[i]=true; return true; } return false; });
  return {score: t.length ? hits.filter(Boolean).length/t.length : 0, hits, words: A.norm(target).split(" ")};
};

/* Kursindex */
A.units = window.COURSE;
A.lessons = [];
A.units.forEach((u,ui) => { u.ui = ui; u.L.forEach((l,li) => { l.id = u.id+"-"+li; l.u = u; l.li = li; l.gi = A.lessons.length; A.lessons.push(l); }); });
A.unitById = id => A.units.find(u => u.id === id);
A.lessonById = id => A.lessons.find(l => l.id === id);
A.lang = u => (u && u.lang) || "es";
A.cardId = (es, lang) => (lang==="pt"?"pt:":"") + A.norm(es.split("|")[0]);
A.PHASES = [
 {n:1,t:"Grundlagen",lvl:"A1",d:"Aussprache, Begrüßen, Zahlen, Grundverben, Präsens, erste Alltagssituationen in Peru.",share:.30},
 {n:2,t:"Alltagsspanisch",lvl:"A2",d:"Einkaufen, Unterkunft, Transport, Vergangenheit, Zukunft, Gesundheit – Bolivien und die Anden.",share:.30},
 {n:3,t:"Gespräche führen",lvl:"B1",d:"Meinungen, Erlebnisse, Natur, Touren, Humor, Subjuntivo – Chile und Argentinien.",share:.22},
 {n:4,t:"Südamerika-Vorbereitung",lvl:"B1+",d:"Regionales Spanisch, schwierige Situationen, lange Gespräche, Portugiesisch-Bonus.",share:.18}
];

/* Zustand */
const DEF = () => ({v:1, ts:0, created:A.today(), name:"", onboard:false, xp:0, xpd:{}, mind:{}, streak:{cur:0,best:0,last:"",fz:1},
  goal:40, wdays:5, lessons:{}, bosses:{}, cards:{}, mist:[], sk:{vocab:[0,0],listen:[0,0],write:[0,0],speak:[0,0],grammar:[0,0]},
  ach:{}, chats:[], cnt:{speak:0,rev:0,fix:0,chat:0,lessons:0,perfect:0}, day:null, duel:{best:0,hist:[]}, checks:[],
  set:{auto:true,rate:1,sfx:true,voice:"auto",trip:"2027-09-17",nospeak:0,hard:false}, placed:false});
A.S = DEF();
const LS = "vamos_es_v1";
let db = null, uid = null, saveT = null, lastSaved = {}, writing = {};
A.storage = "lokal";
A.touch = () => { A.S.ts = Date.now(); clearTimeout(saveT); saveT = setTimeout(A.save, 1200); };
function merge(base, src){ for (const k in src) { if (src[k] && typeof src[k]==="object" && !Array.isArray(src[k]) && base[k] && typeof base[k]==="object" && !Array.isArray(base[k])) merge(base[k], src[k]); else base[k] = src[k]; } return base; }
function splitDocs(S){
  const {cards, mist, chats, ...main} = S; const shards = [{},{},{},{}];
  for (const id in cards) { let h=0; for (const ch of id) h=(h*31+ch.charCodeAt(0))|0; shards[Math.abs(h)%4][id]=cards[id]; }
  return {main, log:{mist, chats, ts:S.ts}, c0:{c:shards[0],ts:S.ts}, c1:{c:shards[1],ts:S.ts}, c2:{c:shards[2],ts:S.ts}, c3:{c:shards[3],ts:S.ts}};
}
A.loadLocal = () => { try { const raw = localStorage.getItem(LS); if (raw) A.S = merge(DEF(), JSON.parse(raw)); } catch(e){} };
A.save = async () => {
  try { localStorage.setItem(LS, JSON.stringify(A.S)); } catch(e){}
  if (!db || !uid) return;
  const docs = splitDocs(A.S);
  for (const k in docs) {
    const s = JSON.stringify(docs[k]); if (lastSaved[k] === s || writing[k]) continue;
    writing[k] = true;
    try { await db.doc("data/users/"+uid+"/es_"+k).set(JSON.parse(s)); lastSaved[k] = s; }
    catch(e){ console.warn("save", k, e); }
    writing[k] = false;
  }
};
A.connect = async () => {
  try {
    const cl = window.claude; if (!cl || !cl.use) return;
    const [d, u] = await Promise.all([cl.use("db"), cl.use("user")]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; uid = id;
    const keys = ["main","log","c0","c1","c2","c3"];
    const snaps = await Promise.race([Promise.all(keys.map(k => db.doc("data/users/"+uid+"/es_"+k).get())), new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),10000))]);
    const got = {}; snaps.forEach((s,i) => { if (s.exists) got[keys[i]] = s.data(); });
    A.storage = "cloud";
    if (got.main && (got.main.ts||0) > (A.S.ts||0)) {
      const S = merge(DEF(), JSON.parse(JSON.stringify(got.main)));
      S.cards = {}; ["c0","c1","c2","c3"].forEach(k => Object.assign(S.cards, got[k] ? JSON.parse(JSON.stringify(got[k].c||{})) : {}));
      S.mist = got.log ? JSON.parse(JSON.stringify(got.log.mist||[])) : []; S.chats = got.log ? JSON.parse(JSON.stringify(got.log.chats||[])) : [];
      A.S = S; keys.forEach(k => { if (got[k]) lastSaved[k] = JSON.stringify(got[k]); });
      try { localStorage.setItem(LS, JSON.stringify(A.S)); } catch(e){}
      return "remote";
    }
    keys.forEach(k => { if (got[k]) lastSaved[k] = JSON.stringify(got[k]); });
    if (A.S.onboard) A.save();
    return "local";
  } catch(e){ console.warn("connect", e); A.storage = A.storage==="cloud" ? "cloud" : "lokal"; }
};
A.resetAll = async () => { const keep = {trip:A.S.set.trip}; A.S = DEF(); A.S.set.trip = keep.trip; A.S.ts = Date.now(); await A.save(); };

/* Wiederholungssystem (vereinfachtes SM-2) */
A.addCard = (es, de, o={}) => {
  const id = A.cardId(es, o.lang); const S = A.S;
  if (!S.cards[id]) { S.cards[id] = {es:es.split("|")[0], de, n:o.n||"", lg:o.lang||"es", src:o.src||"", i:0, e:2.5, due:o.due||A.addDays(A.today(),1), r:0, l:0, ok:0, bad:0, t:A.today()}; return true; }
  return false;
};
A.grade = (id, q) => { /* q: 0 falsch, 1 schwer, 2 gut, 3 leicht */
  const c = A.S.cards[id]; if (!c) return; const t = A.today();
  if (q === 0) { c.l++; c.bad++; c.r = 0; c.i = 0; c.e = Math.max(1.3, c.e-0.2); c.due = t; }
  else { c.ok++; c.i = c.r===0 ? 1 : c.r===1 ? 3 : Math.max(c.i+1, Math.round(c.i*c.e*(q===1?.75:q===3?1.3:1))); c.e = Math.min(3, Math.max(1.3, c.e + (q===3?.08:q===1?-.12:0))); c.r++; c.due = A.addDays(t, c.i); }
  c.last = t; A.touch();
};
A.strength = c => !c ? 0 : c.i>=60?5 : c.i>=21?4 : c.i>=7?3 : c.i>=3?2 : c.r>0?1 : 0;
A.dueCards = () => { const t=A.today(); return Object.entries(A.S.cards).filter(([,c])=>c.due<=t).sort((a,b)=>a[1].due.localeCompare(b[1].due) || (b[1].l-a[1].l)); };
A.weakCards = n => Object.entries(A.S.cards).sort((a,b)=> (A.strength(a[1])-A.strength(b[1])) || (b[1].bad-a[1].bad)).slice(0,n);
A.mastered = () => Object.values(A.S.cards).filter(c=>c.i>=21).length;
A.learning = () => Object.values(A.S.cards).length;

/* Fehler */
A.logMistake = m => { const S=A.S; const key = m.k || A.norm(m.es); const ex = S.mist.find(x=>x.k===key && !x.fx);
  if (ex) { ex.n=(ex.n||1)+1; ex.ts=Date.now(); ex.you=m.you||ex.you; } else S.mist.unshift({k:key, es:m.es, de:m.de, you:m.you||"", ty:m.ty||"", cat:m.cat||"Wortschatz", why:m.why||"", lg:m.lg||"es", ts:Date.now(), n:1, fx:false});
  if (S.mist.length>400) S.mist.length = 400; A.touch(); };
A.openMistakes = () => A.S.mist.filter(m=>!m.fx);
A.fixMistake = k => { const m = A.S.mist.find(x=>x.k===k && !x.fx); if (m) { m.fx = true; m.fxd = A.today(); A.S.cnt.fix++; A.dayInc("fix"); A.touch(); } };
A.skill = (k, ok) => { const s=A.S.sk[k]; if (s) s[ok?0:1]++; };
A.skillPct = k => { const s=A.S.sk[k]; return s && (s[0]+s[1]) ? Math.round(100*s[0]/(s[0]+s[1])) : null; };

/* Tag, XP, Serie, Ziele */
A.ensureDay = () => { const t=A.today(); const S=A.S;
  if (!S.day || S.day.d !== t) { let seed=0; for (const ch of t) seed=(seed*7+ch.charCodeAt(0))%9973;
    const pool = QUESTS.map(q=>q[0]).filter(q=> q!=="chat" || A.doneCount()>=4).filter(q=> q!=="fix" || A.openMistakes().length>=5).filter(q=> q!=="rev" || A.learning()>=15);
    const pick = ["xp"]; const rest = pool.filter(q=>q!=="xp"); for (let k=0; k<rest.length*3 && pick.length<3; k++) { const q = rest[(seed+k*7)%rest.length]; if (!pick.includes(q)) pick.push(q); }
    S.day = {d:t, c:{}, q:pick, done:{}}; } return S.day; };
A.dayInc = (k, n=1) => { const d=A.ensureDay(); d.c[k]=(d.c[k]||0)+n; A.questCheck(); };
A.questCheck = () => { const d=A.ensureDay(); d.c.xp = A.S.xpd[d.d]||0;
  d.q.forEach(q => { const def = QUESTS.find(x=>x[0]===q); const target = q==="xp" ? A.S.goal : def[2]; if (!d.done[q] && (d.c[q]||0) >= target) { d.done[q]=true; A.toast("Tagesaufgabe geschafft: "+def[1], "quest"); A.addXP(5, true); } }); };
A.questTarget = q => q==="xp" ? A.S.goal : QUESTS.find(x=>x[0]===q)[2];
A.addXP = (n, silent) => { const S=A.S, t=A.today(); const lv0 = A.level();
  S.xp += n; S.xpd[t] = (S.xpd[t]||0) + n;
  if (S.streak.last !== t) { const gap = S.streak.last ? A.diffDays(S.streak.last, t) : 99;
    if (gap === 1) S.streak.cur++; else if (gap > 1 && gap-1 <= S.streak.fz && S.streak.cur>0) { S.streak.fz -= (gap-1); S.streak.cur++; A.toast("Serienschutz eingesetzt – deine Serie lebt!", "fire"); } else S.streak.cur = 1;
    S.streak.last = t; if (S.streak.cur % 7 === 0 && S.streak.fz < 2) { S.streak.fz++; A.toast("Neuer Serienschutz verdient!", "fire"); }
    S.streak.best = Math.max(S.streak.best, S.streak.cur); }
  const h = new Date().getHours(); if (h>=22) A.award("night"); if (h<7) A.award("early");
  if ((S.xpd[t]||0) >= 100) A.award("xp100");
  if (!silent) A.questCheck(); else { const d=A.ensureDay(); d.c.xp=S.xpd[t]; }
  if (A.level() > lv0) A.levelUp = A.level();
  A.checkAch(); A.touch(); };
A.addMinutes = m => { const t=A.today(); A.S.mind[t] = Math.round(((A.S.mind[t]||0)+m)*10)/10; };
A.need = n => 25*n*(n-1);
A.level = (xp=A.S.xp) => { let n=1; while (xp >= A.need(n+1)) n++; return n; };
A.levelProg = () => { const n=A.level(), a=A.need(n), b=A.need(n+1); return {n, cur:A.S.xp-a, span:b-a, pct:Math.round(100*(A.S.xp-a)/(b-a))}; };
A.weekDays = () => { const t=A.parseD(A.today()); const dow=(t.getDay()+6)%7; const out=[]; for (let i=0;i<7;i++){ const d=new Date(t); d.setDate(t.getDate()-dow+i); out.push(A.dstr(d)); } return out; };
A.weekMet = () => A.weekDays().filter(d => (A.S.xpd[d]||0) >= A.S.goal).length;

/* Fortschritt & Freischaltung */
A.doneCount = () => A.lessons.filter(l=>A.S.lessons[l.id]?.done).length;
A.unitDone = u => u.L.every(l=>A.S.lessons[l.id]?.done);
A.unitUnlocked = u => { if (u.ui===0) return true; if (u.id==="u26") return !!A.S.bosses.u15; const prev = A.units[u.ui-1]; return !!A.S.bosses[prev.id]; };
A.lessonUnlocked = l => A.unitUnlocked(l.u) && (l.li===0 || !!A.S.lessons[l.u.L[l.li-1].id]?.done);
A.nextLesson = () => { for (const l of A.lessons) { if (l.u.id==="u26") continue; if (!A.S.lessons[l.id]?.done && A.lessonUnlocked(l)) return {type:"lesson", l}; }
  for (const u of A.units) { if (u.id==="u26") continue; if (A.unitUnlocked(u) && A.unitDone(u) && !A.S.bosses[u.id]) return {type:"boss", u}; }
  const pt = A.unitById("u26"); for (const l of pt.L) if (!A.S.lessons[l.id]?.done && A.lessonUnlocked(l)) return {type:"lesson", l};
  return null; };
A.countryUnlocked = c => A.units.some(u => u.c===c && A.unitUnlocked(u));
A.currentUnit = () => { const n = A.nextLesson(); return n ? (n.l ? n.l.u : n.u) : A.units[A.units.length-1]; };
A.phaseOf = () => A.currentUnit().ph;
A.cefr = () => { const d = A.doneCount(), w = A.mastered();
  const steps = [[0,"A0","Einsteiger"],[4,"A1","Anfänger"],[20,"A1+","Anfänger plus"],[32,"A2","Grundlegende Kenntnisse"],[48,"A2+","Alltagstauglich"],[60,"B1","Selbstständig"],[74,"B1+","Gesprächssicher"],[90,"B2","Fortgeschritten"]];
  let cur = steps[0]; for (const s of steps) if (d >= s[0] && (s[1]!=="B2" || w>=400)) cur = s; return {code:cur[1], label:cur[2]}; };

/* Lernplan bis zur Reise */
A.plan = () => { const S=A.S, t=A.today(); const start = S.created <= t ? S.created : t; const trip = S.set.trip || "2027-09-17";
  const end = A.addDays(trip, -7); const total = Math.max(30, A.diffDays(start, end));
  const counts = [1,2,3,4].map(p => A.lessons.filter(l=>l.u.ph===p).length);
  let acc = 0; const phases = A.PHASES.map((p,i) => { const from = A.addDays(start, Math.round(acc*total)); acc += p.share; const to = A.addDays(start, Math.round(acc*total));
    const done = A.lessons.filter(l=>l.u.ph===p.n && S.lessons[l.id]?.done).length; return {...p, from, to, count:counts[i], done}; });
  let expected = 0; phases.forEach(p => { const span = Math.max(1, A.diffDays(p.from,p.to)); const into = A.diffDays(p.from, t); expected += into<=0 ? 0 : into>=span ? p.count : p.count*into/span; });
  expected = Math.round(expected); const done = A.doneCount(); const left = A.lessons.length - done; const daysLeft = Math.max(1, A.diffDays(t, end));
  const perWeek = Math.round(left / (daysLeft/7) * 10)/10;
  return {start, trip, end, daysToTrip:A.diffDays(t, trip), phases, expected, done, delta: done-expected, perWeek, left, daysLeft}; };
A.todayPlan = () => { const p = A.plan(); const out = []; const due = A.dueCards().length; const mist = A.openMistakes().length; const last = A.S.checks[A.S.checks.length-1];
  const weak = last && last.acc < 70;
  if (due) out.push({k:"rev", t:"Wiederholen", d:Math.min(due,20)+" fällige Vokabeln", min:Math.ceil(Math.min(due,20)*0.3)});
  const n = A.nextLesson();
  if (n && !weak) out.push({k:"next", t: n.type==="boss" ? "Bosskampf" : "Neue Lektion", d: n.type==="boss" ? n.u.boss[0] : n.l.t, min: n.type==="boss"?8:7});
  if (n && p.delta < -3 && !weak && n.type==="lesson") out.push({k:"next2", t:"Aufholen", d:"Eine zweite Lektion bringt dich zurück in den Plan", min:7});
  if (weak) out.push({k:"weak", t:"Festigen statt Neues", d:"Dein letzter Check lag unter 70 % – heute wiederholen wir gezielt", min:8});
  if (mist >= 3) out.push({k:"mist", t:"Meine Fehler", d:mist+" offene Fehler ausbügeln", min:5});
  if (A.doneCount() >= 6) out.push({k:"chat", t:"Gespräch", d: A.phaseOf()>=3 ? "Täglich frei sprechen – jetzt besonders wichtig" : "Kurzes Rollenspiel mit der KI", min:6});
  if (A.doneCount() >= 4 && (!last || A.diffDays(last.d, A.today()) >= 7)) out.push({k:"check", t:"Wochencheck", d:"12 gemischte Aufgaben – passt den Plan an", min:5});
  return out; };

/* Erfolge */
A.award = id => { if (A.S.ach[id]) return; A.S.ach[id] = A.today(); const a = ACH.find(x=>x[0]===id); if (a) A.toast("Erfolg freigeschaltet: "+a[1], "ach"); A.touch(); };
A.checkAch = () => { const S=A.S, d=A.doneCount(), w=A.mastered(), s=S.streak.cur, b=Object.values(S.bosses).filter(x=>x.won && !x.skip).length;
  if (d>=1) A.award("first"); if (d>=10) A.award("l10"); if (d>=25) A.award("l25"); if (d>=50) A.award("l50"); if (d>=A.lessons.length) A.award("l98");
  if (s>=3) A.award("s3"); if (s>=7) A.award("s7"); if (s>=30) A.award("s30"); if (s>=100) A.award("s100");
  if (w>=50) A.award("w50"); if (w>=200) A.award("w200"); if (w>=500) A.award("w500");
  if (b>=1) A.award("boss1"); if (b>=5) A.award("boss5");
  if (S.bosses.u8) A.award("ph1"); if (S.bosses.u15) A.award("ph2"); if (S.bosses.u20) A.award("ph3"); if (S.bosses.u25) A.award("ph4");
  if (S.cnt.chat>=1) A.award("chat1"); if (S.cnt.chat>=10) A.award("chat10"); if (S.cnt.chat>=30) A.award("chat30");
  if (S.cnt.speak>=25) A.award("speak25"); if (S.cnt.speak>=200) A.award("speak200");
  if (S.cnt.rev>=100) A.award("rev100"); if (S.cnt.rev>=1000) A.award("rev1000"); if (S.cnt.fix>=25) A.award("fix25");
  if (A.level()>=10) A.award("lv10"); ["bo","cl","ar","br"].forEach(c => { if (A.countryUnlocked(c)) A.award(c); }); };

/* Toasts */
A.toast = (msg, kind) => { const box = document.getElementById("toasts"); if (!box) return; const el = document.createElement("div"); el.className = "toast "+(kind||""); el.textContent = msg; box.appendChild(el); while (box.children.length > 2) box.firstChild.remove(); setTimeout(()=>el.classList.add("out"), 3200); setTimeout(()=>el.remove(), 3700); };
})();
