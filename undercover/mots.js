// Les paires de mots. Chaque ligne : "mot des civils ou des undercovers / l'autre mot" (le sens est tiré au sort).
// Pour ajouter une paire : ajouter une ligne dans la bonne catégorie.
const MOTS = {
  "À table": `
Pizza / Quiche
Kebab / Tacos
Raclette / Fondue
Nutella / Confiture
Croissant / Pain au chocolat
Café / Thé
Bière / Cidre
Coca / Ice tea
Ketchup / Mayonnaise
Burger / Sandwich
Sushi / Maki
Crêpe / Gaufre
Frites / Chips
Fraise / Framboise
Citron / Pamplemousse
Glace / Sorbet
Camembert / Roquefort
Pâtes / Riz
Champagne / Vin blanc
Vodka / Rhum
Miel / Sirop d'érable
Pop-corn / Barbe à papa
Couscous / Paella
Lasagnes / Gratin
Omelette / Œuf au plat
Avocat / Concombre
Pastèque / Melon
Banane / Mangue
Sucette / Chewing-gum
Baguette / Brioche
Soupe / Purée
Merguez / Saucisse
Moutarde / Wasabi
Mojito / Punch
Cookie / Brownie`,
  "Animaux": `
Chat / Tigre
Chien / Loup
Requin / Dauphin
Pigeon / Mouette
Abeille / Guêpe
Cheval / Âne
Lapin / Hamster
Crocodile / Lézard
Grenouille / Crapaud
Panda / Koala
Singe / Gorille
Mouton / Chèvre
Araignée / Scorpion
Papillon / Libellule
Serpent / Ver de terre
Aigle / Hibou
Canard / Cygne
Rat / Écureuil
Pingouin / Phoque
Girafe / Autruche
Moustique / Mouche
Escargot / Tortue
Crabe / Homard
Baleine / Éléphant
Vache / Cochon
Dinosaure / Dragon
Renard / Blaireau
Poule / Dinde
Méduse / Pieuvre
Puce / Pou`,
  "Tous les jours": `
Douche / Bain
Lit / Canapé
Téléphone / Ordinateur
Parapluie / Imperméable
Brosse à dents / Peigne
Savon / Shampoing
Lunettes / Lentilles
Montre / Bracelet
Chaussettes / Chaussons
Jean / Jogging
Casquette / Bonnet
Couteau / Ciseaux
Miroir / Fenêtre
Clé / Badge
Porte-monnaie / Sac à main
Oreiller / Couette
Voiture / Moto
Vélo / Trottinette
Bus / Tramway
Train / Avion
Ascenseur / Escalator
Aspirateur / Balai
Frigo / Congélateur
Four / Micro-ondes
Bougie / Lampe
Papier toilette / Mouchoir
Rideau / Volet
Stylo / Crayon
Livre / Magazine
Réveil / Alarme
Parfum / Déodorant
Rasoir / Pince à épiler
Écharpe / Cravate
Tongs / Claquettes
Machine à laver / Lave-vaisselle
Télécommande / Manette
Poubelle / Toilettes
Coiffeur / Barbier
Sieste / Grasse matinée
Tatouage / Piercing`,
  "Lieux": `
Plage / Piscine
Montagne / Volcan
Hôpital / Pharmacie
Cinéma / Théâtre
Boîte de nuit / Bar
Prison / École
Camping / Hôtel
Supermarché / Marché
Château / Manoir
Forêt / Jungle
Désert / Savane
Paris / Londres
Marseille / Nice
Espagne / Italie
Zoo / Cirque
Église / Mosquée
Aéroport / Gare
Ferme / Écurie
Bibliothèque / Librairie
Salle de sport / Stade
Cimetière / Maison hantée
Parc d'attractions / Fête foraine
Casino / Tabac
Île / Bateau
Lune / Mars
Cave / Grenier
Garage / Parking
Restaurant / Cantine
Musée / Galerie
New York / Los Angeles
Balcon / Terrasse
Lac / Rivière`,
  "Écrans et stars": `
Batman / Spider-Man
Harry Potter / Le Seigneur des anneaux
Mario / Sonic
Netflix / YouTube
Instagram / Snapchat
TikTok / Twitch
Naruto / Dragon Ball
Pikachu / Bulbizarre
Minecraft / Roblox
Fortnite / Call of Duty
FIFA / Rocket League
GTA / Mafia
Titanic / Pirates des Caraïbes
Shrek / Hulk
Astérix / Obélix
Star Wars / Star Trek
Les Simpson / South Park
Cendrillon / Blanche-Neige
Joker / Pennywise
Dark Vador / Voldemort
James Bond / Sherlock Holmes
Koh-Lanta / Fort Boyard
The Voice / Danse avec les stars
Squid Game / Hunger Games
La Reine des neiges / Raiponce
Jurassic Park / King Kong
Beyoncé / Rihanna
Mbappé / Zidane
Messi / Ronaldo
Zombie / Vampire
Sorcière / Fée
Fantôme / Squelette
Among Us / Loup-garou
Podcast / Radio
Spotify / Deezer
Discord / WhatsApp`,
  "Sports et loisirs": `
Football / Rugby
Tennis / Badminton
Ski / Snowboard
Boxe / Judo
Basket / Handball
Natation / Plongée
Pétanque / Bowling
Billard / Fléchettes
Poker / Belote
Échecs / Dames
Monopoly / La Bonne Paye
Uno / Skyjo
Cache-cache / Chat perché
Guitare / Violon
Piano / Accordéon
Batterie / Tambour
Karaoké / Concert
Musculation / Yoga
Course à pied / Randonnée
Surf / Paddle
Saut à l'élastique / Parachute
Pêche / Chasse
Karting / Auto tamponneuse
Escalade / Trampoline
Rap / Slam
Dessin / Peinture
Photo / Selfie
Arbitre / Entraîneur
Penalty / Coup franc
Tour de France / Formule 1
Golf / Mini-golf
Escape game / Laser game`,
  "Gens et métiers": `
Policier / Militaire
Pompier / Ambulancier
Médecin / Infirmier
Professeur / Directeur
Boulanger / Pâtissier
Avocat / Juge
Acteur / Mannequin
Plombier / Électricien
Président / Roi
Facteur / Livreur
Magicien / Clown
Pirate / Cow-boy
Espion / Détective
Voleur / Tueur à gages
Dentiste / Ophtalmo
Serveur / Barman
Banquier / Comptable
Astronaute / Pilote
Influenceur / Youtubeur
Bébé / Ado
Belle-mère / Grand-mère
Voisin / Colocataire
Meilleur ami / Frère
Ex / Crush
Père Noël / Lutin
Ninja / Samouraï
Dieu / Diable
Jumeaux / Sosie
Stagiaire / Alternant
Videur / Garde du corps`,
  "Soirée et vie": `
Mariage / Enterrement
Anniversaire / Nouvel An
Noël / Pâques
Gueule de bois / Mal de mer
Premier rendez-vous / Entretien d'embauche
Bisou / Câlin
Rupture / Divorce
Tinder / Meetic
Mensonge / Secret
Rêve / Cauchemar
Permis de conduire / Bac
Amende / Impôts
Loto / Ticket à gratter
Vacances / Week-end
Retraite / Chômage
Ronflement / Hoquet
Prout / Rot
Fou rire / Crise de larmes
Coup de soleil / Allergie
Embouteillage / Retard de train
Cadeau / Surprise
Déménagement / Travaux
Action ou vérité / Je n'ai jamais
Fête des voisins / Barbecue
Tapis rouge / Podium
Coup de foudre / Friendzone
Panne d'essence / Pneu crevé
Hiver / Automne
Orage / Tempête
Neige / Pluie
Rhume / Grippe
Karma / Destin`,
};
for (const c in MOTS) MOTS[c] = MOTS[c].trim().split("\n").map(l => l.split(" / "));
if (typeof module !== "undefined") module.exports = MOTS;
