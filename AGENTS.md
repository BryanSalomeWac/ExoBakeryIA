# AGENTS.md — Au Bon Fournil (Réservation de viennoiseries)

## 1. Contexte & Objectif
Ce projet est un exercice de développement assisté par IA pour la boulangerie artisanale **Au Bon Fournil**.
**User Story :** En tant que client, je souhaite commander 10 pains au chocolat et 10 croissants pour mon pot d'arrivée afin de les récupérer en boutique à la date et à l'heure de mon choix.

**Périmètre strict (MVP) :**
1. Un **endpoint backend** pour enregistrer et valider une réservation.
2. Un **formulaire frontend** permettant de sélectionner les quantités, saisir ses coordonnées et soumettre la commande.

---

## 2. Stack technique & Conventions

- **Runtime & Framework :** Node.js (v20+) avec **Express** (modules ES `import/export`).
- **Frontend :** HTML5 / CSS3 / JavaScript Vanilla servi directement par Express via `express.static('public')` (évite la configuration CORS et garde un seul serveur à lancer).
- **Validation :** Validation manuelle claire ou librairie légère type `zod` (à privilégier si déjà présente dans `package.json`).
- **Persistance :** Tableau en mémoire (`const reservations = []`) encapsulé dans un petit service/repository pour rester facilement testable. Ne pas mettre en place de base de données complexe.
- **Tests :** `node:test` (natif Node.js) ou `vitest`/`jest` + `supertest` pour tester l'endpoint HTTP sans lancer le serveur manuellement.
- **Langue :** Interface utilisateur et messages d'erreur en **français**. Code, noms de variables et endpoints en **anglais**.

### Structure de fichiers recommandée
```text
├── public/
│   ├── index.html        # Formulaire de commande
│   ├── styles.css        # Charte Au Bon Fournil
│   └── app.js            # Logique compteurs, récapitulatif et fetch()
├── src/
│   ├── app.js            # Configuration Express (exportée pour les tests)
│   ├── server.js         # Point d'entrée (app.listen)
│   ├── routes/
│   │   └── reservations.js
│   └── services/
│       └── reservationService.js
├── tests/
│   └── reservations.test.js
└── package.json
```

### Commandes
- Démarrage en développement : `npm run dev` (ex: `node --watch src/server.js`)
- Exécution des tests : `npm test`

---

## 3. Spécifications fonctionnelles

### Étape 1 : Sélection des produits
- Produits disponibles : **Pain au chocolat** et **Croissant**.
- Chaque produit dispose d'un compteur (`-` / valeur / `+`) avec un minimum à `0`.
- Impossible de soumettre une commande si le total des produits est égal à `0`.

### Étape 2 : Informations de réservation
Champs du formulaire et règles de validation :
- **Nom** (`lastName`) : obligatoire.
- **Prénom** (`firstName`) : obligatoire.
- **Téléphone** (`phone`) : obligatoire, format français valide (ex: `06 12 34 56 78`).
- **Email** (`email`) : facultatif, mais doit être un format email valide s'il est renseigné.
- **Date de retrait** (`pickupDate`) : obligatoire, ne peut pas être dans le passé.
- **Heure de retrait** (`pickupTime`) : obligatoire, créneaux horaires cohérents avec une boulangerie (ex: 07h00 – 19h00).
- **Commentaire** (`comment`) : facultatif, texte libre (demande particulière).

### Récapitulatif & Soumission
- Panneau latéral **Récapitulatif de votre réservation** mis à jour en temps réel :
  - Détail par produit (quantité sélectionnée).
  - **Total** en nombre de produits (ex: `20 produits`).
  - Mention informative sur le retrait en boutique et la confirmation téléphonique.
- Bouton d'action principal : **« Réserver → »**.
- Afficher un état de chargement pendant l'appel API, puis un message de confirmation (avec numéro de réservation) ou d'erreur clair.

---

## 4. Contrat d'API attendu (Backend)

### `POST /api/reservations`
- **Payload JSON attendu :**
  ```json
  {
    "items": [
      { "productId": "pain-au-chocolat", "quantity": 10 },
      { "productId": "croissant", "quantity": 10 }
    ],
    "customer": {
      "firstName": "Jean",
      "lastName": "Dupont",
      "phone": "06 12 34 56 78",
      "email": "jean.dupont@email.fr"
    },
    "pickupDate": "2026-12-10",
    "pickupTime": "08:30",
    "comment": "Pour mon pot d'arrivée"
  }
  ```
- **Réponses :**
  - `201 Created` : retourne l'objet réservation créé avec un `id` unique et le `totalItems`.
  - `400 Bad Request` : retourne la liste détaillée des erreurs de validation (champs manquants, quantités négatives ou nulles, date passée).
- La validation doit être effectuée **côté frontend ET côté backend** (ne jamais faire confiance au client).

---

## 5. Directives UI / UX
Respecter l'identité visuelle de la maquette **Au Bon Fournil** présente dans le dossier:
- **Palette :** Fond crème/beige chaud, cartes blanches aux coins arrondis, texte et bouton principal marron foncé.
- **Typographie :** Police Serif élégante pour les titres principaux, Sans-Serif lisible pour les formulaires et textes courants.
- **Layout :** Mise en page en 2 colonnes sur desktop (formulaire à gauche, récapitulatif sticky à droite), empilée sur mobile.
- **Accessibilité :** Labels associés aux inputs (`htmlFor`/`id`), attributs `aria-label` sur les boutons `-`/`+`, gestion du focus et des erreurs inline.

---

## 6. Règles de travail pour l'Agent IA
- **Simplicité avant tout (KISS) :** Ne pas ajouter de bibliothèques externes sans justification ni sur-architecturer le code.
- **Séparation `app.js` / `server.js` :** Ne jamais appeler `app.listen()` directement dans `app.js`, afin que `supertest` puisse importer l'application Express proprement dans les tests.
- **Sécurité & Robustesse :** Utiliser `express.json()`, ne pas exposer de stack traces brutes en réponse HTTP, et rejeter les champs inattendus ou types invalides (ex: `quantity: "10"` ou `-5`).
- **Tests :** Écrire au minimum des tests d'intégration sur l'endpoint `POST /api/reservations` (cas nominal : 10 pains au chocolat + 10 croissants, et cas d'erreur : quantité à 0, champ obligatoire manquant, date passée).
- **Transparence :** Avant de modifier plusieurs fichiers, proposer un plan court. À la fin, résumer les choix techniques effectués et signaler les éventuelles limites ou raccourcis pris (pour faciliter la revue de code).
- **Vérification :** Toujours vérifier que le serveur démarre sans erreur et que `npm test` passe avant de conclure.

## 7. Utilisation de Spec Kit
- Spec Kit est configuré pour GitHub Copilot. Les commandes `/speckit-*` sont des skills à lancer dans la conversation Copilot, pas des commandes de terminal.
- Pour une nouvelle fonctionnalité, avancer étape par étape : `/speckit-specify`, `/speckit-clarify` si des ambiguïtés subsistent, `/speckit-plan`, `/speckit-tasks`, `/speckit-analyze`, `/speckit-implement`, puis `/speckit-converge`. Relire et valider chaque résultat avant de poursuivre.
- Les corrections limitées ne nécessitent pas de dérouler tout le workflow de spécification; choisir un processus proportionné au changement.
- Utiliser [la constitution du projet](.specify/memory/constitution.md) pour les principes durables et ce fichier pour les exigences détaillées de l'exercice. Ne pas réécrire rétroactivement tout le projet sous forme de spécification.
- La constitution ne doit être modifiée via `/speckit-constitution` que lorsque les principes du projet évoluent.