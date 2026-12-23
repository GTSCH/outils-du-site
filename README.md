# Outils du site

Le code des petits outils web publiés sur mon site, [guillaumetschupp.com](https://guillaumetschupp.com). Je les ai construits avec Claude sur mon temps libre, pour apprendre, pour mes cours et pour voir ce que l’on peut fabriquer soi-même. Ce sont des prototypes et des essais qui ne sont validés par aucune institution. Le code est fourni tel quel, sans support et sans garantie.

Ce dépôt est une copie des fichiers tels qu’ils étaient en ligne le 21 décembre 2026, et le 23 décembre pour le jeu Tout en 0 et 1. Les outils plus grands, comme L’Établi, Main levée ou la bibliothèque de recherche, sont dans le dépôt [outils-maison](https://github.com/GTSCH/outils-maison). [Glisse](https://github.com/GTSCH/glisse), [Totem](https://github.com/GTSCH/totem), la [groovebox](https://github.com/GTSCH/groovebox) et le [studio vidéo](https://github.com/GTSCH/studio-video) ont chacun leur dépôt.

## Les outils

| Dossier | Outil | Présentation |
|---|---|---|
| `ardoise/` | **Ardoise de classe** : un tableau de classe avec minuteur, tirage au sort, lignes d’écriture, dessin et une vingtaine d’autres fonctions | [page](https://guillaumetschupp.com/outils/ardoise) |
| `fabrique-exercices/` | **Fabrique d’exercices** : des générateurs d’exercices de maths et de français, de la 3H au secondaire II, en PDF avec corrigé, à projeter ou à faire en ligne | [page](https://guillaumetschupp.com/outils/fabrique-exercices) |
| `coupe-blancs/` | **Coupe-blancs** : enlever les silences d’une vidéo et exporter un MP4, sans que la vidéo quitte l’ordinateur | [page](https://guillaumetschupp.com/outils/coupe-blancs) |
| `chambre-noire/` | **Chambre noire** : un développeur de fichiers RAW consacré au noir et blanc | [page](https://guillaumetschupp.com/outils/chambre-noire) |
| `oracles-compares/` | **Oracles comparés** : quatorze systèmes ésotériques appliqués aux mêmes naissances, pour observer leurs contradictions et l’effet Barnum | [page](https://guillaumetschupp.com/outils/oracles-compares) |
| `atlas-ingerences/` | **Atlas des ingérences** : une carte animée des campagnes de désinformation et d’ingérence étrangère visant l’Europe depuis 2010, avec leurs sources | [page](https://guillaumetschupp.com/outils/atlas-ingerences) |
| `comment-j-apprends/` | **Comment j’apprends** : un questionnaire court tiré du MSLQ, avec un profil immédiat et les résultats anonymes du groupe | [page](https://guillaumetschupp.com/outils/comment-j-apprends) |
| `simulateurs-programmation/` | **Trois simulateurs pour débuter en programmation** : Bee-Bot et Blue-Bot, Thymio en VPL, et un entraînement avant Scratch | [page](https://guillaumetschupp.com/outils/simulateurs-programmation) |
| `tout-en-0-et-1/` | **Tout en 0 et 1** : un jeu en dix étapes, lu à voix haute, pour comprendre le codage binaire avec une lampe (`jeu.html`), et la première version en seize missions, en français et en allemand (`app.html`) | [page](https://guillaumetschupp.com/outils/tout-en-0-et-1) |
| `repere-lecture/` | **Repère lecture** : un test d’environ 15 minutes qui cherche des indices de dyslexie chez l’adulte francophone, sans poser de diagnostic | [page](https://guillaumetschupp.com/outils/repere-lecture) |
| `vitesse-lecture/` | **Vitesse de lecture** : un test indicatif de lecture silencieuse en mots par minute | [page](https://guillaumetschupp.com/outils/vitesse-lecture) |
| `grille-de-codage/` | **Grille de codage** : coder à la main des articles en PDF selon sa propre grille, justifier chaque oui par un passage, puis comparer les codages entre personnes ou avec une IA | [page](https://guillaumetschupp.com/outils/grille-de-codage) |

## Faire tourner un outil

Presque tout se passe dans le navigateur, sans serveur. Chaque outil tient dans un fichier HTML (`app.html`, ou un fichier par simulateur), parfois accompagné de quelques scripts. Les fichiers attendent d’être servis aux mêmes adresses que sur le site (`/outils/<dossier>/…`). Pour les essayer chez vous, servez le dossier avec un petit serveur web et adaptez les chemins qui commencent par `/outils/`.

Comment j’apprends fait exception. Les sessions et les réponses du groupe sont enregistrées par le code du site (un Worker Cloudflare), qui ne figure pas ici : ce dépôt n’en contient que l’interface. Le mode « Faire le questionnaire pour moi » fonctionne sans serveur.

## Ce qui ne se trouve pas ici

- La plupart des bibliothèques reprises d’autres projets, qui gardent leur propre licence : Mediabunny, Astronomy Engine, qrcode-generator, html2canvas et jsPDF. Sur le site, elles sont servies depuis `/outils/<dossier>/` ou `/outils/communs/` ; récupérez-les à leur source. D3 et topojson-client (licence ISC) sont inclus dans `atlas-ingerences/`, et pdf.js (licence Apache 2.0) dans `grille-de-codage/`.
- Les polices (Atkinson Hyperlegible, Andika, Lexend, Archivo, Martian Mono, IBM Plex, Newsreader), sous licence SIL OFL.
- Les captures d’écran, les photos d’exemple et le dossier PDF sur le biorythme.
- Les fichiers sources des images et des voix du jeu Tout en 0 et 1. Les versions servies par le site sont incluses dans `tout-en-0-et-1/`.
- Aucune donnée, aucun mot de passe, aucun jeton ni aucune clé.

## Licence

Le code est publié sous licence MIT (voir `LICENSE`). Les bibliothèques et les polices citées plus haut gardent leur propre licence. Les images (`jeu-*.webp`) et les voix (`voix-*.json`) du jeu Tout en 0 et 1, générées avec Recraft et ElevenLabs, ne sont pas couvertes par la licence MIT.

<sub>Guillaume Tschupp · Co-créé avec Claude Opus 5.5 et 5.6</sub>
