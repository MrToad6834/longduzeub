// Sons fabriqués par le téléphone (aucun fichier à télécharger) et narration vocale. Voir BASE-COMMUNE.md
const Sons = (() => {
  const CLE = "longduzeub.son";
  let coupe = false; try { coupe = localStorage.getItem(CLE) === "non"; } catch {}
  let ctx, sortie, musique, blanc, scene = null, voulue = null;
  const boutons = new Set();
  function contexte() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
      ctx = new C();
      const limite = ctx.createDynamicsCompressor(); limite.connect(ctx.destination);
      sortie = ctx.createGain(); sortie.gain.value = coupe ? 0 : .9; sortie.connect(limite);
      musique = ctx.createGain(); musique.gain.value = .5; musique.connect(sortie);
      blanc = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = blanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return { ctx, sortie };
  }
  // iPhone : le son ne démarre qu'après un geste, et se coupe quand on quitte l'app.
  function reveiller() { if (contexte() && ctx.state !== "running") ctx.resume().then(() => { if (voulue && !scene) lancer(voulue); }).catch(() => {}); }
  for (const e of ["pointerup", "touchend", "keydown"]) addEventListener(e, reveiller, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });

  function note(f, t, d, o = {}) {
    const g = ctx.createGain(), s = ctx.createOscillator(); s.type = o.forme || "sine"; s.frequency.setValueAtTime(f, t);
    if (o.vers) s.frequency.exponentialRampToValueAtTime(o.vers, t + d);
    const v = o.v ?? .25, a = o.a ?? .006;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    let fin = s; if (o.filtre) { const q = ctx.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = o.filtre; s.connect(q); fin = q; }
    fin.connect(g); g.connect(o.vers2 || sortie); s.start(t); s.stop(t + d + .05); return s;
  }
  function souffle(t, d, o = {}) {
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = blanc; s.loop = true;
    q.type = o.type || "bandpass"; q.frequency.setValueAtTime(o.f || 1000, t); if (o.vers) q.frequency.exponentialRampToValueAtTime(o.vers, t + d); q.Q.value = o.q ?? 1;
    const v = o.v ?? .2, a = o.a ?? .005;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(q); q.connect(g); g.connect(o.vers2 || sortie); s.start(t, Math.random()); s.stop(t + d + .05);
  }
  const accord = (fs, t, d, o) => fs.forEach((f, i) => note(f, t + i * (o?.pas ?? 0), d, o));
  const EFFETS = {
    clic: t => note(620, t, .07, { forme: "triangle", vers: 420, v: .16 }),
    retour: t => note(420, t, .09, { forme: "triangle", vers: 280, v: .16 }),
    succes: t => accord([523, 659, 784], t, .35, { pas: .08, forme: "triangle", v: .2 }),
    echec: t => { note(220, t, .22, { forme: "sawtooth", filtre: 900, v: .16 }); note(165, t + .16, .4, { forme: "sawtooth", filtre: 800, v: .18 }); },
    victoire: t => { [523, 523, 523, 659, 784, 1047].forEach((f, i) => note(f, t + [0, .12, .24, .36, .52, .7][i], i === 5 ? 1.1 : .22, { forme: "triangle", v: .24 })); accord([262, 330, 392], t + .7, 1.2, { v: .12 }); souffle(t + .7, .9, { f: 7000, type: "highpass", v: .05 }); },
    defaite: t => [392, 370, 349, 262].forEach((f, i) => note(f, t + i * .26, i === 3 ? 1.1 : .3, { forme: "sawtooth", filtre: 700, v: .17 })),
    carte: t => souffle(t, .16, { f: 1800, vers: 5200, q: .8, v: .28 }),
    tic: t => note(1500, t, .035, { forme: "square", v: .07 }),
    gong: t => [98, 147, 196.5, 262, 331].forEach((f, i) => note(f, t, 3.4 - i * .45, { v: .24 / (i + 1) })),
    alerte: t => [0, .2, .4].forEach(d => note(880, t + d, .14, { forme: "square", filtre: 2400, v: .13 })),
    degat: t => { souffle(t, .22, { f: 900, vers: 160, v: .5 }); note(140, t, .25, { vers: 50, v: .4 }); },
    pouvoir: t => { note(240, t, .5, { forme: "sawtooth", vers: 1500, filtre: 2600, v: .12 }); accord([880, 1175, 1568], t + .32, .45, { pas: .06, v: .13 }); },
    piece: t => { note(988, t, .09, { forme: "square", filtre: 4000, v: .1 }); note(1319, t + .08, .4, { forme: "square", filtre: 4000, v: .1 }); },
    vote: t => { note(180, t, .12, { vers: 90, v: .45 }); souffle(t, .06, { f: 2200, v: .18 }); },
    mort: t => { note(110, t, 1.6, { vers: 42, v: .42 }); souffle(t, 1.2, { type: "lowpass", f: 700, vers: 90, v: .3 }); },
    revele: t => { souffle(t, .7, { f: 400, vers: 6000, a: .5, v: .16 }); accord([392, 494, 587, 784], t + .55, 1.1, { pas: .035, forme: "triangle", v: .13 }); },
  };
  const BRUITS = {
    loup: t => { for (const [d, k] of [[0, 1], [.35, 1.26]]) { const s = note(290 * k, t + d, 2.9, { forme: "triangle", a: .35, v: .16 }); s.frequency.cancelScheduledValues(t + d); s.frequency.setValueAtTime(290 * k, t + d); s.frequency.exponentialRampToValueAtTime(560 * k, t + d + .7); s.frequency.setValueAtTime(560 * k, t + d + 1.5); s.frequency.exponentialRampToValueAtTime(330 * k, t + d + 2.9); } },
    hibou: t => [[0, .22], [.42, .16], [.62, .55]].forEach(([d, l]) => note(392, t + d, l, { a: .05, vers: 360, v: .2 })),
    vent: t => souffle(t, 4, { f: 300, vers: 700, q: 1.2, a: 1.6, v: .7 }),
    cloche: t => [1, 2.01, 2.8, 4.1].forEach((k, i) => note(262 * k, t, 3 / (i + 1), { v: .26 / (i + 1) })),
    tonnerre: t => { souffle(t, .25, { f: 2500, v: .4 }); souffle(t + .1, 3, { type: "lowpass", f: 420, vers: 60, a: .08, v: .7 }); },
    pas: t => [0, .42, .84, 1.26].forEach(d => { souffle(t + d, .09, { f: 420, v: .4 }); note(90, t + d, .08, { v: .25 }); }),
    coeur: t => [0, .95, 1.9].forEach(d => { note(62, t + d, .16, { vers: 44, v: .6 }); note(58, t + d + .24, .2, { vers: 40, v: .45 }); }),
    feu: t => { souffle(t, 3, { type: "lowpass", f: 500, a: .4, v: .16 }); for (let i = 0; i < 22; i++) souffle(t + Math.random() * 2.8, .025, { f: 2500 + Math.random() * 3000, v: .22 * Math.random() }); },
    sonar: t => { note(1180, t, 1.3, { v: .22 }); note(1180, t + .32, 1, { v: .07 }); },
  };
  function jouer(nom, ou = EFFETS) { if (coupe || !contexte() || ctx.state !== "running" || !ou[nom]) return; try { ou[nom](ctx.currentTime + .01); } catch (e) { console.error(e); } }

  // Musiques d'ambiance : basse, nappe et mélodie tirée d'une gamme, toujours un peu différentes.
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const SCENES = {
    calme: { bpm: 72, accords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], gamme: [69, 72, 74, 76, 79], chance: .35, forme: "triangle", nappe: .05 },
    nuit: { bpm: 52, accords: [[45, 52, 57], [46, 53, 58], [45, 52, 56], [43, 50, 55]], gamme: [69, 70, 74, 76, 77], chance: .16, forme: "sine", nappe: .07, bruits: ["hibou", "vent", "vent", "loup"] },
    village: { bpm: 88, accords: [[50, 57, 62], [48, 55, 60], [46, 53, 58], [57, 61, 64]], gamme: [74, 76, 77, 79, 81], chance: .5, forme: "triangle", nappe: .045 },
    tension: { bpm: 104, accords: [[40, 47, 52], [40, 47, 53], [40, 47, 52], [39, 46, 51]], gamme: [64, 65, 71, 72], chance: .14, forme: "sine", nappe: .05, pouls: true },
    fete: { bpm: 118, accords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], gamme: [72, 74, 76, 79, 81, 84], chance: .6, forme: "triangle", nappe: .03, pouls: true, rythme: true },
  };
  function lancer(nom) {
    const s = SCENES[nom], g = ctx.createGain(), noire = 60 / s.bpm; g.gain.setValueAtTime(.0001, ctx.currentTime); g.gain.linearRampToValueAtTime(1, ctx.currentTime + 2); g.connect(musique);
    let temps = 0, t = ctx.currentTime + .1, bruit = ctx.currentTime + 6;
    const suite = () => { if (ctx.state !== "running") return; if (t < ctx.currentTime - .3) t = ctx.currentTime + .05;
      while (t < ctx.currentTime + .7) {
        const a = s.accords[Math.floor(temps / 8) % s.accords.length], o = { vers2: g };
        if (temps % 8 === 0) { a.forEach(n => note(hz(n), t, noire * 8.4, { ...o, forme: "sawtooth", filtre: 520, a: noire * 2, v: s.nappe })); note(hz(a[0] - 12), t, noire * 7, { ...o, a: .08, v: .2 }); }
        if (s.pouls) note(hz(a[0] - 12), t, .2, { ...o, forme: "triangle", v: temps % 4 ? .13 : .24 });
        if (s.rythme) { if (temps % 2 === 0) note(120, t, .16, { ...o, vers: 45, v: .38 }); else souffle(t, .09, { ...o, f: 3000, v: .1 }); souffle(t + noire / 2, .035, { ...o, f: 8000, type: "highpass", v: .06 }); }
        for (const d of [0, .5]) if (Math.random() < s.chance) note(hz(s.gamme[Math.floor(Math.random() * s.gamme.length)]), t + d * noire, noire * 1.7, { ...o, forme: s.forme, v: .085 });
        temps++; t += noire;
      }
      if (s.bruits && ctx.currentTime > bruit) { bruit = ctx.currentTime + 9 + Math.random() * 14; if (!coupe) BRUITS[s.bruits[Math.floor(Math.random() * s.bruits.length)]](ctx.currentTime + .1); } };
    suite(); scene = { nom, g, h: setInterval(suite, 250) };
  }
  function ambiance(nom) {
    voulue = SCENES[nom] ? nom : null; if (scene && scene.nom === voulue) return;
    if (scene) { const s = scene; scene = null; clearInterval(s.h); s.g.gain.cancelScheduledValues(ctx.currentTime); s.g.gain.setTargetAtTime(.0001, ctx.currentTime, .5); setTimeout(() => s.g.disconnect(), 3000); }
    if (voulue && contexte() && ctx.state === "running") lancer(voulue);
  }
  function couper(v) { coupe = v; try { localStorage.setItem(CLE, v ? "non" : "oui"); } catch {} if (ctx) sortie.gain.setTargetAtTime(v ? 0 : .9, ctx.currentTime, .05); if (v) Voix.taire(); boutons.forEach(dessiner); }
  function dessiner(b) { b.setAttribute("aria-label", coupe ? "Remettre le son" : "Couper le son"); b.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/>${coupe ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`; }
  function bouton() { const b = document.createElement("button"); b.type = "button"; b.className = "son"; b.onclick = () => couper(!coupe); boutons.add(b); dessiner(b); return b; }
  return { jouer: n => jouer(n), bruit: n => jouer(n, BRUITS), ambiance, bouton, contexte, couper, coupe: () => coupe, musique: v => { if (ctx) musique.gain.setTargetAtTime(v, ctx.currentTime, .3); }, vibrer: m => { try { navigator.vibrate?.(m); } catch {} } };
})();

const Voix = (() => {
  const S = window.speechSynthesis; let file = Promise.resolve(), tour = 0, voix = null;
  const choisir = () => { const l = (S?.getVoices() ?? []).filter(v => /^fr/i.test(v.lang)); voix = l.find(v => /premium|enhanced|améliorée/i.test(v.name)) ?? l.find(v => /thomas|audrey|amélie|google/i.test(v.name) && /FR/i.test(v.lang)) ?? l.find(v => /FR/.test(v.lang)) ?? l[0] ?? null; };
  if (S) { choisir(); S.addEventListener?.("voiceschanged", choisir); }
  // iPhone : une première phrase vide pendant un geste autorise la voix ensuite.
  addEventListener("pointerup", () => { if (S && !Sons.coupe()) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; try { S.speak(u); } catch {} } }, { once: true });
  function parler(texte, o, mien) {
    if (mien !== tour) return;
    const secours = 900 + texte.length * (o.lent ? 95 : 75);
    if (!S || Sons.coupe()) return new Promise(ok => setTimeout(ok, Math.min(secours, 5000)));
    return new Promise(ok => {
      const u = new SpeechSynthesisUtterance(texte); u.lang = "fr-FR"; if (voix) u.voice = voix; u.rate = o.lent ? .88 : 1; u.pitch = o.grave ? .7 : .95;
      let fini = false; const fin = () => { if (!fini) { fini = true; Sons.musique(.5); ok(); } };
      u.onend = u.onerror = fin; setTimeout(fin, secours * 1.8 + 1500); Sons.musique(.16); S.speak(u);
    });
  }
  return {
    dire(texte, o = {}) { const mien = tour; return file = file.then(() => parler(String(texte), o, mien)); },
    taire() { tour++; try { S?.cancel(); } catch {} file = Promise.resolve(); },
    disponible: () => !!S && !!voix,
  };
})();
