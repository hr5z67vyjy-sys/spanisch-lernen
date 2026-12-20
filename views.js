/* Oberfläche: Start, Lernpfad, Karte, Sprechen, Training, Profil, Einrichtung */
(function(){
const A = window.A, esc = A.esc, I = n => A.icon(n);
const VIEWS = ["start","lernpfad","karte","sprechen","training","profil"];
A.view = () => { const h = location.hash.replace("#",""); return VIEWS.includes(h) ? h : "start"; };
A.go = v => { if (location.hash !== "#"+v) location.hash = v; else A.render(); window.scrollTo(0,0); };
A.emit = () => { if (!document.body.classList.contains("playing")) A.render(); };

A.render = () => { const S = A.S; A.ensureDay(); const app = A.$("#app");
  if (!S.onboard) { app.innerHTML = onboarding(); bindOnboarding(); A.$("#nav").hidden = true; return; }
  A.$("#nav").hidden = false; const v = A.view();
  A.$$("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href")==="#"+v || (v==="karte" && a.getAttribute("href")==="#lernpfad")));
  app.innerHTML = topbar() + ({start:home, lernpfad:pathView, karte:mapView, sprechen:talkView, training:trainView, profil:profileView}[v])();
  bindCommon(); ({start:bindHome, lernpfad:bindPath, karte:bindMap, sprechen:bindTalk, training:bindTrain, profil:bindProfile}[v])(); };

function topbar(){ const S = A.S, lp = A.levelProg();
  return `<div class="top"><div class="brand">${A.art.mascot("happy",34)}<b>Vamos</b></div><div class="stats">
   <span class="pill fire ${S.streak.last===A.today()?"lit":""}" title="Serie">${I("fire")}${S.streak.cur}</span>
   <span class="pill xp" title="Erfahrungspunkte">${I("bolt")}${S.xp}</span>
   <span class="pill lv" title="Level ${lp.n}: ${lp.cur}/${lp.span} XP"><b>Lv ${lp.n}</b><i style="--p:${lp.pct}"></i></span></div></div>`; }

/* ---------- Start ---------- */
function home(){ const S = A.S, n = A.nextLesson(), d = A.ensureDay(), xpT = S.xpd[A.today()]||0, gp = Math.min(100, Math.round(100*xpT/S.goal));
  const due = A.dueCards().length, mist = A.openMistakes().length, plan = A.plan(), tp = A.todayPlan(), cef = A.cefr();
  const u = n ? (n.l ? n.l.u : n.u) : A.units[A.units.length-1];
  const h = new Date().getHours(); const greet = h<12?"¡Buenos días":h<19?"¡Buenas tardes":"¡Buenas noches";
  const nextBox = n ? `<button class="hero" id="cont" style="--c:var(--${u.c})"><div class="heroart">${A.art.scene(u.c, 150)}<span class="where">${I("pin")} ${esc(u.city)}, ${esc(REGIONS[u.c].n)}</span></div>
     <div class="herobody"><p class="kick">${n.type==="boss"?"Bosskampf":"Weiterlernen"} · Einheit ${u.ui+1}</p><h2>${esc(n.type==="boss"?u.boss[0]:n.l.t)}</h2><p>${esc(n.type==="boss"?u.boss[1]:n.l.g+" – "+n.l.s)}</p><span class="btn primary">${I("play")} ${n.type==="boss"?"Kampf starten":"Lektion starten"}</span></div></button>`
    : `<div class="hero done">${A.art.scene("br",150)}<div class="herobody"><h2>Kurs abgeschlossen!</h2><p>Halte dein Spanisch mit Gesprächen, Wiederholung und Duellen frisch.</p></div></div>`;
  return `<section class="wrap"><h1 class="greet">${greet}${S.name?", "+esc(S.name):""}!</h1>
  <p class="lead">Noch <b>${plan.daysToTrip}</b> Tage bis Lima · Niveau <b>${cef.code}</b> (${esc(cef.label)}) · ${plan.delta>=2?`<span class="ok">${plan.delta} Lektionen vor dem Plan</span>`:plan.delta<=-2?`<span class="warn">${-plan.delta} Lektionen hinter dem Plan</span>`:`<span class="ok">genau im Plan</span>`}</p>
  <div class="homegrid">${nextBox}
   <div class="card goal"><div class="ringwrap"><div class="ring" style="--p:${gp}"><b>${xpT}</b><small>/ ${S.goal} XP</small></div></div><div><h3>Tagesziel</h3>
     <ul class="quests">${d.q.map(q=>{ const t=A.questTarget(q), c=Math.min(t, q==="xp"?xpT:(d.c[q]||0)); return `<li class="${d.done[q]?"done":""}"><span>${esc(QUESTS.find(x=>x[0]===q)[1])}</span><i><b style="width:${Math.round(100*c/t)}%"></b></i><small>${c}/${t}</small></li>`; }).join("")}</ul>
     <p class="week">${A.weekDays().map(x=>`<span class="${(S.xpd[x]||0)>=S.goal?"met":(S.xpd[x]||0)>0?"some":""} ${x===A.today()?"tod":""}" title="${A.fmtShort(x)}">${["M","D","M","D","F","S","S"][(A.parseD(x).getDay()+6)%7]}</span>`).join("")} <small>Wochenziel: ${A.weekMet()}/${S.wdays} Tage</small></p></div></div>
  </div>
  <h2 class="sec">Heute im Plan</h2><div class="todo">${tp.map(t=>`<button class="todoi" data-k="${t.k}"><span class="ti">${I({rev:"repeat",next:"play",next2:"play",weak:"target",mist:"target",chat:"chat",check:"grad"}[t.k])}</span><span><b>${esc(t.t)}</b><small>${esc(t.d)}</small></span><em>~${t.min} min</em></button>`).join("")}</div>
  <div class="tilegrid">
   <button class="tile2 vocab" data-go="rev"><span class="tic">${I("repeat")}</span><b>Vokabeltraining</b><small>${due?due+" fällig":A.learning()?"Alles wiederholt – Extra-Runde?":"Startet nach der ersten Lektion"}</small></button>
   <button class="tile2 talk" data-go="sprechen"><span class="tic">${I("chat")}</span><b>Gesprächstraining</b><small>${A.aiReady?"Mit der KI Spanisch sprechen":"Dialogtraining & KI-Rollenspiele"}</small></button>
   <button class="tile2 map" data-go="karte"><span class="tic">${I("map")}</span><b>Reisekarte</b><small>${["pe","bo","cl","ar","br"].filter(A.countryUnlocked).length}/5 Länder freigeschaltet</small></button>
   <button class="tile2 stat" data-go="profil"><span class="tic">${I("chart")}</span><b>Statistiken</b><small>${A.mastered()} Wörter sicher · ${Math.round(Object.values(S.mind).reduce((a,b)=>a+b,0))} min gelernt</small></button>
   <button class="tile2 mist" data-go="mist"><span class="tic">${I("target")}</span><b>Meine Fehler</b><small>${mist?mist+" offen":"Keine offenen Fehler"}</small></button>
   <button class="tile2 duel" data-go="duel"><span class="tic">${I("bolt")}</span><b>Blitz-Duell</b><small>60 Sekunden gegen deinen Rekord (${S.duel.best})</small></button>
  </div>
  <div class="minimap card" id="mm"><div>${A.art.map()}</div><div><h3>Deine Route</h3><p>Du lernst dich von Lima über die Anden bis nach Buenos Aires und Rio. Jede besiegte Einheit bringt dich weiter.</p><button class="btn ghost" data-go="karte">${I("map")} Karte öffnen</button></div></div>
  ${A.storage!=="cloud"?`<p class="storage">${I("pin")} Fortschritt wird ${A.storage==="cloud"?"in deinem Claude-Konto":"auf diesem Gerät"} gespeichert${A.storage!=="cloud"?" – melde dich in Claude an, damit er geräteübergreifend gesichert wird":""}.</p>`:""}
  </section>`; }
