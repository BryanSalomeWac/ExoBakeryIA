# Data Model: Authentification employés et statuts

## employees

- `id` TEXT PRIMARY KEY
- `username` TEXT UNIQUE NOT NULL
- `password_hash` TEXT NOT NULL
- `created_at` TEXT NOT NULL

## sessions

- `id` TEXT PRIMARY KEY
- `employee_id` TEXT NOT NULL
- `expires_at` TEXT NOT NULL
- Foreign key vers `employees.id`

## reservations

- `id` TEXT PRIMARY KEY
- `first_name`, `last_name`, `phone`, `email`, `pickup_date`, `pickup_time`, `comment`
- `status` TEXT NOT NULL
- `created_at` TEXT NOT NULL

## reservation_items

- `reservation_id` TEXT NOT NULL
- `product_id` TEXT NOT NULL
- `quantity` INTEGER NOT NULL strictement positif
- Clé primaire composite `(reservation_id, product_id)`

## Règles

- Statut par défaut : `À préparer`.
- Les cinq statuts sont imposés par la base et par l’application.
- Une modification vérifie la session, l’existence et le statut autorisé.
