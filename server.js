const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 8000;
const dossier = __dirname;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
};

const serveur = http.createServer((requete, reponse) => {
  let adresse = requete.url === '/' ? '/index.html' : requete.url;
  let fichier = path.join(dossier, adresse);
  let extension = path.extname(fichier);

  fs.readFile(fichier, (erreur, contenu) => {
    if (erreur) {
      reponse.writeHead(404);
      reponse.end('Fichier introuvable');
      return;
    }
    reponse.writeHead(200, { 'Content-Type': types[extension] || 'text/plain' });
    reponse.end(contenu);
  });
});

serveur.listen(port, () => {
  console.log(`FloraDesk est disponible sur http://localhost:${port}`);
});
