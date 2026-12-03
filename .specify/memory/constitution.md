# Au Bon Fournil — Constitution du projet

## Principes fondamentaux

### I. Respect du périmètre MVP
Le produit sert à réserver des pains au chocolat et des croissants pour un retrait en boutique. Toute proposition doit rester dans le périmètre du backend de réservation et du formulaire frontend, sauf évolution explicitement demandée.

### II. Simplicité et architecture existante
Utiliser Node.js 20+, Express et les modules ES côté serveur, puis HTML, CSS et JavaScript vanilla côté client. Le frontend reste servi par Express. Garder `src/app.js` importable sans démarrer le serveur; `app.listen()` appartient à `src/server.js`. Les données persistantes utilisent SQLite avec une dépendance compatible Node.js 20+; toute dépendance doit être justifiée par une exigence documentée.

### III. Validation et robustesse
Valider les données côté navigateur pour l'expérience utilisateur et côté serveur pour la sécurité. Rejeter les types invalides, les champs inattendus et les valeurs hors règles. Ne jamais exposer de traces d'erreur internes dans les réponses HTTP.

### IV. Tests ciblés
Utiliser les outils déjà disponibles et `node:test`. Les changements du contrat de réservation doivent être couverts par des tests d'intégration HTTP, notamment les cas nominaux et les erreurs pertinentes. Exécuter `npm test` après les changements concernés.

### V. Expérience utilisateur accessible et en français
L'interface et les messages destinés aux clients sont en français. Associer les labels aux champs, nommer les commandes accessibles et présenter les erreurs de manière compréhensible. Le code, les variables et les routes restent en anglais.

## Contraintes techniques

- Conserver le contrat `POST /api/reservations` décrit dans `AGENTS.md`.
- Garder le formulaire et le récapitulatif conformes à l'identité visuelle Au Bon Fournil et adaptables aux petits écrans.
- Réutiliser les conventions, structures et dépendances existantes; justifier toute déviation.

## Flux de travail

- `AGENTS.md` décrit les exigences fonctionnelles détaillées et les consignes de travail; cette constitution fixe les principes durables.
- Pour une nouvelle fonctionnalité, produire et revoir les artefacts Spec Kit avant l'implémentation. Lancer les commandes séparément et suivre chaque étape par une revue des résultats.
- Pour une correction limitée, choisir le processus le plus simple qui permet de diagnostiquer et vérifier le comportement concerné.
- Avant de modifier plusieurs fichiers, annoncer un plan court. Vérifier le démarrage du serveur et les tests pertinents avant de conclure.

## Gouvernance

Cette constitution complète `AGENTS.md`; en cas de divergence, les exigences explicites de l'exercice et la demande de l'utilisateur prévalent. Toute évolution des principes doit être documentée ici et appliquée aux futurs plans et spécifications.

**Version**: 1.0.0 | **Ratifiée**: 2026-12-02 | **Dernière modification**: 2026-12-02
