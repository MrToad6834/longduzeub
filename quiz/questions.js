// Les questions du quiz. Une ligne par question : question | bonne réponse | trois mauvaises.
// La bonne réponse est toujours la première ; le jeu mélange. Uniquement des faits qui ne changent pas avec le temps.
// Vrai ou faux : V ou F, puis la phrase, puis une explication courte.
const QUESTIONS = {
"Culture générale": `
Combien y a-t-il de cases sur un échiquier ?|64|36|81|100
Quelle est la monnaie du Japon ?|Le yen|Le yuan|Le won|Le baht
Combien de côtés a un hexagone ?|6|5|7|8
Dans quel musée se trouve La Joconde ?|Le Louvre|Le musée d'Orsay|Le Prado|Les Offices
Qui a peint La Nuit étoilée ?|Vincent van Gogh|Claude Monet|Paul Cézanne|Pablo Picasso
Qui a écrit Les Misérables ?|Victor Hugo|Émile Zola|Honoré de Balzac|Alexandre Dumas
Quel est le premier signe du zodiaque ?|Le Bélier|Le Capricorne|Le Taureau|Les Poissons
Combien de cartes compte un jeu classique, sans les jokers ?|52|32|54|78
Quelle couleur obtient-on en mélangeant du bleu et du jaune ?|Vert|Violet|Orange|Marron
Quelle pierre précieuse est rouge ?|Le rubis|Le saphir|L'émeraude|La topaze
Dans la fable, qui tient un fromage dans son bec ?|Le corbeau|Le renard|La cigale|La pie
Combien de minutes y a-t-il dans une journée ?|1 440|1 240|2 400|3 600
Que fête-t-on le 14 février ?|La Saint-Valentin|La Chandeleur|La Saint-Patrick|L'Épiphanie
Quel détective habite au 221B Baker Street ?|Sherlock Holmes|Hercule Poirot|Arsène Lupin|Jules Maigret
Qui a écrit Le Petit Prince ?|Antoine de Saint-Exupéry|Jules Verne|Marcel Pagnol|Jacques Prévert
Quelle lettre est la plus fréquente en français ?|E|A|S|T
Quel nombre s'écrit L en chiffres romains ?|50|100|500|10
Comment appelle-t-on une personne qui collectionne les timbres ?|Un philatéliste|Un numismate|Un bibliophile|Un philanthrope
Combien de points vaut la lettre K au Scrabble français ?|10|8|5|4
Quel instrument sert à mesurer la température ?|Le thermomètre|Le baromètre|L'hygromètre|L'anémomètre`,
"Géographie": `
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quel est le plus grand océan ?|L'océan Pacifique|L'océan Atlantique|L'océan Indien|L'océan Arctique
Quel est le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne
Dans quel pays se trouve le Machu Picchu ?|Au Pérou|Au Mexique|En Bolivie|Au Chili
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Faro|Braga
Quel pays a une feuille d'érable sur son drapeau ?|Le Canada|Le Liban|La Suisse|La Norvège
Sur quel continent se trouve l'Égypte ?|L'Afrique|L'Asie|L'Europe|L'Océanie
Quel est le plus grand pays du monde ?|La Russie|Le Canada|La Chine|Les États-Unis
Quel est le plus petit pays du monde ?|Le Vatican|Monaco|Saint-Marin|Malte
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
Dans quelle ville se trouve la Sagrada Família ?|Barcelone|Madrid|Séville|Valence
Quel désert couvre le nord de l'Afrique ?|Le Sahara|Le Gobi|Le Kalahari|L'Atacama
Quelle mer borde Marseille ?|La Méditerranée|La Manche|La mer du Nord|La mer Noire
Quel est le plus haut sommet des Alpes ?|Le mont Blanc|Le Cervin|Le mont Rose|L'Eiger
Quelle est la capitale du Brésil ?|Brasília|Rio de Janeiro|São Paulo|Salvador
Quel fleuve traverse Londres ?|La Tamise|Le Danube|Le Rhin|La Severn
Quel pays est surnommé le pays du Soleil-Levant ?|Le Japon|La Corée du Sud|La Thaïlande|Le Vietnam
De quel archipel Tenerife fait-elle partie ?|Les Canaries|Les Baléares|Les Açores|Les Cyclades
Quelle est la capitale de la Suisse ?|Berne|Genève|Zurich|Lausanne`,
"Histoire": `
En quelle année a eu lieu la prise de la Bastille ?|1789|1799|1776|1815
Qui a été le premier empereur des Français ?|Napoléon Bonaparte|Charlemagne|Louis XIV|Hugues Capet
En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?|1969|1961|1972|1959
Quel roi de France était surnommé le Roi-Soleil ?|Louis XIV|Louis XVI|François Ier|Henri IV
En quelle année le mur de Berlin est-il tombé ?|1989|1991|1985|1979
Quel paquebot a coulé en avril 1912 ?|Le Titanic|Le Lusitania|Le Normandie|Le France
Quelle reine d'Égypte a aimé Jules César et Marc Antoine ?|Cléopâtre|Néfertiti|Hatchepsout|Isis
Quel peuple a construit le Colisée ?|Les Romains|Les Grecs|Les Vikings|Les Perses
Qui a mené les Gaulois à Alésia ?|Vercingétorix|Clovis|Brennus|Ambiorix
En quelle année a commencé la Première Guerre mondiale ?|1914|1918|1939|1905
Sur quelle île Napoléon est-il mort ?|Sainte-Hélène|L'île d'Elbe|La Corse|Malte
Qui était le premier président des États-Unis ?|George Washington|Abraham Lincoln|Thomas Jefferson|Benjamin Franklin
Quelle ville a été ensevelie par le Vésuve en 79 ?|Pompéi|Rome|Naples|Syracuse
Quel navigateur a atteint l'Amérique en 1492 ?|Christophe Colomb|Vasco de Gama|Fernand de Magellan|Jacques Cartier
Qui a inventé l'imprimerie à caractères mobiles en Europe ?|Gutenberg|Léonard de Vinci|Galilée|Copernic
Dans quelle ville Jeanne d'Arc a-t-elle été brûlée ?|Rouen|Orléans|Reims|Paris
En quelle année les femmes ont-elles obtenu le droit de vote en France ?|1944|1918|1936|1968
Quel pays a offert la statue de la Liberté aux États-Unis ?|La France|Le Royaume-Uni|L'Italie|L'Espagne
Qui a dirigé la France libre depuis Londres ?|Charles de Gaulle|Jean Moulin|Philippe Leclerc|Georges Clemenceau
Quel mur les Romains ont-ils bâti dans le nord de l'Angleterre ?|Le mur d'Hadrien|Le mur de César|Le mur de Néron|Le mur d'Auguste`,
"Sciences": `
Quelle est la planète la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre
Quel est le symbole chimique de l'or ?|Au|Or|Ag|Go
Combien d'os compte un squelette humain adulte ?|206|186|226|300
Quelle planète est surnommée la planète rouge ?|Mars|Jupiter|Vénus|Saturne
Quel gaz est le plus présent dans l'air ?|L'azote|L'oxygène|Le dioxyde de carbone|L'argon
Quel est le plus grand organe du corps humain ?|La peau|Le foie|Les poumons|Le cerveau
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|Neptune|Uranus
Quel organe pompe le sang ?|Le cœur|Le foie|Les reins|Le poumon
Quelle est la formule chimique de l'eau ?|H2O|CO2|O2|NaCl
Qui a formulé la théorie de la relativité ?|Albert Einstein|Isaac Newton|Niels Bohr|Stephen Hawking
Combien de chromosomes a une cellule humaine classique ?|46|23|44|48
Quel métal est liquide à température ambiante ?|Le mercure|Le plomb|L'étain|L'aluminium
Quelle vitamine la peau fabrique-t-elle grâce au soleil ?|La vitamine D|La vitamine C|La vitamine A|La vitamine K
Quelle science étudie les volcans ?|La volcanologie|La sismologie|La météorologie|La topologie
Combien de temps la lumière du Soleil met-elle pour nous parvenir ?|Environ 8 minutes|Environ 8 secondes|Environ 8 heures|Environ 1 minute
Quel est le nom du satellite naturel de la Terre ?|La Lune|Titan|Europe|Phobos
Quelle partie de la plante capte la lumière ?|La feuille|La racine|La graine|L'écorce
Marie Curie a découvert le radium et un autre élément. Lequel ?|Le polonium|L'uranium|Le radon|Le curium
À quelle échelle mesure-t-on la dureté des minéraux ?|L'échelle de Mohs|L'échelle de Richter|L'échelle de Beaufort|L'échelle de Kelvin
Quel est l'os le plus long du corps ?|Le fémur|Le tibia|L'humérus|Le péroné`,
"Animaux": `
Quel est le plus gros animal du monde ?|La baleine bleue|L'éléphant d'Afrique|Le requin-baleine|Le cachalot
Quel est l'animal terrestre le plus rapide ?|Le guépard|Le lion|L'antilope|Le lévrier
Combien de cœurs a une pieuvre ?|3|1|2|8
Quel oiseau est le plus grand du monde ?|L'autruche|L'émeu|Le condor|L'albatros
Comment s'appelle la femelle du sanglier ?|La laie|La truie|La biche|La hase
Comment s'appelle le petit du cerf ?|Le faon|Le marcassin|Le chevreau|Le poulain
Combien de pattes a une araignée ?|8|6|10|12
Que mange principalement le panda géant ?|Du bambou|De l'eucalyptus|Du poisson|Des insectes
Quel animal dort la tête en bas ?|La chauve-souris|Le hibou|Le koala|L'écureuil
Quel est le cri du corbeau ?|Il croasse|Il coasse|Il jacasse|Il glousse
Combien de bosses a un dromadaire ?|1|2|3|Aucune
Quel animal construit des barrages ?|Le castor|La loutre|Le ragondin|Le blaireau
De quel animal le têtard est-il le petit ?|La grenouille|Le lézard|La truite|La tortue
Quel insecte fabrique le miel ?|L'abeille|La guêpe|Le bourdon noir|Le frelon
Comment appelle-t-on un groupe de loups ?|Une meute|Un troupeau|Une harde|Un essaim
Dans Le Livre de la jungle de Disney, quel animal est le roi Louie ?|Un orang-outan|Un ours|Une panthère|Un tigre
Quel poisson remonte les rivières pour pondre ?|Le saumon|Le thon|La sardine|Le mérou
Quel mammifère pond des œufs ?|L'ornithorynque|Le koala|Le tatou|Le lamantin
Où vivent les manchots empereurs ?|En Antarctique|Au pôle Nord|En Alaska|Au Groenland
Quel est le mâle de l'oie ?|Le jars|Le canard|Le coq|Le dindon`,
"Cinéma et séries": `
Qui a réalisé Titanic et Avatar ?|James Cameron|Steven Spielberg|Ridley Scott|Peter Jackson
Quel acteur joue Jack dans Titanic ?|Leonardo DiCaprio|Brad Pitt|Johnny Depp|Matt Damon
Comment s'appelle l'école de sorciers de Harry Potter ?|Poudlard|Beauxbâtons|Durmstrang|Pré-au-Lard
Dans Le Roi lion, qui est le père de Simba ?|Mufasa|Scar|Timon|Rafiki
Qui est le père de Luke Skywalker ?|Dark Vador|Obi-Wan Kenobi|Han Solo|Yoda
Dans Matrix, quelle pilule Neo choisit-il ?|La rouge|La bleue|La verte|La noire
Quel est le vrai nom de Batman ?|Bruce Wayne|Clark Kent|Peter Parker|Tony Stark
Quel poisson cherche son fils dans un film de Pixar ?|Marin|Dory|Bruce|Gill
Dans Friends, comment s'appelle le café du groupe ?|Central Perk|MacLaren's|Monk's|Café Nervosa
Dans Breaking Bad, quelle matière enseigne Walter White ?|La chimie|Les maths|La physique|L'histoire
Quel objet Frodon doit-il détruire ?|L'Anneau unique|Le Graal|L'Arche d'alliance|L'Œil d'Agamotto
Quelle famille a pour devise « L'hiver vient » ?|Les Stark|Les Lannister|Les Targaryen|Les Baratheon
Qui joue Obélix dans Astérix et Obélix : Mission Cléopâtre ?|Gérard Depardieu|Christian Clavier|Jamel Debbouze|Jean Reno
Dans Intouchables, quel acteur joue Driss ?|Omar Sy|François Cluzet|Jamel Debbouze|Gad Elmaleh
Comment s'appelle le bonhomme de neige de La Reine des neiges ?|Olaf|Sven|Kristoff|Hans
Quel super-héros porte un marteau appelé Mjöllnir ?|Thor|Hulk|Iron Man|Loki
Dans Jurassic Park, d'où vient l'ADN des dinosaures ?|D'un moustique dans l'ambre|D'un œuf congelé|D'un os géant|D'une météorite
Dans Stranger Things, quel nombre sert de prénom à l'héroïne ?|Onze|Sept|Neuf|Treize
Quelle ville est le décor de Ratatouille ?|Paris|Lyon|Rome|Nice
Quel braqueur de La Casa de Papel dirige tout de l'extérieur ?|Le Professeur|Berlin|Tokyo|Denver`,
"Musique": `
Quel groupe a chanté Bohemian Rhapsody ?|Queen|Les Beatles|ABBA|Pink Floyd
Qui était surnommé le roi de la pop ?|Michael Jackson|Prince|Elvis Presley|David Bowie
Combien de cordes a une guitare classique ?|6|4|5|8
De quelle ville venaient les Beatles ?|Liverpool|Londres|Manchester|Birmingham
Combien de touches a un piano standard ?|88|76|96|61
Qui a composé La Flûte enchantée ?|Mozart|Beethoven|Bach|Vivaldi
Qui a composé Les Quatre Saisons ?|Vivaldi|Verdi|Chopin|Ravel
Qui chante Formidable et Papaoutai ?|Stromae|Maître Gims|Soprano|Bigflo et Oli
Quel groupe masqué a sorti Get Lucky ?|Daft Punk|Justice|Air|Phoenix
Quelle chanteuse a sorti Someone Like You ?|Adele|Rihanna|Amy Winehouse|Beyoncé
De quel pays vient le groupe ABBA ?|La Suède|La Norvège|Le Danemark|Les Pays-Bas
Qui a chanté La Vie en rose ?|Édith Piaf|Dalida|Barbara|Françoise Hardy
Qui a chanté Allumer le feu ?|Johnny Hallyday|Eddy Mitchell|Jean-Jacques Goldman|Michel Sardou
À quelle famille appartient la trompette ?|Les cuivres|Les bois|Les cordes|Les percussions
De quel pays vient la K-pop ?|La Corée du Sud|Le Japon|La Chine|Le Vietnam
Quel compositeur est devenu sourd ?|Beethoven|Mozart|Schubert|Debussy
Qui a chanté Thriller ?|Michael Jackson|Stevie Wonder|Lionel Richie|James Brown
Combien de lignes compte une portée ?|5|4|6|7
Quel chanteur s'est fait connaître avec Shape of You ?|Ed Sheeran|Shawn Mendes|Sam Smith|Harry Styles
Quel est le chant national français ?|La Marseillaise|Le Chant des partisans|La Brabançonne|Le Chant du départ`,
"Sport": `
Combien de joueurs une équipe de foot a-t-elle sur le terrain ?|11|10|12|9
En quelle année la France a-t-elle gagné sa première Coupe du monde de foot ?|1998|2000|1984|2006
Combien d'anneaux compte le drapeau olympique ?|5|4|6|7
Combien de joueurs une équipe de rugby à XV aligne-t-elle ?|15|13|11|7
Dans quel sport s'est illustré Michael Jordan ?|Le basket|Le football américain|La boxe|Le tennis
De quelle couleur est le maillot du leader du Tour de France ?|Jaune|Vert|Blanc|Rouge
Quel tournoi de tennis se joue sur terre battue à Paris ?|Roland-Garros|Wimbledon|L'US Open|L'Open d'Australie
Quelle distance court-on lors d'un marathon ?|42,195 km|40 km|45,5 km|38,195 km
Dans quelle ville ont eu lieu les Jeux olympiques d'été 2024 ?|Paris|Tokyo|Los Angeles|Londres
Quel art martial Teddy Riner pratique-t-il ?|Le judo|Le karaté|Le taekwondo|La lutte
Quel pays a gagné la Coupe du monde de foot 2018 ?|La France|La Croatie|L'Allemagne|Le Brésil
Quel pays a gagné la Coupe du monde de foot 2022 ?|L'Argentine|La France|Le Maroc|La Croatie
Combien de quilles faut-il faire tomber au bowling pour un strike ?|10|9|12|8
Quel sport utilise un volant ?|Le badminton|Le squash|Le hockey|Le cricket
De quel pays vient Usain Bolt ?|La Jamaïque|Les États-Unis|Trinité-et-Tobago|Le Kenya
Combien de sets faut-il gagner pour remporter un match masculin à Roland-Garros ?|3|2|4|5
Dans quel sport dit-on « échec et mat » ?|Les échecs|L'escrime|Le billard|Le curling
Quel sport pratique Tony Parker ?|Le basket|Le handball|Le foot|Le rugby
Au foot, quel carton exclut un joueur du match ?|Le rouge|Le jaune|Le vert|Le bleu
Combien d'épreuves compte le décathlon ?|10|7|5|12`,
"Jeux vidéo": `
Quel est le métier d'origine de Mario ?|Plombier|Pizzaïolo|Mécanicien|Jardinier
Quel hérisson bleu court très vite ?|Sonic|Crash|Tails|Knuckles
Quel est le numéro 25 du Pokédex ?|Pikachu|Bulbizarre|Salamèche|Évoli
Comment s'appelle le héros de The Legend of Zelda ?|Link|Zelda|Ganon|Navi
Dans Minecraft, quel monstre vert explose ?|Le Creeper|L'Enderman|Le Zombie|Le Slime
De quel pays vient Tetris ?|L'Union soviétique|Le Japon|Les États-Unis|La Finlande
Quel studio a créé Fortnite ?|Epic Games|Valve|Ubisoft|Riot Games
Quelle carapace de Mario Kart vise le premier ?|La bleue|La rouge|La verte|La jaune
Dans Among Us, qui faut-il démasquer ?|Les imposteurs|Les zombies|Les espions|Les fantômes
Que mange Pac-Man ?|Des pastilles|Des pièces|Des étoiles|Des champignons
Quelle entreprise a créé la PlayStation ?|Sony|Nintendo|Sega|Microsoft
Quel studio français a lancé Assassin's Creed et Rayman ?|Ubisoft|Quantic Dream|Arkane|Dontnod
Quel frère de Mario s'habille en vert ?|Luigi|Wario|Toad|Yoshi
Quel jeu montre un losange vert au-dessus des personnages ?|Les Sims|Animal Crossing|SimCity|Second Life
Quelle série de jeux se passe à Los Santos dans son cinquième volet ?|Grand Theft Auto|Mafia|Saints Row|Red Dead Redemption
Combien de Pokémon au maximum peut-on avoir dans son équipe ?|6|4|8|10
Quelle archéologue est l'héroïne de Tomb Raider ?|Lara Croft|Jill Valentine|Samus Aran|Bayonetta
Dans Animal Crossing, à qui rembourse-t-on sa maison ?|Tom Nook|Kéké|Marie|Rounard
Combien de joueurs compte une équipe dans League of Legends ?|5|4|6|3
Quel est l'ennemi juré de Mario ?|Bowser|Ganondorf|Dr. Eggman|King K. Rool`,
"Cuisine": `
Quel est l'ingrédient principal du guacamole ?|L'avocat|Le concombre|Le petit pois|Le poivron
De quel pays vient la paella ?|L'Espagne|L'Italie|Le Portugal|Le Mexique
Quel fromage met-on dans une tartiflette ?|Le reblochon|Le comté|Le camembert|Le munster
Avec quoi fait-on le houmous ?|Des pois chiches|Des lentilles|Des fèves|Des haricots blancs
Quelle ville est célèbre pour sa moutarde ?|Dijon|Lyon|Nantes|Lille
Quel fruit devient un pruneau en séchant ?|La prune|Le raisin|L'abricot|La figue
Quel est l'ingrédient principal du tofu ?|Le soja|Le riz|Le blé|Le maïs
De quel pays vient la feta ?|La Grèce|L'Italie|La Turquie|La Bulgarie
Quelle épice est la plus chère du monde ?|Le safran|La vanille|La cannelle|Le poivre
Quel légume est la base de la choucroute ?|Le chou|Le navet|Le poireau|La betterave
Quelle pâte utilise-t-on pour les éclairs ?|La pâte à choux|La pâte feuilletée|La pâte brisée|La pâte sablée
Que met-on sur une pizza Margherita, avec la tomate et le basilic ?|De la mozzarella|Du jambon|Des anchois|Du chorizo
De quelle région vient la crêpe au sarrasin, appelée galette ?|La Bretagne|L'Alsace|La Provence|Le Pays basque
Quelle viande y a-t-il dans un coq au vin ?|Du coq|Du bœuf|Du canard|Du lapin
Quel plat japonais mélange riz vinaigré et poisson ?|Les sushis|Les ramen|Les gyozas|Les tempuras
Quel ingrédient fait lever le pain ?|La levure|Le sel|Le sucre|Le beurre
Quel gâteau italien contient du café et du mascarpone ?|Le tiramisu|La panna cotta|Le panettone|Le cannolo
Avec quel fruit fait-on le cidre ?|La pomme|Le raisin|La cerise|La pêche
Quel dessert flambe-t-on souvent au Grand Marnier ?|La crêpe Suzette|La tarte Tatin|Le Paris-Brest|L'île flottante
Combien d'œufs y a-t-il dans une douzaine ?|12|10|6|24`,
};
const AFFIRMATIONS = {
"Culture générale": `
V|Le jeu d'échecs compte 16 pièces par joueur.|8 pions et 8 autres pièces.
F|Un siècle dure 1 000 ans.|1 000 ans, c'est un millénaire. Un siècle dure 100 ans.
V|Le drapeau de la Suisse est carré.|Avec celui du Vatican, c'est l'un des deux drapeaux carrés.
F|Pablo Picasso a peint La Joconde.|C'est Léonard de Vinci.
V|L'auteur de Harry Potter est une femme.|J. K. Rowling.
F|Le braille se lit avec les oreilles.|Il se lit du bout des doigts.`,
"Géographie": `
F|Istanbul est la capitale de la Turquie.|C'est Ankara.
V|La Russie s'étend sur deux continents.|L'Europe et l'Asie.
V|L'Islande est une île.|Elle se trouve dans l'Atlantique Nord.
F|Le Nil se jette dans la mer Rouge.|Il se jette dans la Méditerranée.
V|La France a une frontière avec le Brésil.|En Guyane.
F|Monaco est plus petit que le Vatican.|Le Vatican est le plus petit pays du monde.`,
"Histoire": `
F|Napoléon a gagné la bataille de Waterloo.|Il l'a perdue, en 1815.
V|La tour Eiffel a été construite pour une exposition universelle.|Celle de 1889.
F|Les pyramides de Gizeh ont été construites par les Romains.|Par les Égyptiens, plus de 2 000 ans avant l'Empire romain.
V|Louis XVI a été guillotiné.|Le 21 janvier 1793.
F|La Seconde Guerre mondiale s'est terminée en 1918.|En 1945.
V|Louis XIV est devenu roi à 4 ans.|En 1643. Il a régné 72 ans.`,
"Sciences": `
V|Le son se propage plus vite dans l'eau que dans l'air.|Plus de quatre fois plus vite.
F|Le Soleil est une planète.|C'est une étoile.
V|Vénus est plus chaude que Mercure.|Son atmosphère épaisse garde la chaleur.
F|Un litre de glace pèse plus lourd qu'un litre d'eau liquide.|La glace est moins dense, c'est pour ça qu'elle flotte.
V|Le diamant est fait de carbone.|Comme la mine d'un crayon.
F|Le son voyage dans le vide de l'espace.|Il a besoin d'air, d'eau ou d'une autre matière.`,
"Animaux": `
F|Le dauphin est un poisson.|C'est un mammifère, il respire à la surface.
V|Les escargots peuvent dormir pendant des mois.|Quand il fait trop froid ou trop sec.
F|Les autruches savent voler.|Elles courent, à plus de 60 km/h.
V|Le flamant rose doit sa couleur à ce qu'il mange.|Des crevettes et des algues riches en pigments.
F|Les araignées sont des insectes.|Ce sont des arachnides, elles ont 8 pattes.
V|Chez les hippocampes, c'est le mâle qui porte les petits.|Il a une poche sur le ventre.`,
"Cinéma et séries": `
V|Dans Toy Story, Buzz l'Éclair est un ranger de l'espace.|Vers l'infini et au-delà !
F|Dark Vador dit « Luke, je suis ton père » à Han Solo.|Il parle à Luke, dans L'Empire contre-attaque.
V|Shrek est un ogre.|Il vit dans un marais.
F|Dans Le Monde de Nemo, Dory a une excellente mémoire.|Elle oublie tout.
V|Les Simpson ont la peau jaune.|Depuis leurs débuts.
F|Indiana Jones a peur des araignées, mais adore les serpents.|Il a horreur des serpents.`,
"Musique": `
F|Un violon a six cordes.|Il en a quatre.
V|Freddie Mercury était le chanteur de Queen.|Jusqu'à sa mort en 1991.
F|Daft Punk est un groupe américain.|Le duo est français.
V|Les Beatles étaient quatre.|John, Paul, George et Ringo.
F|La flûte traversière est un cuivre.|Elle fait partie des bois, même en métal.
V|Une blanche dure deux fois plus longtemps qu'une noire.|Elle vaut deux temps quand la noire en vaut un.`,
"Sport": `
V|Au basket, un tir de loin peut valoir 3 points.|Derrière la ligne à 3 points.
F|Un match de foot dure 80 minutes sans prolongation.|90 minutes. Le rugby dure 80 minutes.
V|Au judo, la ceinture noire vient après la marron.|C'est l'ordre des ceintures en France.
F|Zinédine Zidane était gardien de but.|Il était milieu de terrain.
V|Les Jeux olympiques modernes ont commencé à Athènes.|En 1896.
F|Au tennis, le premier point d'un jeu vaut 10.|Il vaut 15.`,
"Jeux vidéo": `
V|Mario est apparu pour la première fois dans Donkey Kong.|En 1981, sous le nom de Jumpman.
F|Zelda est le nom du héros en tunique verte.|Il s'appelle Link. Zelda est la princesse.
V|Dans Minecraft, on peut dormir dans un lit pour passer la nuit.|S'il n'y a pas de monstre à côté.
F|La Xbox est fabriquée par Nintendo.|Par Microsoft.
V|Pikachu est un Pokémon de type électrique.|Il évolue en Raichu.
F|Tetris se joue avec des boules de couleur.|Avec des pièces de quatre carrés.`,
"Cuisine": `
V|La tomate est un fruit, pour les botanistes.|Elle contient des graines.
F|Le wasabi vient du Mexique.|C'est une plante japonaise.
V|Le miel se conserve très longtemps.|Il contient trop peu d'eau pour les microbes.
F|Le gruyère suisse a de gros trous.|C'est l'emmental qui a de gros trous.
V|Le chocolat blanc ne contient pas de pâte de cacao.|Seulement du beurre de cacao.
F|Les frites sont faites avec du maïs.|Avec des pommes de terre.`,
};
