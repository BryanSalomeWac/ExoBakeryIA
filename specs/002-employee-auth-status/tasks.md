# Tasks: Authentification employés et statuts

**Input**: spec.md, plan.md, research.md, data-model.md, contracts/auth-and-status.md, quickstart.md

## Phase 1: Setup

- [X] T001 Ajouter `better-sqlite3` et ajouter les scripts de test CI dans `package.json`.
- [X] T002 Ajouter `.gitignore` pour exclure la base SQLite, les variables locales et `node_modules`.

## Phase 2: Fondations

- [X] T003 Créer `src/database/database.js` avec ouverture SQLite, migrations et fermeture testable.
- [X] T004 Créer les migrations pour employés, sessions, réservations, produits et statuts autorisés.
- [X] T005 Initialiser l’employé depuis `EMPLOYEE_USERNAME`/`EMPLOYEE_PASSWORD` avec hash scrypt.
- [X] T006 Migrer le service de réservations vers SQLite sans casser le contrat public POST/GET.

## Phase 3: Authentification employé (P1)

- [X] T007 Écrire les tests HTTP de login, session, logout et refus sans authentification.
- [X] T008 Implémenter `src/services/authService.js` et `src/routes/auth.js`.
- [X] T009 Implémenter le middleware `src/middleware/requireEmployee.js`.
- [X] T010 Ajouter la page/login ou le composant employé sur `/calendar.html`.

## Phase 4: Modification des statuts (P1)

- [X] T011 Écrire les tests HTTP de mise à jour autorisée, statut invalide, session absente et réservation inconnue.
- [X] T012 Implémenter `PATCH /api/reservations/:id/status` dans SQLite.
- [X] T013 Ajouter les contrôles de statut dans le détail du calendrier.
- [X] T014 Vérifier la persistance après redémarrage.

## Phase 5: CI et PR

- [X] T015 Ajouter `.github/workflows/ci.yml` pour npm ci, tests et migration sur base neuve.
- [X] T016 Ajouter un template de pull request détaillé sous `.github/pull_request_template.md`.
- [X] T017 Mettre à jour le quickstart et vérifier toute la feature.
- [X] T018 Exécuter les tests, démarrer le serveur, vérifier les pages et préparer la PR GitHub.
