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
  // camp : f = fugitif, c = chasseur, "" = les deux. duree : dure le temps réglé par l'hôte.
  const POUVOIRS = {
    brouilleur: { camp: "f", nom: "Brouilleur", prix: 60, texte: "Ta prochaine position n'est pas envoyée." },
    leurre: { camp: "f", nom: "Leurre", prix: 50, viser: true, texte: "Ta prochaine position s'affiche à l'endroit de ton choix." },
    radar: { camp: "f", nom: "Radar", prix: 45, duree: true, texte: "Tu vois les chasseurs en direct pendant {d}." },
    bouclier: { camp: "f", nom: "Bouclier", prix: 40, duree: true, texte: "Sortir de la zone ne te blesse plus pendant {d}." },
    scan: { camp: "c", nom: "Scan", prix: 70, texte: "Tous les fugitifs apparaissent tout de suite sur la carte." },
    drone: { camp: "c", nom: "Drone", prix: 45, viser: true, rayon: 150, texte: "Révèle les fugitifs à moins de 150 m d'un point de la carte." },
    piege: { camp: "c", nom: "Piège", prix: 35, rayon: 25, texte: "Posé là où tu es. Il révèle le fugitif qui passe à moins de 25 m." },
    masque: { camp: "c", nom: "Masque", prix: 50, duree: true, texte: "Le radar des fugitifs ne te voit plus pendant {d}." },
    blackout: { camp: "", nom: "Panne", prix: 90, duree: true, texte: "La carte des adversaires est coupée pendant {d}." },
    trousse: { camp: "", nom: "Trousse", prix: 40, texte: "Tu récupères 50 points de vie." },
  };
  // Les pièces ne servent qu'à payer les pouvoirs, elles ne décident jamais du vainqueur.
  const GAINS = { minute: 12, capture: 80, caisse: 50 };
  // Tous les temps sont en minutes. finale : taille du dernier cercle, en % du premier.
  const REGLAGES = { mode: "cavale", equipes: "hasard", chasseurs: 1, duree: 30, cache: 5, ping: 3, dehors: 1,
    retrecit: true, etapes: 4, attente: 6, vitesse: 2, pause: 4, finale: 20,
    voir: false, noms: false, pouvoirs: true, effets: .75, largages: true, premier: 5, intervalle: 10, vie: 6, nombre: 1, zone: null };
  // Les temps de la zone et des largages qui vont bien avec une durée de partie.
  function caler(duree) {
    const rond = v => v >= 1.5 ? Math.round(v) : Math.max(.5, Math.round(v * 2) / 2);
    return { attente: rond(duree * .2), vitesse: rond(duree / 15), pause: rond(duree * .13), etapes: 4, premier: rond(duree / 6), intervalle: rond(duree / 3), vie: rond(duree / 5) };
  }
  const finZone = r => r.attente + r.etapes * r.vitesse + (r.etapes - 1) * r.pause;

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
  function cercles(e) {
    const g = e.reglages, h = hasard(e.graine), z = g.zone, l = [{ lat: z.lat, lng: z.lng, r: z.r }];
    if (g.retrecit) for (let i = 1; i <= g.etapes; i++) {
      const r = Math.min(z.r, Math.max(30, z.r * Math.pow(g.finale / 100, i / g.etapes))), a = l[i - 1];
      l.push({ ...dansCercle(a, Math.max(0, a.r - r), h), r });
    }
    return l;
  }
  // La zone à l'instant t : cercle actuel, cercle suivant, et quand ça change.
  function zone(e, t) {
    const g = e.reglages, l = cercles(e), fin = finA(e);
    if (t >= e.debut) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], part = chasseA(e) + (g.attente + (i - 1) * (g.vitesse + g.pause)) * MIN, arrivee = part + g.vitesse * MIN;
      if (part >= fin) return { ...a, suivante: null, bouge: false, change: fin };
      if (t < part) return { ...a, suivante: b, bouge: false, change: part };
      if (t < arrivee) {
        const f = (t - part) / (arrivee - part), m = (x, y) => x + (y - x) * f;
        return { lat: m(a.lat, b.lat), lng: m(a.lng, b.lng), r: m(a.r, b.r), suivante: b, bouge: true, change: arrivee };
      }
    }
    return { ...(t < e.debut ? l[0] : l[l.length - 1]), suivante: null, bouge: false, change: fin };
  }

  // Les caisses : apparaissent en cours de partie, premier arrivé, premier servi.
  function caisses(e) {
    const g = e.reglages, l = [];
    if (!g.pouvoirs || !g.largages) return l;
    const h = hasard(e.graine ^ 0x5bd1e995);
    for (let k = 0; k < 60; k++) {
      const t = chasseA(e) + (g.premier + k * g.intervalle) * MIN;
      if (t >= finA(e)) break;
      const z = zone(e, t), c = z.suivante ?? z;
      for (let i = 0; i < g.nombre; i++) {
        const p = dansCercle(c, c.r * .8, h), sorte = h();
        l.push({ id: `${k}-${i}`, t, fin: t + g.vie * MIN, lat: p.lat, lng: p.lng, bonus: sorte < .5 ? "points" : "pouvoir", tirage: h() });
      }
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
        const f = { id: v.id, p: d.p, de: v.de, camp: j.camp, t: v.t, jusqu: v.t + (p.duree ? e.reglages.effets * MIN : 0), lat: d.lat, lng: d.lng };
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
  return { MIN, MODES, POUVOIRS, GAINS, REGLAGES, caler, finZone, distance, decaler, hasard, dansCercle, melanger, chasseA, finA, cercles, zone, caisses, contenu, envoi, envoiA, codeDe, situation, gagne, camouflage, equipes };
})();
if (typeof module !== "undefined") module.exports = Moteur;
