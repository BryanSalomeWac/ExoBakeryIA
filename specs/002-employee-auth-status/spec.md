# Feature Specification: Authentification employés et statuts

**Feature Branch**: `002-employee-auth-status`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Implémenter l’authentification des employés du magasin avec nom d’utilisateur et mot de passe, créer une base SQLite persistante, permettre uniquement aux employés connectés de modifier les statuts des commandes dans le calendrier, et préparer une PR avec workflow GitHub Actions.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Se connecter au planning employé (Priority: P1)

Un employé saisit son nom d’utilisateur et son mot de passe pour accéder au calendrier. Une connexion échoue sans révéler si le nom d’utilisateur existe. Une session réussie reste active jusqu’à la déconnexion ou son expiration.

**Why this priority**: L’accès au calendrier métier doit être protégé avant toute modification.

**Independent Test**: Créer un employé dans SQLite, se connecter avec les bons identifiants, vérifier l’accès au calendrier, puis déconnecter et vérifier le refus des opérations protégées.

**Acceptance Scenarios**:

1. **Given** des identifiants valides, **When** l’employé se connecte, **Then** la session est créée et il accède au calendrier.
2. **Given** un mot de passe incorrect, **When** l’employé tente de se connecter, **Then** une erreur générique est affichée.
3. **Given** une personne non connectée, **When** elle tente de lire ou modifier le planning, **Then** elle reçoit une réponse non autorisée.
4. **Given** une session active, **When** l’employé se déconnecte, **Then** la session devient immédiatement invalide.

### User Story 2 - Modifier le statut d’une réservation (Priority: P1)

Un employé connecté sélectionne une réservation dans le calendrier et choisit un statut autorisé. Le statut est enregistré dans SQLite et reflété immédiatement dans l’interface.

**Why this priority**: La préparation des commandes et leur suivi constituent la valeur métier principale.

**Independent Test**: Modifier une réservation d’« À préparer » vers « En préparation », puis « Prête », « Retirée » ou « Annulée », puis redémarrer le serveur et vérifier sa persistance.

**Acceptance Scenarios**:

1. **Given** une réservation accessible, **When** un employé sélectionne un statut autorisé, **Then** elle est mise à jour.
2. **Given** une personne non connectée, **When** elle appelle l’action de modification, **Then** elle reçoit `401`.
3. **Given** un statut inconnu, **When** l’employé tente la modification, **Then** la commande est refusée avec `400`.
4. **Given** une réservation inconnue, **When** un employé tente sa modification, **Then** il reçoit `404`.

### User Story 3 - Restaurer les données lors du démarrage (Priority: P2)

Les réservations, employés, sessions actives et statuts survivent à un redémarrage grâce à SQLite.

**Independent Test**: Créer les données, redémarrer le serveur et vérifier les comptes, réservations et statuts.

**Acceptance Scenarios**:

1. **Given** une réservation existante, **When** le serveur redémarre, **Then** elle reste disponible.
2. **Given** un statut modifié, **When** le serveur redémarre, **Then** le statut reste celui enregistré.
3. **Given** une base absente, **When** le serveur démarre, **Then** les migrations nécessaires sont créées.

### Edge Cases

- Nom d’utilisateur ou mot de passe absent.
- Tentatives de connexion répétées sans révéler si un compte existe.
- Cookie invalide, expiré ou abandonné.
- Réservation ou identifiant invalide.
- Mot de passe jamais stocké en clair.
- Base SQLite verrouillée ou inaccessible : erreur serveur générique.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le système DOIT authentifier les employés par nom d’utilisateur et mot de passe.
- **FR-002**: Les mots de passe employés DOIVENT être hashés avant persistance.
- **FR-003**: Une session employé DOIT être stockée côté serveur et référencée par un cookie HTTP sécurisé.
- **FR-004**: Les routes de lecture du planning employé et de modification des statuts DOIVENT exiger une session valide.
- **FR-005**: Le système DOIT persister employés, réservations, produits de réservation et statuts dans SQLite.
- **FR-006**: Les réservations créées DOIVENT être sauvegardées automatiquement dans SQLite.
- **FR-007**: Une réservation DOIT accepter uniquement `À préparer`, `En préparation`, `Prête`, `Retirée` et `Annulée`.
- **FR-008**: Les modifications de statut DOIVENT être disponibles dans le calendrier uniquement aux employés authentifiés.
- **FR-009**: Les réponses API DOIVENT être en français et ne DOIVENT pas exposer de hash, session brute ou trace interne.
- **FR-010**: Le système DOIT créer sa structure SQLite automatiquement au démarrage si elle n’existe pas.
- **FR-011**: Le système DOIT fournir au moins un employé initial configurable au démarrage.
- **FR-012**: Le formulaire public et `POST /api/reservations` DOIVENT continuer à fonctionner.
- **FR-013**: GitHub Actions DOIT exécuter les tests et vérifier les migrations SQLite sur chaque pull request.

## Key Entities *(include if feature involves data)*

- **Employé**: Identifiant, nom d’utilisateur unique, hash du mot de passe, date de création.
- **Session**: Identifiant aléatoire, employé associé, date d’expiration.
- **Réservation**: Informations client, date/heure de retrait, commentaire, statut actuel et date de création.
- **Produit de réservation**: Produit, quantité et réservation associée.
- **Statut de réservation**: Valeur autorisée parmi les cinq statuts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des comptes tests utilisent un hash distinct du mot de passe saisi.
- **SC-002**: 100 % des appels protégés sans session valide retournent `401`.
- **SC-003**: Après redémarrage, 100 % des réservations et statuts modifiés restent disponibles.
- **SC-004**: Les cinq statuts sont acceptés et tout autre statut est rejeté.
- **SC-005**: Une modification de statut est visible dans le calendrier après rechargement.
- **SC-006**: `npm test` passe, les migrations s’appliquent sur une base neuve et le workflow PR est valide.

## Assumptions

- Aucun rôle avancé ni gestion CRUD des employés n’est demandé dans ce MVP.
- L’employé initial peut être créé depuis des variables d’environnement au démarrage.
- Les transitions entre statuts sont libres parmi les cinq valeurs autorisées.
- Le stockage SQLite est local au dossier configuré.
- La session utilise un cookie HTTP plutôt qu’un jeton JWT côté navigateur.
