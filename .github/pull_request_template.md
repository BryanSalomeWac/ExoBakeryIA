## Résumé

- <!-- Objectif de la PR et problème résolu -->

## Fonctionnalités

- [ ] Authentification employé avec session HTTP
- [ ] Persistance SQLite des réservations
- [ ] Modification des statuts depuis le calendrier
- [ ] Workflow CI GitHub Actions

## Tests

- [ ] `npm test`
- [ ] Migration SQLite sur base neuve
- [ ] Connexion employé
- [ ] Modification autorisée et refus sans session
- [ ] Vérification après redémarrage

## Vérifications

- [ ] Aucun secret ni mot de passe n’est commité
- [ ] Aucun hash de mot de passe ou cookie n’est exposé
- [ ] Les statuts hors liste sont rejetés
- [ ] Le contrat public `POST /api/reservations` reste compatible
