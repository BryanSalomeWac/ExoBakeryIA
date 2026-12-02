# Recherche : calendrier hebdomadaire

## Source des réservations

**Décision** : Lire le tableau en mémoire via une fonction du service existant ; conserver la création et la validation actuelles.

**Justification** : Les réservations sont déjà stockées dans ce service et la constitution interdit d'ajouter une persistance complexe.

**Alternatives considérées** : Base de données ou seconde collection : changeraient la conservation ou créeraient deux sources de vérité.

## Interface de lecture et données exposées

**Décision** : Ajouter `GET /api/reservations` avec une semaine optionnelle, validation stricte et projection du seul contenu utile à la vue. La réponse ne contient ni téléphone, ni e-mail, ni commentaire, ni identifiant client supplémentaire.

**Justification** : Le client doit obtenir les réservations existantes sans exposer la totalité des objets enregistrés. La vue publique reste néanmoins sensible : noms et commandes sont visibles sans authentification, choix explicitement confirmé pour le prototype.

**Alternatives considérées** : Retourner les objets complets puis masquer les champs en interface expose inutilement les coordonnées ; ajouter une authentification contredit le choix confirmé pour ce prototype.

## Date, frontières et changement de semaine

**Décision** : Le serveur, configuré dans le fuseau local de la boulangerie, calcule le lundi courant et les bornes par dates civiles locales, et fournit l'heure serveur ainsi que l'instant du prochain lundi local. Le navigateur utilise cette référence pour la semaine initiale et le renouvellement ; le serveur refuse une semaine passée. À la reprise d'un onglet et à l'échéance calculée, le client se resynchronise. Un refus d'une semaine devenue passée déclenche le retour à la semaine courante.

**Justification** : Le formulaire et la validation existants utilisent déjà les dates locales ; le navigateur peut avoir un fuseau ou une horloge différents. Les calculs par date civile évitent de supposer qu'un jour dure toujours 24 heures lors des changements d'heure.

**Alternatives considérées** : Calculer uniquement à partir de l'horloge du navigateur peut produire une semaine différente ; ajouter 7 × 24 heures peut échouer au changement d'heure.

## Affichage et interactions

**Décision** : Page statique dédiée, sept sections datées et commandes clavier ; affichage par `textContent` ou création de nœuds, états de chargement, erreur et absence distincts. Ignorer les réponses devenues obsolètes lors de navigations rapides.

**Justification** : Cela préserve le formulaire, évite l'interprétation HTML des noms saisis et empêche qu'une réponse tardive affiche les réservations d'une autre semaine.

**Alternatives considérées** : Insérer les valeurs client en HTML brut ou réutiliser directement le script du formulaire crée des risques ou du couplage.

## Vérification

**Décision** : Utiliser `node:test` et le serveur HTTP éphémère déjà utilisés, puis vérifier le parcours et le clavier dans un navigateur. Prévoir un essai avec cinq membres du personnel pour SC-003.

**Justification** : L'infrastructure existante couvre les contrats HTTP sans nouvelle dépendance ; les dimensions d'ergonomie nécessitent une observation réelle.

**Alternatives considérées** : Ajouter un framework de test ou prétendre mesurer la réussite utilisateur par un test automatisé seul.
