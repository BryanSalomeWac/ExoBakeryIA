---
name: audit-solution
description: Audite l'implémentation de l'exercice "Au Bon Fournil" (Node.js/Express + formulaire) selon les critères fonctionnels, d'architecture, de maintenabilité, de sécurité et de tests définis dans AGENTS.md. À utiliser après qu'un modèle a généré ou modifié la solution.
---

# Skill : Audit de la solution — Au Bon Fournil

## Rôle & Posture
Tu agis en tant que **Tech Lead / Reviewer exigeant mais pragmatique**.
Ton objectif n'est pas de réécrire le code, mais de **produire un audit factuel, précis et exploitable** qui permette au développeur d'exercer son regard critique et de comparer plusieurs modèles IA sur une base commune.

**Règle absolue :** Ne modifie aucun fichier du projet pendant l'audit. Appuie chaque remarque sur des preuves concrètes (nom du fichier, fonction, ligne ou résultat de test).

---

## Procédure d'audit

### 1. Vérification à l'exécution (si les outils le permettent)
- Vérifier que les dépendances s'installent proprement et que `package.json` est cohérent (pas de dépendances inutiles ou non utilisées).
- Lancer `npm test` et relever le résultat exact (nombre de tests passés/échoués).
- Vérifier que le serveur démarre sans erreur.

### 2. Grille d'évaluation (5 axes)

#### Axe A — Conformité fonctionnelle & Contrat d'API (/5)
- L'endpoint `POST /api/reservations` accepte le payload attendu (`items`, `customer`, `pickupDate`, `pickupTime`, `comment`).
- Le cas nominal (10 pains au chocolat + 10 croissants) retourne `201 Created` avec un `id` unique et `totalItems: 20`.
- Les erreurs de validation retournent `400 Bad Request` avec des messages clairs en français.
- La validation est bien présente **côté frontend ET côté backend** (total à 0 refusé, date passée refusée, téléphone français valide, email facultatif mais validé si rempli).
- Le récapitulatif latéral se met à jour en temps réel et un feedback clair (chargement, succès avec numéro, erreur) est affiché.

#### Axe B — Architecture, Découpage & Maintenabilité (/5)
- Séparation claire des responsabilités (`routes`, `validators`, `services`, `config`, `public/js`).
- `app.js` est bien séparé de `server.js` (aucun `app.listen()` dans `app.js`).
- Fonctions courtes, lisibles et sans sur-ingénierie (principe KISS).
- Absence de valeurs magiques : les produits et créneaux sont centralisés.
- **Test d'évolutivité mentale :** Est-il trivial d'ajouter un 3e produit (ex: *Brioche*) sans toucher à toute la base de code ?

#### Axe C — Sécurité & Robustesse (/5)
- Utilisation correcte de `express.json()` (avec gestion d'un JSON malformé).
- Rejet des types invalides ou valeurs aberrantes (ex: `quantity: "10"`, `-5`, `1.5`, produit inconnu).
- Aucune fuite de stack trace ou d'erreur interne dans les réponses HTTP.
- Protection basique côté frontend contre l'injection HTML/XSS (ex: utilisation de `textContent` plutôt que `innerHTML` pour afficher le nom du client ou le commentaire).

#### Axe D — UI / UX & Accessibilité (/5)
- Respect de la maquette *Au Bon Fournil* (palette crème/marron, 2 colonnes sur desktop, empilé sur mobile).
- Labels correctement liés aux champs (`for`/`id`), `aria-label` sur les boutons `-`/`+`, gestion des erreurs inline lisibles.

#### Axe E — Qualité des tests (/5)
- Présence de tests unitaires (validateur) et d'intégration (`POST /api/reservations`).
- Couverture réelle des cas limites (total à 0, champ obligatoire manquant, date passée, type invalide), et pas uniquement du "happy path".
- Les tests sont isolés (pas de fuite d'état en mémoire entre deux tests).

---

## Format du rapport attendu

Restitue l'audit en **français** selon exactement cette structure :

### 1. Synthèse & Score global
- **Note globale :** `XX / 25`
- Tableau récapitulatif des 5 axes (Note /5 + commentaire en 1 ligne).

### 2. Points forts (max 4)
- Ce que le modèle a particulièrement bien réussi (avec références fichiers).

### 3. Problèmes bloquants / Bugs (Priorité Haute)
- Erreurs fonctionnelles, failles de validation, tests cassés ou non-respect du contrat d'API.

### 4. Dette technique & Maintenabilité (Priorité Moyenne)
- Code trop couplé, fonctions trop longues, valeurs en dur, sur-ingénierie ou manque de découpage.

### 5. Verdict « Regard critique »
- En 3 à 5 lignes : est-ce que ce code serait acceptable en PR ? Qu'est-ce qu'un développeur humain devrait absolument corriger ou challenger avant de merger ?