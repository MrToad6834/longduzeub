// Musique d'enquête, jouée en direct par le téléphone (composition originale, aucun fichier à télécharger).
//   Musique.jouer("enquete" | "vote" | null)   Musique.roulement()   Musique.fin("civils" | "infiltres" | "devin")
const Musique = (() => {
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  let ctx, sortie, bus, bruit, style = null, minuteur, pas = 0, quand = 0;

  function pret() {
    if (typeof Sons === "undefined") return false;
    const c = Sons.contexte(); if (!c) return false;
    ({ ctx, sortie } = c);
    if (!bus || bus.context !== ctx) {
      bus = ctx.createGain(); bus.gain.value = 0; bus.connect(sortie);
      bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return true;
  }
  function note(n, t, duree, { forme = "sine", vol = .1, vers = bus, filtre = 0, attaque = .005 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = forme; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    if (filtre) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filtre; o.connect(f).connect(g); } else o.connect(g);
    g.connect(vers); o.start(t); o.stop(t + duree + .05);
  }
  function souffle(t, duree, vol, freq, vers = bus) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    s.connect(f).connect(g).connect(vers); s.start(t, Math.random() * .5, duree + .05);
  }
  const vibra = (n, t, vol, vers = bus) => { note(n, t, 1.6, { vol, vers }); note(n + 24, t, .3, { vol: vol * .25, vers }); };

  // Contrebasse et accords, une mesure de quatre temps par ligne (ré mineur).
  const GRILLE = [
    { basse: [38, 41, 45, 47], accord: [65, 69, 74, 71] },
    { basse: [46, 41, 38, 40], accord: [62, 65, 70, 68] },
    { basse: [43, 46, 50, 46], accord: [62, 67, 70, 65] },
    { basse: [45, 49, 52, 40], accord: [61, 67, 69, 64] },
  ];
  const PHRASES = [[0, 3, 4], [1, 2, 7], [0, 5], [3, 4, 6], []];
  let phrase = PHRASES[0];

  function croche(t) {
    const mesure = Math.floor(pas / 8), i = pas % 8, m = GRILLE[mesure % 4];
    if (style === "enquete") {
      const d = 60 / 96 / 2, swing = i % 2 ? d * .33 : 0;
      if (i === 0) phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
      if (i % 2 === 0) note(m.basse[i / 2], t, .55, { forme: "triangle", vol: .3, filtre: 700, attaque: .01 });
      if (i % 4 === 2) { souffle(t, .16, .06, 3200); note(74, t, .05, { vol: .012 }); }
      souffle(t + swing, .04, i % 2 ? .018 : .03, 8500);
      const k = phrase.indexOf(i);
      if (k >= 0) vibra(m.accord[(k + mesure) % 4], t + swing, .07);
      if (mesure % 4 === 3 && i === 4) m.accord.forEach((n, j) => vibra(n, t + j * .035, .03));
      return d;
    }
    // Vote : une horloge et une basse qui insiste.
    const d = 60 / 120 / 2;
    if (i % 2 === 0) { note(98, t, .03, { forme: "square", vol: i % 4 ? .012 : .022 }); souffle(t, .02, .05, 5200); }
    if ([0, 3, 6].includes(i)) note([38, 38, 39, 37][mesure % 4], t, .32, { forme: "sawtooth", vol: .16, filtre: 320, attaque: .01 });
    if (i === 0 && mesure % 2 === 0) for (const n of [62, 68, 71]) note(n - (mesure % 4 ? 1 : 0), t, 2.2, { vol: .02, attaque: .7 });
    return d;
  }
  function tourner() {
    if (!style || !ctx || document.hidden) return;
    if (quand < ctx.currentTime) quand = ctx.currentTime + .06;
    while (quand < ctx.currentTime + .25) { quand += croche(quand); pas++; }
  }
  function jouer(s) {
    if (s === style) return;
    if (s && !pret()) return;
    style = s; if (!ctx) return;
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(s ? (s === "vote" ? 1.8 : 1.2) : 0, t + (s ? .8 : .5));
    clearInterval(minuteur);
    if (s) { pas = 0; quand = t + .1; minuteur = setInterval(tourner, 80); }
  }
  // Roulement de tambour avant une révélation (1,5 s), puis coup de cymbale.
  function roulement() {
    if (!pret()) return;
    const t = ctx.currentTime + .03;
    for (let i = 0; i < 34; i++) souffle(t + i * .044, .06, .03 + i * .005, 900, sortie);
    note(33, t + 1.52, 1.1, { forme: "triangle", vol: .5, vers: sortie }); souffle(t + 1.52, .9, .16, 6000, sortie);
  }
  function fin(gagnant) {
    if (!pret()) return;
    const t = ctx.currentTime + .05;
    const air = { civils: [62, 66, 69, 74, 69, 74, 78], infiltres: [62, 65, 68, 71, 68, 65, 62], devin: [67, 71, 74, 79, 78, 79, 83] }[gagnant];
    const duree = gagnant === "infiltres" ? .2 : .13;
    air.forEach((n, i) => { note(n, t + i * duree, .5, { forme: "triangle", vol: .16, vers: sortie }); note(n - 12, t + i * duree, .4, { forme: "sawtooth", vol: .05, filtre: 1500, vers: sortie }); });
    const f = t + air.length * duree;
    for (const n of gagnant === "infiltres" ? [38, 50, 53, 57, 59] : [50, 62, 66, 69, 74]) note(n, f, 2, { forme: "triangle", vol: .11, vers: sortie });
    souffle(f, 1.2, .12, 6500, sortie);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && ctx) quand = 0; });
  return { jouer, roulement, fin, style: () => style };
})();
