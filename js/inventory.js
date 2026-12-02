import { readSavedPlants, savePlants } from './storage.js';

export async function loadPlants() {
  const savedPlants = readSavedPlants();
  if (savedPlants) return savedPlants;
  const response = await fetch('./data/plants.json');
  if (!response.ok) throw new Error('Le fichier des plantes ne peut pas être chargé.');
  return response.json();
}

export function storePlants(plants) {
  savePlants(plants);
}

export function getInventoryTotals(plants) {
  return plants.reduce((totals, plant) => {
    totals.units += Number(plant.quantity);
    totals.value += Number(plant.quantity) * Number(plant.price);
    return totals;
  }, { references: plants.length, units: 0, value: 0 });
}

export function getVisiblePlants(plants, search, category, sort) {
  const term = search.trim().toLowerCase();
  const visiblePlants = plants.filter(plant => {
    const matchesSearch = `${plant.name} ${plant.scientificName}`.toLowerCase().includes(term);
    const matchesCategory = !category || plant.category === category;
    return matchesSearch && matchesCategory;
  });

  visiblePlants.sort((first, second) => {
    if (sort.startsWith('name')) {
      const direction = sort.endsWith('desc') ? -1 : 1;
      return first.name.localeCompare(second.name, 'fr') * direction;
    }
    const property = sort.startsWith('price') ? 'price' : 'quantity';
    const direction = sort.endsWith('desc') ? -1 : 1;
    return (first[property] - second[property]) * direction;
  });
  return visiblePlants;
}

export function getInventoryTotals(plants) {
  return plants.reduce((totals, plant) => {
    totals.units += Number(plant.quantity);
    totals.value += Number(plant.quantity) * Number(plant.price);
    return totals;
  }, { references: plants.length, units: 0, value: 0 });
}

export function makePlant(form, id) {
  const name = form.elements.name.value.trim();
  const quantity = Number(form.elements.quantity.value);
  const price = Number(form.elements.price.value);
  const image = form.elements.image.value.trim();
  const errors = {
    name: /^[\p{L}][\p{L} '\-]{1,49}$/u.test(name) ? '' : 'Saisissez un nom valide.',
    categoryInput: form.elements['category-input'].value.trim() ? '' : 'Saisissez une catégorie.',
    exposure: form.elements.exposure.value.trim() ? '' : 'Saisissez une exposition.',
    quantity: Number.isInteger(quantity) && quantity >= 0 ? '' : 'Saisissez un nombre entier égal ou supérieur à zéro.',
    price: Number.isFinite(price) && price > 0 ? '' : 'Saisissez un prix supérieur à zéro.',
    image: !image || /^https?:\/\//i.test(image) ? '' : 'L’URL doit commencer par http:// ou https://.'
  };
  if (Object.values(errors).some(error => error)) return { errors };

  return { errors, plant: {
    id: id || crypto.randomUUID(),
    name,
    scientificName: form.elements.scientific.value.trim(),
    category: form.elements['category-input'].value.trim(),
    exposure: form.elements.exposure.value.trim(),
    quantity,
    price,
    image
  } };
}