function bindHome(){ const c = A.$("#cont"); if (c) c.onclick = () => { const n = A.nextLesson(); n.type==="boss" ? A.startBoss(n.u) : A.startLesson(n.l); };
  A.$$(".todoi").forEach(b => b.onclick = () => runTodo(b.dataset.k)); }
function runTodo(k){ const n = A.nextLesson();
  if (k==="rev") A.start("review", A.genReview()); else if (k==="next"||k==="next2") { if (n) n.type==="boss" ? A.startBoss(n.u) : A.startLesson(n.l); }
  else if (k==="mist") A.start("mist", A.genMistakes()); else if (k==="chat") A.go("sprechen"); else if (k==="check") A.start("check", A.genCheck());
  else if (k==="weak") { const items = A.genReview(10).concat(A.genMistakes(6)); A.start("review", A.shuffle(items)); } }

/* ---------- Lernpfad ---------- */
function pathView(){ const cur = A.currentUnit(); const plan = A.plan();
  return `<section class="wrap"><div class="pathhead"><h1>Lernpfad</h1><button class="btn ghost sm" data-go="karte">${I("map")} Karte</button></div>
  ${A.PHASES.map((ph,pi) => { const P = plan.phases[pi]; const us = A.units.filter(u=>u.ph===ph.n);
    return `<div class="phase"><div class="phhead"><span class="phn">Phase ${ph.n}</span><div><h2>${esc(ph.t)} <small>${ph.lvl}</small></h2><p>${esc(ph.d)}</p><p class="phdates">${I("calendar")} ${A.fmtShort(P.from)} – ${A.fmtShort(P.to)} · ${P.done}/${P.count} Lektionen</p></div></div>
    ${us.map(u => unitBlock(u, cur)).join("")}</div>`; }).join("")}</section>`; }
