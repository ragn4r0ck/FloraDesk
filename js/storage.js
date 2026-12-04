export function lirePlantes() {
  const texte = localStorage.getItem('floradesk-plants');
  return texte ? JSON.parse(texte) : null;
}

export function sauvegarderPlantes(plantes) {
  localStorage.setItem('floradesk-plants', JSON.stringify(plantes));
}

export function lireVille() {
  return localStorage.getItem('floradesk-city') || 'Rabat';
}

export function sauvegarderVille(ville) {
  localStorage.setItem('floradesk-city', ville);
}
