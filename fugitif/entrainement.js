// Une partie d'entraînement : un faux salon, sans réseau, avec des joueurs simulés.
// Il a les mêmes fonctions que le vrai salon (../commun/salon.js), donc le jeu ne voit pas la différence.
function salonEntrainement(camp) {
  const ecoutes = {}, moi = "moi", M = Moteur;
  const NOMS = ["Robo", "Zigzag", "Turbo", "Pixel"];
  const s = {
    code: "ESSAI", moi, hote: moi, estHote: true, entrainement: true, phase: "attente", etat: null, positions: {},
    joueurs: [{ id: moi, pseudo: Compte.moi().pseudo || "Toi", photo: Compte.moi().photo, style: Compte.moi().style, data: {} },
      ...NOMS.map((n, i) => ({ id: "robot" + i, pseudo: n, photo: "", data: {} }))],
    ecouter(evt, fn) { (ecoutes[evt] ??= new Set()).add(fn); if (s[evt] !== undefined) fn(s[evt]); return () => ecoutes[evt].delete(fn); },
    maintenant: () => Date.now(),
    maFiche: d => fiche(moi, d),
    position(d) { if (d) s.positions[moi] = d; else delete s.positions[moi]; dire("positions"); },
    ecrire(e) { s.etat = e; dire("etat"); },
    rejouer() { s.etat = null; s.positions = {}; robots = {}; s.joueurs.forEach(j => j.data = {}); dire("joueurs"); dire("etat"); },
    quitter() { clearInterval(minuteur); }, suivrePositions() {}, fermer() { clearInterval(minuteur); },
  };
  const dire = evt => ecoutes[evt]?.forEach(fn => fn(s[evt]));
  const de = id => s.joueurs.find(j => j.id === id);
  function fiche(id, d) { Object.assign(de(id).data, d); dire("joueurs"); }
  const emettre = (id, type, donnees) => fiche(id, { j: [...(de(id).data.j ?? []), { id: id + Date.now() + type, type, t: Date.now(), donnees }] });

  // Les robots marchent, fuient, cherchent et attrapent.
  let robots = {}, envoye = {};
  s.equipesEssai = () => ({ moi: camp, robot0: "c", robot1: "f", robot2: "f", ...(camp === "c" ? { robot3: "f" } : {}) });
  s.robots = () => robots;
  function avancer() {
    const e = s.etat; if (!e?.debut) return;
    const t = Date.now(), journal = s.joueurs.flatMap(j => (j.data.j ?? []).map(v => ({ ...v, de: j.id })));
    const sit = M.situation(e, journal, t), z = M.zone(e, t);
    if (sit.phase === "fin" || t < e.debut) return;
    const n = M.envoi(e, t), ici = s.ici?.();
    for (const j of Object.values(sit.joueurs)) {
      if (j.id === moi || !j.actif) continue;
      const r = robots[j.id] ??= { pos: M.dansCercle(e.reglages.zone, e.reglages.zone.r * .5, Math.random), but: null };
      const cibles = Object.values(sit.joueurs).filter(k => k.actif && k.camp !== j.camp);
      if (j.camp === "c" && sit.phase === "cache") continue;
      if (!r.but || M.distance(r.pos, r.but) < 6 || M.distance(r.but, z) > z.r * .92) {
        const vues = j.camp === "c" ? cibles.map(k => s.positions[k.id]).filter(Boolean) : [];
        r.but = vues.length && Math.random() < .7 ? M.dansCercle(vues[Math.floor(Math.random() * vues.length)], 30, Math.random) : M.dansCercle(z.suivante ?? z, (z.suivante ?? z).r * .8, Math.random);
      }
      const d = M.distance(r.pos, r.but), v = j.camp === "c" ? 2.6 : 1.9, f = Math.min(1, v / Math.max(d, .01));
      r.pos = { lat: r.pos.lat + (r.but.lat - r.pos.lat) * f, lng: r.pos.lng + (r.but.lng - r.pos.lng) * f };
      const envoi = q => { s.positions[j.id] = { ...r.pos, p: 8, t, q }; dire("positions"); };
      const m = envoye[j.id] ??= { n: 0, vus: new Set(), t: 0 };
      if (j.camp === "c") {
        if (sit.phase === "chasse" && t - m.t > 4000) { m.t = t; envoi("direct"); }
        for (const k of cibles) {
          const p = k.id === moi ? ici : robots[k.id]?.pos;
          if (sit.phase === "chasse" && p && M.distance(r.pos, p) < 9 && t - M.chasseA(e) > 20000) { emettre(j.id, "capture", { cible: k.id, code: M.codeDe(e, k.id) }); break; }
        }
      } else {
        if (n !== m.n) { m.n = n; if (n) envoi("ping"); }
        for (const x of sit.effets) {
          if (m.vus.has(x.id) || x.camp === "f") continue;
          if (x.p === "scan" || (x.p === "drone" && M.distance(x, r.pos) < M.POUVOIRS.drone.rayon)) { m.vus.add(x.id); envoi(x.p); }
        }
        for (const x of sit.pieges) if (!m.vus.has(x.id) && M.distance(x, r.pos) < M.POUVOIRS.piege.rayon) { m.vus.add(x.id); envoi("piege"); emettre(j.id, "declenche", { id: x.id }); }
      }
    }
  }
  const minuteur = setInterval(avancer, 1000);
  return s;
}
