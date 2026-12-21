# Grille de codage

Un outil pour coder à la main des articles scientifiques en PDF selon votre propre grille, justifier chaque oui par un passage du texte, puis comparer les codages entre personnes ou avec une IA. Tout se passe dans le navigateur. Les PDF et les codages sont gardés dans le navigateur (IndexedDB) et ne sont envoyés sur aucun serveur.

En ligne : [guillaumetschupp.com/outils/grille-de-codage](https://guillaumetschupp.com/outils/grille-de-codage)

## Les fichiers

- `app.html` contient tout l’outil : l’interface, les styles et le script.
- `pdf.min.mjs` et `pdf.worker.min.mjs` sont pdf.js 6.5.438, de Mozilla, sous licence Apache 2.0 (voir `LICENSE-pdfjs.txt`). Ils affichent les PDF et permettent de sélectionner leur texte.

## L’essayer chez vous

Le script est un module JavaScript. Ouvrir `app.html` par un double-clic ne suffit donc pas : servez le dossier avec un petit serveur web qui envoie les fichiers `.mjs` comme du JavaScript, par exemple `npx serve` dans ce dossier, puis ouvrez `app.html` à l’adresse qu’il indique.

Sur le site, les polices et l’icône viennent de `/polices/` et `/medias/`. Chez vous, sans ces fichiers, le navigateur prend ses polices habituelles.

## Les formats

- **Grille** (JSON) : `{ titre, criteres: [{ id, nom, regle: "tous" | "un", note, elements: [{ id, court, regle, ou, depend }] }], sections: [...], cas: [{ titre, texte }] }`. Un élément dont `depend` vaut l’identifiant d’un autre élément devient non quand celui-ci est non.
- **Sauvegarde** (JSON, `type: "grille-de-codage/codages"`) : la grille, le nom de la personne et, pour chaque article, son code, son titre, le nom de son fichier PDF, les réponses par élément (`r`, `page`, `extrait`, `pourquoi`, `sections`, `hes`), les passages surlignés, le consensus et les codages de l’IA.
- **Tableau** (CSV, séparateur point-virgule) : une ligne par article et par élément.

Les articles se reconnaissent d’une sauvegarde à l’autre par le nom de leur fichier PDF, puis par leur code.

## D’où vient cet outil

Cette version reprend un outil construit pour une revue de littérature menée à deux. Elle ne contient ni la grille, ni les articles, ni les données de ce projet. La grille chargée au départ est un exemple à remplacer par la vôtre.

## Licence

Le code de l’outil est publié sous licence MIT (voir `LICENSE` à la racine du dépôt). pdf.js garde sa licence Apache 2.0. Fourni tel quel, sans support et sans garantie.

<sub>Guillaume Tschupp · Co-créé avec Claude Opus 5.5</sub>
