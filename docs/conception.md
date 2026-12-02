# Conception — 9adech ?

Ce document décrit l'architecture, le modèle de données et les endpoints de l'API.
Les diagrammes sont écrits en [Mermaid](https://mermaid.js.org/) et s'affichent directement sur GitHub.

---

## 1. Architecture générale

```mermaid
flowchart LR
    U([Navigateur]) -->|http://localhost:4200| F
    subgraph Docker Compose
        F["frontend<br/>Angular + Nginx"] -->|/api/*| A["api<br/>NestJS"]
        A -->|TypeORM| D[("db<br/>PostgreSQL")]
    end
    U -.->|http://localhost:3000/swagger| A
```

- **frontend** : application Angular compilée, servie par Nginx. Nginx transmet les appels `/api/*` au conteneur `api`.
- **api** : API REST NestJS, documentée par Swagger, qui applique les règles métier.
- **db** : base PostgreSQL ; les données sont conservées dans un volume Docker.

## 2. Cas d'utilisation

```mermaid
flowchart LR
    V((Visiteur))
    M((Membre))
    A((Admin))

    V --- UC1[Consulter les produits]
    V --- UC2[Consulter les marchés]
    V --- UC3[Voir prix moyen et tendance]
    V --- UC4[Trouver le marché le moins cher]
    V --- UC5[S'inscrire / se connecter]

    M --- UC6[Signaler un prix]
    M --- UC7[Modifier / supprimer ses relevés]
    M --- UC8[Signaler un relevé abusif]

    A --- UC9[Gérer les produits]
    A --- UC10[Gérer les marchés]
    A --- UC11[Modérer les relevés]

    M -. hérite de .-> V
    A -. hérite de .-> M
```

## 3. Modèle de données

```mermaid
erDiagram
    UTILISATEUR ||--o{ RELEVE_PRIX : "publie"
    PRODUIT     ||--o{ RELEVE_PRIX : "concerne"
    MARCHE      ||--o{ RELEVE_PRIX : "observé dans"

    PRODUIT {
        int id PK
        string nom "unique"
        enum categorie "LEGUME, FRUIT, VIANDE, POISSON, LAITIER, EPICERIE"
        enum unite "KG, PIECE, LITRE, BOTTE"
        datetime creeLe
    }
    MARCHE {
        int id PK
        string nom
        string ville
        string gouvernorat
        datetime creeLe
    }
    RELEVE_PRIX {
        int id PK
        int prixMillimes "> 0"
        date dateReleve "pas dans le futur"
        boolean signale "défaut : false"
        int produitId FK
        int marcheId FK
        int auteurId FK
        datetime creeLe
    }
    UTILISATEUR {
        int id PK
        string email "unique"
        string nomAffiche
        string motDePasseHash
        enum role "MEMBRE, ADMIN"
        datetime creeLe
    }
```

**Choix de conception :**
- Les prix sont stockés en **millimes** (entier) : `2,800 DT` → `2800`. On évite ainsi les erreurs d'arrondi des nombres décimaux. L'affichage en dinars est fait côté Angular par le pipe `dinar`.
- `RELEVE_PRIX` est l'entité centrale : elle relie un produit, un marché et un auteur à un prix observé à une date donnée.
- Supprimer un produit ou un marché supprime ses relevés (`ON DELETE CASCADE`).

## 4. Endpoints de l'API

Toutes les routes sont préfixées par `/api`. Documentation interactive : `http://localhost:3000/swagger`.

### Produits
| Méthode | Route | Accès | Description | Réponses |
|---|---|---|---|---|
| GET | `/produits?categorie=` | Public | Liste des produits (filtre optionnel) | 200 |
| GET | `/produits/:id` | Public | Détail d'un produit | 200, 404 |
| POST | `/produits` | Admin | Créer un produit | 201, 400, 401, 403, 409 |
| PATCH | `/produits/:id` | Admin | Modifier un produit | 200, 400, 401, 403, 404, 409 |
| DELETE | `/produits/:id` | Admin | Supprimer un produit | 204, 401, 403, 404 |

### Marchés
| Méthode | Route | Accès | Description | Réponses |
|---|---|---|---|---|
| GET | `/marches?ville=` | Public | Liste des marchés (filtre optionnel) | 200 |
| GET | `/marches/:id` | Public | Détail d'un marché | 200, 404 |
| POST | `/marches` | Admin | Créer un marché | 201, 400, 401, 403 |
| PATCH | `/marches/:id` | Admin | Modifier un marché | 200, 400, 401, 403, 404 |
| DELETE | `/marches/:id` | Admin | Supprimer un marché | 204, 401, 403, 404 |

### Relevés de prix
| Méthode | Route | Accès | Description | Réponses |
|---|---|---|---|---|
| GET | `/releves?produitId=&marcheId=&ville=` | Public | Liste des relevés (filtres) | 200 |
| GET | `/releves/:id` | Public | Détail d'un relevé | 200, 404 |
| POST | `/releves` | Membre | Signaler un prix | 201, 400, 401 |
| PATCH | `/releves/:id` | Auteur | Modifier son relevé | 200, 400, 401, 403, 404 |
| DELETE | `/releves/:id` | Auteur ou admin | Supprimer un relevé | 204, 401, 403, 404 |
| POST | `/releves/:id/signalement` | Membre | Signaler un relevé abusif | 204, 401, 404 |

### Statistiques
| Méthode | Route | Accès | Description | Réponses |
|---|---|---|---|---|
| GET | `/statistiques/produits/:id` | Public | Prix moyen, min, max et tendance d'un produit (filtre `?ville=`) | 200, 404 |
| GET | `/statistiques/produits/:id/moins-cher?ville=` | Public | Marché le moins cher pour ce produit | 200, 404 |

### Authentification
| Méthode | Route | Accès | Description | Réponses |
|---|---|---|---|---|
| POST | `/auth/inscription` | Public | Créer un compte membre | 201, 400, 409 |
| POST | `/auth/connexion` | Public | Obtenir un jeton JWT | 200, 401 |
| GET | `/auth/moi` | Membre | Profil de l'utilisateur connecté | 200, 401 |

**Codes de réponse utilisés :**
`200` OK · `201` créé · `204` supprimé (sans contenu) · `400` données invalides · `401` non connecté · `403` droits insuffisants · `404` introuvable · `409` conflit (doublon).

## 5. Architecture du frontend

```
src/app/
├── core/            services (HttpClient), store (Signals), guards, interceptors
├── shared/          composants réutilisables, pipes (dinar, tendance), validateurs
├── models/          interfaces TypeScript (Produit, Marche, RelevePrix…)
└── pages/           accueil, produits, marches, releves, auth, admin
```

| Route | Page | Accès |
|---|---|---|
| `/` | Accueil : prix du jour et tendances | Public |
| `/produits` | Liste des produits | Public |
| `/produits/:id` | Détail d'un produit | Public |
| `/marches` | Liste des marchés | Public |
| `/marches/:id` | Détail d'un marché | Public |
| `/releves/nouveau` | Formulaire de signalement | Membre (guard) |
| `/releves/:id/modifier` | Modification d'un relevé | Membre (guard) |
| `/connexion`, `/inscription` | Authentification | Public |
| `/admin` | Gestion des produits, marchés et relevés signalés | Admin (guard) |
| `**` | Page 404 | Public |
