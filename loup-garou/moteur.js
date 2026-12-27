// Les règles du jeu, sans affichage. Seul le téléphone de l'arbitre s'en sert.
// G est du JSON simple : on peut le garder et reprendre la partie.
//   Moteur.nouvelle({joueurs:[{id}], roles, options}, maintenant) -> G
//   Moteur.action(G, id, data, maintenant), Moteur.tic(G, maintenant), Moteur.passer(G, maintenant) -> true si G a changé
//   Moteur.publique(G) : visible par tous. Moteur.privee(G, id) : visible par ce joueur. Moteur.meute(G), Moteur.cimetiere(G)
const Moteur = (() => {
  const R = typeof ROLES !== "undefined" ? ROLES : require("./roles.js").ROLES;
  const DUREES = typeof NARRATION !== "undefined" ? NARRATION.durees : {};
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const variante = (nom, n) => nom + (1 + Math.floor(Math.random() * n));

  // Secondes laissées pour agir ("libre" = sans limite).
  const TEMPS = { cartes: 60, cupidon: 45, amoureux: 25, garde: 30, voyante: 30, vision: 12, loups: 60, noir: 25, blanc: 30, sorciere: 45, corbeau: 25, flute: 35, charmes: 20, chasseur: 35, succession: 30, capitaine: 45, vote: 45 };
  const RYTHME = { rapide: .6, normal: 1, tranquille: 1.7 };
  // Étapes où chacun peut voir qui doit agir et qui a répondu.
  const OUVERTES = ["cartes", "amoureux", "charmes", "capitaine", "debat", "vote", "chasseur", "succession"];
  const DE_JOUR = ["cartes", "aube", "capitaine", "elu", "corbeau_jour", "debat", "vote", "verdict", "chasseur", "tir", "succession", "fin"];

  function nouvelle({ joueurs, roles, options }, t) {
    const tirage = melanger(roles), G = {
      n: 0, tour: 0, etape: null, file: [], ordre: joueurs.map(j => j.id), joueurs: {},
      amoureux: null, infectes: [], charmes: [], potions: { vie: 1, mort: 1 }, noir: 1, garde: null, ancien: 1, pouvoirs: 1, idiot: 0,
      capitaine: null, nuit: {}, corbeau: null, infos: {}, journal: [], vainqueur: null, pause: 0,
      options: { rythme: "normal", debat: 180, capitaine: true, reveler: true, collectif: false, ...options },
    };
    joueurs.forEach((j, i) => { G.joueurs[j.id] = { id: j.id, role: tirage[i], vivant: true }; G.infos[j.id] = []; });
    G.file = ["cartes", "crepuscule"];
    suivante(G, t);
    return G;
  }

  // Petites questions
  const vivants = G => G.ordre.filter(id => G.joueurs[id].vivant);
  const role = (G, id) => G.joueurs[id].role;
  const estLoup = (G, id) => ["loup", "noir", "blanc"].includes(role(G, id)) || G.infectes.includes(id);
  const camp = (G, id) => G.infectes.includes(id) ? "loups" : role(G, id) === "ange" && G.tour > 1 ? "village" : R[role(G, id)].camp;
  const avec = (G, r) => vivants(G).filter(id => role(G, id) === r);
  const existe = (G, r) => G.ordre.some(id => role(G, id) === r);
  const coupleMixte = G => !!G.amoureux && camp(G, G.amoureux[0]) !== camp(G, G.amoureux[1]);
  const meuteVivante = G => vivants(G).filter(id => estLoup(G, id));

  function acteurs(G, nom) {
    switch (nom) {
      case "cartes": case "amoureux": case "charmes": case "capitaine": return vivants(G);
      case "debat": return vivants(G);
      case "vote": return vivants(G).filter(id => !(G.idiot && role(G, id) === "idiot"));
      case "loups": return vivants(G).some(id => !estLoup(G, id)) ? meuteVivante(G) : [];
      case "noir": return G.noir && G.nuit.victime ? avec(G, "noir") : [];
      case "blanc": return meuteVivante(G).length > 1 ? avec(G, "blanc") : [];
      case "sorciere": return G.pouvoirs && (G.potions.vie || G.potions.mort) ? avec(G, "sorciere") : [];
      case "voyante": case "garde": case "corbeau": case "cupidon": return G.pouvoirs ? avec(G, nom) : [];
      case "vision": return avec(G, "voyante");
      case "flute": return avec(G, "flute");
      case "chasseur": case "succession": return [G.aAgir];
      default: return [];
    }
  }
  // Le rôle doit-il être appelé ? S'il est mort et que les rôles restent cachés, on l'appelle quand même.
  function appele(G, nom) {
    if (nom === "cupidon") return existe(G, "cupidon");
    if (nom === "amoureux") return !!G.amoureux;
    if (nom === "charmes") return G.charmes.length > 0 && !!G.nuit.charme;
    if (nom === "vision") return !!G.nuit.vision;
    if (nom === "blanc" && G.tour % 2) return false;
    if (["garde", "voyante", "noir", "blanc", "sorciere", "corbeau", "flute"].includes(nom)) {
      if (acteurs(G, nom).length) return true;
      if (!existe(G, nom) || !G.pouvoirs && R[nom].camp === "village") return false;
      if (nom === "noir" && avec(G, "noir").length && !G.noir) return false;
      return !G.options.reveler || avec(G, nom).length > 0;
    }
    return true;
  }

  function ouvrir(G, nom, t, narr = [], data = {}, attente = 0) {
    const o = G.options, qui = acteurs(G, nom);
    const parole = [...(G.avant ?? []), ...narr]; G.avant = [];
    const debut = t + parole.reduce((s, k) => s + (DUREES[k] ?? 0) + .35, 0) * 1000;
    let fin = null;
    if (!qui.length) fin = debut + (attente || (nom in TEMPS ? 5 + Math.random() * 6 : 2.5)) * 1000;
    else if (nom === "debat") fin = o.debat ? debut + o.debat * 1000 : null;
    else if (o.rythme !== "libre" && !(o.collectif && ["cartes", "amoureux", "vote", "capitaine"].includes(nom))) fin = debut + TEMPS[nom] * (RYTHME[o.rythme] ?? 1) * 1000;
    G.n++;
    G.etape = { n: G.n, nom, acteurs: qui, choix: {}, valides: [], narr: parole, debut, ouvert: debut, fin, data };
    return true;
  }

  function suivante(G, t) {
    for (;;) {
      const nom = G.file.shift();
      if (!nom) throw new Error("file vide");
      if (nom === "crepuscule") { crepuscule(G); continue; }
      if (nom === "bilan") { const v = vainqueur(G); if (v) return terminer(G, v, t); continue; }
      if (nom.startsWith("chasseur:") || nom.startsWith("succession:")) {
        const [e, id] = nom.split(":"); G.aAgir = id;
        if (e === "succession" && !vivants(G).length) continue;
        if (e === "chasseur" && !vivants(G).length) continue;
        return ouvrir(G, e, t, [e]);
      }
      if (!appele(G, nom)) continue;
      return demarrer(G, nom, t);
    }
  }

  function crepuscule(G) {
    G.tour++;
    G.nuit = {}; G.corbeau = null;
    const f = ["nuit"];
    if (G.tour === 1) { f.push("cupidon", "amoureux"); if (G.options.collectif && existe(G, "cupidon")) f.push("nuit"); }
    f.push("garde", "voyante", "vision", "loups", "noir", "blanc", "sorciere", "corbeau", "flute", "charmes", "aube", "bilan");
    if (G.tour === 1 && G.options.capitaine) f.push("capitaine", "elu");
    f.push("corbeau_jour", "debat", "vote", "verdict", "bilan", "crepuscule");
    G.file = f;
  }

  function demarrer(G, nom, t) {
    const col = G.options.collectif;
    switch (nom) {
      case "cartes": return ouvrir(G, nom, t, [variante("intro", 2), col ? "passe" : "cartes"]);
      case "nuit": return ouvrir(G, nom, t, [G.tour === 1 ? hasard(["nuit1", "nuit2"]) : variante("nuit", 4)]);
      case "amoureux": return ouvrir(G, nom, t, [col ? "amoureux_tour" : "amoureux"]);
      case "loups": return ouvrir(G, nom, t, [G.tour === 1 ? "loups1" : variante("loups", 3)]);
      case "vision": return ouvrir(G, nom, t);
      case "aube": return aube(G, t);
      case "elu": return ouvrir(G, nom, t, ["capitaine_elu"], { id: G.capitaine }, 3);
      case "corbeau_jour": if (!G.corbeau || !G.joueurs[G.corbeau].vivant) return suivante(G, t);
        return ouvrir(G, nom, t, ["corbeau_jour"], { id: G.corbeau }, 3);
      case "debat": return ouvrir(G, nom, t, [variante("debat", 3)]);
      case "vote": return ouvrir(G, nom, t, [variante("vote", 2)]);
      case "verdict": return verdict(G, t);
      default: return ouvrir(G, nom, t, [nom]);
    }
  }

  function tuer(G, id, cause, liste) {
    const j = G.joueurs[id];
    if (!j.vivant) return;
    j.vivant = false; j.cause = cause; j.tour = G.tour;
    if (role(G, id) === "ange" && G.tour === 1 && !["chagrin", "depart"].includes(cause)) G.angeMort = id;
    liste.push({ id, cause });
    G.journal.push({ tour: G.tour, id, cause });
    if (cause !== "depart" && role(G, id) === "chasseur" && G.pouvoirs) G.suites.push("chasseur:" + id);
    if (G.capitaine === id) G.suites.push("succession:" + id);
    if (G.amoureux?.includes(id)) tuer(G, G.amoureux.find(x => x !== id), "chagrin", liste);
  }
  const avecSuites = (G, f) => { G.suites = []; const l = []; f(l); G.file.unshift(...G.suites); delete G.suites; return l; };

  function aube(G, t) {
    const N = G.nuit;
    const morts = avecSuites(G, l => {
      let v = N.victime;
      if (v && N.protege === v) v = null;
      if (v && N.infecte) { G.infectes.push(v); G.infos[v].push({ type: "infecte", tour: G.tour }); G.noir = 0; v = null; }
      if (v && N.sauve) v = null;
      if (v && role(G, v) === "ancien" && G.ancien) { G.ancien = 0; v = null; }
      if (v) tuer(G, v, "loups", l);
      if (N.trahi) tuer(G, N.trahi, "blanc", l);
      if (N.poison) tuer(G, N.poison, "poison", l);
    });
    G.garde = N.protege ?? null;
    const n = morts.filter(m => m.cause !== "chagrin").length;
    const narr = [variante("jour", 3), n ? n > 1 ? "morts" : variante("mort", 2) : variante("aucun", 2)];
    if (morts.length > n) narr.push("chagrin");
    return ouvrir(G, "aube", t, narr, { morts }, morts.length ? 6 : 3);
  }

  function compter(G, choix, avecCorbeau) {
    const c = {};
    for (const [de, a] of Object.entries(choix)) if (a) c[a] = (c[a] ?? 0) + (de === G.capitaine ? 2 : 1);
    if (avecCorbeau && G.corbeau && G.joueurs[G.corbeau].vivant) c[G.corbeau] = (c[G.corbeau] ?? 0) + 2;
    const max = Math.max(0, ...Object.values(c));
    return { voix: c, tete: max ? Object.keys(c).filter(k => c[k] === max) : [] };
  }

  function verdict(G, t) {
    const { choix } = G.scrutin, { voix, tete } = compter(G, choix, !G.options.collectif);
    const data = { voix, choix, morts: [] };
    if (tete.length !== 1) return ouvrir(G, "verdict", t, ["egalite"], data, 6);
    const id = data.id = tete[0];
    if (role(G, id) === "idiot" && !G.idiot && G.pouvoirs) { G.idiot = 1; data.gracie = true; return ouvrir(G, "verdict", t, ["idiot"], data, 6); }
    if (role(G, id) === "ancien") G.pouvoirs = 0;
    data.morts = avecSuites(G, l => tuer(G, id, "vote", l));
    const narr = [variante("condamne", 2)];
    if (G.options.reveler) narr.push(role(G, id) === "ancien" ? "ancien" : estLoup(G, id) ? "etait_loup" : "etait_innocent");
    if (data.morts.length > 1) narr.push("chagrin");
    return ouvrir(G, "verdict", t, narr, data, 7);
  }

  function vainqueur(G) {
    const v = vivants(G);
    if (G.angeMort) return "ange";
    if (!v.length) return "personne";
    if (v.length === 2 && coupleMixte(G) && G.amoureux.every(id => v.includes(id))) return "amoureux";
    const f = avec(G, "flute")[0];
    if (f && !G.infectes.includes(f) && v.every(id => id === f || G.charmes.includes(id))) return "flute";
    const loups = v.filter(id => estLoup(G, id)), blanc = avec(G, "blanc")[0];
    if (blanc && (v.length === 1 || v.length === 2 && loups.length === 1)) return "blanc";
    if (!loups.length) return "village";
    if (blanc) return null;
    if (loups.length === v.length) return "loups";
    if (coupleMixte(G) && G.joueurs[G.amoureux[0]].vivant) return null;
    return loups.length >= v.length - loups.length ? "loups" : null;
  }
  function gagnants(G, v) {
    if (v === "personne") return [];
    if (v === "amoureux") return [...G.amoureux];
    if (v === "ange") return [G.angeMort];
    if (v === "blanc" || v === "flute") return G.ordre.filter(id => role(G, id) === v);
    return G.ordre.filter(id => camp(G, id) === v && !(coupleMixte(G) && G.amoureux.includes(id)));
  }
  function terminer(G, v, t) {
    G.vainqueur = v; G.gagnants = gagnants(G, v); G.file = [];
    ouvrir(G, "fin", t, ["gagne_" + v], {});
    G.etape.fin = null;
    return true;
  }

  // Cibles permises à l'étape en cours.
  function cibles(G, id) {
    const v = vivants(G), e = G.etape.nom;
    switch (e) {
      case "cupidon": case "capitaine": return v;
      case "garde": return v.filter(x => x !== G.garde);
      case "loups": return v.filter(x => !estLoup(G, x));
      case "blanc": return v.filter(x => x !== id && estLoup(G, x));
      case "flute": return v.filter(x => x !== id && !G.charmes.includes(x));
      case "vote": return G.options.collectif ? v : v.filter(x => x !== id);
      case "sorciere": case "voyante": case "corbeau": case "chasseur": case "succession": return v.filter(x => x !== id);
      default: return [];
    }
  }

  function action(G, de, d, t) {
    const E = G.etape, e = E.nom;
    if (G.pause || !d || d.n !== E.n) return false;
    if (e === "loups" && d.espion && role(G, de) === "fille" && G.joueurs[de].vivant && G.pouvoirs && !G.options.collectif && !G.nuit.espion) {
      const loup = hasard(E.acteurs.filter(x => x !== de)), autres = vivants(G).filter(x => x !== de && !estLoup(G, x));
      if (!loup || !autres.length) return false;
      G.nuit.espion = 1;
      G.infos[de].push({ type: "espion", tour: G.tour, ids: melanger([loup, hasard(autres)]) });
      if (Math.random() < .25) { G.nuit.repere = de; }
      return true;
    }
    if (!E.acteurs.includes(de) || E.valides.includes(de)) return false;
    const ok = cibles(G, de), bon = id => typeof id === "string" && ok.includes(id);
    let r = null;
    switch (e) {
      case "cartes": case "amoureux": case "charmes": case "vision": case "debat": r = 1; break;
      case "cupidon": r = Array.isArray(d.ids) && d.ids.length === 2 && d.ids[0] !== d.ids[1] && d.ids.every(bon) ? d.ids : null; if (!r) return false; break;
      case "flute": r = [...new Set(d.ids ?? [])].filter(bon).slice(0, 2); if (!r.length && ok.length) return false; break;
      case "garde": case "voyante": case "loups": case "capitaine": case "succession": if (!bon(d.id)) return false; r = d.id; break;
      case "chasseur": case "corbeau": case "blanc": case "vote": if (d.id && !bon(d.id)) return false; r = d.id || null; break;
      case "noir": r = !!d.oui; break;
      case "sorciere": r = { vie: !!d.vie && !!G.potions.vie && !!G.nuit.victime, mort: G.potions.mort && bon(d.mort) ? d.mort : null }; break;
      default: return false;
    }
    E.choix[de] = r;
    if (e === "loups" && d.essai && !G.options.collectif) return true;
    E.valides.push(de);
    // Débat : on passe au vote quand plus de la moitié le demande.
    const assez = G.options.collectif || (e === "debat" ? E.valides.length > E.acteurs.length / 2 : E.valides.length === E.acteurs.length);
    if (assez) conclure(G, t);
    return true;
  }

  function conclure(G, t) {
    const E = G.etape, e = E.nom, un = E.choix[E.acteurs[0]], N = G.nuit;
    let fin = e + "_fin";
    switch (e) {
      case "cupidon":
        if (E.acteurs.length) {
          G.amoureux = un ?? melanger(vivants(G)).slice(0, 2);
          G.amoureux.forEach((id, i) => G.infos[id].push({ type: "amoureux", ids: [G.amoureux[1 - i]] }));
        }
        break;
      case "garde": N.protege = un ?? null; break;
      case "voyante": N.vision = un ?? null; if (un) { G.infos[E.acteurs[0]].push({ type: "vision", tour: G.tour, ids: [un], role: estLoup(G, un) && G.infectes.includes(un) ? "loup" : role(G, un) }); fin = null; } break;
      case "vision": fin = "voyante_fin"; break;
      case "loups": {
        const c = {}; for (const id of Object.values(E.choix)) c[id] = (c[id] ?? 0) + 1;
        const m = Math.max(0, ...Object.values(c));
        N.victime = m ? hasard(Object.keys(c).filter(k => c[k] === m)) : null; break;
      }
      case "noir": N.infecte = !!un; break;
      case "blanc": N.trahi = un ?? null; break;
      case "sorciere": if (un?.vie) { N.sauve = 1; G.potions.vie = 0; } if (un?.mort) { N.poison = un.mort; G.potions.mort = 0; } break;
      case "corbeau": G.corbeau = un ?? null; break;
      case "flute": if (un?.length) { G.charmes.push(...un); N.charme = 1; } break;
      case "capitaine": { const { tete } = compter(G, E.choix); G.capitaine = hasard(tete.length ? tete : vivants(G)); break; }
      case "vote": G.scrutin = { choix: E.choix }; break;
      case "succession": G.capitaine = un ?? hasard(vivants(G)); G.file.unshift("elu"); break;
      case "chasseur":
        if (un) {
          const morts = avecSuites(G, l => tuer(G, un, "chasseur", l));
          G.avant = [];
          return ouvrir(G, "tir", t, ["tir", ...(morts.length > 1 ? ["chagrin"] : [])], { morts }, 5);
        }
        break;
    }
    if (["cupidon", "garde", "voyante", "vision", "loups", "noir", "blanc", "sorciere", "corbeau", "flute"].includes(e) && fin) G.avant = [fin];
    return suivante(G, t);
  }

  function tic(G, t) {
    const E = G.etape;
    if (G.pause || !E || E.fin === null || t < E.fin || E.nom === "fin") return false;
    conclure(G, t); return true;
  }
  function passer(G, t) { if (G.etape.nom === "fin") return false; G.pause = 0; conclure(G, t); return true; }
  function pauser(G, t) {
    const E = G.etape;
    if (E.nom === "fin") return false;
    if (G.pause) { const d = t - G.pause; if (E.fin !== null) E.fin += d; if (E.ouvert > G.pause) E.ouvert += d; G.pause = 0; } else G.pause = t;
    G.n++; return true;
  }
  // Un joueur quitte la partie pour de bon.
  function partir(G, id, t) {
    if (!G.joueurs[id]?.vivant || G.etape.nom === "fin") return false;
    const E = G.etape;
    G.suites = []; tuer(G, id, "depart", []);
    G.file.unshift(...G.suites.filter(s => s.startsWith("succession"))); delete G.suites;
    const v = vainqueur(G);
    if (v) return terminer(G, v, t);
    const encore = x => G.joueurs[x].vivant || x === G.aAgir && x !== id && ["chasseur", "succession"].includes(E.nom);
    E.acteurs = E.acteurs.filter(encore); E.valides = E.valides.filter(encore);
    for (const k of Object.keys(E.choix)) if (!encore(k)) delete E.choix[k];
    if (E.acteurs.length && ["garde", "voyante", "loups", "blanc", "flute", "cupidon"].includes(E.nom) && !cibles(G, E.acteurs[0]).length) { conclure(G, t); return true; }
    if (E.fin === null || E.acteurs.length) { if (E.valides.length >= E.acteurs.length && !["aube", "verdict", "nuit", "tir", "elu", "corbeau_jour"].includes(E.nom)) conclure(G, t); }
    return true;
  }

  function publique(G) {
    const E = G.etape, fin = E.nom === "fin", montre = OUVERTES.includes(E.nom);
    return {
      n: G.n, tour: G.tour, jour: DE_JOUR.includes(E.nom), pause: !!G.pause, options: G.options,
      etape: { n: E.n, nom: E.nom, narr: E.narr, debut: E.debut, ouvert: E.ouvert, fin: E.fin, data: E.data, acteurs: montre ? E.acteurs : null, faits: montre ? E.valides : null },
      joueurs: G.ordre.map(id => {
        const j = G.joueurs[id], vu = fin || !j.vivant && G.options.reveler || G.idiot && j.role === "idiot";
        return { id, vivant: j.vivant, cause: j.cause ?? null, tour: j.tour ?? null, role: vu ? j.role : null, infecte: fin && G.infectes.includes(id) };
      }),
      capitaine: G.capitaine, corbeau: E.nom === "vote" || E.nom === "debat" ? G.corbeau : null, idiot: !!G.idiot, pouvoirs: !!G.pouvoirs,
      composition: G.ordre.map(id => G.joueurs[id].role).sort(), journal: G.journal,
      vainqueur: G.vainqueur, gagnants: G.gagnants ?? null, amoureux: fin ? G.amoureux : null,
    };
  }

  function demande(G, id) {
    const E = G.etape, e = E.nom;
    if (e === "loups" && role(G, id) === "fille" && G.joueurs[id].vivant && G.pouvoirs && !G.options.collectif && !G.infectes.includes(id) && E.acteurs.length && vivants(G).some(x => x !== id && !estLoup(G, x)))
      return G.nuit.espion ? { type: "espionne", n: E.n } : { type: "espion", n: E.n };
    if (!E.acteurs.includes(id)) return null;
    if (E.valides.includes(id)) return { type: "fait", n: E.n };
    const c = cibles(G, id), base = { etape: e, n: E.n };
    switch (e) {
      case "cartes": case "amoureux": case "charmes": case "debat": return { type: "ok", ...base };
      case "vision": return { ...base, ...G.infos[id].findLast(i => i.type === "vision"), type: "vision" };
      case "cupidon": return { type: "cible", ...base, cibles: c, min: 2, max: 2 };
      case "flute": return { type: "cible", ...base, cibles: c, min: Math.min(1, c.length), max: 2 };
      case "chasseur": case "corbeau": case "blanc": case "vote": return { type: "cible", ...base, cibles: c, min: 0, max: 1 };
      case "noir": return { type: "noir", ...base, victime: G.nuit.victime };
      case "sorciere": return { type: "sorciere", ...base, victime: G.potions.vie ? G.nuit.infecte ? null : G.nuit.victime : null, vie: !!G.potions.vie, mort: !!G.potions.mort, cibles: c };
      default: return { type: "cible", ...base, cibles: c, min: 1, max: 1 };
    }
  }
  function privee(G, id) {
    const p = { role: role(G, id), infos: G.infos[id], infecte: G.infectes.includes(id), charme: G.charmes.includes(id), demande: demande(G, id) };
    if (G.amoureux?.includes(id)) p.amoureux = G.amoureux.find(x => x !== id);
    if (role(G, id) === "flute") p.charmes = G.charmes;
    if (role(G, id) === "cupidon" && G.amoureux) p.couple = G.amoureux;
    if (role(G, id) === "sorciere") p.potions = G.potions;
    return p;
  }
  function meute(G) {
    const m = G.ordre.filter(id => estLoup(G, id)), E = G.etape;
    return { membres: m, choix: E.nom === "loups" ? E.choix : {}, valides: E.nom === "loups" ? E.valides : [], repere: E.nom === "loups" ? G.nuit.repere ?? null : null };
  }
  const cimetiere = G => ({ membres: G.ordre.filter(id => !G.joueurs[id].vivant), roles: Object.fromEntries(G.ordre.map(id => [id, G.infectes.includes(id) ? "loup" : role(G, id)])) });

  return { nouvelle, action, tic, passer, pauser, partir, publique, privee, meute, cimetiere, cibles, demande, vivants, estLoup };
})();
if (typeof module !== "undefined") module.exports = Moteur;
