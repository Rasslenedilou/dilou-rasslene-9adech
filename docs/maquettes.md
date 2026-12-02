# Maquettes — 9adech ?

Maquettes basse fidélité (wireframes) réalisées avant le développement, pour fixer le contenu et l'enchaînement des écrans.
Le rendu final est visible dans [`captures/`](captures/).

## Parcours principal

```mermaid
flowchart LR
    A[Accueil] -->|clic sur une carte| P[Détail produit]
    P -->|nom d'un marché| M[Détail marché]
    A -->|+ Signaler un prix| G{Connecté ?}
    P -->|+ Signaler un prix| G
    G -->|non| C[Connexion] -->|retour automatique| F
    G -->|oui| F[Formulaire de relevé]
    F -->|prix envoyé| P
    C -.-> I[Inscription]
    H[Mes relevés] -->|Modifier| F
    AD[Administration] -.->|admin uniquement| AD
```

## 1. Accueil

```
┌──────────────────────────────────────────────────────────────┐
│ 🍅 9adech ?                  Prix  Marchés  Connexion [S'inscrire] │
├──────────────────────────────────────────────────────────────┤
│  قداش ؟                                                       │
│  Combien ça coûte vraiment au marché ?                        │
│  [+ Signaler un prix]   1 359 relevés ces 30 derniers jours   │
├──────────────────────────────────────────────────────────────┤
│  Ville [Toute la Tunisie ▾]     Produit [🔍 Tomate…        ]  │
│  (Tout) (🥬 Légumes) (🍊 Fruits) (🥩 Viandes) (🐟 …)          │
│  ┌ 📈 Plus fortes hausses ┐  ┌ 📉 Plus fortes baisses ┐       │
│  │ Dattes      ↑ +5,3 %   │  │ Sardines    ↓ −2,1 %   │       │
│  └────────────────────────┘  └────────────────────────┘       │
│  Prix moyens cette semaine                                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │🥬 Légumes│ │🍊 Fruits │ │🫒 Épicer.│ │🥬 Légumes│          │
│  │Tomate    │ │Banane    │ │Huile     │ │Oignon    │  ← PrixCard│
│  │2,150 DT/kg│ │6,221 DT/kg│ │16,958 DT/L│ │1,361 DT/kg│  (@Input / │
│  │↑ +0,2 %  │ │↓ −2 %    │ │↑ +3,7 %  │ │↑ +1,8 %  │   @Output) │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
└──────────────────────────────────────────────────────────────┘
```

## 2. Détail d'un produit — `/produits/:id?ville=`

```
┌──────────────────────────────────────────────────────────────┐
│ ← Tous les prix                                               │
│ 🫒 Épicerie · prix pour le litre                               │
│ Huile d'olive                               [+ Signaler un prix]│
│ Ville [Toute la Tunisie ▾]                                     │
│ ┌ Prix moyen ──┐ ┌ Moins cher ┐ ┌ Plus cher ┐ ┌ Relevés ┐      │
│ │16,338 DT/L   │ │ 14,040 DT  │ │ 19,540 DT │ │   82    │      │
│ │↑ +3,7 % 7 j  │ └────────────┘ └───────────┘ └─────────┘      │
│ └──────────────┘                                               │
│ 💡 Le moins cher : Marché de Nabeul, en moyenne 14,988 DT      │
│ ┌ Évolution du prix ─────┐ ┌ Prix par marché ───────────────┐  │
│ │   /\    /\  /\         │ │ Nabeul [moins cher]  14,988 DT │  │
│ │__/  \__/  \/  \__●     │ │ Sfax                 15,026 DT │  │
│ └────────────────────────┘ └────────────────────────────────┘  │
│ Derniers relevés  (date · marché · prix · par · [⚑ Signaler]) │
└──────────────────────────────────────────────────────────────┘
```

## 3. Signaler un prix — `/releves/nouveau` (membre connecté)

```
┌──────────────────────────────────────┐
│ Signaler un prix                      │
│ Produit  [Tomate                 ▾]   │
│ Marché   [Tunis › Bab El Fella   ▾]   │  ← regroupés par ville
│ Prix (DT, le kilo) [ 15      ]  Date [02/12/2026] │
│ ⚠ Ce prix semble anormal : il devrait │  ← validateur personnalisé
│   être entre 0,716 DT et 6,447 DT.     │    prixPlausible
│ 💡 Prix moyen récent : 2,149 DT        │
│ [Partager ce prix]  [Annuler]          │
└──────────────────────────────────────┘
```

## 4. Connexion / Inscription

```
┌───────────────────────────┐   ┌───────────────────────────┐
│ Connexion                 │   │ Créer un compte           │
│ E-mail      [          ]  │   │ Nom affiché [          ]  │
│ Mot de passe[          ]  │   │ E-mail      [          ]  │
│ [Se connecter]            │   │ Mot de passe[          ]  │
│ Pas de compte ? Inscrivez-│   │ Confirmation[          ]  │
│ vous                      │   │ ⚠ mots de passe différents│
└───────────────────────────┘   │ [Créer mon compte]        │
                                └───────────────────────────┘
```

## 5. Administration — `/admin` (administrateur)

```
┌──────────────────────────────────────────────────────────────┐
│ Administration                                                │
│ [Produits (17)]  Marchés (8)   Signalés (2)                   │
│ Nom [Fenouil   ]  Catégorie [🥬 Légumes ▾]  Unité [kilo ▾] [Ajouter] │
│ ─────────────────────────────────────────────────────────────│
│ Banane    🍊 Fruits    le kilo            [Modifier][Supprimer]│
│ Courgette 🥬 Légumes   le kilo            [Modifier][Supprimer]│
│ …                                                             │
└──────────────────────────────────────────────────────────────┘
```

## Version mobile

Sur téléphone, la navigation passe dans un menu « burger », les cartes s'empilent sur une colonne et les tableaux défilent horizontalement (voir [`captures/mobile.png`](captures/mobile.png)).
