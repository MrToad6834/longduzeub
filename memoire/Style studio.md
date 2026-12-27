# Style studio

Sobre et haut de gamme : un objet 3D en grand, une couleur profonde par jeu, peu de texte, un seul bouton fort. Choisi après le refus de trois maquettes dessinées à plat (voir [[Préférences]]).

## Règles
- Bouton principal **blanc**, texte noir. Un seul par écran.
- Couleurs pleines, **jamais de dégradé rose-orange**.
- Police Host Grotesk (`commun/host-grotesk.woff2`), titres serrés, graisse 600.
- Chaque page règle `--teinte`, `--nuit`, `--carte`, `--actif` et `--doux`.
- Une animation répond toujours à un geste, et s'éteint si le téléphone demande moins de mouvement.

## Où
- Tout est dans `commun/studio.css`, à charger après `base.css` et `cosmetiques.css`.
- Accueil d'un jeu : `Accueil.creer({ photo, nom, teinte, … })`. Sans `photo`, l'ancien accueil s'affiche.

## Avancement
- [x] Menu, profil, classement, passe
- [x] Undercover
- [ ] Les 14 autres jeux
- [ ] L'écran TV
- [ ] Les petits personnages dessinés des rôles, encore dans l'ancien style