function unitBlock(u, cur){ const S = A.S, un = A.unitUnlocked(u), won = !!S.bosses[u.id]; const done = u.L.filter(l=>S.lessons[l.id]?.done).length;
  return `<div class="unit ${un?"":"locked"} ${u===cur?"current":""}" id="unit-${u.id}" style="--c:var(--${u.c})">
   <div class="uhead"><div class="uart">${A.art.scene(u.c, 96)}</div><div class="uinfo"><p class="kick">Einheit ${u.ui+1} · ${esc(u.city)}${u.lang==="pt"?" · Bonus":""}</p><h3>${esc(u.t)}</h3><p>${esc(u.sub)}</p><div class="ubar"><i style="width:${Math.round(100*done/u.L.length)}%"></i></div></div></div>
   <div class="nodes">${u.L.map((l,i) => { const st = S.lessons[l.id]; const open = A.lessonUnlocked(l); const isNext = open && !st?.done && (i===0 || S.lessons[u.L[i-1].id]?.done);
     return `<button class="node ${st?.done?"done":""} ${open?"":"lock"} ${isNext?"next":""}" data-l="${l.id}" style="--off:${[0,1,0,-1][i%4]}"><span class="nc">${st?.done?I("check"):open?I(isNext?"play":"star"):I("lock")}</span><span class="nl"><b>${esc(l.t)}</b>${st?.done?`<small>${[1,2,3].map(k=>I(k<=(st.stars||1)?"star":"star-o")).join("")}</small>`:`<small>${esc(l.g)}</small>`}</span></button>`; }).join("")}
     <button class="node boss ${won?"done":""} ${un?"":"lock"}" data-boss="${u.id}"><span class="nc">${won?I("crown"):un?I("sword"):I("lock")}</span><span class="nl"><b>${esc(u.boss[0])}</b><small>${won?"Besiegt":A.unitDone(u)?"Bereit zum Kampf!":un?"Bosskampf – oder Einheit damit überspringen":"Gesperrt"}</small></span></button>
   </div>${un?`<details class="gram"><summary>${I("book")} Grammatik dieser Einheit</summary>${u.L.filter(l=>l.gr).map(l=>`<div class="gitem"><b>${esc(l.gr[0])}</b><p>${esc(l.gr[1])}</p></div>`).join("")}</details>`:""}</div>`; }
function bindPath(){ A.$$(".node[data-l]").forEach(b => b.onclick = () => lessonSheet(A.lessonById(b.dataset.l)));
  A.$$(".node[data-boss]").forEach(b => b.onclick = () => bossSheet(A.unitById(b.dataset.boss)));
  const cur = A.currentUnit(); const el = A.$("#unit-"+cur.id); if (el && !A._scrolled) { A._scrolled = true; setTimeout(()=>el.scrollIntoView({block:"start", behavior:"smooth"}), 60); } }
function sheet(html){ const s = document.createElement("div"); s.className = "overlay"; s.innerHTML = `<div class="sheet big" role="dialog">${html}</div>`; document.body.appendChild(s);
  s.onclick = e => { if (e.target===s || e.target.closest("[data-close]")) s.remove(); }; return s; }
A.sheet = sheet;
function lessonSheet(l){ const st = A.S.lessons[l.id], open = A.lessonUnlocked(l), lang = A.lang(l.u);
  const s = sheet(`<button class="x" data-close>${I("close")}</button><p class="kick">Einheit ${l.u.ui+1} · Lektion ${l.li+1}</p><h2>${esc(l.t)}</h2><p><b>Ziel:</b> ${esc(l.g)}<br><b>Situation:</b> ${esc(l.s)}</p>
   <div class="wordchips">${l.w.map(w=>`<span>${A.spk(w[0],lang,"sm")}<b>${esc(w[0].split("|")[0])}</b> ${esc(w[1])}</span>`).join("")}</div>
   ${st?.done?`<p class="sub">Bestwert ${Math.round((st.acc||0)*100)} % · ${st.n||1}× gespielt${st.skip?" · übersprungen":""}</p>`:""}
   <div class="row">${open?`<button class="btn primary" id="ls">${I("play")} ${st?.done?"Wiederholen & Rekord jagen":"Lektion starten"}</button>`:`<p class="sub">${I("lock")} Schließe zuerst die vorherige Lektion ab.</p>`}${st?.done?`<button class="btn ghost" id="ld">${I("chat")} Dialogtraining</button>`:""}</div>`);
  const ls = s.querySelector("#ls"); if (ls) ls.onclick = () => { s.remove(); A.startLesson(l); }; const ld = s.querySelector("#ld"); if (ld) ld.onclick = () => { s.remove(); A.startDrill(l); }; }
function bossSheet(u){ const un = A.unitUnlocked(u), done = A.unitDone(u), b = A.S.bosses[u.id];
  const s = sheet(`<button class="x" data-close>${I("close")}</button><div class="bosshead">${A.art.scene(u.c,120)}</div><p class="kick">Bosskampf · Einheit ${u.ui+1}</p><h2>${esc(u.boss[0])}</h2><p>${esc(u.boss[1])}</p>
   <ul class="bullets"><li>15 anspruchsvolle Aufgaben aus der ganzen Einheit: Schreiben, Hören, Sprechen, Dialoge</li><li>Du hast 3 Leben – jeder Fehler kostet eins</li><li>${done?"Sieg schaltet die nächste Einheit frei":"Noch nicht alle Lektionen gemacht? Ein Sieg überspringt die Einheit (ideal, wenn du den Stoff schon kannst)"}</li></ul>
   ${b?`<p class="sub">Schon besiegt – Bestwert ${Math.round((b.best||0)*100)} %</p>`:""}
   ${un?`<button class="btn primary wide" id="bs">${I("sword")} Kampf starten</button>`:`<p class="sub">${I("lock")} Besiege zuerst den Boss der vorherigen Einheit.</p>`}`);
  const bs = s.querySelector("#bs"); if (bs) bs.onclick = () => { s.remove(); A.startBoss(u); }; }

