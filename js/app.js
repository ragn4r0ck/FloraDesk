import {
  chargerPlantes,
  enregistrerPlantes,
  calculerTotaux,
  filtrerEtTrierPlantes,
  validerPlante
} from './inventory.js';
import { chargerMeteo, obtenirConseil } from './weather.js';
import { lireVille, sauvegarderVille } from './storage.js';

const listePlantes = document.querySelector('#plant-list');
const formulaire = document.querySelector('#plant-form');
const panneauFormulaire = document.querySelector('#form-panel');
const champRecherche = document.querySelector('#search');
const filtreCategorie = document.querySelector('#category');
const choixTri = document.querySelector('#sort');
const messageVide = document.querySelector('#empty');
const messageErreur = document.querySelector('#load-error');
const chargement = document.querySelector('#loading');
const boutonPrecedent = document.querySelector('#previous-page');
const boutonSuivant = document.querySelector('#next-page');
const numeroPage = document.querySelector('#page-number');

const plantesParPage = 8;
let plantes = [];
let pageActuelle = 1;

function afficherPlantes() {
  const plantesFiltrees = filtrerEtTrierPlantes(
    plantes,
    champRecherche.value,
    filtreCategorie.value,
    choixTri.value
  );
  const nombrePages = Math.max(
    1,
    Math.ceil(plantesFiltrees.length / plantesParPage)
  );

  if (pageActuelle > nombrePages) {
    pageActuelle = nombrePages;
  }

  const debut = (pageActuelle - 1) * plantesParPage;
  const plantesPage = plantesFiltrees.slice(debut, debut + plantesParPage);

  afficherCategories();
  afficherCartes(plantesPage);
  afficherPagination(nombrePages);
  afficherTotaux();
  document.querySelector('#result-count').textContent = `${plantesFiltrees.length} plante(s)`;
  messageVide.classList.toggle('hidden', plantesFiltrees.length > 0);
}

function afficherCategories() {
  const categorieChoisie = filtreCategorie.value;
  const categories = [];

  plantes.forEach(plante => {
    if (!categories.includes(plante.category)) {
      categories.push(plante.category);
    }
  });

  filtreCategorie.innerHTML = '<option value="">Toutes</option>';
  categories.forEach(categorie => {
    filtreCategorie.add(new Option(categorie, categorie));
  });
  filtreCategorie.value = categorieChoisie;
}

function afficherCartes(plantesPage) {
  listePlantes.innerHTML = '';

  plantesPage.forEach(plante => {
    listePlantes.innerHTML += creerCarte(plante);
  });
}

function afficherPagination(nombrePages) {
  numeroPage.textContent = `Page ${pageActuelle} sur ${nombrePages}`;
  boutonPrecedent.disabled = pageActuelle === 1;
  boutonSuivant.disabled = pageActuelle === nombrePages;
}

function afficherTotaux() {
  const totaux = calculerTotaux(plantes);

  document.querySelector('#reference-count').textContent = totaux.references;
  document.querySelector('#unit-count').textContent = totaux.quantiteTotale;
  document.querySelector('#stock-value').textContent = `${totaux.valeurTotale} DH`;
}

function creerCarte(plante) {
  let badge = '';

  if (plante.quantity <= 5) {
    badge = '<span class="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">Stock critique</span>';
  }

  return `
    <article class="flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white">
      <img class="h-44 w-full object-cover" src="${plante.image}" alt="${plante.name}" onerror="this.hidden=true">
      <div class="flex flex-1 flex-col p-4">
        <h3 class="font-semibold">${plante.name}</h3>
        <p class="text-sm italic text-stone-500">${plante.scientificName}</p>
        ${badge}
        <p class="mt-3 text-sm">Stock ${plante.quantity} · ${plante.price} DH</p>
        <p class="mt-1 text-sm text-stone-500">${plante.category} · ${plante.exposure}</p>
        <div class="mt-auto flex justify-end gap-2 pt-4">
          <button class="rounded border px-3 py-1" data-edit="${plante.id}">Modifier</button>
          <button class="rounded border px-3 py-1 text-red-700" data-delete="${plante.id}">Supprimer</button>
        </div>
      </div>
    </article>
  `;
}

