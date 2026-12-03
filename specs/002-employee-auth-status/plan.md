# Implementation Plan: Authentification employés et statuts

**Branch**: `002-employee-auth-status` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

## Summary

Ajouter l’accès employé protégé au planning, une persistance SQLite des réservations et des statuts, des sessions serveur et un workflow GitHub Actions. Le formulaire client reste public et les seules actions protégées sont la lecture employée et la modification du statut.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 20+

**Primary Dependencies**: Express, better-sqlite3, scrypt natif de Node, cookie HTTP

**Storage**: SQLite local, migrations SQL versionnées, tables employees, sessions, reservations, reservation_items

**Testing**: node:test, fetch HTTP sur port éphémère, base SQLite temporaire

**Target Platform**: Serveur Express et navigateurs modernes

**Performance Goals**: Réponse de connexion et changement de statut inférieurs à une seconde pour un magasin

**Constraints**: Node.js 20+, aucun mot de passe en clair, aucune stack trace exposée, cookie HTTPOnly/SameSite

**Scale/Scope**: Une petite équipe d’employés, quelques centaines de réservations

## Constitution Check

- L’authentification employée et SQLite sont explicitement autorisées par l’amendement de la constitution.
- Les réponses restent en français et les données invalides sont rejetées serveur.
- `app.listen()` reste dans `server.js`.

## Project Structure

```text
src/
├── app.js
├── server.js
├── database/
│   ├── database.js
│   └── migrations/
├── middleware/
│   └── requireEmployee.js
├── routes/
│   ├── auth.js
│   └── reservations.js
└── services/
    ├── authService.js
    └── reservationService.js
public/
├── index.html
├── app.js
├── calendar.html
├── calendar.js
└── styles.css
tests/
└── auth-status.test.js
.github/workflows/
└── ci.yml
```

## Complexity Tracking

Aucune complexité externe nouvelle au-delà de SQLite, du hash natif et des sessions serveur.