/* ---------- Karte ---------- */
let mapSel = null;
function mapView(){ const c = mapSel || A.currentUnit().c; const R = REGIONS[c]; const un = A.countryUnlocked(c); const us = A.units.filter(u=>u.c===c);
  return `<section class="wrap"><div class="pathhead"><h1>Reisekarte</h1><button class="btn ghost sm" data-go="lernpfad">${I("path")} Lernpfad</button></div>
  <div class="mapgrid"><div class="mapbox card">${A.art.map({labels:true})}<p class="sub">Tippe auf ein Land. Farbige Länder sind freigeschaltet, Punkte sind deine Lernstationen.</p></div>
  <div class="cinfo card" style="--c:var(--${c})"><div class="cart">${A.art.scene(c,130)}</div><h2>${esc(R.n)} ${un?"":`<small class="lockt">${I("lock")} noch gesperrt</small>`}</h2><p class="sub">${esc(R.cap)} · ${esc(R.cur)}</p><p>${esc(R.tip)}</p>
   <h3>So klingt es</h3><ul class="bullets">${R.sound.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>
   <h3>Typische Wörter</h3><div class="wordchips">${R.words.map(w=>`<span>${A.spk(w[0],c==="br"?"pt":"es","sm")}<b>${esc(w[0])}</b> ${esc(w[1])}</span>`).join("")}</div>
   <h3>Gut zu wissen</h3><ul class="bullets">${R.sit.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>
   <h3>Lernwelten in ${esc(R.n)}</h3><div class="ulist">${us.map(u=>`<button class="ulink ${A.unitUnlocked(u)?"":"lock"}" data-unit="${u.id}"><b>${esc(u.t)}</b><small>${esc(u.city)} · ${A.S.bosses[u.id]?"besiegt":A.unitUnlocked(u)?"offen":"gesperrt"}</small></button>`).join("")}</div></div></div></section>`; }
function bindMap(){ A.$$(".samap .cty.act").forEach(p => p.onclick = () => { mapSel = p.dataset.c; A.render(); });
  A.$$(".samap .ucity").forEach(g => g.onclick = () => { const u = A.unitById(g.dataset.u); mapSel = u.c; A.render(); });
  A.$$(".ulink").forEach(b => b.onclick = () => { A._scrolled = true; A.go("lernpfad"); setTimeout(()=>{ const el = A.$("#unit-"+b.dataset.unit); el && el.scrollIntoView({block:"start"}); }, 80); }); }

/* ---------- Sprechen ---------- */
function talkView(){ const ph = A.phaseOf(); const S = A.S;
  const roles = ROLES.filter(r=>r.id!=="free");
  return `<section class="wrap"><h1>Gesprächstraining</h1>
  ${A.aiReady?`<p class="lead">Echte Gespräche mit KI-Figuren. Sie reagieren frei auf das, was du sagst, passen sich deinem Niveau (${A.cefr().code}) an und unterbrechen dich nicht. Danach bekommst du eine Auswertung mit Korrekturen und neuen Wörtern.</p>`
   :`<div class="notice">${I("bulb")} Die KI-Gespräche brauchen die Freigabe, dass diese App Claude fragen darf. Sie erscheint beim ersten Gespräch – falls du sie abgelehnt hast, kannst du sie im Berechtigungsmenü der App wieder erlauben. Das Dialogtraining unten funktioniert immer.</div>`}
  <div class="roles">${roles.map(r=>`<button class="role" data-role="${r.id}" ${A.aiReady?"":"disabled"}>${A.art.avatar(r.id)}<span><b>${esc(r.n)}</b><small>${esc(r.r)}</small><em>${esc(r.goal)}</em></span>${r.ph>ph?`<span class="tag">ab Phase ${r.ph}</span>`:`<span class="tag ok">${esc(REGIONS[r.c].n)}</span>`}</button>`).join("")}</div>
  <h2 class="sec">Freies Gespräch</h2><div class="card free"><p>Rede mit Lucía aus Lima über alles, was dich interessiert.</p><div class="chips">${FREE_TOPICS.map(t=>`<button class="chip" data-topic="${esc(t)}" ${A.aiReady?"":"disabled"}>${esc(t)}</button>`).join("")}</div>
   <div class="crow"><input id="owntopic" placeholder="Eigenes Thema …" maxlength="80"><button class="btn primary sm" id="ownbtn" ${A.aiReady?"":"disabled"}>Los</button></div></div>
  <h2 class="sec">Dialogtraining (ohne KI)</h2><p class="sub">Antworte in den Dialogen deiner Lektionen selbst – schreibend oder diktiert.</p>
  <div class="ulist">${A.lessons.filter(l=>S.lessons[l.id]?.done).slice(-8).reverse().map(l=>`<button class="ulink" data-drill="${l.id}"><b>${esc(l.t)}</b><small>${esc(l.s)}</small></button>`).join("") || `<p class="sub">Schließe eine Lektion ab, um ihren Dialog zu trainieren.</p>`}</div>
  ${S.chats.length?`<h2 class="sec">Deine letzten Gespräche</h2><div class="hist">${S.chats.slice(0,8).map(c=>{ const r = ROLES.find(x=>x.id===c.role)||ROLES[0]; return `<div class="hrow">${A.art.avatar(r.id)}<span><b>${esc(r.n)}</b><small>${A.fmtShort(c.d)} · ${c.turns} Antworten${c.lvl?" · "+esc(c.lvl):""}</small></span><em>${c.score!=null?c.score+" P.":"–"}</em></div>`; }).join("")}</div>`:""}
  </section>`; }
