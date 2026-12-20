/* KI: Gesprächssimulationen, Schreibfeedback, Erklärungen */
(function(){
const A = window.A, esc = A.esc;
let sample = null; A.aiReady = false;
A.initAI = async () => { try { const cl = window.claude; if (!cl || !cl.use) return; sample = await cl.use("sample"); A.aiReady = !!sample; A.emit && A.emit("ai"); } catch(e){} };
const LV = {
 A0:"Absoluter Anfänger. Nur sehr kurze Sätze (max. 6 Wörter), nur Präsens, die häufigsten Wörter, sehr langsam und deutlich. Wiederhole Schlüsselwörter.",
 A1:"Anfänger. Kurze, einfache Sätze (max. 8–10 Wörter), Präsens und ir a + Infinitiv, Alltagswortschatz. Keine Redewendungen.",
 "A1+":"Anfänger mit Grundlagen. Einfache Sätze, Präsens, ir a, einfache Fragen. Gelegentlich ein neues Wort, das aus dem Kontext klar wird.",
 A2:"Grundlegende Kenntnisse. Einfache Vergangenheit (indefinido, imperfecto) erlaubt, Sätze bis ca. 12 Wörter, ab und zu eine typische regionale Wendung.",
 "A2+":"Alltagstauglich. Normales, einfaches Alltagsspanisch, Vergangenheit und Zukunft, regionale Ausdrücke in Maßen.",
 B1:"Selbstständig. Natürliches Spanisch in normalem Tempo, Redewendungen, regionale Ausdrücke, Subjuntivo in häufigen Wendungen.",
 "B1+":"Gesprächssicher. Natürliches, umgangssprachliches Spanisch wie mit Einheimischen, inkl. Slang der Region; nur bei Unverständnis vereinfachen.",
 B2:"Fortgeschritten. Völlig natürliches, schnelles Spanisch mit Slang, Humor und Ironie."};
const vocab = () => Object.values(A.S.cards).filter(c=>c.lg!=="pt").sort((a,b)=>b.i-a.i).slice(0,70).map(c=>c.es).join(", ");
async function ask(prompt, o={}){ if (!sample) throw {code:"not_granted"};
  try { return await sample.json(prompt, {modelTier:o.tier||"default", ...(o.signal?{signal:o.signal}:{})}); }
  catch(e){ if (e && e.code==="not_granted") { A.aiReady = false; A.toast("KI-Funktionen wurden nicht erlaubt.", ""); } else if (e && e.code==="rate_limited") A.toast("Die KI braucht eine kurze Pause – gleich nochmal versuchen.", ""); throw e; } }
A.aiAsk = ask;

A.aiWriteCheck = async (e, text) => { const lang = e.lang==="pt"?"Portugiesisch":"Spanisch (lateinamerikanisch)";
  const r = await ask(`Du bist eine freundliche Sprachlehrerin in einer Lern-App. Ein deutscher Lerner (Niveau ${A.cefr().code}) bearbeitet diese Aufgabe auf ${lang}: "${e.prompt}". Erwartete Ausdrücke (nicht Pflicht): ${e.kw.join(", ")}.
Antwort des Lerners: """${text}"""
Bewerte: Ist die Antwort verständlich und passt sie zur Aufgabe? Kleine Fehler sind okay (ok=true), wenn man es verstehen würde.
Antworte NUR als JSON: {"ok": true/false, "feedback": "1–2 ermutigende Sätze auf Deutsch", "better": "eine natürliche, korrigierte Version auf ${lang}", "errors": [{"you":"falscher Teil","better":"korrigiert","why":"kurze Erklärung auf Deutsch"}]}`);
  return r && typeof r==="object" ? {ok:!!r.ok, feedback:String(r.feedback||""), better:String(r.better||""), errors:Array.isArray(r.errors)?r.errors.map(x=>({you:String(x.you||""),better:String(x.better||""),why:String(x.why||"")})):[]} : null; };
A.aiExplain = async (e, you) => { const r = await ask(`Ein deutscher Spanischlerner hat bei einer Übung geantwortet: "${you||"(nichts)"}". Die erwartete Lösung ist: "${(e.ans||e.a||e.es||"").split("|")[0]}"${e.de?` (Bedeutung: ${e.de})`:""}. Erkläre in 2–3 kurzen, freundlichen Sätzen auf Deutsch, was der Unterschied ist und welche Regel dahintersteckt. Antworte als JSON: {"text":"..."}`, {tier:"default"}); return String(r && r.text || ""); };
A.aiJudge = async (e, you) => { const r = await ask(`Übersetzungsübung in einer Spanisch-Lern-App (lateinamerikanisches Spanisch). Ausgangssatz: "${e.de || e.prompt || ""}". Musterlösung: "${(e.ans||e.es).split("|")[0]}". Antwort des Lerners: "${you}". Ist die Antwort des Lerners eine korrekte, natürliche Übersetzung mit gleicher Bedeutung (andere Wortwahl oder Wortstellung ist erlaubt, Grammatikfehler nicht, fehlende Akzente sind okay)? Antworte als JSON: {"correct": true/false, "reason": "ein kurzer Satz auf Deutsch"}`); return r ? {correct:!!r.correct, reason:String(r.reason||"")} : null; };

/* ---------- Gespräche ---------- */
let C = null;
A.chat = () => C;
A.startChat = (roleId, topic) => { const role = ROLES.find(r=>r.id===roleId); if (!role) return;
  if (!A.aiReady) { A.toast("Für KI-Gespräche braucht die App die Freigabe „Claude fragen“. Probier solange das Dialogtraining.", ""); return; }
  const opener = A.rnd(role.o); C = {role, topic: topic||"", msgs:[{who:"ai", es: topic && role.id==="free" ? null : opener, de:null}], t0:Date.now(), busy:false, ended:false};
  document.body.classList.add("playing"); A.$("#play").hidden = false; renderChat();
  if (topic && role.id==="free") turn(); else { const m = C.msgs[0]; if (A.S.set.auto) A.say(m.es, {region:role.c}); translateOpener(m); } };
async function translateOpener(m){ try { const r = await ask(`Übersetze ins Deutsche und gib 3 mögliche einfache Antworten eines Lerners (Niveau ${A.cefr().code}) auf Spanisch mit deutscher Übersetzung. Satz: "${m.es}". JSON: {"de":"...","hints":[{"es":"...","de":"..."}]}`, {tier:"default"}); m.de = String(r.de||""); m.hints = (r.hints||[]).slice(0,3); renderMsgs(); } catch(e){} }
function prompt(){ const r = C.role, lv = A.cefr().code;
  const hist = C.msgs.filter(m=>m.es).map(m => (m.who==="ai"?r.n:"Lerner")+": "+m.es).join("\n");
  return `Du spielst in einer Sprachlern-App eine Figur in einem realistischen Rollenspiel auf Spanisch.
FIGUR: ${r.p}
SZENE: ${r.sc}${C.topic?`\nTHEMA, über das der Lerner sprechen möchte: ${C.topic}`:""}
LERNER: Deutscher, 18, bereitet eine mehrmonatige Südamerika-Reise vor. Sprachniveau ${lv}: ${LV[lv]||LV.A1}
Wörter, die der Lerner schon kennt (Auswahl): ${vocab()||"hola, gracias, por favor, sí, no"}
REGELN:
- Antworte nur als deine Figur, auf Spanisch, 1–3 kurze Sätze, passend zum Niveau.
- Geh konkret auf das ein, was der Lerner gesagt hat, und halte das Gespräch mit einer Rückfrage am Laufen. Keine vorgefertigten Abläufe – reagiere flexibel.
- Korrigiere den Lerner NICHT. Wenn du etwas nicht verstehst, frag natürlich nach oder formuliere einfacher.
- Schreibt der Lerner Deutsch oder Englisch, antworte freundlich auf Spanisch und hilf mit einem einfachen Satz.
- Nach etwa 10–14 Wechseln (oder wenn die Situation erledigt ist) beendest du das Gespräch natürlich und setzt "end": true.
VERLAUF:
${hist}
Antworte NUR als JSON: {"reply":"Antwort der Figur auf Spanisch","de":"deutsche Übersetzung","hints":[{"es":"mögliche Antwort des Lerners","de":"Übersetzung"},{"es":"...","de":"..."},{"es":"...","de":"..."}],"end":false}`; }
async function turn(){ if (!C || C.busy) return; C.busy = true; renderMsgs();
  try { const r = await ask(prompt()); if (!C) return; const m = {who:"ai", es:String(r.reply||"…"), de:String(r.de||""), hints:Array.isArray(r.hints)?r.hints.slice(0,3).map(h=>({es:String(h.es||""),de:String(h.de||"")})):[]};
    if (C.msgs[0] && C.msgs[0].es===null) C.msgs.shift(); C.msgs.push(m); if (r.end) C.suggestEnd = true;
    if (A.S.set.auto) A.say(m.es, {region:C.role.c}); }
  catch(e){ C && C.msgs.push({who:"sys", es:"Die Verbindung zur KI hat gerade nicht geklappt. Schick deine Nachricht einfach nochmal."}); }
  if (C) { C.busy = false; renderMsgs(); } }
function send(text){ text = text.trim(); if (!text || !C || C.busy) return; C.msgs.push({who:"me", es:text}); const i = A.$("#cin"); if (i) i.value = ""; turn(); }

function renderChat(){ const r = C.role; const p = A.$("#play");
  p.innerHTML = `<header class="ph chath"><button class="x" id="cx" aria-label="Schließen">${A.icon("close")}</button><div class="who">${A.art.avatar(r.id)}<div><b>${esc(r.n)}</b><small>${esc(r.r)}</small></div></div><button class="btn sm ghost" id="cend">Beenden</button></header>
  <div class="scene"><b>Situation:</b> ${esc(r.sc)} <b>Ziel:</b> ${esc(r.goal)}</div>
  <main class="chatbody" id="cb"></main>
  <footer class="chatfoot"><div class="hints" id="hints"></div><div class="crow">${A.micAvailable()?`<button class="micbtn sm" id="cmic" aria-label="Sprechen">${A.icon("mic")}</button>`:""}<textarea id="cin" rows="1" placeholder="Antworte auf Spanisch …" autocapitalize="sentences"></textarea><button class="btn primary sm" id="csend" aria-label="Senden">${A.icon("send")}</button></div>
  <div class="row tools"><button class="link" id="chelp">${A.icon("bulb")} Hilfe</button>${A.accentsInline()}</div></footer>`;
  A.$("#cx").onclick = () => { if (C.msgs.filter(m=>m.who==="me").length>=2 && !C.ended) { analyze(); } else closeChat(); };
  A.$("#cend").onclick = analyze; A.$("#csend").onclick = () => send(A.$("#cin").value);
  const cin = A.$("#cin"); cin.onkeydown = ev => { if (ev.key==="Enter" && !ev.shiftKey) { ev.preventDefault(); send(cin.value); } };
  A.$("#chelp").onclick = () => { C.showHints = !C.showHints; renderMsgs(); };
  A.$$(".acc", p).forEach(b => b.onclick = () => { const s = cin.selectionStart ?? cin.value.length; cin.value = cin.value.slice(0,s)+b.dataset.c+cin.value.slice(s); cin.focus(); cin.selectionStart = cin.selectionEnd = s+1; });
  const mic = A.$("#cmic"); if (mic) { let base = "";
    A.onDictPartial = t => { cin.value = (base + " " + t).trim(); }; A.onDictFinal = t => { base = (base + t).trim(); cin.value = base; };
    A.onDictState = ev => { mic.classList.toggle("on", ev.state!=="idle"); if (ev.state==="idle" && base && ev.reason==="stopped") {} };
    mic.onclick = () => { if (A.micActive()) { A.micStop(); return; } base = cin.value.trim(); A.micStart("es").catch(err => { if (err.retry) A.toast("Bitte noch einmal tippen.",""); else if (err.code!=="stopped") A.toast("Mikrofon gerade nicht verfügbar.",""); }); }; }
  renderMsgs(); }
function renderMsgs(){ const cb = A.$("#cb"); if (!cb || !C) return;
  cb.innerHTML = C.msgs.filter(m=>m.es).map((m,i) => m.who==="sys" ? `<p class="sys">${esc(m.es)}</p>` : m.who==="ai" ? `<div class="bubble them">${A.spk(m.es,"es","sm")}<span>${esc(m.es)}${m.showDe&&m.de?`<small>${esc(m.de)}</small>`:""}<span class="btools"><button class="link" data-tr="${i}">${m.showDe?"Ausblenden":"Übersetzen"}</button><button class="link" data-slow="1" data-say="${esc(m.es)}" data-lang="es">Langsam</button></span></span></div>` : `<div class="bubble me"><span>${esc(m.es)}</span></div>`).join("")
    + (C.busy ? `<div class="bubble them typing"><span><i></i><i></i><i></i></span></div>` : "")
    + (C.suggestEnd ? `<div class="endhint">Die Szene ist abgeschlossen. <button class="btn primary sm" id="cend2">Auswertung ansehen</button></div>` : "");
  const list = C.msgs.filter(m=>m.es);
  A.$$("[data-tr]", cb).forEach(b => b.onclick = () => { const m = list[+b.dataset.tr]; m.showDe = !m.showDe; renderMsgs(); });
  const e2 = A.$("#cend2"); if (e2) e2.onclick = analyze;
  const last = [...C.msgs].reverse().find(m=>m.who==="ai"); const h = A.$("#hints");
  if (h) h.innerHTML = C.showHints && last && last.hints && last.hints.length ? last.hints.map((x,i)=>`<button class="hint-chip" data-h="${i}"><b>${esc(x.es)}</b><small>${esc(x.de)}</small></button>`).join("") : C.showHints ? `<p class="sub">Tipp: Antworte kurz und einfach. Du kannst auch fragen: „¿Puede repetir, por favor?“</p>` : "";
  A.$$("[data-h]", h||document).forEach(b => b.onclick = () => { A.$("#cin").value = last.hints[+b.dataset.h].es; C.showHints = false; renderMsgs(); A.$("#cin").focus(); });
  cb.scrollTop = cb.scrollHeight; }
A.accentsInline = () => `<span class="accents inl">${["á","é","í","ó","ú","ñ","¿","¡"].map(c=>`<button class="acc" data-c="${c}">${c}</button>`).join("")}</span>`;
function closeChat(){ A.stopSay(); C = null; A.$("#play").hidden = true; A.$("#play").innerHTML = ""; document.body.classList.remove("playing"); A.render(); }

async function analyze(){ if (!C || C.ended) return; const mine = C.msgs.filter(m=>m.who==="me"); if (!mine.length) return closeChat();
  C.ended = true; const p = A.$("#play"); p.innerHTML = `<main class="pbody done"><div class="trophy">${A.art.mascot("think")}</div><h1>Ich werte dein Gespräch aus …</h1><p class="sub">Fehler, natürlichere Formulierungen und neue Wörter</p><div class="loader"><i></i></div></main>`;
  const hist = C.msgs.filter(m=>m.es && m.who!=="sys").map(m => (m.who==="ai"?C.role.n:"LERNER")+": "+m.es).join("\n");
  let r = null; try { r = await ask(`Du bist eine erfahrene Spanischlehrerin. Werte das folgende Rollenspiel eines deutschen Lerners (Niveau ${A.cefr().code}) aus. Situation: ${C.role.sc}
GESPRÄCH:
${hist}
Analysiere NUR die Sätze des LERNERS. Sei ermutigend, konkret und knapp. Bevorzuge lateinamerikanisches Spanisch (${REGIONS[C.role.c].n}).
Antworte NUR als JSON:
{"score": 0-100 (Kommunikationserfolg und Korrektheit), "level": "geschätztes Niveau A1/A2/B1/B2", "summary": "2 Sätze auf Deutsch", "good": ["was gut war (Deutsch)", "..."],
"errors": [{"you":"Originalsatz des Lerners","better":"korrigierter Satz","why":"kurze Erklärung auf Deutsch","cat":"Grammatik|Wortschatz|Satzbau|Rechtschreibung|Ausdruck"}],
"natural": [{"you":"korrekt, aber unnatürlich","natural":"wie ein Einheimischer es sagen würde","why":"kurz auf Deutsch"}],
"words": [{"es":"wichtiges neues Wort oder Wendung aus dem Gespräch","de":"Bedeutung"}] (max. 6, nur wirklich nützliche),
"tip": "ein konkreter Tipp fürs nächste Gespräch (Deutsch)"}`, {tier:"default"}); } catch(e){}
  if (!C) return;
  const turns = mine.length; const xp = 10 + Math.min(turns, 12);
  if (!r || typeof r!=="object") { A.addXP(xp); A.S.cnt.chat++; A.dayInc("chat"); A.S.chats.unshift({d:A.today(), role:C.role.id, turns, score:null}); A.touch();
    p.innerHTML = `<main class="pbody done"><h1>Gespräch gespeichert</h1><p class="sub">Die Auswertung hat gerade nicht geklappt, deine XP hast du trotzdem: +${xp}</p></main><footer class="pfoot"><button class="btn primary wide" id="cdone">Fertig</button></footer>`; A.$("#cdone").onclick = closeChat; return; }
  const errors = (r.errors||[]).slice(0,10).map(x=>({you:String(x.you||""),better:String(x.better||""),why:String(x.why||""),cat:String(x.cat||"Grammatik")}));
  const natural = (r.natural||[]).slice(0,6).map(x=>({you:String(x.you||""),natural:String(x.natural||""),why:String(x.why||"")}));
  const words = (r.words||[]).slice(0,6).map(x=>({es:String(x.es||""),de:String(x.de||"")})).filter(w=>w.es);
  let added = 0; words.forEach(w => { if (A.addCard(w.es, w.de, {src:"chat"})) added++; });
  errors.forEach(x => { if (x.you && x.better) A.logMistake({k:"chat:"+A.norm(x.you), es:x.better, de:"Verbessere: "+x.you, you:x.you, ty:"chat", cat:x.cat, why:x.why}); });
  const score = Math.max(0, Math.min(100, +r.score||0));
  A.S.cnt.chat++; A.dayInc("chat"); A.S.chats.unshift({d:A.today(), role:C.role.id, turns, score, lvl:String(r.level||""), sum:String(r.summary||"").slice(0,300)}); if (A.S.chats.length>60) A.S.chats.length=60;
  A.addXP(xp + Math.round(score/10)); A.checkAch(); A.touch(); A.save(); A.sfx("done"); A.confetti();
  p.innerHTML = `<main class="pbody report"><div class="rephead"><div class="ring" style="--p:${score}"><b>${score}</b><small>Punkte</small></div><div><h1>Auswertung</h1><p class="sub">${esc(C.role.n)} · ${turns} Antworten · Niveau ca. ${esc(r.level||"–")} · +${xp+Math.round(score/10)} XP</p></div></div>
   <p>${esc(r.summary||"")}</p>
   ${(r.good||[]).length?`<h3>${A.icon("check")} Das war gut</h3><ul>${r.good.slice(0,4).map(g=>`<li>${esc(g)}</li>`).join("")}</ul>`:""}
   ${errors.length?`<h3>${A.icon("target")} Fehler und Korrekturen</h3>${errors.map(x=>`<div class="corr"><s>${esc(x.you)}</s><b>${A.spk(x.better,"es","sm")} ${esc(x.better)}</b><small>${esc(x.cat)} · ${esc(x.why)}</small></div>`).join("")}`:`<h3>${A.icon("gem")} Keine echten Fehler gefunden!</h3>`}
   ${natural.length?`<h3>${A.icon("bulb")} So klingt es natürlicher</h3>${natural.map(x=>`<div class="corr nat"><span>${esc(x.you)}</span><b>${A.spk(x.natural,"es","sm")} ${esc(x.natural)}</b><small>${esc(x.why)}</small></div>`).join("")}`:""}
   ${words.length?`<h3>${A.icon("book")} Neue Wörter${added?` – ${added} im Vokabeltrainer`:""}</h3><div class="wordchips">${words.map(w=>`<span>${A.spk(w.es,"es","sm")}<b>${esc(w.es)}</b> ${esc(w.de)}</span>`).join("")}</div>`:""}
   ${r.tip?`<div class="tipbox">${A.icon("pin")} ${esc(r.tip)}</div>`:""}
   ${errors.length?`<p class="sub">Deine Fehler liegen jetzt in „Meine Fehler“ zum gezielten Training.</p>`:""}
  </main><footer class="pfoot"><div class="row"><button class="btn ghost" id="cagain">Nochmal</button><button class="btn primary" id="cdone">Fertig</button></div></footer>`;
  const rid = C.role.id, top = C.topic; A.$("#cdone").onclick = closeChat; A.$("#cagain").onclick = () => { closeChat(); A.startChat(rid, top); }; }

/* Dialogtraining ohne KI: eigene Antworten zu Lektionsdialogen sprechen oder schreiben */
A.startDrill = l => { const items = []; l.d.forEach((d,i) => { if (d[0]==="B" && i>0) items.push({t:"type", ctx:l.d[i-1], prompt:d[2], ans:d[1], lang:A.lang(l.u), skill:"write", es:d[1], de:d[2]}); });
  if (!items.length) return A.toast("Dieser Dialog hat keine Antworten zum Üben.",""); A.start("review", items, {drill:true}); };
})();
