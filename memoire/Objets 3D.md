# Objets 3D

Un objet par jeu, fait avec Blender : `source/objets-3d/studio.py`. Images dans `commun/photos/<dossier du jeu>.jpg` (690 × 1495).

```bash
uv venv -p 3.11 v && uv pip install -p v/bin/python bpy
v/bin/python studio.py 690 1495 32 undercover   # largeur, hauteur, qualité, jeux
convert out/undercover.png -quality 88 -interlace Plane undercover.jpg
```

- `outfit.ttf` (Outfit en gras), à côté du script, sert aux lettres en relief.
- L'objet est dans la moitié haute ; le sol vide en bas laisse la place au texte.
- Couleurs du menu : champ `teinte` de `jeux.js`. Voir [[Style studio]].