function bindTalk(){ A.$$(".role").forEach(b => b.onclick = () => A.startChat(b.dataset.role));
  A.$$(".chip[data-topic]").forEach(b => b.onclick = () => A.startChat("free", b.dataset.topic));
  const ob = A.$("#ownbtn"); if (ob) ob.onclick = () => { const t = A.$("#owntopic").value.trim(); if (t) A.startChat("free", t); };
  A.$$("[data-drill]").forEach(b => b.onclick = () => A.startDrill(A.lessonById(b.dataset.drill))); }

/* ---------- Training ---------- */
let vocabUnit = null, vq = "";
function trainView(){ const S = A.S, due = A.dueCards().length, mist = A.openMistakes(); const cats = {}; mist.forEach(m=>cats[m.cat]=(cats[m.cat]||0)+1);
  const last = S.checks[S.checks.length-1];
  const units = A.units.filter(u=>u.L.some(l=>S.lessons[l.id]?.done)); const sel = vocabUnit && A.unitById(vocabUnit) || units[units.length-1];
  const extra = Object.entries(S.cards).filter(([,c])=>c.src==="chat");
  return `<section class="wrap"><h1>Training</h1>
  <div class="tilegrid">
   <button class="tile2 vocab" id="trev"><span class="tic">${I("repeat")}</span><b>Vokabeln wiederholen</b><small>${due?due+" fällig":"Schwächste Wörter üben"}</small></button>
   <button class="tile2 mist" id="tmist" ${mist.length?"":"disabled"}><span class="tic">${I("target")}</span><b>Meine Fehler</b><small>${mist.length} offen</small></button>
   <button class="tile2 duel" id="tduel"><span class="tic">${I("bolt")}</span><b>Blitz-Duell</b><small>Rekord: ${S.duel.best}</small></button>
   <button class="tile2 stat" id="tcheck" ${A.doneCount()>=4?"":"disabled"}><span class="tic">${I("grad")}</span><b>Wochencheck</b><small>${last?"Zuletzt "+last.acc+" % am "+A.fmtShort(last.d):"Ab 4 Lektionen"}</small></button>
  </div>
  <h2 class="sec">Meine Fehler</h2>${mist.length?`<div class="cats">${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="cat"><b>${v}</b> ${esc(k)}</span>`).join("")}</div>
   <div class="mlist">${mist.slice(0,12).map(m=>`<div class="mrow">${A.spk(m.es,m.lg,"sm")}<span><b>${esc(m.es)}</b><small>${m.you?`Du: „${esc(m.you)}“ · `:""}${esc(m.de)}${m.n>1?` · ${m.n}×`:""}</small></span></div>`).join("")}</div>`:`<p class="sub">Keine offenen Fehler. Stark!</p>`}
  ${S.mist.some(m=>m.fx)?`<p class="sub">${S.cnt.fix} Fehler insgesamt ausgebügelt.</p>`:""}
  <h2 class="sec">Vokabeltrainer</h2>
  <p class="sub">${A.learning()} Wörter im Training · ${A.mastered()} sicher (Wiederholung alle 3+ Wochen). Wenige Wörter, dafür richtig – schwierige kommen öfter, sichere seltener.</p>
  <div class="crow"><input id="vq" placeholder="Wort suchen (Spanisch oder Deutsch) …" value="${esc(vq)}"></div>
  ${vq ? vocabList(Object.entries(S.cards).filter(([,c])=>A.normNoAcc(c.es+" "+c.de).includes(A.normNoAcc(vq))).slice(0,40))
   : units.length ? `<div class="chips">${units.map(u=>`<button class="chip ${u===sel?"on":""}" data-vu="${u.id}">${u.ui+1}. ${esc(u.t)}</button>`).join("")}${extra.length?`<button class="chip ${vocabUnit==="chat"?"on":""}" data-vu="chat">Aus Gesprächen (${extra.length})</button>`:""}</div>
     ${vocabUnit==="chat" ? vocabList(extra) : vocabList(sel.L.flatMap(l=>l.w).map(w=>[A.cardId(w[0],A.lang(sel)), A.S.cards[A.cardId(w[0],A.lang(sel))] || {es:w[0].split("|")[0], de:w[1], n:w[2], lg:A.lang(sel), r:0, i:0}]).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i))}`
   : `<p class="sub">Nach deiner ersten Lektion erscheinen hier deine Wörter.</p>`}
  <h2 class="sec">Grammatik-Spickzettel</h2><div class="gramlist">${A.lessons.filter(l=>l.gr && A.unitUnlocked(l.u)).map(l=>`<details class="gitem"><summary><b>${esc(l.gr[0])}</b><small>Einheit ${l.u.ui+1}</small></summary><p>${esc(l.gr[1])}</p>${l.gr[2].map(x=>`<p>${A.spk(x[0],A.lang(l.u),"sm")} <b>${esc(x[0])}</b> – ${esc(x[1])}</p>`).join("")}</details>`).join("")}</div>
  </section>`; }
function vocabList(rows){ return `<div class="vlist">${rows.map(([id,c])=>{ const s = A.strength(c); return `<div class="vrow">${A.spk(c.es,c.lg,"sm")}<span><b>${esc(c.es)}</b><small>${esc(c.de)}${c.n?` · ${esc(c.n)}`:""}</small></span><i class="str s${s}" title="Stärke ${s}/5">${[1,2,3,4,5].map(k=>`<b class="${k<=s?"on":""}"></b>`).join("")}</i></div>`; }).join("") || `<p class="sub">Nichts gefunden.</p>`}</div>`; }
function bindTrain(){ A.$("#trev").onclick = () => A.start("review", A.genReview()); const tm = A.$("#tmist"); tm.onclick = () => A.start("mist", A.genMistakes());
  A.$("#tduel").onclick = A.startDuel; A.$("#tcheck").onclick = () => A.start("check", A.genCheck());
  A.$$("[data-vu]").forEach(b => b.onclick = () => { vocabUnit = b.dataset.vu; A.render(); });
  const q = A.$("#vq"); q.oninput = () => { vq = q.value; clearTimeout(q._t); q._t = setTimeout(() => { A.render(); const n = A.$("#vq"); n.focus(); n.selectionStart = n.selectionEnd = n.value.length; }, 350); }; }

/* ---------- Profil ---------- */
function profileView(){ const S = A.S, lp = A.levelProg(), plan = A.plan(), cef = A.cefr();
  const days = Array.from({length:14},(_,i)=>A.addDays(A.today(), i-13)); const mx = Math.max(S.goal, ...days.map(d=>S.xpd[d]||0));
  const mins = Math.round(Object.values(S.mind).reduce((a,b)=>a+b,0)); const sk = [["vocab","Wortschatz"],["listen","Hören"],["write","Schreiben"],["speak","Sprechen"],["grammar","Satzbau"]];
  return `<section class="wrap"><h1>${S.name?esc(S.name):"Dein Profil"}</h1>
  <div class="kpis"><div><b>${cef.code}</b><span>Niveau · ${esc(cef.label)}</span></div><div><b>${lp.n}</b><span>Level · ${lp.cur}/${lp.span} XP</span></div><div><b>${S.streak.cur}</b><span>Tage Serie · Rekord ${S.streak.best}${S.streak.fz?` · ${S.streak.fz}× Schutz`:""}</span></div><div><b>${A.mastered()}</b><span>Wörter sicher · ${A.learning()} im Training</span></div><div><b>${A.doneCount()}</b><span>von ${A.lessons.length} Lektionen</span></div><div><b>${mins}</b><span>Minuten gelernt</span></div></div>
  <h2 class="sec">XP der letzten 14 Tage</h2><div class="bars">${days.map(d=>{ const v=S.xpd[d]||0; return `<div class="b ${v>=S.goal?"met":""}" title="${A.fmtShort(d)}: ${v} XP"><i style="height:${Math.round(100*v/mx)}%"></i><small>${A.parseD(d).getDate()}</small></div>`; }).join("")}<span class="goalline" style="bottom:${Math.round(100*S.goal/mx)}%"></span></div>
  <h2 class="sec">Fähigkeiten</h2><div class="skills">${sk.map(([k,n])=>{ const p = A.skillPct(k); return `<div class="sk"><span>${n}</span><i><b style="width:${p??0}%"></b></i><em>${p==null?"–":p+" %"}</em></div>`; }).join("")}</div>
  <h2 class="sec">Lernplan bis ${A.fmtDate(plan.trip)}</h2>
  <div class="card plan"><p>${plan.delta>=2?`Du bist <b>${plan.delta} Lektionen vor dem Plan</b>. Super – nutze die Zeit für Gespräche!`:plan.delta<=-2?`Du bist <b>${-plan.delta} Lektionen hinter dem Plan</b>. Mit etwa <b>${plan.perWeek} Lektionen pro Woche</b> bist du rechtzeitig fertig.`:`Du bist <b>genau im Plan</b>. Weiter so mit etwa ${plan.perWeek} Lektionen pro Woche.`} Noch ${plan.left} Lektionen, ${plan.daysLeft} Tage bis zur letzten Woche vor dem Abflug.</p>
   <div class="timeline">${plan.phases.map(p=>{ const now = A.today()>=p.from && A.today()<p.to; return `<div class="tl ${now?"now":""} ${p.done===p.count?"full":""}"><b>Phase ${p.n}: ${esc(p.t)}</b><small>${A.fmtShort(p.from)} – ${A.fmtShort(p.to)} · Ziel ${p.lvl}</small><i><em style="width:${Math.round(100*p.done/p.count)}%"></em></i><small>${p.done}/${p.count} Lektionen</small></div>`; }).join("")}</div>
   <p class="sub">Der Plan passt sich an: Wochenchecks unter 70 % schieben Wiederholung vor neuen Stoff, Bosskämpfe können Einheiten überspringen, und dein Tempo verteilt den Rest automatisch bis zur Reise.</p></div>
  <h2 class="sec">Erfolge <small>${Object.keys(S.ach).length}/${ACH.length}</small></h2><div class="achs">${ACH.map(a=>`<div class="ach ${S.ach[a[0]]?"got":""}" title="${esc(a[2])}"><span>${I(a[3])}</span><b>${esc(a[1])}</b><small>${S.ach[a[0]]?A.fmtShort(S.ach[a[0]]):esc(a[2])}</small></div>`).join("")}</div>
  <h2 class="sec">Einstellungen</h2><div class="card settings">
   <label>Dein Name<input id="sname" value="${esc(S.name)}" maxlength="30"></label>
   <label>Tagesziel<select id="sgoal">${[[20,"Locker · ca. 10 min"],[40,"Normal · ca. 15–20 min"],[60,"Ernsthaft · ca. 30 min"],[90,"Intensiv · 45 min"]].map(([v,t])=>`<option value="${v}" ${S.goal==v?"selected":""}>${v} XP – ${t}</option>`).join("")}</select></label>
   <label>Lerntage pro Woche<select id="swd">${[3,4,5,6,7].map(v=>`<option ${S.wdays==v?"selected":""}>${v}</option>`).join("")}</select></label>
   <label>Abflug nach Lima<input type="date" id="strip" value="${esc(S.set.trip)}"></label>
   <label>Stimme<select id="svoice"><option value="auto" ${S.set.voice==="auto"?"selected":""}>Automatisch${A.ttsReady?" (Claude-Stimme)":""}</option><option value="device" ${S.set.voice==="device"?"selected":""}>Gerätestimme${A.deviceVoiceName()?" – "+esc(A.deviceVoiceName()):""}</option></select></label>
   <label>Sprechtempo<select id="srate">${[[.8,"Langsamer"],[1,"Normal"],[1.15,"Schneller"]].map(([v,t])=>`<option value="${v}" ${S.set.rate==v?"selected":""}>${t}</option>`).join("")}</select></label>
   <label class="tog"><input type="checkbox" id="sauto" ${S.set.auto?"checked":""}> Audio automatisch abspielen</label>
   <label class="tog"><input type="checkbox" id="ssfx" ${S.set.sfx?"checked":""}> Soundeffekte</label>
   <label class="tog"><input type="checkbox" id="shard" ${S.set.hard?"checked":""}> Schwerer Modus (mehr selbst schreiben)</label>
   <p class="sub">${I("pin")} Speicherort: ${A.storage==="cloud"?"dein Claude-Konto (geräteübergreifend) und dieses Gerät":"nur dieses Gerät"}. Mikrofon: ${A.micAvailable()?"verfügbar":"über die Diktiertaste der Tastatur"}. KI: ${A.aiReady?"verfügbar":"nicht freigegeben"}.</p>
   <button class="btn ghost danger" id="sreset">Fortschritt zurücksetzen</button></div>
  </section>`; }
function bindProfile(){ const S = A.S; const on = (id, fn) => { const el = A.$("#"+id); if (el) el.onchange = () => { fn(el); A.touch(); A.render(); }; };
  on("sname", e=>S.name=e.value.trim()); on("sgoal", e=>S.goal=+e.value); on("swd", e=>S.wdays=+e.value); on("strip", e=>{ if (e.value) S.set.trip=e.value; });
  on("svoice", e=>S.set.voice=e.value); on("srate", e=>S.set.rate=+e.value); on("sauto", e=>S.set.auto=e.checked); on("ssfx", e=>S.set.sfx=e.checked); on("shard", e=>S.set.hard=e.checked);
  A.$("#sreset").onclick = () => { const s = sheet(`<h2>Wirklich alles zurücksetzen?</h2><p>XP, Serie, Lektionen, Vokabeln und Fehler werden gelöscht. Das kann nicht rückgängig gemacht werden.</p><div class="row"><button class="btn ghost" data-close>Abbrechen</button><button class="btn danger" id="rs">Zurücksetzen</button></div>`);
    s.querySelector("#rs").onclick = async () => { await A.resetAll(); s.remove(); A.render(); }; }; }

/* ---------- Gemeinsam ---------- */
function bindCommon(){ A.$$("[data-go]").forEach(b => b.onclick = () => { const g = b.dataset.go;
  if (g==="rev") A.start("review", A.genReview()); else if (g==="mist") { A.openMistakes().length ? A.start("mist", A.genMistakes()) : A.toast("Keine offenen Fehler!", ""); } else if (g==="duel") A.startDuel(); else A.go(g); }); }

/* ---------- Einrichtung ---------- */
let ob = {step:0, name:"", goal:40, start:"zero"};
function onboarding(){ const st = ob.step;
  if (st===0) return `<section class="onb"><div class="onbart">${A.art.scene("pe",220)}<div class="onbm">${A.art.mascot("happy",130)}</div></div><h1>¡Hola! Ich bin Lupe.</h1><p class="lead">Ich bringe dich bis September 2027 so weit, dass du in Lima aus dem Flugzeug steigst und einfach losredest. Jeden Tag 15–30 Minuten, mit echten Reisesituationen aus Peru, Bolivien, Chile, Argentinien und Brasilien.</p><button class="btn primary wide" id="o1">Los geht's</button></section>`;
  if (st===1) return `<section class="onb"><h1>Wie heißt du?</h1><p class="lead">So spricht dich die App an. Die KI-Gesprächspartner benutzen deinen Namen nicht.</p><input id="oname" class="inp" placeholder="Dein Vorname" maxlength="30" value="${esc(ob.name)}"><h2>Dein Tagesziel</h2><div class="opts">${[[20,"Locker","ca. 10 Minuten"],[40,"Normal","15–20 Minuten – empfohlen"],[60,"Ernsthaft","ca. 30 Minuten"]].map(([v,t,d])=>`<button class="opt ${ob.goal===v?"sel":""}" data-goal="${v}"><b>${t}</b> · ${v} XP <small>${d}</small></button>`).join("")}</div><button class="btn primary wide" id="o2">Weiter</button></section>`;
  return `<section class="onb"><h1>Wo fängst du an?</h1><div class="opts"><button class="opt ${ob.start==="zero"?"sel":""}" data-st="zero"><b>Bei null</b><small>Ich kann noch (fast) kein Spanisch</small></button><button class="opt ${ob.start==="test"?"sel":""}" data-st="test"><b>Einstufungstest</b><small>Ich kann schon etwas – 18 kurze Fragen, dann startest du an der richtigen Stelle</small></button></div>
   <p class="sub">${I("calendar")} Dein Plan läuft bis zum Abflug am ${A.fmtDate(A.S.set.trip)} – das Datum kannst du später im Profil ändern.</p><button class="btn primary wide" id="o3">Starten</button></section>`; }
