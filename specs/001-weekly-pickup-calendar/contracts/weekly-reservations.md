# Contrat : consultation hebdomadaire

## `GET /api/reservations`

Lecture publique sans authentification, conformément au choix de prototype. Le serveur retourne `Cache-Control: no-store` pour éviter la conservation involontaire des noms et commandes.

### Requête

- `weekStart` est facultatif. En son absence, utiliser le lundi de la semaine courante du serveur.
- S'il est fourni, c'est une seule date civile valide `YYYY-MM-DD` correspondant à un lundi égal ou postérieur au lundi courant. Les paramètres inconnus, les valeurs répétées, les dates invalides, les jours autres que lundi et les semaines passées sont rejetés.
- Le serveur est configuré dans le fuseau de la boulangerie. Les bornes de semaine sont calculées en dates civiles locales.

### Réponse `200 OK`

Exemple illustratif pour une semaine autorisée :

```json
{
  "weekStart": "2026-12-07",
  "weekEnd": "2026-12-13",
  "currentWeekStart": "2026-12-07",
  "serverTime": "2026-12-07T08:00:00.000Z",
  "nextWeekChangeAt": "2026-12-13T23:00:00.000Z",
  "reservations": [
    {
      "pickupDate": "2026-12-10",
      "pickupTime": "08:30",
      "customer": { "firstName": "Jean", "lastName": "Dupont" },
      "items": [
        { "productId": "pain-au-chocolat", "quantity": 10 },
        { "productId": "croissant", "quantity": 10 }
      ]
    }
  ]
}
```

Les dates de réservation sont incluses du lundi au dimanche ; le tableau peut être vide. Les projections sont triées par date puis heure, avec ordre d'enregistrement pour les égalités. Elles ne contiennent ni téléphone, ni e-mail, ni commentaire, ni autres champs de la réservation. L'instant `nextWeekChangeAt` est le prochain lundi à 00:00 dans le fuseau du serveur, exprimé en UTC. Les dates calculées après le 31 décembre 9999 utilisent la notation ISO étendue, telle que `+010000-01-02`.

### Erreurs

- `400 Bad Request` : `{ "errors": ["Message explicite en français."] }` pour tout paramètre invalide.
- Si la semaine demandée est devenue passée, la réponse `400` inclut aussi `currentWeekStart` afin que le client recharge la semaine courante ; les autres erreurs ne déclenchent pas ce retour.
- `500 Internal Server Error` : message générique en français, sans trace interne, conformément au gestionnaire existant.

## Contrat de la vue

- Page `calendar.html`, liée depuis le formulaire ; ouverture sur la semaine courante obtenue du serveur.
- Afficher sept jours datés, les noms français des deux produits et les quantités ; séparer les réservations, y compris à heure identique.
- Boutons nommés et utilisables au clavier pour semaine précédente et suivante ; la précédente est désactivée sur la semaine courante. Sur les formats de date représentables, la suivante est désactivée uniquement si aucun lundi suivant ne peut être demandé en `YYYY-MM-DD`.
- Afficher le chargement, l'échec et chaque jour vide de manière distincte ; ne pas exposer des données périmées comme appartenant à la semaine nouvellement sélectionnée.
- Utiliser la différence entre `serverTime` et `nextWeekChangeAt` pour déclencher une resynchronisation ; actualiser également au retour de visibilité et gérer les réponses arrivant dans le désordre. Si la semaine sélectionnée est devenue passée, recharger la semaine courante.
- Le contenu saisi par les clients est rendu comme texte, jamais comme HTML.
- Aucun bouton de modification, annulation ou validation de retrait. Le `POST /api/reservations` reste inchangé.