function ouvrirFormulaire(plante) {
  formulaire.reset();
  document.querySelector('#form-message').textContent = '';

  if (plante) {
    document.querySelector('#plant-id').value = plante.id;
    document.querySelector('#form-title').textContent = 'Modifier une plante';
    formulaire.elements.name.value = plante.name;
    formulaire.elements.scientific.value = plante.scientificName;
    formulaire.elements['category-input'].value = plante.category;
    formulaire.elements.exposure.value = plante.exposure;
    formulaire.elements.quantity.value = plante.quantity;
    formulaire.elements.price.value = plante.price;
    formulaire.elements.image.value = plante.image || '';
  } else {
    document.querySelector('#plant-id').value = '';
    document.querySelector('#form-title').textContent = 'Ajouter une plante';
  }

  panneauFormulaire.classList.remove('hidden');
  document.querySelector('#name').focus();
}

function fermerFormulaire() {
  panneauFormulaire.classList.add('hidden');
}

function reinitialiserPage() {
  pageActuelle = 1;
  afficherPlantes();
}

async function demarrer() {
  try {
    plantes = await chargerPlantes();
    afficherPlantes();
  } catch (erreur) {
    messageErreur.textContent = erreur.message;
  } finally {
    chargement.classList.add('hidden');
  }
}

document.querySelector('#add-button').addEventListener('click', () => {
  ouvrirFormulaire();
});

document.querySelector('#cancel-button').addEventListener('click', fermerFormulaire);
document.querySelector('#dismiss-button').addEventListener('click', fermerFormulaire);
champRecherche.addEventListener('input', reinitialiserPage);
filtreCategorie.addEventListener('change', reinitialiserPage);
choixTri.addEventListener('change', reinitialiserPage);

boutonPrecedent.addEventListener('click', () => {
  pageActuelle--;
  afficherPlantes();
});

boutonSuivant.addEventListener('click', () => {
  pageActuelle++;
  afficherPlantes();
});

listePlantes.addEventListener('click', evenement => {
  const idModification = evenement.target.dataset.edit;
  const idSuppression = evenement.target.dataset.delete;

  if (idModification) {
    const plante = plantes.find(plante => plante.id == idModification);
    ouvrirFormulaire(plante);
  }

  if (idSuppression && confirm('Supprimer cette plante ?')) {
    plantes = plantes.filter(plante => plante.id != idSuppression);
    enregistrerPlantes(plantes);
    afficherPlantes();
  }
});

formulaire.addEventListener('submit', evenement => {
  evenement.preventDefault();

  const id = document.querySelector('#plant-id').value;
  const resultat = validerPlante(formulaire, id);
  document.querySelector('#form-message').textContent = resultat.erreur || '';

  if (resultat.erreur) {
    return;
  }

  if (id) {
    plantes = plantes.map(plante => {
      if (plante.id == id) {
        return resultat.plante;
      }

      return plante;
    });
  } else {
    plantes.push(resultat.plante);
  }

  enregistrerPlantes(plantes);
  afficherPlantes();
  fermerFormulaire();
});

document.querySelector('#city').value = lireVille();

document.querySelector('#weather-form').addEventListener('submit', async evenement => {
  evenement.preventDefault();

  const ville = document.querySelector('#city').value;
  const sortie = document.querySelector('#weather-result');

  try {
    sortie.textContent = 'Chargement…';
    const meteo = await chargerMeteo(ville);
    sortie.textContent = `${meteo.nomVille} · ${meteo.temperature} °C · Vent ${meteo.vent} km/h · Pluie ${meteo.pluie} mm`;
    document.querySelector('#weather-advice').textContent = obtenirConseil(meteo);
    sauvegarderVille(ville);
  } catch (erreur) {
    sortie.textContent = erreur.message;
  }
});

demarrer();
