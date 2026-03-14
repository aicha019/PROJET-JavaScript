#  docker-compose CLI tool

Utilitaire en ligne de commande Node.js pour automatiser la gestion de fichiers `docker-compose.yml` — sans édition manuelle.

##  Description

Ce script permet de manipuler la structure d'un fichier Docker Compose directement depuis le terminal. Il gère l'initialisation, l'ajout et la suppression de services, tout en vérifiant automatiquement l'existence des images Docker sur Docker Hub avant toute modification.

##  Stack technique

| Technologie | Usage |
|-------------|-------|
| Node.js | Runtime JavaScript |
| `js-yaml` | Parsing et génération de fichiers YAML |
| `fs.promises` | Lecture / écriture de fichiers (async) |
| `fetch` | Vérification d'images via l'API Docker Hub |
| Docker `node:current-alpine3.23` | Environnement d'exécution conteneurisé |

## Installation

### Prérequis

- Docker installé sur la machine

### Installer les dépendances

```bash
docker run --rm -v $(pwd):/app -w /app node:current-alpine3.23 npm install js-yaml
```

##  Utilisation

```bash
node docker-compose-cli.js {CHEMIN_FICHIER} {ACTION} {PARAMETRES...}
```

### `init` — Initialiser un fichier

Crée un nouveau fichier `docker-compose.yml` avec la structure de base.

```bash
node docker-compose-cli.js ./docker-compose.yml init
```

**Résultat :**

```yaml
services: {}
networks: {}
volumes: {}
```

 Si le fichier existe déjà, le script s'arrête pour éviter d'écraser des données existantes.

### `add-service` — Ajouter un service

Ajoute un service au fichier après vérification de l'image sur Docker Hub.

```bash
node docker-compose-cli.js ./docker-compose.yml add-service {NOM_SERVICE} {IMAGE}
```

**Exemple :**

```bash
node docker-compose-cli.js ./docker-compose.yml add-service web nginx:latest
```

**Résultat :**

```yaml
services:
  web:
    image: nginx:latest
networks: {}
volumes: {}
```

✅ L'image est vérifiée via l'API Docker Hub avant l'ajout.  
❌ Si l'image n'existe pas (404), le service n'est pas ajouté.  
❌ Si le service existe déjà, une erreur est retournée.

### `remove-service` — Supprimer un service

Supprime un service existant du fichier.

```bash
node docker-compose-cli.js ./docker-compose.yml remove-service {NOM_SERVICE}
```

**Exemple :**

```bash
node docker-compose-cli.js ./docker-compose.yml remove-service web
```

❌ Si le service n'existe pas, une erreur descriptive est affichée.

##  Logs

Chaque modification réussie est tracée dans `docker-cli.log` :

```
[2026-03-14] FICHIER: ./docker-compose.yml | ACTION: ADD | SERVICE: web | IMAGE: nginx:latest
[2026-03-14] FICHIER: ./docker-compose.yml | ACTION: REMOVE | SERVICE: web
```

##  Structure du projet

```
.
├── docker-compose-cli.js   # Script principal
├── docker-cli.log          # Historique des modifications (généré automatiquement)
├── package.json
├── node_modules/
└── README.md
```

## Auteur

**Aicha Fofana** — Étudiante DSP DevOps @ CNAM  
[GitHub](https://github.com/aicha019)
