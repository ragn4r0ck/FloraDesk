export async function chargerMeteo(ville) {
  const urlRecherche = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ville)}&count=1&language=fr&format=json`;
  const reponseRecherche = await fetch(urlRecherche);

  if (!reponseRecherche.ok) {
    throw new Error('Le service météo est indisponible.');
  }

  const lieux = await reponseRecherche.json();

  if (!lieux.results || lieux.results.length === 0) {
    throw new Error('Ville introuvable.');
  }

  const lieu = lieux.results[0];

  const urlMeteo = `https://api.open-meteo.com/v1/forecast?latitude=${lieu.latitude}&longitude=${lieu.longitude}&current=temperature_2m,precipitation,wind_speed_10m`;
  const reponseMeteo = await fetch(urlMeteo);

  if (!reponseMeteo.ok) {
    throw new Error('Le service météo est indisponible.');
  }

  const donnees = await reponseMeteo.json();

  return {
    nomVille: lieu.name,
    temperature: donnees.current.temperature_2m,
    pluie: donnees.current.precipitation,
    vent: donnees.current.wind_speed_10m
  };
}

export function obtenirConseil(meteo) {
  if (meteo.pluie > 0) {
    return 'Risque de pluie : réduisez l’arrosage extérieur.';
  }

  if (meteo.temperature > 30) {
    return 'Forte chaleur : surveillez l’hydratation des plantes.';
  }

  return 'Conditions modérées : vérifiez l’humidité du sol.';
}
