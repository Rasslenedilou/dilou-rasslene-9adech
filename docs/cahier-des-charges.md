# Cahier des charges — 9adech ? (قداش)

| | |
|---|---|
| **Projet** | 9adech ? — suivi collaboratif des prix des marchés tunisiens |
| **Module** | Développement Angular — ICE4 |
| **Auteur** | Rasslene Dilou |
| **Version** | 1.0 — décembre 2026 |

---

## 1. Contexte

En Tunisie, la hausse des prix des produits alimentaires est une préoccupation quotidienne. Pourtant, il est difficile de savoir si un prix est « normal » :

- les prix varient fortement d'un marché à l'autre et d'une ville à l'autre ;
- aucune source simple ne permet de comparer les prix observés sur le terrain ;
- l'information circule surtout de bouche à oreille ou sur les réseaux sociaux, sans historique.

## 2. Problématique

> Comment permettre à un citoyen de savoir, en quelques secondes, combien coûte un produit dans les marchés autour de lui et si le prix qu'on lui propose est raisonnable ?

## 3. Objectifs

1. **Collecter** les prix observés par les citoyens (approche participative, comme Waze pour la circulation).
2. **Comparer** les prix d'un même produit entre marchés et entre villes.
3. **Suivre l'évolution** des prix dans le temps (hausse, baisse).
4. **Garantir la fiabilité** des données grâce à la validation et à la modération.

## 4. Acteurs

| Acteur | Description |
|---|---|
| **Visiteur** | Personne non connectée. Consulte les prix, les marchés et les statistiques. |
| **Membre** | Utilisateur inscrit et connecté. Peut en plus signaler des prix et gérer ses propres relevés. |
| **Administrateur** | Gère le référentiel (produits, marchés) et modère les relevés signalés comme abusifs. |

## 5. Besoins fonctionnels

### 5.1 Consultation (visiteur)
- **BF1** — Consulter la liste des produits, filtrable par catégorie (légumes, fruits, viandes…).
- **BF2** — Consulter le détail d'un produit : prix moyen, prix minimum et maximum, prix par marché.
- **BF3** — Consulter la liste des marchés, filtrable par ville.
- **BF4** — Consulter les relevés récents d'un marché.
- **BF5** — Voir la tendance d'un produit (évolution par rapport à la semaine précédente).
- **BF6** — Trouver le marché le moins cher pour un produit dans une ville.

### 5.2 Contribution (membre)
- **BF7** — S'inscrire et se connecter.
- **BF8** — Signaler un prix observé : produit, marché, prix, date.
- **BF9** — Modifier ou supprimer ses propres relevés.
- **BF10** — Signaler un relevé qui semble faux.

### 5.3 Administration (administrateur)
- **BF11** — Créer, modifier et supprimer des produits.
- **BF12** — Créer, modifier et supprimer des marchés.
- **BF13** — Consulter et supprimer les relevés signalés.

## 6. User stories principales

| # | En tant que… | je veux… | afin de… |
|---|---|---|---|
| US1 | visiteur | voir le prix moyen des tomates à Sfax | savoir si le prix proposé est correct |
| US2 | visiteur | voir le marché le moins cher de ma ville | faire mes courses au meilleur prix |
| US3 | visiteur | voir si le prix d'un produit augmente | anticiper mes achats |
| US4 | membre | signaler le prix que je viens de voir | aider les autres citoyens |
| US5 | membre | corriger un prix que j'ai mal saisi | garder des données justes |
| US6 | administrateur | ajouter un nouveau marché | élargir la couverture de l'application |
| US7 | administrateur | supprimer un relevé abusif | préserver la fiabilité des données |

## 7. Règles métier

- **RM1** — Les prix sont stockés en **millimes** (entiers) pour éviter les erreurs d'arrondi : `2,800 DT` = `2800`.
- **RM2** — Un prix doit être strictement positif.
- **RM3** — Un prix est jugé **non plausible** s'il dépasse 3 fois (ou est inférieur au tiers de) la moyenne récente du produit ; il est alors refusé.
- **RM4** — La date d'un relevé ne peut pas être dans le futur.
- **RM5** — Un membre ne peut modifier ou supprimer que ses propres relevés.
- **RM6** — Seul un administrateur peut gérer les produits et les marchés.

## 8. Besoins non fonctionnels

| Catégorie | Exigence |
|---|---|
| **Ergonomie** | Interface simple, utilisable sur téléphone (responsive) |
| **Performance** | Affichage d'une liste en moins de 2 secondes |
| **Sécurité** | Mots de passe hachés, authentification par jeton JWT, aucun secret dans le dépôt |
| **Documentation** | API entièrement documentée avec Swagger UI |
| **Déploiement** | Lancement complet avec `docker compose up --build` |
| **Qualité** | Tests unitaires sur les services et les composants |

## 9. Contraintes techniques (imposées par le module)

- Frontend **Angular** : composants, directives, pipe personnalisé, services, routage, formulaires réactifs avec validateur personnalisé, HttpClient, Signals, tests.
- API **REST** documentée avec **OpenAPI / Swagger UI**, au moins 2 entités avec CRUD complet.
- Conteneurisation **Docker** (frontend, API, base de données).
- Gestion de projet sur **GitHub** : Kanban, Issues, branches et Pull Requests.

## 10. Hors périmètre

- Application mobile native.
- Géolocalisation automatique de l'utilisateur.
- Import automatique de prix depuis des sources officielles.

## 11. Planning prévisionnel

| Phase | Échéance |
|---|---|
| Cahier des charges, maquettes, conception | 9 décembre 2026 |
| API (produits, marchés, relevés, authentification) | 28 décembre 2026 |
| Frontend (services, pages, formulaires, pipes, guards) | 11 janvier 2027 |
| Tests et conteneurisation | 15 janvier 2027 |
| Documentation, rapport, soutenance | 24 janvier 2027 |

Le suivi détaillé est disponible dans le Kanban GitHub « Suivi du projet - 9adech ».
