// Le Fugitif : écrans, carte, position GPS et boucle de jeu.
{
const $ = id => document.getElementById(id), M = Moteur, ic = Icones.html;
const el = (nom, props = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), props); e.append(...enfants); return e; };
const html = (nom, code, classe = "") => { const e = document.createElement(nom); e.innerHTML = code; e.className = classe; return e; };
const DOUBLE = n => String(n).padStart(2, "0");
const duree = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${DOUBLE(s % 60)}`; };
const court = ms => ms < 60000 ? `${Math.round(ms / 1000)}\u00a0s` : `${Math.round(ms / 60000)}\u00a0min`;
const age = ms => ms < 20000 ? "à l'instant" : "il y a " + court(ms);
const metres = m => m >= 1000 ? `${(m / 1000).toFixed(m < 10000 ? 1 : 0).replace(".", ",")}\u00a0km` : `${Math.round(m)}\u00a0m`;
const TEINTE = { c: "#ff8145", f: "#1fc9c0" }, CAMP = { c: "Chasseur", f: "Fugitif" };
const TUILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const CREDIT = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

let s = null, arrets = [], situation = null, boucle = null, ecran = "accueil";
function montrer(nom) {
  ecran = nom;
  for (const id of ["accueil", "prepa", "role", "jeu", "fin"]) $(id).hidden = id !== nom;
  if (nom !== "jeu" && nom !== "role") scrollTo(0, 0);
}
const avatar = j => Compte.avatar(j ?? { pseudo: "?" });
const joueur = id => s.joueurs.find(j => j.id === id) ?? (moi?.noms?.[id] ? { id, pseudo: moi.noms[id] } : undefined);
const nom = id => id === s.moi ? "Toi" : joueur(id)?.pseudo ?? moi?.noms?.[id] ?? "Un joueur";

/* ---------- Fenêtre du bas ---------- */
const feuille = $("feuille");
function ouvrirFeuille(titre, ...contenu) {
  const x = el("button", { type: "button", textContent: "✕", ariaLabel: "Fermer", onclick: () => feuille.close() });
  feuille.replaceChildren(el("h2", {}, titre, x), ...contenu);
  if (!feuille.open) feuille.showModal();
}
feuille.onclick = e => { if (e.target === feuille) feuille.close(); };

/* ---------- Position ---------- */
const gps = { pos: null, suivi: null, erreur: "", cap: null };
function suivreGps(quand) {
  if (gps.suivi !== null) return;
  if (!navigator.geolocation) { gps.erreur = "Ce téléphone ne donne pas sa position."; quand?.(); return; }
  const recu = p => {
    gps.autorise = true; gps.pos = { lat: p.coords.latitude, lng: p.coords.longitude, p: Math.round(p.coords.accuracy), t: Date.now() };
    gps.erreur = ""; quand?.();
  };
  // Un téléphone immobile n'envoie parfois plus rien : on redemande la position.
  gps.relance = setInterval(() => { if (!document.hidden && gps.pos && Date.now() - gps.pos.t > 12000) navigator.geolocation.getCurrentPosition(recu, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }); }, 6000);
  gps.suivi = navigator.geolocation.watchPosition(recu, e => {
    gps.erreur = e.code === 1 ? "Position refusée. Sur iPhone : Réglages, Confidentialité et sécurité, Service de localisation, puis Safari ou Longduzeub sur « Lorsque l'app est active » avec « Position exacte ». Rouvre ensuite le jeu."
      : "Position introuvable. Va dehors, loin des murs, et réessaie.";
    if (e.code === 1) arreterGps();
    quand?.();
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function arreterGps() { if (gps.suivi !== null) navigator.geolocation.clearWatch(gps.suivi); clearInterval(gps.relance); gps.suivi = null; gps.pos = null; }
let boussole = false;
async function suivreBoussole() {
  if (boussole || typeof DeviceOrientationEvent === "undefined") return;
  boussole = true;
  try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") return; } catch { return; }
  addEventListener("deviceorientation", e => { if (e.webkitCompassHeading != null) { gps.cap = e.webkitCompassHeading; tournerMoi(); } });
}
// Garde l'écran allumé (iPhone : iOS 18.4 ou plus pour une app de l'écran d'accueil).
let veille = null;
async function garderAllume() { try { if (!veille || veille.released) veille = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && ecran === "jeu") { garderAllume(); tour(); } });

/* ---------- Accueil ---------- */

$("aide").onclick = () => {
  const l = [["equipe", "Deux camps", "Les fugitifs se cachent pendant que les chasseurs attendent. Ensuite, la chasse commence."],
    ["radar", "Des positions par moments", "Les chasseurs ne voient un fugitif que toutes les quelques minutes. Entre deux, il peut filer."],
    ["coeur", "Une zone à ne pas quitter", "Dehors, tu perds de la vie et ta position est révélée. La zone rétrécit."],
    ["capture", "La capture", "Touche le fugitif, puis entre le code à 4 chiffres affiché sur son téléphone."],
    ["pouvoirs", "Des pouvoirs", "Survivre, capturer et ouvrir les caisses rapporte des pièces, à dépenser en pouvoirs."],
    ["trophee", "La victoire", "Les fugitifs gagnent s'il en reste au moins un à la fin du temps. Les chasseurs gagnent s'ils les attrapent tous avant."],
    ["poche", "Garde l'app ouverte", "iPhone coupe la position si l'écran se verrouille. Utilise le mode Poche pendant que tu marches."]];
  const u = el("ul", { className: "etapes" });
  for (const [i, t, x] of l) { const li = html("li", ic(i, 52)); li.append(el("div", {}, el("b", { textContent: t }), el("span", { textContent: x }))); u.append(li); }
  ouvrirFeuille("Comment jouer", u, el("p", { textContent: "Regarde autour de toi avant ton écran : ne traverse pas une route sans regarder, et n'entre jamais chez quelqu'un." }));
};
$("amis").onclick = async () => {
  let salon;
  try { salon = await Salon.ouvrir({ jeu: "fugitif", titre: "Le Fugitif", min: 2, max: 16 }); }
  catch (e) { console.error(e); ouvrirFeuille("Salon indisponible", el("p", { textContent: "Impossible de se connecter. Vérifie ta connexion, puis réessaie." })); return; }
  if (salon) entrer(salon);
};
$("essai").onclick = () => {
  const bouton = (camp, texte, detail) => { const b = html("button", `${ic(camp === "c" ? "chasseur" : "fugitif", 50)}<span></span>`); b.type = "button"; b.lastChild.append(texte, el("small", { textContent: detail })); b.onclick = () => { feuille.close(); entrer(salonEntrainement(camp)); }; return b; };
  ouvrirFeuille("S'entraîner", el("p", { textContent: "Une partie de 6 minutes, sans bouger de chez toi : touche la carte pour marcher." }),
    el("div", { className: "liste-p" }, bouton("f", "Jouer le fugitif", "Un robot te cherche"), bouton("c", "Jouer le chasseur", "Trois robots se cachent")));
};

/* ---------- Entrée dans un salon ---------- */
function entrer(salon) {
  s = salon; arrets.forEach(f => f()); arrets = [];
  reglages = { ...M.REGLAGES, ...lire("longduzeub.fugitif.reglages", {}), zone: null };
  camps = {};
  arrets.push(s.ecouter("etat", surEtat), s.ecouter("joueurs", () => { if (ecran === "prepa") dessinerPrepa(); }), s.ecouter("hote", () => { if (ecran === "prepa") dessinerPrepa(); }),
    s.ecouter("lancement", () => { if (!s.etat?.debut) preparer(); }),
    s.ecouter("fin", raison => { if (!raison) return; sortir(); ouvrirFeuille("Partie quittée", el("p", { textContent: raison === "exclu" ? "L'hôte t'a retiré de la partie." : raison === "perdu" ? "La connexion est perdue. Touche « Jouer avec mes amis » pour reprendre la partie." : "L'hôte a fermé la partie." })); }));
}
function sortir() {
  clearInterval(boucle); boucle = null; arrets.forEach(f => f()); arrets = [];
  arreterGps(); veille?.release?.().catch(() => {}); veille = null;
  const ancien = s; s = null; partie = null; situation = null;
  try { ancien?.quitter(); } catch {}
  poche(false); feuille.close(); montrer("accueil");
}
function surEtat(e) {
  if (e?.debut && e.reglages) { if (partie?.debut !== e.debut) commencer(e); }
  else if (ecran !== "prepa") { partie = null; clearInterval(boucle); boucle = null; preparer(); }
  else dessinerPrepa();
}
function lire(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } }
function garder(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} }

/* ---------- Préparation ---------- */
let reglages, camps = {}, mini, cercle, centree = false, envoiPrepa;
const RAYONS = v => Math.round(80 * Math.pow(3000 / 80, v / 100) / 10) * 10;
// Tous les temps sont en minutes.
const temps = v => v < 1 || v % 1 ? (v < 1 ? `${Math.round(v * 60)} s` : `${Math.floor(v)} min ${DOUBLE(Math.round(v % 1 * 60))}`) : `${v} min`;
const MINUTES = [.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60];
const OPTIONS = {
  partie: ["La partie", [["duree", "Durée de la chasse", [5, 10, 15, 20, 25, 30, 40, 45, 60, 75, 90, 120], temps], ["cache", "Temps pour se cacher", MINUTES.slice(0, 14), temps],
    ["ping", "Positions révélées toutes les", MINUTES.slice(0, 14), temps], ["dehors", "Survie hors de la zone", [.25, .5, .75, 1, 1.5, 2, 3, 5], temps],
    ["chasseurs", "Nombre de chasseurs", [1, 2, 3, 4, 5, 6, 7, 8], v => v, r => r.equipes === "hasard" && r.mode !== "solo"]],
    r => `${temps(r.duree)}, révélations toutes les ${temps(r.ping)}`],
  zone: ["La zone rétrécit", [["etapes", "Nombre de fois", [1, 2, 3, 4, 5, 6, 8], v => v], ["attente", "Première fois après", MINUTES, temps],
    ["vitesse", "Durée du rétrécissement", MINUTES.slice(0, 14), temps], ["pause", "Pause entre deux", MINUTES, temps, r => r.etapes > 1], ["finale", "Taille finale", [5, 10, 15, 20, 30, 40, 50, 60, 75], v => `${v} %`]],
    r => r.retrecit ? `${r.etapes} fois, dès ${temps(r.attente)}` : "Non", "retrecit"],
  pouvoirs: ["Pouvoirs", [["effets", "Durée des effets", [.25, .5, .75, 1, 1.5, 2, 3], temps]], r => r.pouvoirs ? `Effets de ${temps(r.effets)}` : "Non", "pouvoirs"],
  largages: ["Largages de caisses", [["premier", "Premier largage après", MINUTES, temps], ["intervalle", "Puis un largage toutes les", MINUTES, temps],
    ["nombre", "Caisses par largage", [1, 2, 3, 4, 5], v => v], ["vie", "Une caisse reste", MINUTES, temps]], r => r.largages ? `Toutes les ${temps(r.intervalle)}` : "Non", "largages"],
};
let ouverte = "partie";
function dessinerOptions() {
  const g = reglages, blocs = [];
  for (const [id, [titre, lignes, resume, interrupteur]] of Object.entries(OPTIONS)) {
    if (id === "largages" && !g.pouvoirs) continue;
    const d = el("details", { open: ouverte === id }, el("summary", {}, el("b", { textContent: titre }), el("span", { textContent: resume(g) })));
    d.firstChild.onclick = e => { e.preventDefault(); ouverte = ouverte === id ? "" : id; dessinerOptions(); };
    if (interrupteur) d.append(el("label", {}, "Activé", el("input", { type: "checkbox", checked: g[interrupteur], onchange: e => changer({ [interrupteur]: e.target.checked }) })));
    if (!interrupteur || g[interrupteur]) for (const [cle, texte, valeurs, dit, montrerSi] of lignes) {
      if (montrerSi && !montrerSi(g)) continue;
      const avant = valeurs.filter(v => v < g[cle]).pop(), apres = valeurs.find(v => v > g[cle]);
      const b = (t, v) => el("button", { type: "button", textContent: t, ariaLabel: `${texte} ${t}`, disabled: v === undefined, onclick: () => changer({ [cle]: v }) });
      d.append(el("div", {}, texte, el("span", { className: "pas" }, b("−", avant), el("b", { textContent: dit(g[cle]) }), b("+", apres))));
    }
    const trop = id === "zone" && g.retrecit && M.finZone(g) > g.duree, loin = id === "largages" && g.largages && g.premier >= g.duree;
    if (trop || loin) d.append(el("p", { className: "note", textContent: trop ? `Il faut ${temps(M.finZone(g))} pour tout rétrécir, mais la chasse dure ${temps(g.duree)}. La fin du rétrécissement sera coupée.` : "Le premier largage tombe après la fin de la chasse." }));
    blocs.push(d);
  }
  $("options").replaceChildren(...blocs, el("button", { type: "button", className: "gros", textContent: `Adapter zone et largages à ${temps(g.duree)}`, onclick: () => changer(M.caler(g.duree)) }));
}
function preparer() {
  montrer("prepa");
  if (s.entrainement) $("gps").hidden = $("gpsnote").hidden = true; else { $("gps").hidden = $("gpsnote").hidden = false; if (gps.autorise) suivreGps(etatGps); etatGps(); }
  s.maFiche({ j: [], camp: "", gps: !!gps.pos });
  if (s.estHote) changer({}); else dessinerPrepa();
}
function etatGps() {
  const ok = !!gps.pos;
  $("gps").hidden = ok;
  $("gpsnote").textContent = gps.erreur || (ok ? `Position trouvée, précise à ${metres(gps.pos.p)}. Elle est effacée à la fin de la partie.` : gps.suivi !== null ? "Recherche de ta position…" : "Le jeu a besoin de ta position pendant la partie. Elle est effacée à la fin.");
  if (ok && s && ecran === "prepa") {
    if (!joueur(s.moi)?.data?.gps) s.maFiche({ gps: true });
    if (mini && !centree) { centree = true; mini.setView(gps.pos, mini.getZoom()); cadrer(); }
  }
}
$("gps").onclick = () => { suivreBoussole(); suivreGps(etatGps); etatGps(); };
$("quitterprepa").onclick = () => sortir();
function creerMini() {
  mini = L.map("minicarte", { zoomControl: false, zoomSnap: .25 }).setView(gps.pos ?? [48.8556, 2.2986], 15);
  mini.attributionControl.setPrefix(false);
  L.tileLayer(TUILES, { maxZoom: 19, attribution: CREDIT }).addTo(mini);
  centree = !!gps.pos;
  cercle = L.circle(mini.getCenter(), { radius: 300, color: "#ff8145", weight: 3, fillColor: "#ff8145", fillOpacity: .14, interactive: false }).addTo(mini);
  mini.on("move", () => cercle.setLatLng(mini.getCenter()));
  cadrer();
}
const rayon = () => RAYONS(+$("rayon").value);
function cadrer() { cercle.setRadius(rayon()).setLatLng(mini.getCenter()); mini.fitBounds(mini.getCenter().toBounds(rayon() * 2.15), { animate: false }); cercle.setLatLng(mini.getCenter()); $("rayontxt").textContent = metres(rayon()); }
$("rayon").oninput = () => mini && cadrer();
$("recentrer").onclick = () => { if (gps.pos) { mini.setView(gps.pos); cadrer(); } else { centree = false; suivreGps(etatGps); } };

function dessinerPrepa() {
  const hote = s.estHote, etat = s.etat ?? {}, choix = hote ? reglages.equipes : etat.equipesMode;
  $("hote").hidden = $("segequipes").hidden = $("lancer").hidden = !hote;
  $("options").hidden = $("titrereglages").hidden = $("segequipes").hidden = !hote || !!s.entrainement;
  if (hote) {
    if (!mini) creerMini(); else mini.invalidateSize();
    $("modes").replaceChildren(...Object.entries(M.MODES).map(([id, m]) => {
      const b = html("button", `${ic({ cavale: "chasseur", contagion: "equipe", solo: "fugitif" }[id], 48)}<b>${m.nom}</b><span>${m.texte}</span>`);
      b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", reglages.mode === id); b.onclick = () => changer({ mode: id }); return b;
    }));
    dessinerOptions();
    for (const b of $("segequipes").children) { b.setAttribute("aria-pressed", b.dataset.v === reglages.equipes); b.onclick = () => changer({ equipes: b.dataset.v }); }
  }
  $("equipesnote").textContent = s.entrainement ? "Tu joues contre des robots, pendant 6 minutes." : choix === "choix" ? (hote ? "Chacun choisit son camp. Tu peux aussi changer celui des autres." : "Choisis ton camp.")
    : choix === "hasard" ? "Les camps sont tirés au sort au lancement." : "L'hôte règle la partie. Attends qu'il la lance.";
  $("inscrits").replaceChildren(...s.joueurs.map(j => {
    const li = el("li", {}, avatar(j), el("span", { className: "nom", textContent: j.pseudo + (j.id === s.moi ? " (toi)" : "") }, el("small", { textContent: s.entrainement ? "" : j.data?.gps ? "Position activée" : "Position pas encore activée" })));
    if (choix === "choix" && !s.entrainement) {
      const c = campDe(j.id, etat), peut = hote || j.id === s.moi;
      li.append(el("span", { className: "choixcamp" }, ...["f", "c"].map(k => { const b = html("button", ic(k === "f" ? "fugitif" : "chasseur", 32), k); b.type = "button"; b.disabled = !peut; b.ariaLabel = `${j.pseudo} : ${CAMP[k]}`; b.setAttribute("aria-pressed", c === k); b.onclick = () => { if (hote) { camps[j.id] = k; if (j.id === s.moi) s.maFiche({ camp: k }); changer({}); } else s.maFiche({ camp: k }); }; return b; })));
    }
    return li;
  }));
}
const campDe = (id, etat) => (s.estHote ? camps[id] : etat.camps?.[id]) || joueur(id)?.data?.camp || "";
function changer(champs) {
  Object.assign(reglages, champs); $("blocage").textContent = "";
  garder("longduzeub.fugitif.reglages", reglages); dessinerPrepa();
  clearTimeout(envoiPrepa);
  if (!s.entrainement) envoiPrepa = setTimeout(() => { if (s?.estHote && ecran === "prepa") s.ecrire({ equipesMode: reglages.equipes, camps }); }, 900);
}
$("lancer").onclick = () => {
  const ids = s.joueurs.map(j => j.id), non = t => { $("blocage").textContent = t; };
  let equipes;
  if (s.entrainement) equipes = s.equipesEssai();
  else {
    if (ids.length < 2) return non("Il faut au moins 2 joueurs.");
    if (reglages.equipes === "hasard") equipes = M.equipes(ids, reglages.mode === "solo" ? ids.length - 1 : reglages.chasseurs);
    else {
      equipes = Object.fromEntries(ids.map(id => [id, campDe(id, {})]));
      const sans = ids.filter(id => !equipes[id]), nb = c => ids.filter(id => equipes[id] === c).length;
      if (sans.length) return non(`Pas encore de camp : ${sans.map(id => joueur(id).pseudo).join(", ")}.`);
      if (!nb("c") || !nb("f")) return non("Il faut au moins un chasseur et un fugitif.");
      if (reglages.mode === "solo" && nb("f") > 1) return non("Dans ce mode, il ne faut qu'un seul fugitif.");
    }
    const sansGps = s.joueurs.filter(j => !j.data?.gps);
    if (sansGps.length && $("lancer").dataset.sur !== "1") { $("lancer").dataset.sur = "1"; return non(`Position pas activée : ${sansGps.map(j => j.pseudo).join(", ")}. Appuie encore pour lancer quand même.`); }
  }
  $("lancer").dataset.sur = "";
  clearTimeout(envoiPrepa);
  const c = mini.getCenter();
  $("lancer").disabled = true; setTimeout(() => { $("lancer").disabled = false; }, 3000);
  s.ecrire({ debut: s.maintenant() + 7000, graine: crypto.getRandomValues(new Uint32Array(1))[0], hote: s.moi, equipes,
    reglages: { ...reglages, ...(s.entrainement ? { ...M.REGLAGES, mode: reglages.mode, duree: 6, cache: .5, ping: .75, attente: 1.5, vitesse: .5, pause: .75, premier: 1, intervalle: 2, vie: 1.5 } : {}), zone: { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), r: rayon() } } });
};

/* ---------- La partie ---------- */
let partie = null, moi = null, carte, calques = {}, marques = {}, suivi = true, but = null, vise = null;
const CLE = "longduzeub.fugitif.partie";
// Tous les événements reçus sont gardés ici : la fiche d'un joueur disparaît quand il quitte le salon.
function journal() {
  for (const j of s.joueurs) { if (partie?.equipes[j.id]) moi.noms[j.id] = j.pseudo; for (const v of j.data?.j ?? []) if (v.t >= partie.debut - 5000) moi.connus[v.id] ??= { ...v, de: j.id }; }
  return Object.values(moi.connus);
}
const maintenant = () => s.maintenant();
const mien = () => situation?.joueurs[s.moi];
const enregistrer = () => garder(CLE, { ...moi, vus: [...moi.vus].slice(-150) });
function emettre(type, donnees = {}) {
  const v = { id: s.moi.slice(0, 6) + Math.random().toString(36).slice(2, 8), type, t: maintenant(), donnees };
  moi.connus[v.id] = { ...v, de: s.moi }; publierFiche();
  return v;
}
function publierFiche() {
  Promise.resolve(s.maFiche({ j: Object.values(moi.connus).filter(v => v.de === s.moi).map(({ de, ...v }) => v) })).catch(() => {});
}
function commencer(e) {
  e.reglages = { ...M.REGLAGES, ...e.reglages };
  partie = e; clearTimeout(envoiPrepa); feuille.close();
  const garde = lire(CLE, null), id = s.code + e.debut;
  moi = garde?.id === id ? { ...garde, vus: new Set(garde.vus) } : { id, pts: s.entrainement ? 80 : 0, pv: 100, m: 0, sac: {}, vus: new Set(), envoi: 0, demandes: {}, connus: {}, noms: {}, fini: false };
  moi.dehors = 0; moi.dernier = null; moi.dernierEnvoi = 0; moi.dit = {}; moi.arrivee = maintenant();
  situation = M.situation(e, journal(), maintenant()); s.suivrePositions?.();
  // Après une coupure, renvoyer ce qui n'était pas parti.
  if (Object.values(moi.connus).some(v => v.de === s.moi && !joueur(s.moi)?.data?.j?.some(w => w.id === v.id))) publierFiche();
  if (s.entrainement) { gps.pos = { lat: e.reglages.zone.lat, lng: e.reglages.zone.lng, p: 5, t: Date.now() }; but = null; s.ici = () => gps.pos; }
  else suivreGps(() => { if (ecran === "jeu") dessinerMoi(); });
  garderAllume();
  const t = maintenant();
  if (t < e.debut) annoncerRole(e.equipes[s.moi]); else ouvrirJeu();
  clearInterval(boucle); boucle = setInterval(tour, 1000);
}
function annoncerRole(camp) {
  const r = $("role"); r.style.setProperty("--lueur", camp === "c" ? "#8a3a1a" : camp === "f" ? "#0d6470" : "#3a3a5a");
  const textes = { c: "Attends que les fugitifs se cachent, puis attrape-les tous.", f: "Cache-toi dans la zone et ne te fais pas toucher." };
  r.innerHTML = `${ic(camp === "c" ? "chasseur" : camp === "f" ? "fugitif" : "equipe", 190)}<small>${camp ? "Tu es" : ""}</small><h1>${CAMP[camp] ?? "Spectateur"}</h1><p>${textes[camp] ?? "La partie a été lancée sans toi. Tu joueras la prochaine."}</p><b></b>`;
  montrer("role");
}
function ouvrirJeu() {
  montrer("jeu");
  if (!carte) {
    carte = L.map("carte", { zoomControl: false, zoomSnap: .25 }); carte.attributionControl.setPrefix(false);
    L.tileLayer(TUILES, { maxZoom: 19, attribution: CREDIT }).addTo(carte);
    calques.hors = L.polygon([], { stroke: false, fillColor: "#f0303c", fillOpacity: .2, interactive: false }).addTo(carte);
    calques.zone = L.circle([0, 0], { radius: 1, color: "#ff6670", weight: 4, fill: false, interactive: false }).addTo(carte);
    calques.suite = L.circle([0, 0], { radius: 1, color: "#fff", weight: 2.5, dashArray: "7 8", fill: false, interactive: false });
    calques.vise = L.circle([0, 0], { radius: 1, color: "#d63cec", weight: 3, fillColor: "#d63cec", fillOpacity: .2, interactive: false });
    calques.retour = L.polyline([], { color: "#fff", weight: 4, dashArray: "2 10", interactive: false }).addTo(carte);
    carte.on("dragstart", () => { suivi = false; });
    carte.on("click", e => {
      const p = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (vise) return viserPoint(p);
      if (s?.entrainement && partie && !moi.fini) but = p;
    });
  }
  for (const m of Object.values(marques)) m.remove();
  marques = {}; suivi = true;
  carte.invalidateSize(); carte.fitBounds(L.latLng(partie.reglages.zone).toBounds(partie.reglages.zone.r * 2.1), { animate: false });
  tour();
}
$("centrer").onclick = () => { suivi = true; if (gps.pos) carte.setView(gps.pos, Math.max(16, carte.getZoom())); };

function message(icone, texte, alerte) {
  const d = html("div", ic(icone, 30), alerte ? "alerte" : ""); d.append(texte);
  $("messages").append(d); while ($("messages").children.length > 3) $("messages").firstChild.remove();
  setTimeout(() => d.remove(), 5500);
}
function gagner(n, raison, icone = "piece") { if (!partie.reglages.pouvoirs) return; moi.pts += n; if (raison) message(icone, `+${n} ${raison}`); }
// Une seule fois par partie.
const uneFois = (cle, fn) => { if (!moi.dit[cle]) { moi.dit[cle] = 1; fn(); } };

function publier(q, p = gps.pos) {
  if (!p) return false;
  s.position({ lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5), p: p.p ?? 10, t: maintenant(), q }, "tous");
  moi.dernierEnvoi = maintenant(); moi.lieuEnvoi = { lat: p.lat, lng: p.lng };
  return true;
}

function tour() {
  if (!s || !partie) return;
  const e = partie, t = maintenant();
  if (s.entrainement && but && gps.pos && ecran === "jeu") {
    const d = M.distance(gps.pos, but), f = Math.min(1, 3.2 / Math.max(d, .01));
    gps.pos = { lat: gps.pos.lat + (but.lat - gps.pos.lat) * f, lng: gps.pos.lng + (but.lng - gps.pos.lng) * f, p: 5, t: Date.now() };
    if (f === 1) but = null;
  } else if (s.entrainement && gps.pos) gps.pos.t = Date.now();
  if (t < e.debut) { const b = $("role").querySelector("b"); if (b) b.textContent = Math.ceil((e.debut - t) / 1000); return; }
  if (ecran === "role") ouvrirJeu();
  if (ecran !== "jeu") return;
  const avant = situation; situation = M.situation(e, journal(), t);
  const j = mien(), z = M.zone(e, t);
  if (j) { nouvelles(t); if (j.actif && !situation.fini) vivre(j, z, t); }
  else nouvelles(t);
  if (avant && avant.phase === "cache" && situation.phase === "chasse") { message("chasseur", "La chasse est ouverte !"); }
  if (situation.fini) return terminer();
  annonces(z, t); dessiner(z, t); enregistrer();
}

// Mes effets de jeu : blessures, positions à envoyer, points.
function vivre(j, z, t) {
  const e = partie, p = gps.pos, frais = p && Date.now() - p.t < 30000, chasse = situation.phase === "chasse";
  const bouclier = situation.actif("bouclier", f => f.de === s.moi);
  if (frais && p.p < 80) {
    // Distance parcourue
    if (!moi.dernier) moi.dernier = { ...p };
    const d = M.distance(moi.dernier, p), dt = (p.t - moi.dernier.t) / 1000;
    if (d > Math.max(8, p.p * .6)) {
      if (dt > 0 && d / dt < 9) moi.m += d;
      moi.dernier = { ...p };
    }
    // Zone : la précision du GPS profite toujours au joueur
    const hors = M.distance(p, z) - Math.min(p.p, 25) > z.r;
    if (hors) {
      if (!moi.dehors) { moi.dehors = t; message("coeur", "Tu es hors de la zone !", true); }
      if (!bouclier) moi.pv = Math.max(0, moi.pv - 100 / (e.reglages.dehors * 60));
      if (j.camp === "f" && chasse && t - moi.dernierEnvoi > 12000) publier("dehors");
    } else { if (moi.dehors) message("bouclier", "De retour dans la zone"); moi.dehors = 0; }
    // Caisses
    for (const c of M.caisses(e)) {
      if (t < c.t || t > c.fin || situation.prises[c.id] || moi.demandes[c.id]) continue;
      if (M.distance(c, p) < 25 + Math.min(p.p, 15)) { moi.demandes[c.id] = t; emettre("caisse", { id: c.id }); }
    }
  }
  if (!moi.pv && !moi.ko) {
    moi.ko = t;
    if (j.camp === "f") { emettre("rendu", { cause: "zone" }); return; }
    message("coeur", "Sans vie : pas de capture ni de pouvoir pendant 1 minute", true);
  }
  if (moi.ko && j.camp === "c" && !moi.dehors && t - moi.ko > 60000) { moi.ko = 0; moi.pv = 50; message("coeur", "Tu es de retour en jeu"); }
  if (!chasse) return;
  // Caisse obtenue si personne n'a été plus rapide
  for (const [id, quand] of Object.entries(moi.demandes)) if (quand > 0 && t - quand > 2500) {
    if (situation.prises[id] === s.moi) {
      const cadeau = M.contenu(M.caisses(e).find(c => c.id === id), j.camp);
      if (cadeau) { moi.sac[cadeau] = (moi.sac[cadeau] ?? 0) + 1; message(cadeau, `Caisse : ${M.POUVOIRS[cadeau].nom} gratuit`); } else gagner(M.GAINS.caisse, "pièces dans la caisse", "caisse");
    } else message("caisse", "Un autre joueur a été plus rapide");
    moi.demandes[id] = -1;
  }
  const minute = Math.floor((t - M.chasseA(e)) / 60000);
  if (minute > (moi.minute ?? 0)) { gagner((minute - (moi.minute ?? 0)) * M.GAINS.minute); moi.minute = minute; }

  if (j.camp === "c") {
    if (frais && (!moi.lieuEnvoi || (t - moi.dernierEnvoi > 15000 && M.distance(moi.lieuEnvoi, p) > 12) || t - moi.dernierEnvoi > 120000)) publier("direct");
    return;
  }
  // Fugitif : révélations programmées
  const n = M.envoi(e, t);
  if (n > moi.envoi && (frais || M.camouflage(e, situation, s.moi, n))) {
    const c = M.camouflage(e, situation, s.moi, n); moi.envoi = n;
    if (c?.p === "brouilleur") message("brouilleur", "Position brouillée, rien n'est parti");
    else if (c) { publier("ping", { lat: c.lat, lng: c.lng, p: 9 }); message("leurre", "Le leurre est parti à ta place"); }
    else { publier("ping"); message("radar", "Les chasseurs voient ta position"); }
  }
  // Révélations par les pouvoirs
  for (const f of situation.effets) {
    if (f.camp !== "c" || moi.vus.has("r" + f.id) || !frais || (f.p !== "scan" && f.p !== "drone")) continue;
    moi.vus.add("r" + f.id);
    if (t - f.t > 60000 || t < f.t) continue;
    if (f.p === "drone" && M.distance(f, p) > M.POUVOIRS.drone.rayon) continue;
    const c = M.camouflage(e, situation, s.moi, n + 1);
    if (c?.p === "brouilleur") { message("brouilleur", "Ton brouilleur bloque la détection"); continue; }
    publier(f.p); message(f.p, f.p === "scan" ? "Un scan révèle ta position !" : "Un drone t'a repéré !", true);
  }
  for (const f of situation.pieges) if (frais && t - f.t > 8000 && M.distance(f, p) < M.POUVOIRS.piege.rayon && !moi.vus.has("r" + f.id)) {
    moi.vus.add("r" + f.id); publier("piege"); emettre("declenche", { id: f.id }); message("piege", "Tu as déclenché un piège !", true);
  }
}

// Ce que les autres viennent de faire.
function nouvelles(t) {
  const j = mien();
  for (const v of journal().sort((a, b) => a.t - b.t)) {
    if (moi.vus.has(v.id) || v.t < partie.debut - 5000) continue;
    moi.vus.add(v.id);
    if (t - v.t > 45000) continue;
    const d = v.donnees ?? {}, ennemi = j && partie.equipes[v.de] && situation.joueurs[v.de]?.camp !== j.camp;
    if (v.type === "capture" && situation.joueurs[d.cible]?.sorti?.t === v.t) {
      const contagion = partie.reglages.mode === "contagion";
      if (d.cible === s.moi) { feuille.close(); message("capture", contagion ? "Attrapé ! Tu deviens chasseur" : "Tu es attrapé", true); if (contagion) { moi.pv = 100; moi.ko = 0; } else s.position(null); }
      else { message("capture", `${nom(d.cible)} s'est fait attraper par ${v.de === s.moi ? "toi" : nom(v.de)}`); }
      if (v.de === s.moi) gagner(M.GAINS.capture, "pièces pour ta capture", "capture");
    } else if (v.type === "rendu") {
      if (v.de === s.moi) { message("coeur", d.cause === "zone" ? "La zone a eu raison de toi" : "Tu t'es rendu", true); if (partie.reglages.mode === "contagion") { moi.pv = 100; moi.ko = 0; } else s.position(null); }
      else { message("fugitif", d.cause === "zone" ? `${nom(v.de)} n'a pas survécu à la zone` : `${nom(v.de)} se rend`); }
    } else if (v.type === "abandon") message("equipe", `${nom(v.de)} a quitté la partie`);
    else if (v.type === "caisse" && v.de !== s.moi && situation.prises[d.id] === v.de) message("caisse", `${nom(v.de)} ouvre une caisse`);
    else if (v.type === "declenche" && j?.camp === "c") { message("piege", `${nom(v.de)} a marché sur un piège !`); }
    else if (v.type === "pouvoir") {
      if (d.p === "blackout") { message("blackout", v.de === s.moi ? "La carte des adversaires est coupée" : `${nom(v.de)} déclenche une panne`, ennemi); }
      else if (d.p === "scan" && !ennemi && v.de !== s.moi) { message("scan", `${nom(v.de)} lance un scan`); }
    }
  }
}
function annonces(z, t) {
  const reste = M.finA(partie) - t, avant = z.change - t;
  if (situation.phase === "cache") {
    const r = Math.ceil((M.chasseA(partie) - t) / 1000);
    if (r <= 30) uneFois("cache30", () => message("fugitif", "Plus que 30 secondes pour se cacher"));
    return;
  }
  if (z.bouge) uneFois("bouge" + Math.round(z.change), () => { message("coeur", "La zone rétrécit"); });
  else if (z.suivante && avant < 30000) uneFois("avant" + Math.round(z.change), () => { message("coeur", "La zone va rétrécir dans 30 secondes"); });
  for (const c of M.caisses(partie)) if (t > c.t && t < c.t + 20000) uneFois("caisse" + c.t, () => { message("caisse", partie.reglages.nombre > 1 ? "Des caisses viennent de tomber" : "Une caisse vient de tomber"); });
  if (reste < 60000) uneFois("minute", () => { message("fugitif", "Dernière minute !"); });
}

