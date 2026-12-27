// Les règles du Fugitif, sans affichage ni réseau.
// Tout se calcule à partir de l'état du salon (écrit par l'hôte) et du journal d'événements :
// chaque téléphone arrive ainsi au même résultat, même après une coupure.
const Moteur = (() => {
  const MIN = 60000;
  const MODES = {
    cavale: { nom: "Cavale", texte: "Les chasseurs traquent les fugitifs. Un fugitif attrapé est éliminé." },
    contagion: { nom: "Contagion", texte: "Un fugitif attrapé devient chasseur. Le dernier en fuite a gagné." },
    solo: { nom: "Seul contre tous", texte: "Un seul fugitif, et tous les autres à ses trousses." },
  };
  // camp : f = fugitif, c = chasseur, "" = les deux. duree en secondes.
  const POUVOIRS = {
    brouilleur: { camp: "f", nom: "Brouilleur", prix: 60, texte: "Ta prochaine position n'est pas envoyée." },
    leurre: { camp: "f", nom: "Leurre", prix: 50, viser: true, texte: "Ta prochaine position s'affiche à l'endroit de ton choix." },
    radar: { camp: "f", nom: "Radar", prix: 45, duree: 45, texte: "Tu vois les chasseurs pendant 45 secondes." },
    bouclier: { camp: "f", nom: "Bouclier", prix: 40, duree: 90, texte: "Sortir de la zone ne te blesse plus pendant 90 secondes." },
    scan: { camp: "c", nom: "Scan", prix: 70, texte: "Tous les fugitifs apparaissent tout de suite sur la carte." },
    drone: { camp: "c", nom: "Drone", prix: 45, viser: true, rayon: 150, texte: "Révèle les fugitifs à moins de 150 m d'un point de la carte." },
    piege: { camp: "c", nom: "Piège", prix: 35, rayon: 25, texte: "Posé là où tu es. Il révèle le fugitif qui passe à moins de 25 m." },
    masque: { camp: "c", nom: "Masque", prix: 50, duree: 60, texte: "Les fugitifs ne sentent plus ton approche pendant 60 secondes." },
    blackout: { camp: "", nom: "Panne", prix: 90, duree: 45, texte: "La carte des adversaires est coupée pendant 45 secondes." },
    trousse: { camp: "", nom: "Trousse", prix: 40, texte: "Tu récupères 50 points de vie." },
  };
  const GAINS = { minute: 10, capture: 80, caisse: 50, frisson: 15, metres: 25 };
  const REGLAGES = { mode: "cavale", equipes: "hasard", chasseurs: 1, duree: 30, cache: 5, ping: 3, retrecit: true, pouvoirs: true, zone: null };

  const RAD = Math.PI / 180, TERRE = 6371008;
  function distance(a, b) {
    const x = (b.lng - a.lng) * RAD * Math.cos((a.lat + b.lat) / 2 * RAD), y = (b.lat - a.lat) * RAD;
    return Math.hypot(x, y) * TERRE;
  }
  const decaler = (p, est, nord) => ({ lat: p.lat + nord / TERRE / RAD, lng: p.lng + est / TERRE / RAD / Math.cos(p.lat * RAD) });
  function hasard(graine) {
    let a = graine >>> 0;
    return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function dansCercle(c, r, h) { const a = h() * 2 * Math.PI, d = Math.sqrt(h()) * r; return decaler(c, Math.cos(a) * d, Math.sin(a) * d); }
  function melanger(liste, h = Math.random) {
    const l = [...liste];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  const chasseA = e => e.debut + e.reglages.cache * MIN;
  const finA = e => chasseA(e) + e.reglages.duree * MIN;

  // Les cercles successifs, tirés une fois pour toutes à partir de la graine.
  const TAILLES = [1, .75, .52, .34, .2];
  function cercles(e) {
    const h = hasard(e.graine), z = e.reglages.zone, l = [{ lat: z.lat, lng: z.lng, r: z.r }];
    if (e.reglages.retrecit) for (let i = 1; i < TAILLES.length; i++) {
      const r = Math.max(40, z.r * TAILLES[i]), a = l[i - 1];
      l.push({ ...dansCercle(a, Math.max(0, a.r - r), h), r });
    }
    return l;
  }
  // La zone à l'instant t : cercle actuel, cercle suivant, et ce qui se passe.
  function zone(e, t) {
    const l = cercles(e), n = l.length - 1;
    if (!n || t < chasseA(e)) return { ...l[0], suivante: n && t > e.debut ? l[1] : null, bouge: false, change: chasseA(e) + (n ? .6 * e.reglages.duree * MIN / n : 0) };
    const pas = e.reglages.duree * MIN / n, k = Math.min(n - 1, Math.floor((t - chasseA(e)) / pas));
    const debut = chasseA(e) + k * pas, part = Math.min(1, (t - debut) / pas), a = l[k], b = l[k + 1];
    if (part < .6) return { ...a, suivante: b, bouge: false, change: debut + .6 * pas };
    const f = (part - .6) / .4, m = (x, y) => x + (y - x) * f;
    return { lat: m(a.lat, b.lat), lng: m(a.lng, b.lng), r: m(a.r, b.r), suivante: b, bouge: true, change: debut + pas };
  }

  // Les caisses : apparaissent en cours de partie, premier arrivé, premier servi.
  function caisses(e) {
    if (!e.reglages.pouvoirs) return [];
    const h = hasard(e.graine ^ 0x5bd1e995), l = [], nb = Math.max(1, Math.round(Object.keys(e.equipes).length / 4));
    const pas = Math.max(45000, e.reglages.duree * MIN / 9);
    for (let k = 0; k < 8; k++) for (let i = 0; i < nb; i++) {
      const t = chasseA(e) + k * pas + pas * .3, z = zone(e, t), c = z.suivante ?? z;
      const p = dansCercle(c, c.r * .8, h), sorte = h();
      l.push({ id: `${k}-${i}`, t, fin: t + 2.5 * pas, lat: p.lat, lng: p.lng, bonus: sorte < .5 ? "points" : "pouvoir", tirage: h() });
    }
    return l;
  }
  const contenu = (caisse, camp) => {
    if (caisse.bonus === "points") return null;
    const l = Object.keys(POUVOIRS).filter(p => !POUVOIRS[p].camp || POUVOIRS[p].camp === camp);
    return l[Math.floor(caisse.tirage * l.length)];
  };

  // Numéro de l'envoi de position : 0 avant la chasse, puis 1, 2, 3...
  const envoi = (e, t) => t < chasseA(e) ? 0 : 1 + Math.floor((t - chasseA(e)) / (e.reglages.ping * MIN));
  const envoiA = (e, n) => chasseA(e) + (n - 1) * e.reglages.ping * MIN;

  // Le code que le fugitif donne quand il est touché.
  function codeDe(e, uid) {
    let n = e.graine >>> 0;
    for (const c of uid) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
    return String(n % 10000).padStart(4, "0");
  }

  // Rejoue le journal et donne la situation à l'instant t.
  function situation(e, evenements, t) {
    const joueurs = {}, effets = [], prises = {}, pieges = {}, bilans = {}, chasse = chasseA(e), fin = finA(e);
    for (const [id, camp] of Object.entries(e.equipes)) joueurs[id] = { id, camp, depart: camp, actif: true, captures: 0, sorti: null };
    let fini = null;
    const enFuite = () => Object.values(joueurs).filter(j => j.actif && j.camp === "f").length;
    const enChasse = () => Object.values(joueurs).filter(j => j.actif && j.camp === "c").length;
    const l = evenements.filter(v => v.t >= e.debut - 5000).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    for (const v of l) {
      const j = joueurs[v.de], d = v.donnees ?? {};
      if (!j) continue;
      if (v.type === "bilan") { bilans[v.de] = d; continue; }
      if (fini || v.t > fin) continue;
      if (v.type === "arret") { if (v.de === e.hote) fini = { t: v.t, camp: null }; continue; }
      if (!j.actif) continue;
      if (v.type === "capture") {
        const c = joueurs[d.cible];
        if (j.camp !== "c" || !c?.actif || c.camp !== "f" || v.t < chasse || d.code !== codeDe(e, d.cible)) continue;
        j.captures++; sortir(c, v.t, v.de);
      } else if (v.type === "rendu" && j.camp === "f") sortir(j, v.t, "", d.cause);
      else if (v.type === "abandon") { j.actif = false; j.sorti = { t: v.t, cause: "abandon", par: "" }; }
      else if (v.type === "caisse") { if (!prises[d.id]) prises[d.id] = v.de; }
      else if (v.type === "declenche") { if (pieges[d.id]) pieges[d.id].fini = v.de; }
      else if (v.type === "pouvoir") {
        const p = POUVOIRS[d.p];
        if (!p || (p.camp && p.camp !== j.camp)) continue;
        const f = { id: v.id, p: d.p, de: v.de, camp: j.camp, t: v.t, jusqu: v.t + (p.duree ?? 0) * 1000, lat: d.lat, lng: d.lng };
        effets.push(f);
        if (d.p === "piege") pieges[v.id] = f;
      }
      if (!fini && v.t >= e.debut) {
        if (!enFuite()) fini = { t: v.t, camp: "c" };
        else if (!enChasse()) fini = { t: v.t, camp: "f" };
      }
    }
    function sortir(j, quand, par, cause = "capture") {
      j.sorti = { t: quand, par, cause };
      if (e.reglages.mode === "contagion") j.camp = "c"; else j.actif = false;
    }
    if (!fini && t >= fin) fini = { t: fin, camp: "f" };
    return {
      joueurs, effets, prises, bilans, fini, enFuite: enFuite(),
      pieges: Object.values(pieges).filter(p => !p.fini),
      phase: fini ? "fin" : t < e.debut ? "attente" : t < chasse ? "cache" : "chasse",
      actif: (p, qui) => effets.some(f => f.p === p && t < f.jusqu && qui(f)),
    };
  }
  function gagne(e, s, uid) {
    const j = s.joueurs[uid];
    if (!s.fini?.camp || !j || j.sorti?.cause === "abandon") return false;
    if (e.reglages.mode === "contagion") return s.fini.camp === "f" ? j.camp === "f" : j.depart === "c";
    return j.depart === s.fini.camp;
  }
  // Brouilleur ou leurre utilisé juste avant l'envoi n.
  const camouflage = (e, s, uid, n) => s.effets.filter(f => f.de === uid && (f.p === "brouilleur" || f.p === "leurre") && envoi(e, f.t) === n - 1).pop();

  function equipes(ids, nbChasseurs, h) {
    const l = melanger(ids, h), n = Math.max(1, Math.min(l.length - 1, nbChasseurs));
    return Object.fromEntries(l.map((id, i) => [id, i < n ? "c" : "f"]));
  }
  return { MIN, MODES, POUVOIRS, GAINS, REGLAGES, distance, decaler, hasard, dansCercle, melanger, chasseA, finA, cercles, zone, caisses, contenu, envoi, envoiA, codeDe, situation, gagne, camouflage, equipes };
})();
if (typeof module !== "undefined") module.exports = Moteur;
