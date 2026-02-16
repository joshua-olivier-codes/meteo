# Meteo

Petit tableau de bord météo statique construit avec HTML, CSS et JavaScript.

## Présentation

Interface légère côté client qui utilise les API Open-Meteo pour la
géocodification et les prévisions. Affiche les conditions actuelles, les
prévisions horaires et quotidiennes, une visualisation lever/coucher du
soleil, et des détails atmosphériques basiques.

## Fonctionnalités

- Conditions actuelles (température, humidité, vent, pression, visibilité)
- Prévisions horaires (12 prochaines heures)
- Prévisions sur 7 jours
- Arc lever/coucher du soleil avec durée d'ensoleillement
- Recherche de ville avec autocomplétion (géocodage Open-Meteo)
- Bascule d'unités (Celsius / Fahrenheit)
- UI minimale et responsive, sans étape de build

## Structure du projet

- css/style.css — styles du site
- js/app.js — logique principale
- index.html — page d'entrée
- site.webmanifest — manifeste PWA avec références d'icônes
- favicon-*.png, apple-touch-icon.png, favicon.ico — icônes à la racine
- docs/README-en.md — README en anglais
- docs/README-fr.md — ce fichier
- LICENSE.txt — licence MIT

## Démarrage rapide

1. Ouvrir le dossier du projet et ouvrir index.html dans un navigateur.

Optionnel — lancer un serveur statique local (recommandé pour un comportement
correct des fetch) :

```bash
# Python 3 (fonctionne sur Windows, macOS, Linux)
python -m http.server 8000
# puis ouvrir http://localhost:8000 dans votre navigateur
```

## Configuration

- Aucune clé API requise. L'application utilise les endpoints publics Open-Meteo.
- Pour changer la langue / le format des heures, modifier les options de
  locale dans `js/app.js`.

## Développement

- Modifier `css/style.css` et `js/app.js` dans les dossiers `css/` et `js/`.
- Le projet ne dépend d'aucune librairie — modifiez les fichiers et rafraîchissez.

## Contribuer

- Forkez ou clonez le repo, ouvrez une PR avec une courte description et
  gardez les changements ciblés et documentés.

## Licence
MIT — vous pouvez adapter et réutiliser. Ajoutez une attribution si vous redistribuez.

## Contact / Prochaines étapes
Si vous souhaitez me contacter pour plus d'informations ou tout simplement me donner un retour, h'hésitez pas:

Email - olivierr.joshua@gmail.com