/* ---------- Dessin de la carte ---------- */
function rond(z) { const l = []; for (let i = 0; i < 72; i++) l.push(M.decaler(z, Math.cos(i * Math.PI / 36) * z.r, Math.sin(i * Math.PI / 36) * z.r)); return l; }
function marque(cle, p, classe, creer, etiquette) {
  let m = marques[cle];
  if (!m) {
    const d = el("div", {}, creer(), el("span"));
    m = marques[cle] = L.marker(p, { icon: L.divIcon({ className: "pion " + classe, html: d, iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(carte);
  }
  m.setLatLng(p); m.vu = true;
  const texte = m.getElement()?.querySelector("span:not(.rond)");
  if (texte) { texte.textContent = etiquette; texte.hidden = !etiquette; }
  return m;
}
function pion(j) {
  let skin = null; try { skin = typeof Passe !== "undefined" ? Passe.skin("fugitif", j) : null; } catch {}
  if (skin?.image) return el("img", { className: "skin", src: skin.image, alt: "" });
  return avatar(j);
}
function dessinerMoi() {
  if (!gps.pos || !carte || !partie) return;
  const m = marque("moi", gps.pos, "moi", () => { const d = el("div"); d.style.cssText = "display:grid;justify-items:center"; d.append(pion(joueur(s.moi) ?? Compte.moi()), el("i", { hidden: true })); return d; }, "");
  m.setZIndexOffset(1000); m.getElement()?.style.setProperty("--teinte", "#fff"); tournerMoi();
  if (suivi && !vise) carte.panTo(gps.pos);
}
function tournerMoi() { const i = marques.moi?.getElement()?.querySelector("i"); if (i && gps.cap != null) { i.hidden = false; i.style.transform = `rotate(${gps.cap}deg)`; } }
function dessiner(z, t) {
  const j = mien(), e = partie, camp = j?.camp;
  calques.hors.setLatLngs([[[85, -180], [85, 180], [-85, 180], [-85, -180]], rond(z)]); calques.zone.setLatLng(z).setRadius(z.r);
  if (z.suivante) calques.suite.setLatLng(z.suivante).setRadius(z.suivante.r).addTo(carte); else calques.suite.remove();
  for (const m of Object.values(marques)) m.vu = false;
  dessinerMoi();
  const bord = moi.dehors && gps.pos && j?.actif ? M.distance(gps.pos, z) - z.r : 0; // chemin le plus court vers la zone
  if (bord > 0) { const f = bord / (bord + z.r); calques.retour.setLatLngs([gps.pos, { lat: gps.pos.lat + (z.lat - gps.pos.lat) * f, lng: gps.pos.lng + (z.lng - gps.pos.lng) * f }]); } else calques.retour.setLatLngs([]);
  const radar = situation.actif("radar", f => f.de === s.moi);
  for (const k of Object.values(situation.joueurs)) {
    const p = s.positions[k.id];
    if (k.id === s.moi || !k.actif || !p || !camp || t - p.t > 20 * 60000 || p.t < e.debut) continue;
    if (camp === "f" && k.camp === "c" && j.actif && (!radar || situation.actif("masque", f => f.de === k.id))) continue;
    const m = marque("j" + k.id + k.camp, p, "", () => pion(joueur(k.id)), t - p.t < (k.camp === "c" ? 60000 : 15000) ? nom(k.id) : `${nom(k.id)}, ${court(t - p.t)}`), d = m.getElement();
    if (d) { d.style.setProperty("--teinte", TEINTE[k.camp]); d.classList.toggle("vieux", t - p.t > 90000); d.classList.toggle("neuf", k.camp === "f" && t - p.t < 4000); }
    if (k.camp === "f" && camp === "c" && m.quand !== p.t) { m.quand = p.t; }
  }
  for (const c of M.caisses(e)) if (t > c.t && t < c.fin && !situation.prises[c.id]) marque("c" + c.id, c, "objet", () => html("div", ic("caisse", 30)), "");
  if (camp === "c") for (const f of situation.pieges) marque("p" + f.id, f, "objet", () => html("div", ic("piege", 26)), "");
  for (const [cle, m] of Object.entries(marques)) if (!m.vu) { m.remove(); delete marques[cle]; }

  const panne = j?.actif && situation.effets.find(f => f.p === "blackout" && f.camp !== camp && t < f.jusqu);
  $("panne").hidden = !panne; if (panne) $("pannetxt").textContent = `Retour dans ${Math.ceil((panne.jusqu - t) / 1000)} s`;
  $("jeu").classList.toggle("dehors", !!moi.dehors && !!j?.actif);

  const cache = situation.phase === "cache", reste = (cache ? M.chasseA(e) : M.finA(e)) - t;
  $("temps").textContent = duree(reste);
  $("camp").innerHTML = ic(camp === "c" ? "chasseur" : camp === "f" ? "fugitif" : "equipe", 28); $("camp").append(!j ? "Spectateur" : !j.actif ? "Éliminé" : CAMP[camp]);
  $("points").innerHTML = ""; if (e.reglages.pouvoirs) { $("points").innerHTML = ic("piece", 26); $("points").append(moi.pts); }
  $("vie").firstElementChild.style.width = moi.pv + "%"; $("vie").className = moi.pv < 35 ? "bas" : "";
  const infos = [], info = (a, b, c) => infos.push(el("div", { className: c ? "chaud" : "" }, a, el("b", { textContent: b })));
  if (cache) info(camp === "c" ? "Les fugitifs se cachent" : "Cache-toi, la chasse commence bientôt", "");
  else info(situation.enFuite > 1 ? "Fugitifs en fuite" : "Fugitif en fuite", situation.enFuite);
  if (!cache && j) { const n = M.envoi(e, t), q = M.envoiA(e, n + 1); if (q < M.finA(e)) info(camp === "f" && j.actif ? "Ta position part dans" : "Prochaines positions dans", duree(q - t), camp === "f" && q - t < 20000); }
  const largage = !cache && M.caisses(e).find(c => c.t > t);
  if (largage) info("Prochain largage dans", duree(largage.t - t));
  if (bord > 0) info("Reviens dans la zone, suis le pointillé", metres(bord), true);
  if (z.suivante) info(z.bouge ? "La zone rétrécit encore" : "La zone rétrécit dans", duree(z.change - t), z.bouge);
  if (!s.entrainement && j?.actif && (!gps.pos || Date.now() - gps.pos.t > 45000)) info(gps.erreur ? "Position introuvable, va à découvert" : "Recherche du GPS…", "", true);
  if (s.entrainement && t - e.debut < 25000) info("Touche la carte pour marcher", "", true);
  $("infos").replaceChildren(...infos);
  $("jeu").style.setProperty("--sous", $("tete").offsetTop + $("tete").offsetHeight + 10 + "px");
  $("noirtemps").textContent = duree(reste);
  $("noirtxt").textContent = moi.dehors ? "Tu es hors de la zone !" : cache ? "Les fugitifs se cachent" : `${situation.enFuite} en fuite`;
  dessinerBarre(j);
}
let barre = "";
function dessinerBarre(j) {
  const sac = Object.values(moi.sac).reduce((a, b) => a + b, 0), cle = [j?.camp, j?.actif, sac, situation.phase, moi.ko].join();
  if (cle === barre && $("barre").children.length) return; barre = cle;
  const b = (icone, texte, fn, classe = "") => { const x = html("button", ic(icone, 38), classe); x.type = "button"; x.append(texte); x.onclick = fn; return x; };
  const l = [];
  if (j?.actif) {
    if (partie.reglages.pouvoirs) { const p = b("pouvoirs", "Pouvoirs", boutique); if (sac) p.append(el("em", { textContent: sac })); l.push(p); }
    l.push(j.camp === "c" ? b("capture", "Capturer", capturer, "fort") : b("code", "Mon code", monCode, "fort"));
  }
  l.push(b("equipe", "Joueurs", listeJoueurs));
  if (j?.actif) l.push(b("poche", "Poche", () => poche(true)));
  $("barre").replaceChildren(...l);
}

/* ---------- Actions ---------- */
function boutique() {
  const j = mien(); if (!j?.actif) return;
  const chasse = situation.phase === "chasse";
  const l = Object.entries(M.POUVOIRS).filter(([, p]) => !p.camp || p.camp === j.camp).map(([id, p]) => {
    const libre = moi.sac[id] ?? 0, b = html("button", `${ic(id, 50)}<span></span><b></b>`); b.type = "button";
    b.children[1].append(p.nom, el("small", { textContent: p.texte.replace("{d}", temps(partie.reglages.effets)) }));
    if (libre) b.children[2].textContent = libre > 1 ? `Gratuit ×${libre}` : "Gratuit"; else { b.children[2].innerHTML = ic("piece", 24); b.children[2].append(p.prix); }
    b.disabled = !chasse || !!moi.ko || (!libre && moi.pts < p.prix) || (id === "trousse" && moi.pv >= 100);
    b.onclick = () => { feuille.close(); if (p.viser) commencerVisee(id); else utiliser(id); };
    return b;
  });
  ouvrirFeuille("Pouvoirs", el("p", { textContent: chasse ? `Tu as ${moi.pts} pièces.` : "Les pouvoirs s'ouvrent quand la chasse commence." }), el("div", { className: "liste-p" }, ...l));
}
function utiliser(id, lieu) {
  const j = mien(), p = M.POUVOIRS[id]; if (!j?.actif || situation.phase !== "chasse" || moi.ko) return;
  if (id === "piege") { if (!gps.pos) return message("piege", "Position introuvable, réessaie", true); lieu = gps.pos; }
  if (moi.sac[id]) moi.sac[id]--; else if (moi.pts >= p.prix) moi.pts -= p.prix; else return;
  if (id === "trousse") moi.pv = Math.min(100, moi.pv + 50);
  emettre("pouvoir", { p: id, ...(lieu ? { lat: +lieu.lat.toFixed(5), lng: +lieu.lng.toFixed(5) } : {}) });
  if (id !== "blackout") message(id, { scan: "Scan lancé", drone: "Le drone survole le point", piege: "Piège posé", radar: "Radar allumé", bouclier: "Bouclier actif", masque: "Tu es masqué", trousse: "+50 de vie", brouilleur: "Prochaine position brouillée", leurre: "Leurre prêt" }[id]);
  tour();
}
function commencerVisee(id) {
  if (!$("panne").hidden) return message("blackout", "Ta carte est coupée, attends qu'elle revienne", true);
  vise = { id, p: null }; $("viser").hidden = false; $("barre").hidden = true; $("viserok").disabled = true;
  $("viser").firstElementChild.textContent = id === "drone" ? "Touche l'endroit à survoler" : "Touche l'endroit où envoyer le leurre, dans la zone";
}
function viserPoint(p) {
  const z = M.zone(partie, maintenant());
  if (M.distance(p, z) > z.r) { $("viser").firstElementChild.textContent = "Choisis un endroit dans la zone"; return; }
  vise.p = p; $("viserok").disabled = false; calques.vise.setLatLng(p).setRadius(vise.id === "drone" ? M.POUVOIRS.drone.rayon : 15).addTo(carte);
}
function finVisee() { vise = null; $("viser").hidden = true; $("barre").hidden = false; calques.vise?.remove(); }
$("viserannule").onclick = finVisee;
$("viserok").onclick = () => { const v = vise; finVisee(); if (v?.p) utiliser(v.id, v.p); };

function monCode() {
  const code = M.codeDe(partie, s.moi); let sur = false;
  const b = el("button", { type: "button", className: "gros", textContent: "Je me rends" });
  b.onclick = () => { if (!sur) { sur = true; b.textContent = "Confirmer : je me rends"; return; } feuille.close(); emettre("rendu", {}); tour(); };
  ouvrirFeuille("Ton code", el("div", { className: "moncode", textContent: code }), el("p", { textContent: "Un chasseur t'a touché ? Montre-lui ce code. Sinon, garde-le secret." }), b);
}
function capturer() {
  if (situation.phase !== "chasse") return message("chasseur", "Attends l'ouverture de la chasse");
  if (moi.ko) return message("coeur", "Sans vie, tu ne peux pas capturer", true);
  const l = Object.values(situation.joueurs).filter(j => j.actif && j.camp === "f").map(j => {
    const p = s.positions[j.id], b = el("button", { type: "button", onclick: () => saisirCode(j.id) }, avatar(joueur(j.id)), el("span", {}, nom(j.id), el("small", { textContent: p ? `Vu ${age(maintenant() - p.t)}` : "Pas encore vu" })), el("b"));
    return b;
  });
  ouvrirFeuille("Qui as-tu touché ?", el("div", { className: "liste-p" }, ...l));
}
function saisirCode(id) {
  const i = el("input", { id: "saisie", inputMode: "numeric", maxLength: 4, autocomplete: "off", ariaLabel: "Code à 4 chiffres" }), m = el("p", { textContent: `Entre le code affiché sur le téléphone de ${nom(id)}.` });
  const contenu = [m, i];
  i.oninput = () => {
    i.value = i.value.replace(/\D/g, ""); if (i.value.length < 4) return;
    if (i.value === M.codeDe(partie, id)) { feuille.close(); emettre("capture", { cible: id, code: i.value }); tour(); }
    else { i.value = ""; m.textContent = "Ce n'est pas le bon code."; i.classList.remove("secoue"); i.offsetWidth; i.classList.add("secoue"); }
  };
  if (s.entrainement) {
    const r = s.robots()[id]?.pos, d = r && gps.pos ? M.distance(r, gps.pos) : Infinity;
    contenu.push(el("p", { textContent: d < 25 ? `${nom(id)} est touché et te donne son code : ${M.codeDe(partie, id)}` : "Trop loin. Approche-toi à moins de 25 m pour toucher ce robot." }));
  }
  ouvrirFeuille(nom(id), ...contenu); i.focus();
}
function listeJoueurs() {
  const u = el("ul", { className: "rangs" });
  for (const j of Object.values(situation.joueurs)) u.append(el("li", {}, avatar(joueur(j.id)), el("span", { className: "nom", textContent: nom(j.id) }, el("small", { textContent: !j.actif ? (j.sorti?.cause === "abandon" ? "Parti" : "Éliminé") : CAMP[j.camp] + (j.captures ? `, ${j.captures} capture${j.captures > 1 ? "s" : ""}` : "") })), html("span", ic(j.camp === "c" ? "chasseur" : "fugitif", 34))));
  let sur = "";
  const fin = (texte, confirme, fn) => { const b = el("button", { type: "button", className: "gros", textContent: texte }); b.onclick = () => { if (sur !== texte) { sur = texte; b.textContent = confirme; return; } feuille.close(); fn(); }; return b; };
  const l = [u];
  if (partie.hote === s.moi) l.push(fin("Arrêter la partie", "Confirmer : arrêter pour tout le monde", () => { emettre("arret"); tour(); }));
  if (!s.entrainement) l.push(fin("Quitter", "Confirmer : quitter la partie", () => { if (mien()?.actif) emettre("abandon"); setTimeout(sortir, 600); }));
  ouvrirFeuille("Joueurs", ...l);
}

/* ---------- Mode poche ---------- */
let appui;
function poche(oui) { $("noir").hidden = !oui; if (oui) { feuille.close(); garderAllume(); } }
$("noir").onpointerdown = () => { appui = setTimeout(() => poche(false), 1000); };
$("noir").onpointerup = $("noir").onpointercancel = $("noir").onpointerleave = () => clearTimeout(appui);
$("noir").oncontextmenu = e => e.preventDefault();

/* ---------- Fin ---------- */
function terminer() {
  if (ecran === "fin") return;
  const e = partie, j = mien(), bravo = M.gagne(e, situation, s.moi);
  clearInterval(boucle); boucle = null; feuille.close(); poche(false); finVisee();
  try { s.position(null); } catch {}
  veille?.release?.().catch(() => {}); veille = null;
  const premiere = !moi.fini;
  if (premiere) {
    moi.fini = true; enregistrer();
    if (j) emettre("bilan", { m: Math.round(moi.m) });
    if (j && situation.fini.camp && !s.entrainement) Compte.terminer("Fugitif", bravo, { metres: Math.round(moi.m), captures: j.captures });
  }
  arreterGps();
  if (s.entrainement) s.joueurs.forEach(k => { if (k.id !== s.moi && e.equipes[k.id]) k.data.j = [...(k.data.j ?? []), { id: "b" + k.id, type: "bilan", t: maintenant(), donnees: { m: 400 + Math.floor(Math.random() * 500) } }]; });
  montrer("fin"); dessinerFin(true);
  arrets.push(s.ecouter("joueurs", () => { if (ecran === "fin" && partie) { situation = M.situation(partie, journal(), maintenant()); dessinerFin(false); } }));
}
function dessinerFin(tout) {
  const f = $("fin"), e = partie, j = mien(), bravo = M.gagne(e, situation, s.moi), camp = situation.fini?.camp;
  if (tout) {
    f.innerHTML = `${ic(!camp ? "equipe" : camp === "c" ? "chasseur" : "fugitif", 130)}<h1></h1><p></p><ul class="rangs"></ul><div id="xp"></div>`;
    f.firstChild.classList.add("grand");
    f.children[1].textContent = !camp ? "Partie arrêtée" : !j ? "Partie terminée" : bravo ? "Victoire !" : "Défaite";
    f.children[2].textContent = !camp ? "Cette partie ne compte pas dans les statistiques." : camp === "c" ? "Tous les fugitifs ont été attrapés." : situation.enFuite > 1 ? `Le temps est écoulé et ${situation.enFuite} fugitifs ont survécu.` : "Le temps est écoulé et un fugitif a survécu.";
    try { if (j && camp && !s.entrainement && typeof Passe !== "undefined") $("xp").append(Passe.bilan()); } catch (x) { console.error(x); }
    if (s.estHote) f.append(el("button", { type: "button", className: "gros fort", textContent: "Rejouer", onclick: () => { camps = {}; s.rejouer(); } }));
    else f.append(el("p", { className: "note", textContent: "L'hôte peut relancer une partie." }));
    f.append(el("button", { type: "button", className: "lien", textContent: "Quitter", onclick: sortir }));
  }
  // Les vainqueurs d'abord, puis par temps de survie ou nombre de captures. Aucun score.
  const survie = k => k.depart === "f" ? (k.sorti?.t ?? Infinity) : k.captures;
  const l = Object.values(situation.joueurs).sort((a, b) => M.gagne(e, situation, b.id) - M.gagne(e, situation, a.id) || (a.depart === b.depart ? (survie(b) > survie(a)) - (survie(b) < survie(a)) : a.depart === "f" ? -1 : 1));
  f.querySelector(".rangs").replaceChildren(...l.map(k => {
    const d = [], b = situation.bilans[k.id];
    if (k.depart === "f") d.push(!k.sorti ? "a survécu" : `${{ abandon: "parti", zone: "perdu hors zone" }[k.sorti.cause] ?? "pris"} après ${Math.max(1, Math.round((k.sorti.t - M.chasseA(e)) / 60000))}\u00a0min`);
    if (k.depart === "c" || k.captures) d.push(`${k.captures} capture${k.captures > 1 ? "s" : ""}`);
    if (b) d.push(metres(b.m));
    return el("li", { className: k.id === s.moi ? "toi" : "" }, avatar(joueur(k.id)), el("span", { className: "nom", textContent: nom(k.id) }, el("small", { textContent: `${CAMP[k.depart]}, ${d.join(", ")}` })),
      M.gagne(e, situation, k.id) ? html("span", ic("trophee", 36)) : html("span", ic(k.depart === "c" ? "chasseur" : "fugitif", 32), "perdu"));
  }));
}
montrer("accueil");
}
