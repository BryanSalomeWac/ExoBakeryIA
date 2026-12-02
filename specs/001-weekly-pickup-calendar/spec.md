# Feature Specification: Calendrier hebdomadaire des retraits

**Feature Branch**: Non créée

**Created**: 2026-12-02

**Status**: Draft

**Input**: Ajouter une vue calendrier hebdomadaire pour le personnel, présentant les réservations prévues au retrait avec heure, prénom, nom, produits et quantités, sans modification ni annulation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consulter les retraits de la semaine (Priority: P1)

Un membre du personnel consulte les réservations associées à chaque jour de la semaine afin de préparer les produits avant leur retrait. Pour ce prototype, la vue et ses données sont accessibles sans authentification à toute personne ayant accès à l'application.

**Why this priority**: La visibilité sur les retraits et leur contenu est l'objectif principal de la fonctionnalité.

**Independent Test**: Enregistrer des réservations sur plusieurs jours et vérifier que la semaine correspondante affiche chacune d'elles avec toutes les informations demandées.

**Acceptance Scenarios**:

1. **Given** plusieurs réservations prévues dans la semaine affichée, **When** le personnel ouvre le calendrier, **Then** les sept jours et leurs dates apparaissent et chaque réservation figure au jour de retrait avec son heure, le prénom et le nom du client et chaque produit commandé avec sa quantité.
2. **Given** un jour sans réservation, **When** le personnel consulte ce jour, **Then** il voit clairement qu'aucun retrait n'y est prévu.
3. **Given** deux réservations au même horaire, **When** le personnel consulte leur jour de retrait, **Then** il peut distinguer les deux réservations et leurs produits.
4. **Given** une réservation déjà enregistrée, **When** le personnel consulte sa semaine de retrait, **Then** elle est affichée sans être présentée comme déjà récupérée.
5. **Given** une personne ayant accès à l'application sans être connectée, **When** elle ouvre la vue, **Then** elle peut consulter les informations de retrait sans authentification.
6. **Given** un échec de chargement, **When** le personnel ouvre la vue, **Then** un message en français indique l'échec au lieu d'annoncer une semaine vide.
7. **Given** un écran mobile ou un ordinateur et une navigation au clavier, **When** le personnel consulte la vue, **Then** il peut accéder aux sept jours et utiliser les commandes disponibles.

### User Story 2 - Consulter une autre semaine (Priority: P2)

Le personnel peut préparer les retraits des semaines futures et revenir à la semaine en cours.

**Why this priority**: Les réservations peuvent concerner d'autres dates que la semaine en cours.

**Independent Test**: Enregistrer une réservation dans une semaine future, y accéder et vérifier que la réservation y apparaît, puis revenir à la semaine en cours.

**Acceptance Scenarios**:

1. **Given** une semaine de consultation autorisée contenant une réservation, **When** le personnel accède à cette semaine, **Then** les dates et les réservations affichées correspondent à cette semaine.
2. **Given** une semaine future affichée, **When** le personnel revient à la semaine précédente, **Then** la semaine précédente est affichée.
3. **Given** la semaine en cours affichée, **When** le personnel consulte les commandes de navigation, **Then** il ne peut pas accéder à une semaine passée.

### Edge Cases

- Une semaine entière sans réservation affiche ses sept jours et indique l'absence de retraits prévus.
- Les réservations d'une semaine adjacente n'apparaissent pas dans la semaine consultée, y compris au changement de mois ou d'année.
- Plusieurs réservations à la même heure restent distinctes, même si leurs clients portent le même nom.
- Si la semaine en cours change pendant la consultation, les semaines passées ne sont plus accessibles et la vue revient à la nouvelle semaine en cours si elle affichait la semaine devenue passée.
- Si les réservations ne peuvent pas être chargées, un message en français indique l'échec ; celui-ci ne doit pas être présenté comme une semaine vide.
- Après un redémarrage du service, seules les réservations encore disponibles selon les règles de conservation existantes peuvent être affichées.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La solution DOIT proposer au personnel une vue hebdomadaire des réservations prévues au retrait.
- **FR-002**: La vue DOIT afficher les sept jours, du lundi au dimanche, avec leurs dates, et s'ouvrir sur la semaine en cours selon la date locale de la boulangerie.
- **FR-003**: Chaque réservation de la semaine sélectionnée DOIT apparaître une fois, au jour correspondant à sa date de retrait, avec son heure, le prénom et le nom du client, ainsi que chaque produit commandé et sa quantité.
- **FR-004**: Les réservations d'un même jour DOIVENT être présentées par heure de retrait croissante ; celles à la même heure DOIVENT rester distinctes.
- **FR-005**: La vue DOIT indiquer explicitement les jours sans réservation et signaler en français tout échec de chargement, sans le confondre avec une absence de réservation.
- **FR-006**: La vue DOIT afficher les réservations enregistrées sans leur attribuer un état de retrait effectué ; la fonctionnalité ne permet ni modification, ni annulation, ni marquage comme récupérée.
- **FR-007**: La création et la validation des réservations existantes DOIVENT continuer à fonctionner selon les règles en vigueur ; la vue utilise les réservations existantes sans modifier leur conservation.
- **FR-008**: L'interface DOIT être en français, utilisable sur mobile et sur ordinateur, et ses commandes DOIVENT être accessibles au clavier et porter des noms compréhensibles.
- **FR-009**: La vue ne DOIT pas afficher les coordonnées téléphoniques ou électroniques, ni les commentaires des clients.
- **FR-010**: Pour ce prototype, la vue et les données de retrait DOIVENT être accessibles sans authentification à toute personne ayant accès à l'application.
- **FR-011**: Le personnel DOIT pouvoir passer d'une semaine à la suivante et revenir à la précédente, sans pouvoir consulter de semaine antérieure à la semaine en cours. Si la semaine affichée devient passée pendant la consultation, la vue revient à la nouvelle semaine en cours.

### Key Entities *(include if feature involves data)*

- **Réservation**: Demande enregistrée de retrait, avec date et heure, prénom et nom du client, et produits commandés avec leurs quantités. Son existence ne prouve pas que le retrait a eu lieu.
- **Semaine de retrait**: Période de sept jours consécutifs du lundi au dimanche, regroupant les réservations selon leur date de retrait.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Dans un jeu de vérification couvrant plusieurs jours et des semaines adjacentes, 100 % des réservations de la semaine sélectionnée apparaissent une seule fois au bon jour, et aucune réservation hors semaine n'y apparaît.
- **SC-002**: Pour 100 % des réservations affichées dans ce jeu, l'heure, le prénom, le nom et tous les produits avec leurs quantités correspondent aux données enregistrées.
- **SC-003**: Lors d'un essai avec au moins cinq membres du personnel, au moins 80 % retrouvent sans assistance les détails d'une réservation donnée en moins d'une minute.
- **SC-004**: Dans les essais sur ordinateur et mobile, les sept jours restent consultables et les commandes de la vue sont utilisables au clavier.

## Assumptions

- La semaine commence le lundi et la semaine initiale est déterminée par la date locale de la boulangerie.
- Les réservations déjà enregistrées sont la source de référence ; aucun état de retrait effectué n'existe actuellement.
- La conservation actuelle en mémoire reste inchangée : les réservations ne survivent pas à un redémarrage du service.
- L'absence de protection est un choix explicite pour le prototype : toute personne ayant accès à l'application pourra consulter les noms et commandes affichés.
