import { getInventoryTotals, getVisiblePlants, loadPlants, makePlant, storePlants } from './inventory.js';
import { getWateringAdvice, getWeather } from './weather.js';
import { readSavedCity, saveCity } from './storage.js';

const elements = {
  list: document.querySelector('#plant-list'),
  loading: document.querySelector('#loading'),
  loadError: document.querySelector('#load-error'),
  empty: document.querySelector('#empty'),
  form: document.querySelector('#plant-form'),
  formPanel: document.querySelector('#form-panel'),
  search: document.querySelector('#search'),
  category: document.querySelector('#category'),
  sort: document.querySelector('#sort')
};
let plants = [];
const money = amount => `${new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(amount)} DH`;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

document.querySelector('#today').textContent = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
document.querySelector('#city').value = readSavedCity();

function render() {
  const visiblePlants = getVisiblePlants(plants, elements.search.value, elements.category.value, elements.sort.value);
  const categories = [...new Set(plants.map(plant => plant.category))].sort((a, b) => a.localeCompare(b, 'fr'));
  const selectedCategory = elements.category.value;
  elements.category.innerHTML = '<option value="">Toutes les catégories</option>' + categories.map(category => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join('');
  elements.category.value = selectedCategory;
  elements.list.innerHTML = visiblePlants.map(createPlantCard).join('');
  elements.empty.classList.toggle('hidden', visiblePlants.length > 0);
  document.querySelector('#result-count').textContent = `${visiblePlants.length} plante${visiblePlants.length > 1 ? 's' : ''}`;
  const totals = getInventoryTotals(plants);
  document.querySelector('#reference-count').textContent = totals.references;
  document.querySelector('#unit-count').textContent = totals.units;
  document.querySelector('#stock-value').textContent = money(totals.value);
}

function createPlantCard(plant) {
  const image = plant.image ? `<img class="h-44 w-full bg-stone-100 object-cover" src="${escapeHtml(plant.image)}" alt="${escapeHtml(plant.name)}" loading="lazy" onerror="this.hidden=true">` : '';
  const badge = plant.quantity <= 5 ? '<span class="rounded bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">Stock critique</span>' : '';
  return `<article class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-stone-200 bg-white"><div class="relative">${image}${badge ? `<span class="absolute right-3 top-3">${badge}</span>` : ''}</div><div class="flex flex-1 flex-col p-4"><div><h3 class="font-semibold text-stone-800">${escapeHtml(plant.name)}</h3><p class="mt-1 text-sm italic text-stone-500">${escapeHtml(plant.scientificName)}</p></div><div class="mt-4 flex justify-between border-t border-stone-100 pt-3 text-sm"><span class="text-stone-500">Stock <strong class="text-stone-800">${plant.quantity}</strong></span><span class="font-medium text-stone-800">${money(plant.price)} / unité</span></div><p class="mt-2 text-sm text-stone-500">${escapeHtml(plant.category)} · ${escapeHtml(plant.exposure)}</p><div class="mt-auto flex justify-end gap-2 pt-4"><button class="rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50" type="button" data-edit="${escapeHtml(plant.id)}">Modifier</button><button class="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50" type="button" data-delete="${escapeHtml(plant.id)}">Supprimer</button></div></div></article>`;
}

function openForm(plant = null) {
  elements.form.reset();
  clearErrors();
  document.querySelector('#plant-id').value = plant?.id || '';
  document.querySelector('#form-title').textContent = plant ? 'Modifier une plante' : 'Ajouter une plante';
  if (plant) {
    elements.form.elements.name.value = plant.name;
    elements.form.elements.scientific.value = plant.scientificName || '';
    elements.form.elements['category-input'].value = plant.category;
    elements.form.elements.exposure.value = plant.exposure || '';
    elements.form.elements.quantity.value = plant.quantity;
    elements.form.elements.price.value = plant.price;
    elements.form.elements.image.value = plant.image || '';
  }
  elements.formPanel.classList.remove('hidden');
  document.querySelector('#name').focus();
}

function clearErrors() {
  document.querySelectorAll('.field-error').forEach(field => { field.textContent = ''; });
  document.querySelector('#form-message').textContent = '';
}

function displayErrors(errors) {
  clearErrors();
  Object.entries(errors).forEach(([name, message]) => {
    if (!message) return;
    const fieldName = name === 'categoryInput' ? 'category' : name;
    const field = document.querySelector(`#${fieldName}-error`);
    if (field) field.textContent = message;
  });
}

async function start() {
  try {
    plants = await loadPlants();
    render();
  } catch (error) {
    elements.loadError.textContent = `${error.message} Lancez un serveur local pour ouvrir l’application.`;
  } finally {
    elements.loading.classList.add('hidden');
  }
}

document.querySelector('#add-button').addEventListener('click', () => openForm());
document.querySelector('#cancel-button').addEventListener('click', () => elements.formPanel.classList.add('hidden'));
document.querySelector('#dismiss-button').addEventListener('click', () => elements.formPanel.classList.add('hidden'));
[ elements.search, elements.category, elements.sort ].forEach(control => control.addEventListener(control === elements.search ? 'input' : 'change', render));

elements.list.addEventListener('click', event => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) openForm(plants.find(plant => String(plant.id) === editId));
  if (deleteId && confirm('Supprimer cette plante de l’inventaire ?')) {
    plants = plants.filter(plant => String(plant.id) !== deleteId);
    storePlants(plants);
    render();
  }
});

elements.form.addEventListener('submit', event => {
  event.preventDefault();
  const id = document.querySelector('#plant-id').value;
  const result = makePlant(elements.form, id);
  displayErrors(result.errors);
  if (!result.plant) return;
  plants = id ? plants.map(plant => String(plant.id) === id ? result.plant : plant) : [...plants, result.plant];
  storePlants(plants);
  render();
  elements.formPanel.classList.add('hidden');
});

document.querySelector('#weather-form').addEventListener('submit', async event => {
  event.preventDefault();
  const city = document.querySelector('#city').value;
  const result = document.querySelector('#weather-result');
  const advice = document.querySelector('#weather-advice');
  const errorMessage = document.querySelector('#weather-error');
  const button = document.querySelector('#weather-button');
  button.disabled = true;
  button.textContent = 'Chargement…';
  result.textContent = 'Chargement de la météo…';
  advice.textContent = '';
  errorMessage.textContent = '';
  try {
    const weather = await getWeather(city);
    result.textContent = `${weather.city} · ${weather.temperature_2m} °C · Vent ${weather.wind_speed_10m} km/h · Pluie ${weather.precipitation} mm`;
    advice.textContent = getWateringAdvice(weather);
    saveCity(city);
  } catch (error) {
    result.textContent = '';
    errorMessage.textContent = error.message || 'Erreur réseau. Vérifiez votre connexion.';
  } finally {
    button.disabled = false;
    button.textContent = 'Voir la météo';
  }
});

start();




