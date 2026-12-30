# Boussole Métiers · Swipe

Contient aussi la Boussole complète (test, métiers, aides, CV, plan) dans `boussole.html`, reliée à l’'appli swipe.

Découvrir des métiers en faisant glisser des cartes : droite = j'aime, gauche = je passe, ★ = à revoir. 195 métiers, filtres par secteur et niveau, profil RIASEC indicatif. Page unique sans serveur ; les choix restent dans le navigateur.

## Mettre à jour
1. Modifier `metiers.json` (ajouter un objet dans `M`, champs décrits dans `build.py` de l'ancien dossier : id, nom, sect, ri, n, nl, niv, rec, desc, acces, sal, fiche, bmo, neu, at) ou `template.html` (design et logique).
2. `python3 build.py` régénère `index.html` (swipe) et `boussole.html` (Boussole complète) à partir du même `metiers.json` : un métier ajouté apparaît dans les deux. Le workflow le fait aussi automatiquement. `boussole.tpl.html` = modèle de la Boussole. `atouts.js` = tri par compétences et personnalité, commun aux deux (codes `at` de chaque métier, libellés dans `T`).
3. Commit + push sur `main` : GitHub Pages republie.

## Publier (une fois)
Réglages du dépôt → Pages → Source : **GitHub Actions**. (Pages gratuit : dépôt public.)

## Données
Faits lus sur Onisep (salaire de départ brut mensuel, formations) et l'enquête BMO 2026 de France Travail ; jamais inventés. Les métiers « Nouveau » (44 puis 100) ont été lus sur Onisep le 13/12/2026, voir `sources/`.
