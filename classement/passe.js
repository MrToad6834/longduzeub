// Le passe de combat : expérience, niveaux, récompenses. Gratuit, tout se débloque en jouant.
// À charger après compte.js, avec cosmetiques.css. Pour un jeu :
//   Compte.terminer("Undercover", true)   -> suffit à gagner de l'expérience
//   Passe.bonus(20)                       -> expérience en plus, facultatif (50 au maximum)
//   element.append(Passe.bilan())         -> expérience gagnée, à montrer en fin de partie
//   Passe.skin("undercover", joueur)      -> null, ou { id, nom, image } ("undercover", "loup-garou", "fugitif")
// L'expérience se calcule à partir des statistiques : rien d'autre à enregistrer.
const Passe = (() => {
  const PAR_PARTIE = 60, PAR_VICTOIRE = 60, MAX = 30;
  const TYPES = { contour: "Contour", fond: "Fond de profil", titre: "Titre", undercover: "Carte Undercover", "loup-garou": "Carte Loup-garou", fugitif: "Pion du Fugitif" };

  /* ---------- Récompenses, dans l'ordre des niveaux ---------- */
  const RECOMPENSES = [
    ["contour", "neon", "Néon vert"], ["titre", "sang-neuf", "Sang neuf"], ["undercover", "dossier", "Dossier secret"],
    ["fond", "etoiles", "Nuit étoilée"], ["fugitif", "fantome", "Fantôme"], ["loup-garou", "griffes", "Griffes"],
    ["contour", "perles", "Perles"], ["titre", "bluff", "As du bluff"], ["fugitif", "renard", "Renard"],
    ["contour", "pions", "Pions de couleur"],
    ["undercover", "empreinte", "Empreinte"], ["fond", "confettis", "Confettis"], ["loup-garou", "village", "Village endormi"],
    ["titre", "introuvable", "Introuvable"], ["contour", "radar", "Radar"], ["fugitif", "fusee", "Fusée"],
    ["undercover", "espion", "Agent double"], ["contour", "ronces", "Ronces"], ["fond", "foret", "Forêt de nuit"],
    ["contour", "oreilles", "Oreilles de loup"],
    ["loup-garou", "yeux", "Yeux jaunes"], ["titre", "bete", "Bête de jeu"], ["fugitif", "ovni", "Soucoupe"],
    ["contour", "lauriers", "Lauriers"], ["contour", "flammes", "Flammes"], ["undercover", "oeil", "Troisième œil"],
    ["fond", "vagues", "Vagues d'or"], ["loup-garou", "lune", "Pleine lune"], ["titre", "legende", "Légende du groupe"],
    ["contour", "couronne", "Couronne"],
  ].map(([type, id, nom], i) => ({ type, id, nom, niveau: i + 1 }));
  const DOSSIER = new URL(".", document.currentScript.src).href;
  const image = r => r.type === "titre" ? null : `${DOSSIER}images/${r.id}.svg`;

  /* ---------- Expérience et choix ---------- */
  const nombre = n => Math.max(0, Math.floor(Number(n) || 0));
  const jeux = j => Object.entries(j?.stats ?? {}).filter(([n]) => !n.startsWith("_"));
  const porte = (type, j) => type in (j?.style ?? {}) ? j.style[type] : j?.style?.skins?.[type];
  const xp = (j = Compte.moi()) => jeux(j).reduce((t, [, s]) => t + nombre(s?.p) * PAR_PARTIE + nombre(s?.v) * PAR_VICTOIRE, nombre(j?.passe?.bonus));
  const cout = n => 100 + 10 * (n - 1);
  function progres(total) {
    let niveau = 1;
    while (niveau < MAX && total >= cout(niveau)) total -= cout(niveau++);
    return { niveau, fait: niveau === MAX ? 1 : total, but: niveau === MAX ? 1 : cout(niveau), fini: niveau === MAX };
  }
  const niveau = j => progres(xp(j)).niveau;
  const manque = n => { let t = 0; for (let i = 1; i < n; i++) t += cout(i); return Math.max(0, t - xp()); };
  // Ne renvoie que des récompenses connues : les données des autres téléphones ne sont pas sûres.
  const trouver = (type, j = Compte.moi()) => RECOMPENSES.find(r => r.type === type && r.id === porte(type, j)) ?? null;
  function skin(type, j) { const r = trouver(type, j); return r && { id: r.id, nom: r.nom, image: image(r) }; }

  const bonus = async n => { try { await Compte.changerPasse({ bonus: nombre(Compte.moi().passe?.bonus) + Math.min(50, nombre(n)) }); } catch {} };
  const PROFIL = ["contour", "fond", "titre"];
  async function porter(r, oui) {
    const id = oui ? r.id : "";
    await Compte.changerStyle(PROFIL.includes(r.type) ? { [r.type]: id } : { skins: { ...Compte.moi().style?.skins, [r.type]: id } });
  }

  /* ---------- Affichage ---------- */
  const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
  const dessin = src => { const i = new Image(); i.alt = ""; i.src = src; return i; };

  function avatar(j, taille = 48) {
    const e = el("span", "passe-avatar"); e.style.setProperty("--t", taille + "px");
    e.append(Compte.avatar(j)); return e;
  }
  function barre(p) {
    const b = el("div", "passe-barre"), i = el("i");
    b.setAttribute("role", "progressbar"); b.setAttribute("aria-label", "Progression du niveau"); b.setAttribute("aria-valuemax", p.but); b.setAttribute("aria-valuenow", p.fait);
    i.style.width = 100 * p.fait / p.but + "%"; b.append(i); return b;
  }
  function apercu(r, grand) {
    const e = el("span", "passe-apercu " + r.type + (grand ? " grand" : ""));
    if (r.type === "titre") e.append(el("b", "", r.nom));
    else if (r.type === "contour") { const m = Compte.moi(); e.append(avatar({ pseudo: m.pseudo, photo: m.photo, style: { contour: r.id } }, grand ? 128 : 52)); }
    else e.append(dessin(image(r)));
    return e;
  }

  // Résumé pour l'onglet Profil.
  function resume() {
    const e = el("section", "passe-bilan"), p = progres(xp()), h = el("div", "passe-ligne"), a = el("a", "passe-fort", "Changer mon style");
    h.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", p.fini ? "Tout est débloqué" : `${p.fait} / ${p.but} XP`));
    a.href = "#passe"; e.append(h, barre(p), a); return e;
  }

  let audio;
  function jouer(notes) {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
      notes.forEach((f, i) => {
        const t = audio.currentTime + i * .09, o = audio.createOscillator(), g = audio.createGain();
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .5);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .5);
      });
    } catch {}
  }

  const VU = "longduzeub.passe.vu";
  function bilan() {
    let vu = 0; try { vu = nombre(localStorage.getItem(VU)); localStorage.setItem(VU, xp()); } catch {}
    const total = xp(), avant = progres(Math.min(vu, total)), p = progres(total), gain = Math.max(0, total - vu);
    const e = el("section", "passe-bilan"), haut = el("div", "passe-ligne"), b = barre(p);
    haut.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", gain ? `+${gain} XP` : p.fini ? "Passe terminé" : `${p.fait} / ${p.but} XP`));
    e.append(haut, b);
    const fin = b.firstChild.style.width;
    b.firstChild.style.width = p.niveau > avant.niveau ? "0%" : 100 * avant.fait / avant.but + "%";
    setTimeout(() => { b.firstChild.style.width = fin; }, 60);
    const gagnees = RECOMPENSES.filter(r => r.niveau > avant.niveau && r.niveau <= p.niveau);
    if (gagnees.length) {
      jouer([523, 659, 784, 1047]);
      e.append(el("p", "", gagnees.length > 1 ? "Récompenses débloquées" : "Récompense débloquée"));
      const l = el("div", "passe-gains");
      for (const r of gagnees.slice(-3)) { const c = el("div"); c.append(apercu(r), el("small", "", r.nom)); l.append(c); }
      e.append(l);
    }
    return e;
  }

  function fenetre(...contenu) {
    const d = el("dialog", "passe-fenetre"), f = el("button", "passe-fermer", "Fermer");
    f.type = "button"; f.onclick = () => d.close();
    d.append(...contenu, f); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => d.remove();
    document.body.append(d); d.showModal(); d.scrollTop = 0; return d;
  }

  const CADENAS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm2.5 0h5V7a2.5 2.5 0 0 0-5 0Z"/></svg>';

  function page(ou) {
    const moi = Compte.moi(), p = progres(xp()), fond = trouver("fond"), titre = trouver("titre");
    const haut = el("section", "passe-haut"), qui = el("div", "passe-qui"), noms = el("div");
    if (fond) haut.style.backgroundImage = `url("${image(fond)}")`;
    noms.append(el("b", "", moi.pseudo || "Joueur sans pseudo"), el("span", "", titre?.nom ?? "Aucun titre porté"));
    qui.append(avatar(moi, 68), noms);
    const lv = el("div", "passe-ligne");
    lv.append(el("b", "", `Niveau ${p.niveau}`), el("span", "", p.fini ? "Tout est débloqué" : `${p.fait} / ${p.but} XP`));
    haut.append(qui, lv, barre(p));

    const grille = el("ul", "passe-grille");
    for (const r of RECOMPENSES) {
      const ouvert = r.niveau <= p.niveau, porte = trouver(r.type)?.id === r.id;
      const li = el("li", r.niveau % 10 ? "" : "large"), b = el("button", (ouvert ? "" : "ferme") + (porte ? " porte" : ""));
      const n = el("span", "passe-niveau", r.niveau); if (!ouvert) n.insertAdjacentHTML("beforeend", CADENAS);
      const t = el("span", "passe-nom"); t.append(el("b", "", r.nom), el("small", "", porte ? "Porté" : TYPES[r.type]));
      b.type = "button"; b.setAttribute("aria-label", `Niveau ${r.niveau}, ${r.nom}, ${TYPES[r.type]}, ${porte ? "porté" : ouvert ? "débloqué" : "verrouillé"}`);
      b.append(n, apercu(r), t); b.onclick = () => detail(r); li.append(b); grille.append(li);
    }
    function detail(r) {
      const ouvert = r.niveau <= progres(xp()).niveau, porte = trouver(r.type)?.id === r.id, corps = [apercu(r, true), el("h2", "", r.nom), el("p", "", TYPES[r.type])];
      if (!ouvert) corps.push(el("p", "passe-manque", `Se débloque au niveau ${r.niveau}, dans ${manque(r.niveau)}\u00a0XP.`));
      else {
        const b = el("button", "passe-fort", porte ? "Retirer" : "Porter"); b.type = "button";
        b.onclick = () => {
          const envoi = porter(r, !porte); if (!porte) jouer([659, 988]);
          d.close(); page(ou);
          envoi.catch(() => { ou.querySelector(".passe-mot").textContent = "Gardé sur ce téléphone, mais pas envoyé au groupe. Vérifie ta connexion."; });
        };
        corps.push(b);
      }
      const d = fenetre(...corps);
    }
    const mot = el("p", "passe-mot"); mot.setAttribute("role", "status");
    ou.replaceChildren(el("h1", "passe-titre", "Passe de combat"), haut, mot,
      el("p", "passe-aide", `Chaque partie rapporte ${PAR_PARTIE} XP, une victoire ${PAR_VICTOIRE} de plus. Touche une récompense débloquée pour la porter.`), grille);
  }

  return { page, bilan, resume, avatar, skin, bonus, xp, niveau, jeux, trouver, image, fenetre, el, MAX };
})();
