# Implementation Plan: Calendrier hebdomadaire des retraits

**Branch**: Aucune branche Git ; identifiant de fonctionnalité `001-weekly-pickup-calendar` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: [Spécification de la fonctionnalité](spec.md)

## Summary

Ajouter une page de consultation hebdomadaire en français et une lecture des réservations existantes, regroupées par date de retrait. La semaine commence le lundi ; la semaine en cours et les suivantes sont consultables. Le serveur fournit la référence temporelle locale et une projection limitée aux informations utiles. Le formulaire de réservation et la persistance en mémoire restent inchangés. Conformément au choix explicite de l'utilisateur, le prototype n'a pas d'authentification.

## Technical Context

**Language/Version**: JavaScript, Node.js 20+ avec modules ES ; HTML/CSS/JavaScript vanilla côté navigateur.

**Primary Dependencies**: Express déjà présent ; aucune nouvelle dépendance.

**Storage**: Tableau de réservations en mémoire, encapsulé dans le service existant ; données perdues au redémarrage.

**Testing**: `node:test`, assertions natives et `fetch` avec serveur HTTP sur port éphémère, comme les tests existants ; vérification navigateur pour l'interface et l'accessibilité.

**Target Platform**: Serveur Node et navigateurs modernes sur ordinateur et mobile.

**Project Type**: Application web servie par Express.

**Performance Goals**: Aucun seuil de débit imposé ; valider les objectifs SC-001 à SC-004, dont 80 % des cinq participants trouvant une réservation en moins d'une minute.

**Constraints**: Date locale du serveur configurée sur celle de la boulangerie ; lecture limitée à une semaine ; ne pas exposer téléphone, e-mail ou commentaire dans la réponse de lecture ; pas d'authentification dans ce prototype ; pas de modification, annulation ou état de retrait.

**Scale/Scope**: Une vue, deux produits existants, sept jours par affichage ; volume limité par la conservation en mémoire existante, sans hypothèse de charge chiffrée.

## Constitution Check

| Principe | Avant recherche | Après conception |
|----------|----------------|------------------|
| I. Périmètre MVP | Conforme : vue de retrait expressément demandée, sans actions de gestion. | Conforme ; ni suivi de retrait ni nouvelle fonctionnalité métier. |
| II. Architecture simple | Conforme : pile et stockage existants. | Conforme : route et service étendus, page statique dédiée, aucune dépendance nouvelle. |
| III. Validation et robustesse | Conforme : prévoir validation serveur et erreurs explicites. | Conforme : paramètre strictement validé, erreur française sans trace, données minimales. |
| IV. Tests ciblés | Conforme : tests HTTP et validation du parcours prévus. | Conforme : couverture des frontières, de la projection et des régressions POST, complétée par tests navigateur. |
| V. Interface accessible en français | Conforme : mobile, clavier et messages en français. | Conforme : éléments sémantiques, focus visible et états de chargement, erreur et vide distingués. |

Le choix explicite d'une vue publique pour le prototype est documenté ; il ne constitue pas un contrôle d'accès et rend les noms et commandes visibles à toute personne accédant à l'application. Ne pas déployer cette conception comme outil privé sans décision de protection supplémentaire.

## Project Structure

### Documentation (this feature)

```text
specs/001-weekly-pickup-calendar/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── weekly-reservations.md
└── tasks.md             # phase suivante, non créé par ce plan
```

### Source Code (repository root)

```text
src/
├── app.js                         # configuration Express existante
├── server.js                      # point d'entrée existant
├── routes/reservations.js         # lecture hebdomadaire et validation
└── services/reservationService.js # sélection depuis le tableau existant
public/
├── index.html                     # formulaire existant, lien vers la vue
├── styles.css                     # styles partagés et calendrier
├── app.js                         # logique du formulaire existant
├── calendar.html                  # nouvelle vue
└── calendar.js                    # chargement et navigation du calendrier
tests/
└── reservations.test.js           # intégration HTTP existante et cas de lecture
```

**Structure Decision**: Réutiliser la route, le service, le stockage et les conventions de tests existants. Une page et un script dédiés évitent de coupler la vue au formulaire ; les styles existants sont étendus. Les détails d'interface sont définis dans [contracts/weekly-reservations.md](contracts/weekly-reservations.md).

## Design and Validation

1. Étendre le service pour sélectionner les réservations d'une semaine et projeter uniquement les champs du calendrier. Ajouter la lecture HTTP définie dans le contrat, sans changer `POST /api/reservations`.
2. Construire la page avec sept jours accessibles, des commandes de navigation, des états distincts et un rendu sûr des valeurs saisies. Le serveur est l'autorité temporelle ; prévoir le changement de semaine, la reprise après mise en arrière-plan et les réponses concurrentes.
3. Vérifier les dates, bornes de semaine, tris, doublons horaires, valeurs invalides, absence de champs privés et conservation du POST avec `npm test`. Vérifier ensuite démarrage et parcours navigateur selon [quickstart.md](quickstart.md), y compris le protocole utilisateur SC-003.

## Complexity Tracking

Aucune dérogation à la constitution identifiée.
