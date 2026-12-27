// Fabrique les images et les noms des rôles pour l'écran TV : les vieilles TV ne lisent pas dessins.js ni roles.js.
// À relancer après un changement dans l'un de ces deux fichiers : node loup-garou/cartes/generer.js
const fs = require("fs"), path = require("path"), D = require("../dessins.js"), { ROLES } = require("../roles.js");
const ecrire = (nom, texte) => fs.writeFileSync(path.join(__dirname, nom), texte);
for (const r of Object.keys(ROLES)) ecrire(r + ".svg", D.role(r).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' class="dessin"', "").replace(' aria-hidden="true"', ""));
ecrire("roles.js", "// Fait par generer.js : nom et camp de chaque rôle, pour la TV.\nvar ROLES_TV = " + JSON.stringify(Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { nom: r.nom, camp: r.camp }]))) + ";\n");
