/* Start der App */
(function(){
const A = window.A;
A.$$("#nav .ni").forEach(n => n.innerHTML = A.icon(n.dataset.i));
A.loadLocal(); A.ensureDay(); A.render();
addEventListener("hashchange", () => { if (!document.body.classList.contains("playing")) { A.render(); window.scrollTo(0,0); } });
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (!b) return; e.preventDefault(); e.stopPropagation();
  b.classList.add("pl"); A.say(b.dataset.say, {lang:b.dataset.lang||"es", slow:!!b.dataset.slow}).finally(()=>b.classList.remove("pl")); }, true);
document.addEventListener("keydown", e => { if (!document.body.classList.contains("playing")) return; const tag = (e.target.tagName||"").toLowerCase(); if (tag==="textarea"||tag==="input") return;
  if (/^[1-4]$/.test(e.key)) { const o = A.$$("#play .opt")[+e.key-1]; if (o) o.click(); }
  if (e.key==="Enter") { const b = A.$("#nx") || A.$("#go") || A.$("#chk:not([disabled])"); if (b) { e.preventDefault(); b.click(); } } });
A.initSpeech(); A.initAI();
A.connect().then(r => { if (r==="remote" && !document.body.classList.contains("playing")) A.render(); else if (!document.body.classList.contains("playing")) A.render(); });
setInterval(() => { if (A.S.onboard && A.today() !== (A.S.day && A.S.day.d)) { A.ensureDay(); if (!document.body.classList.contains("playing")) A.render(); } }, 60000);
})();