function bindOnboarding(){ const o1 = A.$("#o1"); if (o1) o1.onclick = () => { ob.step=1; A.render(); };
  A.$$("[data-goal]").forEach(b => b.onclick = () => { ob.name = A.$("#oname").value; ob.goal = +b.dataset.goal; A.render(); });
  const o2 = A.$("#o2"); if (o2) o2.onclick = () => { ob.name = A.$("#oname").value.trim(); ob.step = 2; A.render(); };
  A.$$("[data-st]").forEach(b => b.onclick = () => { ob.start = b.dataset.st; A.render(); });
  const o3 = A.$("#o3"); if (o3) o3.onclick = () => { const S = A.S; S.name = ob.name; S.goal = ob.goal; S.onboard = true; S.created = A.today(); A.touch(); A.save();
    if (ob.start==="test") A.start("placement", A.genPlacement()); else { S.placed = true; A.render(); } }; }
A.finishPlacement = (P) => { const S = A.S; const res = {}; P.items.forEach((e,i)=>{ res[e.cp] = res[e.cp] || [0,0]; });
  /* Ergebnis je Checkpoint aus den Antworten rekonstruieren */
  const cps = [...new Set(P.items.map(e=>e.cp))]; let startUi = 0;
  for (const cp of cps) { const r = P.log.filter(x=>x.cp===cp); if (r.filter(x=>x.ok).length >= 2) startUi = cp+1; else break; }
  if (startUi > 0) A.units.slice(0, startUi).forEach((u,k) => { S.bosses[u.id] = {won:true, best:0, d:A.today(), skip:true};
    u.L.forEach((l,j) => { S.lessons[l.id] = {done:true, acc:.8, stars:1, n:0, last:A.today(), ts:Date.now(), skip:true}; l.w.forEach((w,m) => A.addCard(w[0], w[1], {n:w[2], src:"lesson", due:A.addDays(A.today(), 1+((k*7+j*3+m)%21))})); }); });
  S.placed = true; A.touch(); A.save(); const u = A.units[Math.min(startUi, A.units.length-1)];
  A.$("#play").innerHTML = `<main class="pbody done"><div class="trophy">${A.art.mascot("happy")}</div><h1>${startUi? "Du startest bei Einheit "+(startUi+1) : "Wir starten bei den Grundlagen"}</h1><p class="sub">${startUi? "„"+esc(u.t)+"“ – die Einheiten davor sind freigeschaltet und ihre Wörter kommen nach und nach in die Wiederholung." : "Kein Problem – genau dafür ist Phase 1 da."}</p></main><footer class="pfoot"><button class="btn primary wide" id="pdone">Zum Start</button></footer>`;
  A.$("#pdone").onclick = () => { A.$("#play").hidden = true; A.$("#play").innerHTML = ""; document.body.classList.remove("playing"); A.render(); }; };
})();
