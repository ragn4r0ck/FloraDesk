export function readSavedPlants() {
  const savedPlants = localStorage.getItem('floradesk-plants');
  return savedPlants ? JSON.parse(savedPlants) : null;
}

export function savePlants(plants) {
  localStorage.setItem('floradesk-plants', JSON.stringify(plants));
}

export function readSavedCity() {
  return localStorage.getItem('floradesk-city') || 'Rabat';
}

export function saveCity(city) {
  localStorage.setItem('floradesk-city', city);
}
