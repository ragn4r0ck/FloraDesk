export async function getWeather(city) {
  const placeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`;
  const placeResponse = await fetch(placeUrl);
  if (!placeResponse.ok) throw new Error('Le service météo est indisponible.');
  const placeData = await placeResponse.json();
  if (!placeData.results || placeData.results.length === 0) throw new Error('Ville introuvable.');

  const place = placeData.results[0];
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,precipitation,wind_speed_10m`;
  const weatherResponse = await fetch(weatherUrl);
  if (!weatherResponse.ok) throw new Error('Le service météo est indisponible.');
  const data = await weatherResponse.json();
  return { city: place.name, ...data.current };
}

export function getWateringAdvice(weather) {
  if (weather.precipitation > 0) return 'Risque de pluie : réduisez l’arrosage extérieur.';
  if (weather.temperature_2m > 30) return 'Forte chaleur : surveillez l’hydratation des plantes.';
  return 'Conditions modérées : vérifiez l’humidité du sol.';
}
