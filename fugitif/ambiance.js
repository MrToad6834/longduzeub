// Musique et bruits propres au Fugitif, fabriqués par le téléphone (aucun fichier à télécharger).
const Ambiance = (() => {
  const ctxt = () => { try { return Sons.contexte(); } catch { return null; } };
  function note(f, t, duree, { type = "sine", vol = .2, vers, filtre } = {}) {
    const c = ctxt(); if (!c?.ctx) return;
    const { ctx, sortie } = c, o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, q);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, q + duree);
    g.gain.setValueAtTime(.0001, q); g.gain.exponentialRampToValueAtTime(vol, q + Math.min(.02, duree / 4)); g.gain.exponentialRampToValueAtTime(.0001, q + duree);
    let fin = o;
    if (filtre) { const b = ctx.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = filtre; o.connect(b); fin = b; }
    fin.connect(g).connect(sortie); o.start(q); o.stop(q + duree + .05);
  }
  let bruitBlanc;
  function souffle(t, duree, { vol = .2, freq = 1200, vers, q = 1, type = "bandpass" } = {}) {
    const c = ctxt(); if (!c?.ctx) return;
    const { ctx, sortie } = c;
    if (!bruitBlanc) { bruitBlanc = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruitBlanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = ctx.currentTime + t;
    s.buffer = bruitBlanc; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, a);
    if (vers) f.frequency.exponentialRampToValueAtTime(vers, a + duree);
    g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(.0001, a + duree);
    s.connect(f).connect(g).connect(sortie); s.start(a); s.stop(a + duree + .05);
  }
  const BRUITS = {
    position() { note(1480, 0, .9, { vol: .22, vers: 1440 }); note(1480, .32, .7, { vol: .08 }); note(740, 0, .5, { vol: .08 }); },
    coeur(fort = .5) { note(62, 0, .16, { vol: .9 * fort, vers: 42 }); note(54, .24, .2, { vol: .7 * fort, vers: 38 }); },
    alarme() { for (let i = 0; i < 3; i++) note(880, i * .22, .16, { type: "square", vol: .07, vers: 620, filtre: 2500 }); },
    zone() { note(70, 0, 1.6, { type: "sawtooth", vol: .2, vers: 130, filtre: 500 }); souffle(0, 1.6, { vol: .1, freq: 300, vers: 1800 }); },
    capture() { souffle(0, .08, { vol: .5, freq: 3500 }); souffle(.16, .1, { vol: .5, freq: 2800 }); [392, 523, 659, 784].forEach((f, i) => note(f, .32 + i * .09, .4, { type: "triangle", vol: .18 })); },
    pris() { souffle(0, .08, { vol: .5, freq: 3500 }); souffle(.16, .1, { vol: .5, freq: 2800 }); [440, 349, 294, 220].forEach((f, i) => note(f, .32 + i * .17, .5, { type: "triangle", vol: .2 })); },
    caisse() { souffle(0, .16, { vol: .4, freq: 500, vers: 180 }); [659, 880, 1109, 1319].forEach((f, i) => note(f, .14 + i * .07, .35, { type: "triangle", vol: .15 })); },
    largage() { note(900, 0, 1, { vol: .1, vers: 260 }); souffle(1, .2, { vol: .4, freq: 220, type: "lowpass" }); },
    panne() { souffle(0, .9, { vol: .3, freq: 5000, vers: 200 }); note(240, 0, .9, { type: "sawtooth", vol: .12, vers: 40, filtre: 900 }); },
    pouvoir() { note(330, 0, .4, { type: "triangle", vol: .2, vers: 990 }); note(1320, .2, .4, { vol: .1 }); },
    piege() { souffle(0, .07, { vol: .7, freq: 2400 }); note(1900, .03, .5, { type: "triangle", vol: .14, vers: 1500 }); },
    drone() { note(150, 0, 1.4, { type: "sawtooth", vol: .09, vers: 210, filtre: 1200 }); note(157, 0, 1.4, { type: "sawtooth", vol: .09, vers: 218, filtre: 1200 }); },
    bip() { note(988, 0, .1, { vol: .14 }); },
    depart() { [0, .5, 1].forEach(t => note(523, t, .25, { type: "triangle", vol: .22 })); note(1047, 1.5, .9, { type: "triangle", vol: .26 }); },
    role() { note(55, 0, 2, { type: "sawtooth", vol: .25, filtre: 300 }); [220, 262, 330, 440].forEach((f, i) => note(f, .1 + i * .13, 1.6, { type: "triangle", vol: .1 })); },
  };
  const bruit = (nom, ...a) => { try { BRUITS[nom]?.(...a); } catch {} };

  // Musique : une basse et une percussion en la mineur, plus serrées quand la tension monte (0 à 3).
  let minuteur = null, pas = 0, tension = 0;
  const BASSE = [55, 55, 55, 65.41, 55, 55, 49, 51.91], CHANT = [220, 0, 261.63, 0, 246.94, 0, 0, 329.63, 0, 311.13, 0, 261.63, 0, 0, 246.94, 0];
  function temps() {
    const i = pas++ % 32;
    if (i % 2 === 0) note(BASSE[(i / 2 | 0) % 8], 0, .3, { type: "sawtooth", vol: .12, filtre: 260 + 160 * tension });
    if (i % 8 === 0) note(110, 0, .22, { vol: .22, vers: 40 });
    if (tension > 0 && i % 4 === 2) souffle(0, .05, { vol: .035, freq: 7000, type: "highpass" });
    if (tension > 1 && i % 8 === 4) souffle(0, .12, { vol: .07, freq: 1700 });
    const c = CHANT[i % 16];
    if (c && (tension > 1 || i < 16)) note(c, 0, .5, { type: "triangle", vol: .035 + .012 * tension });
    minuteur = setTimeout(temps, [250, 215, 180, 150][tension]);
  }
  function musique(t) {
    if (t === null) { clearTimeout(minuteur); minuteur = null; return; }
    tension = Math.max(0, Math.min(3, t));
    if (!minuteur) { pas = 0; temps(); }
  }
  return { bruit, musique };
})();
