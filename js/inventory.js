import { lirePlantes, sauvegarderPlantes } from './storage.js';

export async function chargerPlantes() {
  try {
    const sauvegarde = lirePlantes();

    if (Array.isArray(sauvegarde)) {
      return normaliserPlantes(sauvegarde);
    }
  } catch (erreur) {
    localStorage.removeItem('floradesk-plants');
  }

  const reponse = await fetch('./data/plants.json');

  if (!reponse.ok) {
    throw new Error(`Chargement du fichier JSON impossible (${reponse.status}).`);
  }

  const plantes = await reponse.json();

  if (!Array.isArray(plantes)) {
    throw new Error('Le fichier JSON ne contient pas une liste de plantes.');
  }

  return normaliserPlantes(plantes);
}

function normaliserPlantes(plantes) {
  return plantes.map(plante => {
    if (!plante.exposure) {
      plante.exposure = plante.exposition || '';
    }

    return plante;
  });
}

export function enregistrerPlantes(plantes) {
  sauvegarderPlantes(plantes);
}

export function calculerTotaux(plantes) {
  let quantiteTotale = 0;
  let valeurTotale = 0;

  plantes.forEach(plante => {
    quantiteTotale += Number(plante.quantity);
    valeurTotale += Number(plante.quantity) * Number(plante.price);
  });

  return {
    references: plantes.length,
    quantiteTotale,
    valeurTotale
  };
}

export function filtrerEtTrierPlantes(plantes, recherche, categorie, tri) {
  const motRecherche = recherche.trim().toLowerCase();
  const visibles = plantes.filter(plante => {
    const noms = `${plante.name} ${plante.scientificName}`.toLowerCase();
    const correspondRecherche = noms.includes(motRecherche);
    const correspondCategorie = !categorie || plante.category === categorie;

    return correspondRecherche && correspondCategorie;
  });

  visibles.sort((premierePlante, secondePlante) => {
    if (tri === 'name-asc') {
      return premierePlante.name.localeCompare(secondePlante.name, 'fr');
    }

    if (tri === 'name-desc') {
      return secondePlante.name.localeCompare(premierePlante.name, 'fr');
    }

    if (tri === 'price-asc') {
      return premierePlante.price - secondePlante.price;
    }

    if (tri === 'price-desc') {
      return secondePlante.price - premierePlante.price;
    }

    if (tri === 'quantity-asc') {
      return premierePlante.quantity - secondePlante.quantity;
    }

    return secondePlante.quantity - premierePlante.quantity;
  });

  return visibles;
}

export function validerPlante(formulaire, id) {
  const nom = formulaire.elements.name.value.trim();
  const categorie = formulaire.elements['category-input'].value.trim();
  const exposition = formulaire.elements.exposure.value.trim();
  const quantite = formulaire.elements.quantity.value;
  const prix = formulaire.elements.price.value;
  const image = formulaire.elements.image.value.trim();

  if (nom.length < 2) {
    return { erreur: 'Saisissez un nom valide.' };
  }

  if (!categorie) {
    return { erreur: 'Saisissez une catégorie.' };
  }

  if (!exposition) {
    return { erreur: 'Saisissez une exposition.' };
  }

  if (!/^\d+$/.test(quantite)) {
    return { erreur: 'Saisissez une quantité entière.' };
  }

  if (!/^\d+(\.\d{1,2})?$/.test(prix) || Number(prix) <= 0) {
    return { erreur: 'Saisissez un prix supérieur à zéro.' };
  }

  if (image && !image.startsWith('http')) {
    return { erreur: 'L’adresse de l’image doit commencer par http.' };
  }

  return {
    plante: {
      id: id || Date.now(),
      name: nom,
      scientificName: formulaire.elements.scientific.value.trim(),
      category: categorie,
      exposure: exposition,
      quantity: Number(quantite),
      price: Number(prix),
      image
    }
  };
}
