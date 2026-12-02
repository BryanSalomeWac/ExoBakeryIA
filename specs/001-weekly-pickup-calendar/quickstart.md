# Guide de validation : calendrier hebdomadaire

Ce guide décrit la validation **après implémentation**. Voir le [contrat](contracts/weekly-reservations.md) et le [modèle de données](data-model.md).

## Prérequis et démarrage

- Node.js 20+ et dépendances du projet installées.
- Fuseau horaire du serveur réglé sur celui de la boulangerie. Sur une installation située en France métropolitaine, lancer par exemple :

```sh
TZ=Europe/Paris npm test
TZ=Europe/Paris npm start
```

Vérifier que le serveur annonce son démarrage et ouvrir `http://localhost:3000/`, puis le lien vers le calendrier. Les réservations en mémoire disparaissent au redémarrage.

**Attention** : ce prototype ne protège pas la vue par authentification. Toute personne pouvant accéder à l'application peut consulter les noms et produits commandés ; les numéros de téléphone, adresses e-mail et commentaires ne sont pas inclus dans la lecture hebdomadaire. Ne pas l'utiliser comme espace privé sans protection supplémentaire.

## Parcours de bout en bout

1. Sans authentification, ouvrir le calendrier : les sept dates du lundi au dimanche de la semaine courante apparaissent ; chaque jour vide est identifié.
2. Depuis le formulaire, créer deux réservations pour le même jour et la même heure, avec des noms et produits différents, puis une réservation pour la semaine suivante. Revenir au calendrier : les deux premières sont distinctes et affichent exactement heure, prénom, nom, produits et quantités. Sélectionner une réservation pour consulter son détail et vérifier les compteurs hebdomadaires.
3. Accéder à la semaine suivante puis revenir : seule la réservation de la semaine choisie apparaît. La navigation vers une semaine passée est impossible. Tester également une frontière de mois ou d'année.
4. Consulter la réponse de lecture décrite dans le contrat : les champs téléphone, e-mail et commentaire n'y figurent pas. Désactiver temporairement le serveur ou simuler une erreur réseau : un message d'erreur en français apparaît au lieu d'une semaine vide.
5. Vérifier sur ordinateur et mobile, au clavier, que les sept jours et les commandes sont accessibles, avec un focus visible ; sur petit écran, faire défiler horizontalement le planning et sélectionner une réservation pour afficher son détail. Vérifier les noms contenant des caractères HTML : ils s'affichent comme texte.
6. Avec une horloge de test contrôlée ou un environnement de test temporaire, franchir le lundi local, y compris un changement d'heure : une ancienne semaine affichée revient à la nouvelle semaine en cours. Tester aussi le retour d'un onglet suspendu et les réponses arrivant dans le désordre.
7. Tester le formulaire existant et relancer `npm test` ; les cas d'intégration doivent couvrir les dates invalides, les limites de semaine, la projection des champs et l'absence de régression de création.

## Mesure utilisateur SC-003

Demander à au moins cinq membres du personnel de retrouver sans assistance une réservation donnée dans un jeu connu. Chronométrer depuis l'ouverture de la vue : au moins 80 % doivent retrouver tous les détails en moins d'une minute. Noter le nombre de participants, de réussites et les temps ; ne pas déclarer ce critère satisfait sans essai réel.

L'essai avec le personnel reste à réaliser : le critère SC-003 n'est pas encore mesuré.
