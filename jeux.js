// La liste des jeux du menu.
// Pour ajouter un jeu : remplir "nom" et "page" dans une case.
//   { nom: "Mon jeu", page: "mon-jeu/", image: "mon-jeu/logo.svg" }
// Sans "page", la case s'affiche « À venir ».
// Sans "image", dessins disponibles : cube, tube, oeuf, gemme, pion, anneau
const JEUX = [
  { nom: "Undercover", page: "undercover/", image: "undercover/logo.svg" },
  { nom: "Fugitif", page: "fugitif/", image: "fugitif/logo.svg" },
  { nom: "Loup-garou", page: "loup-garou/", image: "loup-garou/logo.svg" },
  { nom: "Mission secrète", page: "mission-secrete/", image: "mission-secrete/logo.svg" },
  { nom: "Qui de nous ?", page: "qui-de-nous/", image: "qui-de-nous/logo.svg" },
  { nom: "Braquage", page: "braquage/", image: "braquage/logo.svg" },
  { nom: "Chasse photo", page: "chasse-photo/", image: "chasse-photo/logo.svg" },
  { nom: "Tueur", page: "tueur/", image: "tueur/logo.svg" },
  { nom: "Petit bac express", page: "petit-bac/", image: "petit-bac/logo.svg" },
  { nom: "Le bon ordre", page: "bon-ordre/", image: "bon-ordre/logo.svg" },
  { nom: "Mini-jeux en rafale", page: "rafale/", image: "rafale/logo.svg" },
  { nom: "Le plus proche gagne", page: "plus-proche/", image: "plus-proche/logo.svg" },
  { nom: "Quiz TV", page: "quiz/", image: "quiz/logo.svg" },
  { nom: "Bataille de tanks", page: "tanks/", image: "tanks/logo.svg" },
  { nom: "Course de fous", page: "course/", image: "course/logo.svg" },
  { nom: "Dessin en direct", page: "dessin/", image: "dessin/logo.svg" },
];
