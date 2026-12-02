# Research: Authentification employés et statuts

## Décisions

- **SQLite avec better-sqlite3** : compatible Node.js 20+, persistance locale simple et synchrone.
- **Sessions serveur** : cookie aléatoire HTTPOnly référencé en base.
- **Hash de mot de passe** : `scrypt` natif Node avec sel aléatoire.
- **Employé initial** : variables `EMPLOYEE_USERNAME` et `EMPLOYEE_PASSWORD`, création idempotente au démarrage.
- **API** : `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/reservations/:id/status`.
- **Statuts** : liste fermée côté base et serveur.

## Alternatives

- JWT : rejeté pour sa révocation plus complexe.
- node:sqlite : réservé à Node.js 22+, incompatible avec Node.js 20.
- Prisma : dépendance et génération supplémentaires non nécessaires.
