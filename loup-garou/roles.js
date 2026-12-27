// Les rôles du loup-garou. camp : village, loups ou seul.
const ROLES = {
  villageois: { nom: "Villageois", camp: "village", court: "Débattre et voter",
    texte: "Tu n'as aucun pouvoir la nuit, mais ta voix compte le jour. Observe, accuse et trouve les loups." },
  voyante: { nom: "Voyante", camp: "village", unique: 1, court: "Voit un rôle par nuit",
    texte: "Chaque nuit, tu découvres le vrai rôle d'un joueur. Guide le village sans te faire repérer." },
  sorciere: { nom: "Sorcière", camp: "village", unique: 1, court: "Une potion de vie, une de mort",
    texte: "Tu as deux potions, à utiliser une seule fois chacune : l'une sauve la victime des loups, l'autre tue qui tu veux." },
  chasseur: { nom: "Chasseur", camp: "village", unique: 1, court: "Tire en mourant",
    texte: "Si tu meurs, tu as juste le temps de tirer une dernière balle sur le joueur de ton choix." },
  garde: { nom: "Garde", camp: "village", unique: 1, court: "Protège un joueur",
    texte: "Chaque nuit, tu protèges un joueur des loups. Tu peux te choisir, mais jamais la même personne deux nuits de suite." },
  cupidon: { nom: "Cupidon", camp: "village", unique: 1, court: "Crée un couple",
    texte: "La première nuit, tu rends deux joueurs amoureux. Si l'un meurt, l'autre aussi. Un loup et un villageois amoureux gagnent seuls contre tous." },
  fille: { nom: "Petite fille", camp: "village", unique: 1, court: "Espionne les loups",
    texte: "Pendant que les loups choisissent, tu peux les espionner : tu vois deux noms, dont un vrai loup. Attention, une fois sur quatre, ils te repèrent." },
  ancien: { nom: "Ancien", camp: "village", unique: 1, court: "Survit une fois aux loups",
    texte: "Tu résistes à la première attaque des loups. Mais si le village te condamne, tous les villageois perdent leurs pouvoirs." },
  idiot: { nom: "Idiot du village", camp: "village", unique: 1, court: "Le vote ne le tue pas",
    texte: "Si le village te condamne, il te reconnaît et te laisse vivre. Mais tu ne pourras plus voter." },
  corbeau: { nom: "Corbeau", camp: "village", unique: 1, court: "Ajoute deux voix",
    texte: "Chaque nuit, tu peux désigner un joueur : il commencera le vote du lendemain avec deux voix contre lui." },
  loup: { nom: "Loup-garou", camp: "loups", court: "Dévore un villageois",
    texte: "Chaque nuit, tu choisis une victime avec la meute. Le jour, mens et fais accuser les autres." },
  noir: { nom: "Loup noir", camp: "loups", unique: 1, court: "Transforme une victime",
    texte: "Tu chasses avec la meute. Une fois dans la partie, tu peux transformer la victime en loup au lieu de la dévorer." },
  blanc: { nom: "Loup blanc", camp: "seul", unique: 1, court: "Trahit la meute",
    texte: "Tu chasses avec les loups, mais tu veux finir seul. Une nuit sur deux, tu peux éliminer un loup de la meute." },
  ange: { nom: "Ange", camp: "seul", unique: 1, court: "Veut mourir en premier",
    texte: "Tu gagnes si tu meurs la première nuit ou au premier vote. Ensuite, tu deviens un simple villageois." },
  flute: { nom: "Joueur de flûte", camp: "seul", unique: 1, court: "Envoûte tout le monde",
    texte: "Chaque nuit, tu envoûtes deux joueurs. Tu gagnes si tous les autres survivants sont envoûtés." },
};
const CAMPS = { village: "Village", loups: "Loups", seul: "Solitaire" };
// Rôles impossibles quand tout le monde partage un seul téléphone (il faudrait informer quelqu'un en secret).
const SANS_TELEPHONE = ["noir", "flute"];

// Composition conseillée pour n joueurs.
function composer(n, unSeulTelephone) {
  const loups = n <= 5 ? 1 : n <= 8 ? 2 : n <= 12 ? 3 : n <= 16 ? 4 : 5;
  const r = Array(loups).fill("loup");
  if (loups >= 3 && !unSeulTelephone) r[loups - 1] = "noir";
  const suite = ["voyante", "sorciere", "chasseur", "villageois", "cupidon", "garde", "villageois", "fille", "corbeau", "ancien", "villageois", "idiot", "villageois", "ange"];
  for (const x of suite) if (r.length < n) r.push(x);
  while (r.length < n) r.push("villageois");
  return r;
}
if (typeof module !== "undefined") module.exports = { ROLES, CAMPS, SANS_TELEPHONE, composer };
