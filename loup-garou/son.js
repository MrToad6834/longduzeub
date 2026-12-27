// Voix du narrateur et musiques du loup-garou, jouées par la même sortie que commun/sons.js (bouton son compris).
const Ambiance = (() => {
  const LONGUEURS = { nuit: 48, loups: 24, debat: 32, victoire: 0, defaite: 0 }, VOLUME = { nuit: .55, loups: .6, debat: .38, victoire: .7, defaite: .7 };
  const memoire = new Map();
  let gainM = null, piste = null, voulue = null, voix = null, jetonM = 0, jetonV = 0;
  const sortie = () => { const c = Sons.contexte(); if (c && !gainM) { gainM = c.ctx.createGain(); gainM.connect(c.sortie); } return c; };
  function charger(url) {
    if (!memoire.has(url)) {
      const p = (async () => { const r = await fetch(url); if (!r.ok) throw new Error(url); const d = await r.arrayBuffer(); return new Promise((ok, non) => sortie().ctx.decodeAudioData(d, ok, non)); })();
      memoire.set(url, p); p.catch(() => memoire.delete(url));
    }
    return memoire.get(url);
  }
  const fVoix = k => `voix/${k}.mp3`, fMus = k => `musique/${k}.mp3`;
  async function preparer() { for (const k of ["nuit", "loups"]) await charger(fMus(k)).catch(() => {}); for (const k of Object.keys(NARRATION.textes)) await charger(fVoix(k)).catch(() => {}); await charger(fMus("debat")).catch(() => {}); }

  function arreterPiste() {
    if (!piste) return; const p = piste, { ctx } = sortie(); piste = null; clearInterval(p.h);
    p.g.gain.cancelScheduledValues(ctx.currentTime); p.g.gain.setTargetAtTime(0, ctx.currentTime, .6);
    setTimeout(() => { p.sources.forEach(s => { try { s.stop(); } catch {} }); p.g.disconnect(); }, 3500);
  }
  async function musique(nom) {
    if (nom === voulue) return; voulue = nom; const mien = ++jetonM; arreterPiste();
    if (!nom || !sortie()) return;
    let b; try { b = await charger(fMus(nom)); } catch { return; }
    if (mien !== jetonM) return;
    const { ctx } = sortie(), g = ctx.createGain(), p = piste = { g, sources: [] }, L = LONGUEURS[nom];
    g.gain.value = 0; g.gain.setTargetAtTime(VOLUME[nom], ctx.currentTime, L ? .8 : .05); g.connect(gainM);
    let t = ctx.currentTime + .05;
    // La fin d'un tour résonne sous le début du suivant : pas de coupure.
    const suite = () => { while (t < ctx.currentTime + 2) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(g); s.start(Math.max(t, ctx.currentTime)); p.sources.push(s); p.sources = p.sources.slice(-3); if (!L) { clearInterval(p.h); return; } t = Math.max(t, ctx.currentTime) + L; } };
    p.h = setInterval(suite, 500); suite();
  }
  const baisser = v => { if (gainM) gainM.gain.setTargetAtTime(v, sortie().ctx.currentTime, .15); };
  async function dire(k) {
    const mien = ++jetonV; couperVoix(); if (!sortie()) return;
    let b; try { b = await charger(fVoix(k)); } catch { if (mien === jetonV) Voix.dire(NARRATION.textes[k], { lent: true }); return; }
    if (mien !== jetonV) return;
    const { ctx, sortie: s } = sortie(), n = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.5; n.buffer = b; n.connect(g); g.connect(s); baisser(.35);
    n.onended = () => { if (voix === n) { voix = null; baisser(1); } }; voix = n; n.start();
  }
  function couperVoix() { if (voix) { const v = voix; voix = null; try { v.stop(); } catch {} baisser(1); } Voix.taire(); }
  return { preparer, musique, dire, taire() { jetonV++; couperVoix(); }, silence() { this.taire(); musique(null); } };
})();
