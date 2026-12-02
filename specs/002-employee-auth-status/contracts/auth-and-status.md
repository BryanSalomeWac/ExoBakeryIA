# Contrats API

## POST /api/auth/login

Entrée : `{ "username": "...", "password": "..." }`

- 200 : employé courant sans hash ni mot de passe
- 401 : identifiants invalides

## POST /api/auth/logout

- 204 : session supprimée

## GET /api/auth/me

- 200 : employé courant
- 401 : session absente ou expirée

## PATCH /api/reservations/:id/status

Entrée : `{ "status": "Prête" }`

- 200 : réservation mise à jour
- 400 : statut absent ou inconnu
- 401 : employé non connecté
- 404 : réservation inexistante
