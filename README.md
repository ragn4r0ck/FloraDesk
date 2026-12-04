# FloraDesk

Application d’inventaire de pépinière en HTML et JavaScript natif.

## Fonctionnalités

- Inventaire chargé depuis `data/plants.json`
- Ajout, modification et suppression de plantes
- Validation de formulaire et alerte de stock critique
- Indicateurs de références, unités et valeur totale
- Recherche, filtre par catégorie et tri par nom, prix ou quantité
- Météo Open-Meteo et conseil d’arrosage
- Sauvegarde de l’inventaire et de la ville dans `localStorage`

## Structure

- `index.html` : page et classes Tailwind
- `js/app.js` : affichage et interactions
- `js/inventory.js` : inventaire, validation, recherche, filtres et KPIs
- `js/weather.js` : requêtes météo
- `js/storage.js` : sauvegarde locale
- `data/plants.json` : données de départ

## Lancer l’application

L’application utilise les modules JavaScript et charge un fichier JSON. Lancez le serveur inclus depuis le dossier du projet :

```bash
npm start
```

Puis ouvrez `http://localhost:8000`.

Tailwind est chargé par son Play CDN pour éviter une étape de compilation. Le Play CDN est destiné au développement ; pour une mise en production, compilez Tailwind avec son CLI.
