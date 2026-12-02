---
description: "Tâches d'implémentation du calendrier hebdomadaire des retraits"
---

# Tasks: Calendrier hebdomadaire des retraits

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contrat](contracts/weekly-reservations.md) et [quickstart.md](quickstart.md).

**Tests**: Les scénarios de la spécification et la constitution imposent des tests ciblés ; écrire les tests de chaque phase avant l'implémentation correspondante.

**Format**: `[ID] [P?] [Story?] Description` ; `[P]` indique une tâche sans dépendance inachevée avec les autres tâches parallèles mentionnées.

## Phase 1: Setup

**Purpose**: Vérifier l'environnement existant sans ajouter de dépendance ni modifier le projet.

- [X] T001 Vérifier Node.js 20+, les dépendances existantes et la base de tests avec `npm test` depuis `package.json` ; signaler toute panne préexistante.

---

## Phase 2: Foundational

**Purpose**: Fournir la référence temporelle locale commune aux deux parcours.

- [X] T002 Écrire dans `tests/calendarDates.test.js` des tests `node:test` pour le calcul des semaines locales : lundi/dimanche, changement de mois ou d'année, changement d'heure, année 9999 et instant du prochain lundi ; les exécuter et constater leur échec avant T003.
- [X] T003 Implémenter les calculs de date civile locale et d'instants dans `src/services/calendarDates.js`, sans additionner des durées fixes de 24 heures ; appliquer les définitions de [data-model.md](data-model.md) pour `Semaine de retrait.weekStart`, `Semaine de retrait.weekEnd`, `Semaine de retrait.currentWeekStart`, `Semaine de retrait.serverTime` et `Semaine de retrait.nextWeekChangeAt`, y compris les dates calculées en notation ISO étendue.

**Checkpoint**: Les calculs de semaine sont testables indépendamment, sans changement du formulaire ni du stockage.

---

## Phase 3: User Story 1 - Consulter les retraits de la semaine (Priority: P1) 🎯 MVP

**Goal**: Afficher les sept jours de la semaine courante avec les réservations et les seuls détails nécessaires, sans authentification ni action de gestion.

**Independent Test**: Créer des réservations dans la semaine courante, dont deux au même horaire ; ouvrir la vue sans connexion et vérifier les dates, détails, jours vides, ordre et erreur de chargement sur ordinateur et mobile.

### Tests for User Story 1

- [X] T004 [P] [US1] Ajouter dans `tests/reservations.test.js` les tests HTTP de lecture : semaine courante, tri, doublons horaires, limites de semaines, semaine vide, projection sans coordonnées ni commentaire, absence d'authentification, `Cache-Control: no-store`, paramètres invalides et conservation des tests POST ; vérifier l'échec des nouveaux tests avant T006 et T008.

### Implementation for User Story 1

- [X] T005 [P] [US1] Créer `public/calendar.html` avec titre en français, conteneurs sémantiques pour sept jours, statut accessible et structure permettant les commandes de navigation futures ; ne proposer aucune action de modification, d'annulation ou de retrait.
- [X] T006 [P] [US1] Étendre `src/services/reservationService.js` pour sélectionner et trier les réservations de la semaine et construire une projection minimale, sans changer la création ; respecter les champs canoniques de [data-model.md](data-model.md) : `Réservation existante.items`, `Réservation existante.items[].productId`, `Réservation existante.items[].quantity`, `Réservation existante.pickupDate`, `Réservation existante.pickupTime`, `Réservation existante.customer`, `Réservation existante.customer.firstName`, `Réservation existante.customer.lastName`, `Projection d'un retrait.pickupDate`, `Projection d'un retrait.pickupTime`, `Projection d'un retrait.customer.firstName`, `Projection d'un retrait.customer.lastName`, `Projection d'un retrait.items[]` et `Semaine de retrait.reservations`. Exclure de la projection les champs de [data-model.md](data-model.md) `Réservation existante.id`, `Réservation existante.customer.phone`, `Réservation existante.customer.email`, `Réservation existante.comment`, `Réservation existante.totalItems` et `Réservation existante.createdAt` ; conserver leurs règles de création existantes.
- [X] T007 [P] [US1] Étendre `public/styles.css` pour la page de `public/calendar.html` : sept jours consultables, présentation responsive cohérente, états visibles et focus clavier.
- [X] T008 [US1] Étendre `src/routes/reservations.js` avec `GET /api/reservations` selon `specs/001-weekly-pickup-calendar/contracts/weekly-reservations.md` : semaine par défaut, validation de `weekStart` et des paramètres, refus des semaines passées, métadonnées temporelles, projection et erreurs explicites ; ne pas modifier le contrat POST.
- [X] T009 [US1] Créer `public/calendar.js` pour charger la semaine courante, afficher sept dates et les réservations triées avec noms français des produits, distinguer chargement, erreur et jours vides, et insérer les données client comme texte ; ne pas indiquer que les retraits ont eu lieu.
- [X] T010 [US1] Ajouter dans `public/index.html` un lien accessible vers `public/calendar.html` sans modifier le fonctionnement du formulaire.
- [X] T011 [US1] Vérifier le parcours P1 dans `specs/001-weekly-pickup-calendar/quickstart.md` : doublons, absence de champs privés dans la réponse, erreur réseau, clavier et affichage mobile ; consigner tout échec plutôt que supposer la réussite.

