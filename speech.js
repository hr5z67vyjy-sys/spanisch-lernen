/* Sprachausgabe, Diktat (Mikrofon), Soundeffekte */
(function(){
const A = window.A;
let tts = null, dict = null, dictLang = true, voices = [];
A.ttsReady = false; A.dictReady = false;
A.initSpeech = async () => {
  try { if ("speechSynthesis" in window) { const lv = () => { voices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; } } catch(e){}
  try { const cl = window.claude; if (!cl || !cl.use) return;
    cl.use("tts").then(t => { tts = t; A.ttsReady = !!t; A.emit && A.emit("speech"); }).catch(()=>{});
    cl.use("dictation").then(d => { dict = d; A.dictReady = !!d; if (d) { d.onState(e => A.onDictState && A.onDictState(e)); d.onPartial(e => A.onDictPartial && A.onDictPartial(e.text)); d.onFinal(e => A.onDictFinal && A.onDictFinal(e.text)); } A.emit && A.emit("speech"); }).catch(()=>{});
  } catch(e){}
};
const clean = t => String(t).split("|")[0].replace(/\//g,", ").replace(/…/g,", ").replace(/\(.*?\)/g,"").replace(/[„“"]/g,"").replace(/\s+/g," ").trim();
const LOC = {pe:["es-PE","es-419","es-US","es-MX"],bo:["es-BO","es-PE","es-419","es-US","es-MX"],cl:["es-CL","es-419","es-US","es-MX"],ar:["es-AR","es-UY","es-419","es-US","es-MX"]};
function deviceVoice(lang, region){
  const want = lang==="pt" ? ["pt-BR","pt-PT"] : (LOC[region] || ["es-419","es-US","es-MX","es-ES"]).concat(["es-ES","es"]);
  for (const w of want) { const v = voices.find(v => v.lang.replace("_","-").toLowerCase().startsWith(w.toLowerCase())); if (v) return v; }
  return null;
}
A.hasDeviceVoice = (lang="es", region) => !!deviceVoice(lang, region);
A.deviceVoiceName = region => { const v = deviceVoice("es", region); return v ? v.name+" ("+v.lang+")" : null; };
function sayDevice(text, lang, rate, region){
  return new Promise((res) => { try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const v = deviceVoice(lang, region);
    if (v) u.voice = v; u.lang = v ? v.lang : (lang==="pt"?"pt-BR":"es-419"); u.rate = rate;
    u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 15000);
  } catch(e){ res(); } });
}
A.speaking = false;
A.say = async (text, o={}) => {
  const t = clean(text); if (!t) return; const lang = o.lang || "es"; const S = A.S;
  const rate = o.slow ? 0.7 : (S.set.rate || 1);
  const useDevice = S.set.voice === "device" || (o.region && S.set.voice === "auto" && deviceVoice(lang, o.region) && LOC[o.region] && deviceVoice(lang, o.region).lang.toLowerCase().startsWith(LOC[o.region][0].toLowerCase()));
  A.speaking = true;
  try {
    if (tts && !useDevice) {
      try { await tts.speak(t, {language: lang==="pt" ? "pt-BR" : "es", rate: Math.max(0.7, Math.min(1.5, rate))}); A.speaking=false; return; }
      catch(e){ if (e && (e.code==="viewer_stopped" || e.code==="busy")) { A.speaking=false; return; } }
    }
    if ("speechSynthesis" in window) await sayDevice(t, lang, rate, o.region);
  } finally { A.speaking = false; }
};
A.stopSay = () => { try { tts && tts.stop(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} };
A.canHear = () => !!tts || ("speechSynthesis" in window);

/* Mikrofon: start() MUSS synchron im Klick aufgerufen werden */
A.micAvailable = () => !!dict;
A.micStart = (lang) => {
  if (!dict) return Promise.reject({code:"unavailable"});
  const opts = dictLang ? {language: lang==="pt" ? "pt-BR" : "es"} : undefined;
  return dict.start(opts).catch(e => { if (e && e.code==="unavailable" && dictLang) { dictLang = false; e.retry = true; } throw e; });
};
A.micStop = () => dict ? dict.stop() : Promise.resolve();
A.micActive = () => dict ? dict.active() : false;

/* Soundeffekte */
let ac = null;
function tone(freqs, dur=0.12, type="sine", gap=0.09, vol=0.12){
  if (!A.S.set.sfx) return; try { ac = ac || new (window.AudioContext||window.webkitAudioContext)(); const t0 = ac.currentTime;
    freqs.forEach((f,i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; const st = t0 + i*gap;
      g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(vol, st+0.015); g.gain.exponentialRampToValueAtTime(0.0001, st+dur); o.connect(g).connect(ac.destination); o.start(st); o.stop(st+dur+0.02); });
  } catch(e){} }
A.sfx = k => ({ok:()=>tone([660,880],.16,"triangle",.08), bad:()=>tone([220,180],.22,"sawtooth",.12,.06), done:()=>tone([523,659,784,1047],.22,"triangle",.1), tap:()=>tone([440],.05,"sine",0,.05), boss:()=>tone([196,247,294,392],.3,"square",.14,.05), lvl:()=>tone([523,659,784,1047,1319],.28,"triangle",.09)}[k]||(()=>{}))();
})();
