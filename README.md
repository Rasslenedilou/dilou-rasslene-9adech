<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-sombre.png">
    <img src="docs/logo/logo-clair.png" alt="Logo 9adech ? (قداش)" width="420">
  </picture>
</p>

# 9adech ? (قداش) 🍅

[![CI](https://github.com/Rasslenedilou/dilou-rasslene-9adech/actions/workflows/ci.yml/badge.svg)](https://github.com/Rasslenedilou/dilou-rasslene-9adech/actions/workflows/ci.yml)

> Plateforme collaborative de suivi et de comparaison des prix des produits dans les marchés tunisiens.

Avec l'inflation, une question revient sans cesse : *« c'est normal que les tomates soient à 2,800 DT ici ? »*.
**9adech ?** (« combien ? » en tunisien) permet aux citoyens de **signaler les prix** qu'ils observent au marché,
puis de **comparer** les prix moyens par ville, de **suivre leur évolution** et de **trouver le marché le moins cher**.

Projet individuel du module **Développement Angular (ICE4)** — **Rasslene Dilou**.

![Page d'accueil](docs/captures/accueil.png)

---

## Sommaire
- [Fonctionnalités](#fonctionnalités)
- [Lancement rapide](#lancement-rapide)
- [URL d'accès et comptes](#url-daccès-et-comptes)
- [Captures d'écran](#captures-décran)
- [Architecture](#architecture)
- [Principes Angular mis en œuvre](#principes-angular-mis-en-œuvre)
- [API REST et Swagger](#api-rest-et-swagger)
- [Tests et intégration continue](#tests-et-intégration-continue)
- [Développement sans Docker](#développement-sans-docker)
- [Organisation du projet](#organisation-du-projet)
- [Sources externes](#sources-externes)

---

## Fonctionnalités

| Acteur | Ce qu'il peut faire |
|---|---|
| **Visiteur** | Explorer la **carte interactive de la Tunisie** (prix moyen par ville et par marché d'un produit, marchés les moins chers en général), consulter les prix moyens de la semaine, filtrer par ville, catégorie ou nom, voir les plus fortes hausses et baisses, consulter le détail d'un produit (moyenne, min, max, tendance, courbe, prix par marché, marché le moins cher) et les marchés |
| **Membre** | Tout ce que fait le visiteur, plus : signaler un prix, modifier ou supprimer ses relevés, signaler un relevé suspect |
| **Administrateur** | Tout ce que fait le membre, plus : gérer les produits et les marchés (CRUD), modérer les relevés signalés |

**Règles métier :**
- Les prix sont stockés en **millimes** (2,800 DT = `2800`) pour éviter les erreurs d'arrondi.
- Un prix est **refusé s'il s'écarte de plus de ×3** de la moyenne des 30 derniers jours. Cette règle est vérifiée côté Angular (validateur personnalisé) et côté API.
- Une date de relevé ne peut pas être dans le futur.
- Seul l'auteur d'un relevé (ou un administrateur) peut le modifier ou le supprimer.
- Un relevé signalé est exclu des statistiques jusqu'à sa modération.

---

## Lancement rapide

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) avec Docker Compose v2
- Git

### Commandes

```bash
git clone https://github.com/Rasslenedilou/dilou-rasslene-9adech.git
cd dilou-rasslene-9adech
docker compose up --build
```

C'est tout. Au premier démarrage, la base est remplie automatiquement avec des **données de démonstration** : 17 produits, 8 marchés dans 6 villes et environ 1 350 relevés sur 30 jours.

> **Optionnel :** pour changer les mots de passe, les ports ou le secret JWT, copiez le modèle puis modifiez-le :
> `cp .env.example .env` (Linux / macOS) ou `copy .env.example .env` (Windows).
> Sans fichier `.env`, des valeurs de développement par défaut sont utilisées.

Pour tout arrêter : `docker compose down` (ajoutez `-v` pour effacer aussi la base).

---

## URL d'accès et comptes

| Service | URL |
|---|---|
| Application Angular | **http://localhost:4200** |
| API REST | http://localhost:3000/api |
| Swagger UI | **http://localhost:3000/swagger** (aussi accessible via http://localhost:4200/swagger) |
| Spécification OpenAPI (JSON) | http://localhost:3000/swagger-json |

| Compte | E-mail | Mot de passe |
|---|---|---|
| Membre de démonstration | `membre@9adech.tn` | `Membre123!` |
| Administrateur | `admin@9adech.tn` | valeur de `ADMIN_PASSWORD` (par défaut `change-moi`) |

---

## Captures d'écran

### Carte interactive des prix
![Carte des prix](docs/captures/carte.png)

| Détail d'un produit | Version mobile |
|---|---|
| ![Détail produit](docs/captures/produit.png) | ![Mobile](docs/captures/mobile.png) |

### Swagger UI
![Swagger UI](docs/captures/swagger.png)

---

## Architecture

```mermaid
flowchart LR
    U([Navigateur]) -->|:4200| F
    subgraph Docker Compose
        F["frontend<br/>Angular 22 + Nginx"] -->|/api/*| A["api<br/>NestJS 12"]
        A -->|TypeORM| D[("db<br/>PostgreSQL 17")]
    end
    U -.->|:3000/swagger| A
```

| Couche | Technologie | Rôle |
|---|---|---|
| Frontend | Angular 22 (composants standalone, Signals, formulaires réactifs) | Interface, servie par **Nginx**, qui redirige aussi `/api` vers l'API |
| API | NestJS 12 (TypeScript), class-validator, JWT, bcrypt | Règles métier, sécurité, documentation OpenAPI |
| Base de données | PostgreSQL 17 via TypeORM | Stockage des produits, marchés, relevés et utilisateurs |
| Conteneurs | Docker, Docker Compose | Lancement en une commande |

**Conteneurisation :**
- `frontend/Dockerfile` : build **multi-étapes**, avec `node:24-alpine` pour compiler Angular puis `nginx:1.27-alpine` pour servir les fichiers statiques.
- `backend/Dockerfile` : build multi-étapes (compilation TypeScript, puis image d'exécution avec les seules dépendances de production).
- `docker-compose.yml` : 3 services. L'API attend que PostgreSQL soit prêt (`healthcheck`), et les données sont conservées dans un volume.
- `.dockerignore` (racine, frontend, backend) et `.env.example` : aucun secret n'est commité.

Conception détaillée (cas d'utilisation, modèle de données, endpoints) : [`docs/conception.md`](docs/conception.md).
Cahier des charges : [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md).

---

## Principes Angular mis en œuvre

| Principe exigé | Où le trouver |
|---|---|
| **Composants réutilisables, `@Input` / `@Output`** | [`PrixCardComponent`](frontend/src/app/shared/components/prix-card.component.ts) (`@Input apercu`, `@Output selectionner`), [`RelevesTableComponent`](frontend/src/app/shared/components/releves-table.component.ts) (6 `@Input`, 4 `@Output`), [`CourbePrixComponent`](frontend/src/app/shared/components/courbe-prix.component.ts), [`CarteTunisieComponent`](frontend/src/app/shared/components/carte-tunisie/carte-tunisie.component.ts) (`@Input villes`, `@Output villeChoisie`) |
| **Directives de contrôle** | `@if`, `@for` / `@empty`, `@switch` dans tous les templates (ex. [`admin.component.html`](frontend/src/app/pages/admin/admin.component.html)) |
| **Pipes personnalisés** | [`pipes.ts`](frontend/src/app/shared/pipes/pipes.ts) : `dinar` (2800 → `2,800 DT/kg`), `tendance` (`↑ +4,2 %`), `categorie`, `unite` |
| **Services et injection de dépendances** | [`api.services.ts`](frontend/src/app/core/services/api.services.ts) : `ProduitService`, `MarcheService`, `ReleveService`, `StatistiquesService` ; [`auth.service.ts`](frontend/src/app/core/services/auth.service.ts) ; injection avec `inject()` |
| **Routage et paramètres de route** | [`app.routes.ts`](frontend/src/app/app.routes.ts) : `/produits/:id`, `/marches/:id`, `/releves/:id/modifier`, paramètres de requête `?ville=`, `?retour=` ; `withComponentInputBinding()` ; chargement à la demande |
| **Formulaires réactifs et validateur personnalisé** | [`releve-form`](frontend/src/app/pages/releve-form/releve-form.component.ts), [`inscription`](frontend/src/app/pages/inscription/inscription.component.ts), [`admin`](frontend/src/app/pages/admin/admin.component.ts) ; validateurs personnalisés dans [`validators.ts`](frontend/src/app/shared/validators/validators.ts) : `prixPlausibleValidator`, `dateNonFutureValidator`, `motsDePasseIdentiquesValidator` |
| **HttpClient, CRUD complet** | Produits, marchés et relevés : `GET`, `POST`, `PATCH`, `DELETE` |
| **Gestion d'état avec Signals** | [`prix.store.ts`](frontend/src/app/core/store/prix.store.ts) (`signal`, `computed`), session dans `AuthService`, `rxResource` dans les pages |
| **Tests unitaires** | Services (`HttpTestingController`), composants, pipes, validateurs, guards, interceptors : voir [Tests](#tests-et-intégration-continue) |
| **Bonus : guards** | [`guards.ts`](frontend/src/app/core/guards/guards.ts) : `authGuard` (avec `?retour=`), `adminGuard`, `inviteGuard` |
| **Bonus : interceptors** | [`interceptors.ts`](frontend/src/app/core/interceptors/interceptors.ts) : `authInterceptor` (jeton JWT), `erreurInterceptor` (messages centralisés, déconnexion sur 401) |

---

## API REST et Swagger

25 endpoints, tous documentés dans Swagger : description, paramètres, corps de requête, codes de réponse et schémas.
Les routes protégées affichent un cadenas. Le bouton **Authorize** accepte le jeton renvoyé par `/api/auth/connexion`.

| Ressource | Endpoints | Accès |
|---|---|---|
| Produits | `GET /api/produits?categorie=`, `GET /api/produits/:id`, `POST`, `PATCH /:id`, `DELETE /:id` | lecture publique, écriture admin |
| Marchés | `GET /api/marches?ville=`, `GET /api/marches/villes`, `GET /api/marches/:id`, `POST`, `PATCH /:id`, `DELETE /:id` | lecture publique, écriture admin |
| Relevés de prix | `GET /api/releves?produitId=&marcheId=&ville=&signale=&mesReleves=`, `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id`, `POST /:id/signalement`, `DELETE /:id/signalement` | lecture publique, écriture membre (auteur), modération admin |
| Statistiques | `GET /api/statistiques/apercu?ville=`, `GET /api/statistiques/produits/:id?ville=`, `GET /api/statistiques/carte?produitId=` | public |
| Authentification | `POST /api/auth/inscription`, `POST /api/auth/connexion`, `GET /api/auth/moi` | public / membre |

Codes de réponse utilisés : `200`, `201`, `204`, `400` (validation, prix non plausible, date future), `401`, `403`, `404`, `409` (doublon).

---

## Tests et intégration continue

```bash
cd backend  && npm test               # 34 tests : services, calculs statistiques, authentification
cd frontend && npx ng test --watch=false   # 40 tests : services HTTP, composants, pipes, validateurs, guards, interceptors
```

Le workflow GitHub Actions [`ci.yml`](.github/workflows/ci.yml) s'exécute à chaque push et à chaque Pull Request :
1. build et tests de l'API ;
2. build et tests du frontend ;
3. **`docker compose up --build`**, puis vérification que l'application, l'API, Swagger et les données de démonstration répondent.

---

## Développement sans Docker

```bash
# API : nécessite un PostgreSQL local ; variables DB_*, JWT_SECRET… dans backend/.env
cd backend && npm install && npm run start:dev

# Frontend : les appels /api et /swagger sont redirigés vers http://localhost:3000 (proxy.conf.json)
cd frontend && npm install && npm start
```

---

## Organisation du projet

```
dilou-rasslene-9adech/
├── README.md
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci.yml   Intégration continue
├── frontend/                  Angular + Dockerfile (Node → Nginx) + nginx.conf
│   └── src/app/
│       ├── core/              services, store (Signals), guards, interceptors
│       ├── shared/            composants réutilisables, pipes, validateurs
│       ├── models/            interfaces TypeScript
│       └── pages/             accueil, produit, marchés, formulaire, auth, admin, 404
├── backend/                   API NestJS + Dockerfile
│   └── src/                   produits, marches, releves (+ statistiques), auth, utilisateurs, seed
├── docs/                      cahier des charges, conception, captures
├── rapport/                   rapport (PDF)
└── presentation/              support de soutenance
```

**Gestion de projet :**
- Kanban GitHub Projects « [Suivi du projet - 9adech](https://github.com/users/Rasslenedilou/projects/1) » (Backlog, À faire, En cours, En revue, Terminé), avec une Issue par tâche (responsable, description, date limite).
- Une branche par fonctionnalité (`feature/api-produits`, `feature/front-pages`…), intégrée par Pull Request qui ferme l'Issue correspondante.

---

## Sources externes

- Squelettes générés avec [Angular CLI](https://angular.dev/tools/cli) et [Nest CLI](https://docs.nestjs.com/cli/overview)
- Documentation officielle : [Angular](https://angular.dev), [NestJS](https://docs.nestjs.com) (dont [OpenAPI](https://docs.nestjs.com/openapi/introduction) et [authentification](https://docs.nestjs.com/security/authentication)), [TypeORM](https://typeorm.io)
- Carte : [Leaflet](https://leafletjs.com) et fond de carte [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributeurs OpenStreetMap)
- Bibliothèques : `@nestjs/swagger`, `@nestjs/typeorm`, `@nestjs/jwt`, `bcryptjs`, `class-validator`, `pg`
- Les prix des données de démonstration sont des ordres de grandeur fictifs, générés automatiquement
- **Assistance IA** : Claude (Anthropic) a été utilisé pour accélérer l'écriture du code et de la documentation ; l'ensemble du code a été relu, testé et peut être expliqué par l'auteur

---

## Livrables

- Rapport : [`rapport/rapport.pdf`](rapport/rapport.pdf) (source modifiable : `rapport/rapport.html`)
- Support de soutenance : [`presentation/presentation.pdf`](presentation/presentation.pdf) (source : `presentation/presentation.html`)
