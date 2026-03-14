const fs = require('fs').promises;
const yaml = require('js-yaml');

const args = process.argv.slice(2);


if (args.length < 2) {
  console.log("Erreur : Usage: node docker-compose-cli.js {CHEMIN_FICHIER} {ACTION} {PARAMETRES...}");
  process.exit(1);
}

const cheminFichier = args[0];
const action = args[1];

if (!cheminFichier.endsWith('.yml') && !cheminFichier.endsWith('.yaml')) {
  console.log("Erreur : Le fichier doit avoir l'extension .yml ou .yaml");
  process.exit(1);
}

console.log(`Fichier : ${cheminFichier}`);
console.log(`Action : ${action}`);

async function main() {
  try {
    
    // ========== ACTION INIT ==========
    if (action === 'init') {
      try {
        await fs.access(cheminFichier);
        console.log(`Erreur : Le fichier ${cheminFichier} existe déjà.`);
        process.exit(1);
      } catch (error) {
      }
      const structure = {
        services: {},
        networks: {},
        volumes: {}
      };
      const yamlContent = yaml.dump(structure);
      await fs.writeFile(cheminFichier, yamlContent);
      
      console.log(` Fichier ${cheminFichier} initialisé avec succès !`);
    }
    
    // ========== ACTION ADD-SERVICE ==========
    else if (action === 'add-service') {
      if (args.length < 4) {
        console.log(" Erreur : Usage: add-service {NOM_SERVICE} {IMAGE}");
        process.exit(1);
      }
      const nomService = args[2];
      const image = args[3];
      
      let imageName, imageTag;
      if (image.includes(':')) {
        const parts = image.split(':');
        imageName = parts[0];
        imageTag = parts[1];
      } else {
        imageName = image;
        imageTag = 'latest';
      }
      
      console.log(` Vérification de l'image ${imageName}:${imageTag} sur Docker Hub...`);
      const url = `https://hub.docker.com/v2/repositories/library/${imageName}/tags/${imageTag}`;
      const response = await fetch(url);
      
      if (response.status === 404) {
        console.log(` Erreur : L'image ${imageName}:${imageTag} n'existe pas sur Docker Hub.`);
        process.exit(1);
      }
      
      console.log(` Image ${imageName}:${imageTag} trouvée !`);
      let config;
      try {
        const contenu = await fs.readFile(cheminFichier, 'utf-8');
        config = yaml.load(contenu);
      } catch (error) {
        console.log(`  Le fichier n'existe pas, initialisation...`);
        config = {
          services: {},
          networks: {},
          volumes: {}
        };
      }
      
      if (config.services[nomService]) {
        console.log(` Erreur : Le service "${nomService}" existe déjà.`);
        process.exit(1);
      }
      config.services[nomService] = {
        image: image
      };
      const yamlContent = yaml.dump(config);
      await fs.writeFile(cheminFichier, yamlContent);
      
      console.log(` Service "${nomService}" ajouté avec succès !`);
      
      const date = new Date().toISOString().split('T')[0];
      const log = `[${date}] FICHIER: ${cheminFichier} | ACTION: ADD | SERVICE: ${nomService} | IMAGE: ${image}\n`;
      await fs.appendFile('docker-cli.log', log);
    }
    
    // ========== ACTION REMOVE-SERVICE ==========
    else if (action === 'remove-service') {
      if (args.length < 3) {
        console.log(" Erreur : Usage: remove-service {NOM_SERVICE}");
        process.exit(1);
      }
      
      const nomService = args[2];
      let config;
      try {
        const contenu = await fs.readFile(cheminFichier, 'utf-8');
        config = yaml.load(contenu);
      } catch (error) {
        console.log(`  Le fichier n'existe pas, initialisation...`);
        config = {
          services: {},
          networks: {},
          volumes: {}
        };
      }
      if (!config.services[nomService]) {
        console.log(` Erreur : Le service "${nomService}" n'existe pas.`);
        process.exit(1);
      }

      delete config.services[nomService];

      const yamlContent = yaml.dump(config);
      await fs.writeFile(cheminFichier, yamlContent);
      
      console.log(` Service "${nomService}" supprimé avec succès !`);
      
      const date = new Date().toISOString().split('T')[0];
      const log = `[${date}] FICHIER: ${cheminFichier} | ACTION: REMOVE | SERVICE: ${nomService}\n`;
      await fs.appendFile('docker-cli.log', log);
    }
    
    // ========== ACTION INCONNUE ==========
    else {
      console.log(` Erreur : Action "${action}" non reconnue.`);
      console.log("Actions disponibles : init, add-service, remove-service");
      process.exit(1);
    }
    
  } catch (error) {
    console.log(` Erreur : ${error.message}`);
    process.exit(1);
  }
}

main();
