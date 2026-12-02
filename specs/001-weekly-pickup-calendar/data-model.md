# Modèle de données : calendrier hebdomadaire

## Réservation existante

- `id` : identifiant unique généré lors de la création.
- `items` : liste non vide de produits distincts, chacun avec `productId` (`pain-au-chocolat` ou `croissant`) et `quantity` entière positive.
- `customer` : `firstName`, `lastName`, `phone` et éventuellement `email` ; les noms et le téléphone sont obligatoires.
- `pickupDate` : date civile valide `YYYY-MM-DD`, non passée lors de la création.
- `pickupTime` : heure de retrait `HH:mm` de 07:00 à 19:00 inclus.
- `comment`, `totalItems`, `createdAt` : commentaire facultatif normalisé, nombre total et date de création.

La validation et le contrat de création restent inchangés. Une réservation n'a pas d'état « récupérée » ; sa présence indique seulement qu'un retrait a été prévu.

## Projection d'un retrait

- `pickupDate`, `pickupTime` : date et heure de retrait enregistrées.
- `customer.firstName`, `customer.lastName` : noms enregistrés.
- `items[]` : identifiant de produit et quantité enregistrés.

Chaque réservation correspondant à la semaine produit exactement une projection. Plusieurs projections aux mêmes date et heure restent distinctes. Les champs non nécessaires, dont les coordonnées et le commentaire, ne sont pas inclus.

## Semaine de retrait

- `weekStart` : date civile du lundi inclus.
- `weekEnd` : date civile du dimanche inclus.
- `currentWeekStart` : lundi courant selon le serveur.
- `serverTime` et `nextWeekChangeAt` : instants UTC ISO 8601 permettant au navigateur de planifier une resynchronisation sans supposer son fuseau local.
- `reservations` : projections dont la date est comprise entre lundi et dimanche inclus, triées par date puis heure croissantes ; ordre d'enregistrement préservé en cas d'égalité.

Une semaine ne peut être antérieure à `currentWeekStart`. Le serveur calcule le dimanche et le lundi suivant par arithmétique de dates civiles locales, y compris au changement de mois, d'année ou d'heure. Pour les dates situées à la limite supérieure de l'année 9999, le format ISO étendu est utilisé pour les dates calculées au-delà de cette année ; les dates de réservation existantes restent au format à quatre chiffres.

## Transitions de vue

Ouverture → semaine courante ; navigation → semaine suivante ou précédente autorisée ; changement de semaine locale → retour à la nouvelle semaine courante si la semaine affichée est devenue passée. Le chargement, l'absence de réservations et l'échec de chargement sont des états distincts. Aucune transition ne modifie une réservation.
