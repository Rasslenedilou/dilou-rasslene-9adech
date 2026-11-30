# 9adech ? (قداش)

> Plateforme collaborative de suivi et de comparaison des prix des produits dans les marchés tunisiens.

Avec l'inflation, une question revient sans cesse : *« c'est normal que les tomates soient à 2,800 DT ici ? »*.
**9adech ?** permet aux citoyens de signaler les prix qu'ils observent au marché, puis de comparer les prix moyens par ville, de suivre leur évolution et de trouver les marchés les moins chers.

Projet individuel du module **Développement Angular (ICE4)** — Rasslene Dilou.

---

## Fonctionnalités prévues

- Consultation des prix par produit et par marché (visiteur)
- Signalement d'un prix observé (membre connecté)
- Prix moyen par ville, tendance (hausse ou baisse) et marché le moins cher
- Modération des signalements abusifs (administrateur)

## Stack technique

| Couche | Technologie |
|---|---|
| Frontend | Angular 22 (composants standalone, Signals, formulaires réactifs), servi par Nginx |
| API REST | NestJS 12 (TypeScript), documentée avec OpenAPI / Swagger UI |
| Base de données | PostgreSQL 17 (via TypeORM) |
| Conteneurisation | Docker, Docker Compose |

## Entités principales

- **Produit** : nom, catégorie (légume, fruit, viande…), unité (kg, pièce, litre)
- **Marché** : nom, ville, gouvernorat
- **Relevé de prix** : produit + marché + prix (en millimes) + date + auteur

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (avec Docker Compose v2)
- Git

## Lancement

```bash
git clone <url-du-depot>
cd dilou-rasslene-9adech
cp .env.example .env      # puis adapter les valeurs si besoin
docker compose up --build
```

## URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| API REST | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/swagger |

## Développement sans Docker

```bash
# API (nécessite un PostgreSQL local et un fichier backend/.env)
cd backend && npm install && npm run start:dev

# Frontend (les appels /api sont redirigés vers http://localhost:3000)
cd frontend && npm install && npm start
```

## Tests

```bash
cd backend && npm test
cd frontend && npm test
```

## Capture de Swagger UI

_À ajouter dans `docs/` une fois les endpoints implémentés._

## Structure du dépôt

```
dilou-rasslene-9adech/
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/       Angular + Dockerfile (build Node puis Nginx)
├── backend/        API NestJS + Dockerfile
├── docs/           Documentation, captures, maquettes
├── rapport/        Rapport (PDF)
└── presentation/   Support de soutenance
```

## Organisation Git

- Une branche par fonctionnalité (`feature/produits-api`, `feature/liste-prix`…)
- Intégration via Pull Request vers `main`
- Suivi des tâches dans le Kanban GitHub Projects « Suivi du projet - 9adech »

## Sources externes

- Squelettes générés avec [Angular CLI](https://angular.dev/tools/cli) et [Nest CLI](https://docs.nestjs.com/cli/overview)
- Documentation [NestJS OpenAPI](https://docs.nestjs.com/openapi/introduction)
- Assistance IA : Claude (Anthropic), utilisée pour l'initialisation du projet ; le code est relu et expliqué par l'auteur
