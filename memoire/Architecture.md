# Architecture

- `jeux.js` : la liste des jeux du menu (nom, page, photo, teinte, phrase, joueurs).
- `index.html` : le menu (un jeu par écran, grille « Tous les jeux ») et le profil. `classement/` ajoute deux onglets.
- `commun/cadre.js` : le menu ouvre un jeu dans un cadre plein écran, pour garder le son sur iPhone. Le retour recharge le menu **dans** ce cadre, c'est voulu ; `sessionStorage.menu` retrouve le bon jeu.
- `commun/accueil.js` : l'accueil des jeux. `commun/salon.js` : les parties à plusieurs. `commun/essai.js` : les bots.
- `sw.js` : garde l'app hors ligne. Il lit les fichiers cités dans le HTML et le CSS ; une image citée seulement en JavaScript doit être ajoutée à la liste envoyée par `index.html`.

Pour chercher dans le code : Graphify, voir `CLAUDE.md`. Style : [[Style studio]].
