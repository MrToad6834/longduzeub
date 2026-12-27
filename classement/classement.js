// L'onglet Classement : podium, tableau et médailles du groupe. À charger après passe.js et l'objet Onglets du menu.
//   Classement.page(element)  -> remplit l'élément, à rappeler à chaque ouverture
const Classement = (() => {
  const { el } = Passe;
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
  const metaux = { or: ["#fff3b0", "#ffc42e", "#b86e00", "#7a4600"], argent: ["#fff", "#c3cae0", "#737b9c", "#3f4663"], bronze: ["#ffd9b8", "#e08a4c", "#8f4415", "#5c2808"], eteint: ["#4a4a68", "#3a3a56", "#30304a", "#6d6d8c"] };
  let numero = 0;
  function medaille(metal, dessin) {
    const [a, b, c, d] = metaux[metal], id = "med" + ++numero, off = metal === "eteint";
    return `<svg viewBox="0 0 64 76" aria-hidden="true"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<path d="M14 0H30L38 28H24Z" fill="${off ? "#34344f" : "#c8414f"}"/><path d="M50 0H34L26 28H40Z" fill="${off ? "#3d3d5a" : "#a3246f"}"/>
<circle cx="32" cy="48" r="26" fill="url(#${id})"/><circle cx="32" cy="48" r="20.5" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="2"/>
<g transform="translate(32 48)" fill="${d}">${dessin}</g>${off ? "" : '<path d="M12 40Q16 28 28 25" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>'}</svg>`;
  }
  const chiffre = n => `<text y="9" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="700" font-size="26">${n}</text>`;
  const D = {
    de: '<path fill-rule="evenodd" d="M-8-11H8A3 3 0 0 1 11-8V8A3 3 0 0 1 8 11H-8A3 3 0 0 1-11 8V-8A3 3 0 0 1-8-11ZM-5.5-8A2.5 2.5 0 1 0-5.5-3 2.5 2.5 0 1 0-5.5-8ZM5.5 3A2.5 2.5 0 1 0 5.5 8 2.5 2.5 0 1 0 5.5 3ZM0-2.5A2.5 2.5 0 1 0 0 2.5 2.5 2.5 0 1 0 0-2.5Z"/>',
    etoile: '<path d="M0-13 3.8-4.6 13-3.7 6 2.5 8.1 11.5 0 6.7-8.1 11.5-6 2.5-13-3.7-3.8-4.6Z"/>',
    coupe: '<path d="M-8-12H8V-9H13C13-2 10 2 6 3 5 5 3 6 2 6.5V9H7V12H-7V9H-2V6.5C-3 6-5 5-6 3-10 2-13-2-13-9H-8ZM-8-6H-10C-9.5-3-8.5-1.5-7.5-1ZM8-6V-1C8.5-1.5 9.5-3 10-6Z"/>',
    trois: '<circle cy="-7" r="5.5"/><path d="M-12 11-6 1 0 11ZM2 2H11V11H2Z"/>',
    masque: '<path fill-rule="evenodd" d="M-13-6Q0-11 13-6 13 7 6 7 2 7 0 2-2 7-6 7-13 7-13-6ZM-9-2Q-5-5-2-1-6 2-9-2ZM9-2Q5-5 2-1 6 2 9-2Z"/>',
    loup: '<path fill-rule="evenodd" d="M-11-12-4-6H4L11-12 11 1 0 12-11 1ZM-7-1-2 2-3 3-7 1ZM7-1 2 2 3 3 7 1Z"/>',
    pas: '<path d="M2-13 9-9 4-3 9 1 7 4-1-1-4 5-12 7-12 3-7 2-3-6-8-5-8-9 0-10ZM1 3 5 6 3 13H-1L1 7-3 5Z"/>',
    flamme: '<path d="M0-13C2-6 10-3 9 5 8 10 4 12 0 12-5 12-9 9-9 4-9-1-5-2-5-7-2-6-1-4-1-2 1-5 1-9 0-13Z"/>',
    couronne: '<path d="M-12 8-13-7-6-2 0-11 6-2 13-7 12 8Z"/>',
    horloge: '<path fill-rule="evenodd" d="M0-12A12 12 0 1 0 0 12 12 12 0 1 0 0-12ZM-1.5-8H1.5V-1L6 3 4 5-1.5 1Z"/>',
  };
  const de = (j, nom, champ) => Number(j.stats?.[nom]?.[champ]) || 0;
  const MEDAILLES = [
    ["Premier lancer", "Jouer une partie", "bronze", D.de, (j, t) => t.p, 1],
    ["Première victoire", "Gagner une partie", "bronze", D.etoile, (j, t) => t.v, 1],
    ["Touche-à-tout", "Jouer à 3 jeux différents", "bronze", D.trois, j => Passe.jeux(j).filter(([, s]) => s?.p > 0).length, 3],
    ["Pilier du groupe", "Jouer 25 parties", "argent", D.horloge, (j, t) => t.p, 25],
    ["Dix sur dix", "Gagner 10 parties", "argent", D.coupe, (j, t) => t.v, 10],
    ["Maître espion", "Gagner 10 parties d'Undercover", "argent", D.masque, j => de(j, "Undercover", "v"), 10],
    ["Chef de meute", "Gagner 10 parties de Loup-garou", "argent", D.loup, j => de(j, "Loup-garou", "v"), 10],
    ["Insaisissable", "Gagner 10 parties de Fugitif", "argent", D.pas, j => de(j, "Fugitif", "v"), 10],
    ["Main chaude", "Gagner 6 parties sur 10, après 10 parties", "or", D.flamme, (j, t) => t.p >= 10 && t.v / t.p >= .6 ? 1 : 0, 1],
    ["Cent parties", "Jouer 100 parties", "or", D.de, (j, t) => t.p, 100],
    ["Cinquante victoires", "Gagner 50 parties", "or", D.coupe, (j, t) => t.v, 50],
    ["Passe terminé", "Atteindre le niveau 30", "or", D.couronne, j => Passe.niveau(j), 30],
  ].map(([nom, but, metal, dessin, compte, cible]) => ({ nom, but, metal, dessin, compte, cible }));

  function vitrine(j) {
    const t = Compte.total(j), ul = el("ul", "cl-medailles");
    let gagnees = 0;
    for (const m of MEDAILLES) {
      const n = Math.min(m.cible, m.compte(j, t)), ok = n >= m.cible, li = el("li", ok ? "" : "ferme"); if (ok) gagnees++;
      li.innerHTML = medaille(ok ? m.metal : "eteint", m.dessin);
      li.append(el("b", "", m.nom), el("small", "", ok ? "Gagnée" : m.cible > 1 ? `${m.but} (${n}/${m.cible})` : m.but));
      ul.append(li);
    }
    return { ul, gagnees };
  }

  function fiche(j) {
    const t = Compte.total(j), haut = el("div", "cl-fiche"), titre = Passe.trouver("titre", j), fond = Passe.trouver("fond", j);
    if (fond) haut.style.backgroundImage = `url("${Passe.image(fond)}")`;
    haut.append(Passe.avatar(j, 92), el("h2", "", j.pseudo), el("p", "", (titre ? titre.nom + ", " : "") + `niveau ${Passe.niveau(j)}`));
    const c = el("p", "", t.p ? `${pl(t.v, "victoire")} en ${pl(t.p, "partie")}, ${t.taux} % de réussite` : "Pas encore de partie");
    const v = vitrine(j);
    Passe.fenetre(haut, c, el("h3", "", `Médailles : ${v.gagnees} sur ${MEDAILLES.length}`), v.ul);
  }

  let filtre = "", tour = 0;
  async function page(ou) {
    const moi = ++tour, corps = el("div");
    ou.replaceChildren(el("h1", "passe-titre", "Classement"), corps);
    corps.append(el("p", "passe-aide", "Chargement du groupe…"));
    let joueurs, panne = false;
    try { joueurs = await Compte.joueurs(); }
    catch { panne = true; const m = Compte.moi(); joueurs = m.pseudo ? [{ ...m, toi: true }] : []; }
    if (moi === tour) dessiner(corps, joueurs, panne);
  }

  function dessiner(corps, joueurs, panne) {
    const noms = [...new Set(joueurs.flatMap(j => Passe.jeux(j).filter(([, s]) => s?.p > 0).map(([n]) => n)))].sort((a, b) => a.localeCompare(b, "fr"));
    if (filtre && !noms.includes(filtre)) filtre = "";
    const score = j => filtre ? { v: de(j, filtre, "v"), p: de(j, filtre, "p") } : Compte.total(j);
    const l = joueurs.map(j => ({ j, ...score(j) })).filter(x => !filtre || x.p).sort((a, b) => b.v - a.v || a.p - b.p || a.j.pseudo.localeCompare(b.j.pseudo, "fr"));
    l.forEach((x, i) => { const a = l[i - 1]; x.rang = a && a.v === x.v && a.p === x.p ? a.rang : i + 1; });
    corps.replaceChildren();
    if (panne) corps.append(el("p", "passe-aide", "Impossible de charger tes amis. Vérifie ta connexion, puis rouvre cet onglet."));
    if (!l.length) {
      corps.append(el("p", "passe-aide", "Personne au classement pour l'instant. Choisis ton pseudo pour y entrer."), lien("Choisir mon pseudo"));
      return;
    }
    if (noms.length) {
      const f = el("div", "cl-filtres"); f.setAttribute("role", "group"); f.setAttribute("aria-label", "Jeu classé");
      for (const n of ["", ...noms]) {
        const b = el("button", "", n || "Tous les jeux"); b.type = "button"; b.setAttribute("aria-pressed", n === filtre);
        b.onclick = () => { filtre = n; dessiner(corps, joueurs, panne); }; f.append(b);
      }
      corps.append(f);
    }
    // Podium : seulement ceux qui ont gagné au moins une partie.
    const tete = l.filter(x => x.v > 0).slice(0, 3);
    if (tete.length) {
      const pod = el("ol", "cl-podium");
      tete.forEach((x, i) => {
        const li = el("li", "p" + (i + 1)), b = el("button"), s = el("span", "cl-marche");
        s.innerHTML = medaille(["or", "argent", "bronze"][x.rang - 1] ?? "bronze", chiffre(x.rang));
        b.type = "button"; b.onclick = () => fiche(x.j);
        b.append(Passe.avatar(x.j, i ? 62 : 82), el("b", "", x.j.pseudo), el("small", "", pl(x.v, "victoire")), s); li.append(b); pod.append(li);
      });
      corps.append(pod);
    }
    const t = el("table", "cl-tableau"), h = el("thead"), c = el("tbody"), hr = el("tr");
    t.setAttribute("role", "table"); h.setAttribute("role", "rowgroup"); c.setAttribute("role", "rowgroup"); hr.setAttribute("role", "row");
    for (const n of ["Rang", "Joueur", "Victoires", "Parties"]) { const e = el("th", "", n); e.setAttribute("role", "columnheader"); hr.append(e); }
    h.append(hr); t.append(h, c);
    for (const x of l) {
      const tr = el("tr", x.j.toi ? "toi" : ""), fond = Passe.trouver("fond", x.j), titre = Passe.trouver("titre", x.j);
      tr.setAttribute("role", "row");
      if (fond) tr.style.backgroundImage = `linear-gradient(#0003,#0003),url("${Passe.image(fond)}")`;
      const q = el("td"), b = el("button"), n = el("span");
      b.type = "button"; b.onclick = () => fiche(x.j);
      n.append(el("b", "", x.j.pseudo + (x.j.toi ? " (toi)" : "")), el("small", "", `Niv. ${Passe.niveau(x.j)}` + (titre ? `, ${titre.nom}` : "")));
      b.append(Passe.avatar(x.j, 40), n); q.append(b);
      tr.append(el("td", "", x.rang), q, el("td", "", x.v), el("td", "", x.p));
      for (const e of tr.children) e.setAttribute("role", "cell");
      c.append(tr);
    }
    corps.append(t);
    if (joueurs.length < 2 && !panne) corps.append(el("p", "passe-aide", "Il n'y a que toi au classement. Crée le groupe ou entre son code pour affronter tes amis."), lien("Aller au groupe"));
    const m = joueurs.find(j => j.toi);
    if (m) { const v = vitrine(m); corps.append(el("h2", "", `Mes médailles : ${v.gagnees} sur ${MEDAILLES.length}`), v.ul); }
  }
  const lien = t => { const a = el("a", "passe-fort", t); a.href = "#profil"; return a; };
  return { page };
})();

// Les onglets du menu et le bloc du Profil.
if (typeof Onglets !== "undefined") {
  const icone = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  Onglets.ajouter({ id: "classement", nom: "Classement", icone: icone('<rect x="2" y="12" width="6" height="9" rx="1.5"/><rect x="9" y="4" width="6" height="17" rx="1.5"/><rect x="16" y="9" width="6" height="12" rx="1.5"/>'), afficher: Classement.page });
  Onglets.ajouter({ id: "passe", nom: "Passe", icone: icone('<path d="M12 2 15 8.500 22 9.400 16.900 14.200 18.200 21.200 12 17.800 5.800 21.200 7.100 14.200 2 9.400 9 8.500Z"/>'), afficher: Passe.page });
  Onglets.profil?.(ou => ou.replaceChildren(Passe.resume()));
}