**Checkpoint**: La semaine courante peut être consultée et testée sans implémenter la navigation future.

---

## Phase 4: User Story 2 - Consulter une autre semaine (Priority: P2)

**Goal**: Naviguer dans les semaines futures et revenir à la semaine courante, sans accès aux semaines passées.

**Independent Test**: Créer une réservation la semaine suivante, la retrouver par navigation, revenir à la semaine courante et vérifier qu'aucune commande ne mène à une semaine passée.

### Tests for User Story 2

- [X] T012 [P] [US2] Ajouter dans `tests/calendar.test.js` des tests ciblés de navigation et de synchronisation : semaine suivante/précédente, borne de semaine courante, changement de semaine, retour de visibilité, réponse devenue passée et réponses réseau arrivant dans le désordre ; utiliser les outils existants sans nouvelle dépendance et vérifier l'échec avant T014.
- [X] T013 [P] [US2] Compléter `tests/reservations.test.js` pour vérifier une semaine future, le rejet des semaines passées et des paramètres répétés ou inconnus, les frontières d'année et la métadonnée `currentWeekStart` sur un refus de semaine passée.

### Implementation for User Story 2

- [X] T014 [US2] Étendre `public/calendar.js` pour naviguer par semaines, désactiver la précédente sur la semaine courante et la suivante à la limite du format, utiliser l'heure et le prochain changement fournis par le serveur, se resynchroniser après changement de semaine ou retour de visibilité, récupérer après un refus de semaine passée et ignorer les réponses obsolètes.
- [X] T015 [US2] Compléter les commandes de `public/calendar.html` et leur présentation dans `public/styles.css` : noms accessibles, focus visible et états désactivés correspondant aux limites de navigation.
- [X] T016 [US2] Exécuter les scénarios de navigation et de changement de semaine de `specs/001-weekly-pickup-calendar/quickstart.md`, notamment le passage du lundi, le changement d'heure, la reprise après suspension et les réponses concurrentes. Navigation vérifiée au navigateur ; changement de semaine, visibilité et réponses concurrentes simulés dans les tests automatisés.

**Checkpoint**: Les deux parcours fonctionnent, et la navigation est vérifiable séparément à partir d'une réservation future.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Valider les exigences communes et signaler les limites effectives.

- [X] T017 Exécuter `npm test` depuis `package.json`, vérifier le démarrage de `src/server.js` et la réponse de l'application ; corriger les régressions causées par la fonctionnalité.
- [X] T018 Réaliser les vérifications de `specs/001-weekly-pickup-calendar/quickstart.md`, dont SC-001, SC-002 et SC-004 ; pour SC-003, organiser l'essai avec au moins cinq membres du personnel ou signaler explicitement qu'il reste à réaliser. SC-003 reste à mesurer avec le personnel.
- [X] T019 Mettre à jour `specs/001-weekly-pickup-calendar/quickstart.md` si nécessaire pour expliquer l'accès à `public/calendar.html`, le fuseau local du serveur, la perte des données au redémarrage et la visibilité publique des noms et commandes ; ne pas présenter cette vue comme protégée.

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5.
- T002 précède T003 ; T004 précède T006 et T008 ; T006 et T003 précèdent T008 ; T005 et T008 précèdent T009 ; T005 précède T007 ; T009 et T010 précèdent T011.
- T012 et T013 précèdent T014 ; T014 et T015 précèdent T016. Le contrat de lecture complet, y compris les semaines futures, est réalisé en T008 afin que la navigation n'ait pas à créer un second mécanisme.

### User Story Dependencies

- **US1** : dépend de la référence temporelle de la phase 2 ; constitue le MVP.
- **US2** : dépend de la vue et de la lecture de US1 ; son parcours est testable indépendamment avec une réservation future, une fois ces prérequis disponibles.
- Les tests de T013 complètent ceux de T004 dans le même fichier : ne pas les éditer simultanément.

### Parallel Opportunities

- Après T003, T004 et T005 peuvent avancer en parallèle : fichiers distincts et aucune dépendance entre eux.
- Après T004 et T005, T006 et T007 peuvent avancer en parallèle : service et styles distincts.
- Après US1, T012 et T013 peuvent avancer en parallèle : fichiers de test distincts.
- Les tâches sur `public/calendar.js` ou `tests/reservations.test.js` à différentes phases sont séquentielles ; les histoires ne sont pas indépendantes pour l'implémentation.

## Parallel Example: User Story 1

- En parallèle : T004 dans `tests/reservations.test.js` et T005 dans `public/calendar.html`.
- Après leur fin : T006 dans `src/services/reservationService.js` et T007 dans `public/styles.css`.

## Parallel Example: User Story 2

- En parallèle : T012 dans `tests/calendar.test.js` et T013 dans `tests/reservations.test.js`.
- Puis intégrer T014 et T015 avant la validation T016.

## Implementation Strategy

### MVP First

1. Réaliser les phases 1 et 2.
2. Terminer US1 et vérifier son scénario indépendant avant de commencer US2.
3. Vérifier la limite explicite du prototype : toute personne ayant accès à l'application peut voir les noms et commandes.

### Incremental Delivery

1. Livrer la consultation de la semaine courante après validation de US1.
2. Ajouter la navigation et la resynchronisation de US2, puis vérifier les deux histoires.
3. Terminer par les tests de régression, le démarrage et les vérifications du guide ; ne pas déclarer SC-003 mesuré sans participants réels.
