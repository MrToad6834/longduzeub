// Les jeux qui ont un écran TV. `jeu` est le nom donné à Salon.ouvrir ; adresses vues depuis le dossier tv/.
//   ecran : la page de la TV, ouverte avec ?code=XXXXXX
//   page, nom, logo : à remplir seulement si le jeu accepte le code de la TV (Salon.ouvrir({ …, tv: true })) et s'il est dans le menu.
//                     Il est alors proposé à ceux qui scannent le carré de la TV.
var ECRANS = [
  { jeu: "braquage", ecran: "../braquage/tv.html" },
  { jeu: "loup-garou", ecran: "../loup-garou/tv.html", page: "../loup-garou/", nom: "Loup-garou", logo: "../loup-garou/logo.svg" },
  { jeu: "bon-ordre", ecran: "../bon-ordre/tv.html", page: "../bon-ordre/", nom: "Le bon ordre", logo: "../bon-ordre/logo.svg" },
  { jeu: "dessin", ecran: "../dessin/tv.html", page: "../dessin/", nom: "Dessin en direct", logo: "../dessin/logo.svg" },
  { jeu: "rafale", ecran: "../rafale/tv.html", page: "../rafale/", nom: "Mini-jeux en rafale", logo: "../rafale/logo.svg" },
  { jeu: "plus-proche", ecran: "../plus-proche/tv.html", page: "../plus-proche/", nom: "Le plus proche gagne", logo: "../plus-proche/logo.svg" },
  { jeu: "tanks", ecran: "../tanks/tv.html", page: "../tanks/", nom: "Bataille de tanks", logo: "../tanks/logo.svg" },
  { jeu: "course", ecran: "../course/tv.html", page: "../course/", nom: "Course de fous", logo: "../course/logo.svg" }
];
