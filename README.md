<div align="center">

<img src="docs/screenshots/00-logo-bel-travel.jpg" alt="BEL Travel" width="620" />

# BEL Travel

### Plateforme de réservation de circuits touristiques internationaux avec assistant conversationnel intelligent

**Projet de fin d'études — INGÉNIERIE INFORMATIQUE & RÉSEAU — 2025 / 2026**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwindcss&logoColor=white)
![AI](https://img.shields.io/badge/IA-Groq_·_Llama_3.1_8B-FF6B35)
![Langues](https://img.shields.io/badge/Langues-FR_·_EN_·_AR-8E44AD)

**Réalisé par :** Ahmed Benidar · **Encadré par :** Mme Bouchra Laaziri

</div>

---

## Table des matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Problématique & objectifs](#2-problématique--objectifs)
3. [Fonctionnalités](#3-fonctionnalités)
4. [Captures d'écran](#4-captures-décran)
5. [Architecture](#5-architecture)
6. [Modèle de données](#6-modèle-de-données)
7. [Flux applicatifs clés](#7-flux-applicatifs-clés)
8. [Sécurité](#8-sécurité)
9. [Internationalisation](#9-internationalisation)
10. [Stack technique](#10-stack-technique)
11. [Organisation du code](#11-organisation-du-code)
12. [Installation & démarrage](#12-installation--démarrage)
13. [API REST (principaux points d'entrée)](#13-api-rest-principaux-points-dentrée)
14. [Méthodologie de travail](#14-méthodologie-de-travail)
15. [Perspectives d'amélioration](#15-perspectives-damélioration)
16. [Auteure & remerciements](#16-auteure--remerciements)

---

## 1. Présentation du projet

**BEL Travel** est une plateforme web innovante qui simplifie et optimise la **recherche et la réservation de circuits touristiques internationaux**, en intégrant un **assistant conversationnel intelligent**.

Inspiré par son nom évocateur, *BEL Travel* allie la beauté du voyage (« **BEL** ») et l'aventure (« **Travel** ») pour offrir une expérience de réservation **fluide, sécurisée et personnalisée**, adaptée aux voyageurs modernes en quête de simplicité, de fiabilité et d'accessibilité multilingue.

La plateforme permet aux voyageurs de :

- **rechercher** des offres selon leurs critères (destination, catégorie, budget, durée, note) ;
- être **guidés par un chatbot multilingue** basé sur l'IA dans le choix de leur voyage ;
- effectuer une **réservation sécurisée avec paiement intégré** (validation de carte Visa / Mastercard en temps réel) ;
- cumuler et convertir des points via un **programme de fidélité gamifié** ;
- tout cela dans une interface **responsive** disponible en **français, anglais et arabe (avec RTL)**, avec une devise unifiée en **MAD (dirham marocain)**.

> Le projet couvre l'intégralité du cycle de vie logiciel : analyse, conception UML, développement, intégration, tests et déploiement.

---

## 2. Problématique & objectifs

### Problématique

Avec la multiplication des offres de voyages en ligne et la complexité croissante du processus de réservation, les voyageurs peinent à trouver rapidement des circuits correspondant à leurs critères **dans un environnement sécurisé et fiable**. Ce phénomène engendre :

- une **perte de temps** significative ;
- une **expérience utilisateur dégradée** ;
- des **risques de surréservation** ;
- un **manque de personnalisation** et d'assistance durant le parcours de réservation.

### Objectifs

| # | Objectif |
|---|----------|
| 1 | **Personnaliser** l'expérience de recherche via un chatbot multilingue (FR / EN / AR) basé sur l'IA, guidant l'utilisateur selon ses préférences (budget, destination, durée). |
| 2 | **Sécuriser** la réservation par une validation de carte bancaire en temps réel et un mécanisme **anti-surréservation par créneau**. |
| 3 | **Automatiser** l'intégralité du parcours client, de la recherche à la confirmation, avec paiement intégré et génération automatique des confirmations. |
| 4 | **Assurer** une expérience multilingue et inclusive : 3 langues, gestion RTL pour l'arabe, devise MAD, interface responsive. |
| 5 | **Fidéliser** grâce à un programme gamifié : accumulation de points, niveaux et récompenses. |
| 6 | **Garantir** la sécurité des données : BCrypt, authentification OAuth 2.0, validation serveur rigoureuse des paiements. |

---

## 3. Fonctionnalités

### 3.1 Espace voyageur (vitrine)

| Module | Détail |
|---|---|
| **Authentification & rôles** | Inscription / connexion sécurisées (email + mot de passe ou **Google Identity Services / OAuth 2.0**), profils **VOYAGEUR / CLIENT** et **ADMIN**. |
| **Recherche & filtres** | Recherche de circuits par **destination, catégorie, prix, popularité et note**. |
| **Détail d'un circuit** | Galerie d'images, description, **itinéraire**, **calendrier des départs** disponibles avec places restantes, **vue panoramique 360°**. |
| **Réservation en 3 étapes** | ① Informations voyageur et participants → ② **Paiement carte bancaire** (Visa / Mastercard validée en temps réel) → ③ Confirmation. |
| **Anti-surréservation** | Gestion des places **par créneau de départ** : les places restantes sont recalculées dynamiquement, une réservation close bloque le créneau. |
| **Coupons de réduction** | Application d'un code promotionnel au moment de la réservation. |
| **Programme de fidélité** | Points accumulés, **niveaux** (ex. niveau **OR**), **conversion des points en coupons** (ex. 100 pts → 10 MAD), récompenses par palier (1, 3, 5, 10 voyages). |
| **Mes réservations** | Statut, montant payé, **numéro de carte masqué**, téléchargement du **planning PDF**. |
| **Favoris & avis** | Mise en favori des circuits, dépôt et consultation d'avis notés avec visibilité gérée. |
| **Profil** | Modification des informations personnelles et du mot de passe. |
| **Assistant de voyage (chatbot)** | Assistant conversationnel multilingue (FR / EN / AR + RTL) qui propose des destinations avec **durée et prix « à partir de »**. |

### 3.2 Espace administrateur

| Module | Détail |
|---|---|
| **Tableau de bord** | Statistiques : nombre de réservations, taux de satisfaction, **top destinations**, **répartition des budgets**, réservations récentes avec montant et statut. |
| **Gestion des voyages** | CRUD complet des circuits (titre, destination, prix, durée, catégorie, statut), **images**, **itinéraires**, **places par créneau**. |
| **Liste des réservations** | Référence, client, voyage, dates, participants, montant, informations de paiement, statut, date et **lien PDF**. |
| **Gestion des clients** | Nom, email, date d'inscription, nombre de devis, rôle (CLIENT / ADMIN), actions sur les comptes. |
| **Paramétrage de l'agence** | Configuration des informations générales de l'agence. |

### 3.3 Assistant intelligent (chatbot)

- Basé sur **l'API Groq** avec le modèle **Llama 3.1 8B Instruct**.
- **Prompt système strict** : l'assistant doit s'appuyer **uniquement** sur le catalogue réel de l'agence (offres, prix en MAD, durées) et **il lui est interdit d'inventer des offres ou des tarifs**.
- Comprend et répond en **français, anglais et arabe**, avec affichage **RTL** pour l'arabe.
- Aide à la décision : recommandation de circuits selon le **budget**, la **destination** et la **durée** exprimés par le voyageur.

---

## 4. Captures d'écran

> Captures extraites du rapport de projet (chapitre 4 — *Présentation des interfaces*).

### 4.1 Parcours visiteur

<table>
<tr>
<td align="center" width="50%">
<img src="docs/screenshots/02-page-connexion.jpg" alt="Page de connexion" /><br />
<b>Page de connexion</b><br />
<sub>Email + mot de passe, case « Remember me », mot de passe oublié et <b>« Continuer avec Google »</b>.</sub>
</td>
<td align="center" width="50%">
<img src="docs/screenshots/03-page-inscription.jpg" alt="Page d'inscription" /><br />
<b>Page d'inscription</b><br />
<sub>Formulaire épuré (nom, prénom, email, mot de passe + confirmation) avec validations en temps réel et inscription via Google.</sub>
</td>
</tr>
<tr>
<td align="center" colspan="2">
<img src="docs/screenshots/04-page-accueil.jpg" alt="Page d'accueil" width="100%" /><br />
<b>Page d'accueil</b><br />
<sub>Coordonnées de l'agence (téléphone, email, agrément), navigation <i>Accueil / Circuits / Excursions</i>, slogan, accès rapides aux circuits et excursions avec barre de recherche, et statistiques de fiabilité (50k+ voyages réservés, 300k+ vols réservés, 100k+ voyageurs satisfaits, 30+ ans d'expérience).</sub>
</td>
</tr>
<tr>
<td align="center" colspan="2">
<img src="docs/screenshots/05-circuits-voyages-populaires.jpg" alt="Circuits et voyages populaires" width="100%" /><br />
<b>Circuits &amp; voyages populaires</b><br />
<sub>Offres les plus réservées au départ de Marrakech avec prix et prochaines dates de départ, puis destinations mises en avant (<i>Le Caire, Tanzanie, Le Cap</i>) avec durée, note et bouton de réservation — plus une offre « Exotique ».</sub>
</td>
</tr>
</table>

### 4.2 Parcours de réservation

<table>
<tr>
<td align="center" width="50%">
<img src="docs/screenshots/06-detail-circuit.jpg" alt="Détail du circuit" /><br />
<b>Détail du circuit</b><br />
<sub>« Safari Tanzanie &amp; Zanzibar – 10 jours » : prix (24 189 MAD), description des lieux visités, galerie, lien vers l'itinéraire et <b>calendrier complet des départs</b> avec places restantes par créneau.</sub>
</td>
<td align="center" width="50%">
<img src="docs/screenshots/07-reservation.jpg" alt="Réservation" /><br />
<b>Réservation — étape 1</b><br />
<sub>Indicateur d'étapes (Informations → Paiement), dates et créneau choisis, places restantes, formulaire voyageur, nombre de participants, total à payer et champ code coupon.</sub>
</td>
</tr>
<tr>
<td align="center" colspan="2">
<img src="docs/screenshots/08-mes-reservations.jpg" alt="Mes réservations" width="100%" /><br />
<b>Mes réservations</b><br />
<sub>Liste des réservations du client : référence (ex. <code>RES-2026-A7031CFB</code>), statut <i>Confirmée</i>, voyage, destination, dates, participants, montant payé, <b>derniers chiffres de la carte</b> et lien vers le <b>planning PDF</b>.</sub>
</td>
</tr>
</table>

> **Étape 2 — Paiement** : formulaire sécurisé avec carte bancaire, date d'expiration, CVV et titulaire, montant total, bouton de retour / finalisation, indicateurs de réservation close et **compteurs de temps avant la clôture** du créneau.

### 4.3 Espace client &amp; assistant IA

<table>
<tr>
<td align="center" width="50%">
<img src="docs/screenshots/09-tableau-de-bord-client.jpg" alt="Tableau de bord client" /><br />
<b>Tableau de bord client</b><br />
<sub>Message de bienvenue personnalisé avec la date, solde de <b>points</b> et <b>niveau OR</b>, programme de fidélité détaillant les avantages par palier, conversion des points en coupon et navigation du compte (profil, favoris, réservations, avis).</sub>
</td>
<td align="center" width="50%">
<img src="docs/screenshots/13-assistant-de-voyage.jpg" alt="Assistant de voyage (chatbot)" /><br />
<b>Assistant de voyage (chatbot)</b><br />
<sub>Assistant connecté répondant à la demande du voyageur en listant les destinations disponibles (Égypte, Tanzanie, Afrique du Sud) avec leur <b>durée</b> et leur prix <b>« à partir de »</b>, ici en <b>arabe (affichage RTL)</b>, avec un champ de saisie pour poursuivre la conversation.</sub>
</td>
</tr>
</table>

### 4.4 Espace administrateur

<table>
<tr>
<td align="center" colspan="2">
<img src="docs/screenshots/11-admin-tableau-de-bord.jpg" alt="Tableau de bord administrateur" width="100%" /><br />
<b>Tableau de bord administrateur</b><br />
<sub>Message de bienvenue avec la date, indicateurs (16 réservations, 100 % satisfaits, chiffre d'affaires), <b>top destinations</b>, <b>répartition des budgets</b>, tableau des réservations récentes avec montants et statuts, accès aux rubriques de gestion et déconnexion.</sub>
</td>
</tr>
<tr>
<td align="center" width="50%">
<img src="docs/screenshots/10-admin-gestion-voyages.jpg" alt="Gestion des voyages" /><br />
<b>Gestion des voyages</b><br />
<sub>Recherche, filtres (destination, statut) et tableau listant tous les circuits : destination, durée, prix, statut <i>Actif</i> et actions de gestion — avec bouton « Ajouter un voyage ».</sub>
</td>
<td align="center" width="50%">
<img src="docs/screenshots/12-admin-liste-reservations.jpg" alt="Liste des réservations" /><br />
<b>Liste des réservations</b><br />
<sub>Toutes les réservations : référence, client, voyage, dates, participants, montant, informations de paiement, statut <i>Confirmée</i>, date et <b>lien PDF</b> par réservation.</sub>
</td>
</tr>
</table>

> **Gestion des clients** : recherche et tableau des comptes inscrits (nom, email, date d'inscription, nombre de devis, rôle CLIENT / ADMIN, actions).

---

## 5. Architecture

BEL Travel suit une **architecture 3-tiers** découplée : un **frontend SPA** en React consomme une **API REST JSON** exposée par un **backend Spring Boot**, qui persiste les données dans **MySQL**. Deux services externes complètent l'ensemble : l'**API Groq** (IA) et **Google Identity Services** (OAuth 2.0).

### 5.1 Vue d'ensemble

```mermaid
flowchart TB
    subgraph CLIENT["🖥️ Côté client — Navigateur"]
        direction TB
        UI["UI Client<br/>Circuits · Vue 360° · Chatbot"]
        FE["Frontend — React 18 + Tailwind CSS"]
        STATE["Gestion d'état<br/>Context / Redux"]
        AUTH["Authentification<br/>OAuth 2.0"]
        UI --> FE
        FE --> STATE
        FE --> AUTH
    end

    subgraph EXT["☁️ Services externes"]
        GROQ["API Groq<br/>Llama 3.1 8B"]
        GOOGLE["Google Identity Services<br/>OAuth 2.0"]
    end

    subgraph SRV["⚙️ Serveur — Backend"]
        API["API REST / JSON<br/>Spring Boot 4.1 (Java)<br/>Controllers → Services → Repositories"]
    end

    subgraph DB["🗄️ Persistance"]
        MYSQL[("MySQL 8")]
    end

    FE -- "Appels API REST / JSON (HTTPS)" --> API
    AUTH -. "Google OAuth" .-> GOOGLE
    API -. "Module IA<br/>Chatbot multilingue" .-> GROQ
    API -- "JPA / Hibernate" --> MYSQL
```

### 5.2 Description des couches

| Couche | Rôle | Technologies |
|---|---|---|
| **Présentation (client)** | Interface utilisateur réactive, gestion de l'état, routing, appels HTTP, rendu responsive et multilingue (RTL inclus) | React 18, Tailwind CSS, JavaScript (ES6+), HTML5, CSS3 |
| **Métier (serveur)** | Exposition des API REST, règles métier (disponibilités, coupons, fidélité), sécurité, intégration IA | Spring Boot 4.1, Java, Spring Web, Spring Data JPA, Spring Security |
| **Persistance** | Stockage relationnel des utilisateurs, circuits, réservations, avis, coupons, images, favoris, devis | MySQL 8, Hibernate |
| **Services externes** | Génération des réponses du chatbot, authentification fédérée | Groq API (Llama 3.1 8B), Google Identity Services (OAuth 2.0) |
| **Serveur d'application** | Hébergement du backend Java | Apache Tomcat |
| **Environnement de dev** | Base de données locale, serveur web | XAMPP |

### 5.3 Pattern applicatif

```
Requête HTTP (JSON)
    │
    ▼
Controller  (REST — validation de la requête, codes HTTP)
    │
    ▼
Service     (règles métier — disponibilité, coupons, points, paiement)
    │
    ▼
Repository  (Spring Data JPA)
    │
    ▼
Entités  ⇄  MySQL 8
```

- **Frontend** organisé en **composants réutilisables** (pages, layouts, cartes de circuit, formulaires, panneaux d'administration).
- **Backend** organisé en **MVC / couches** (contrôleurs, services, repositories, entités, DTO).
- **Communication** exclusivement en **JSON** sur HTTPS.

---

## 6. Modèle de données

Le diagramme de classes du projet s'articule autour de **8 entités principales** :

```mermaid
classDiagram
    class Utilisateur {
        Long id
        String nom
        String email
        String telephone
        String adresse
        Int points
        String niveau
        Role role
        String motDePasseHash
    }

    class Voyage {
        Long id
        String titre
        String description
        String destination
        BigDecimal prix
        Date dateDebut
        Date dateFin
        Int dureeJours
        Int placesDisponibles
        String categorie
        String saison
        String statut
    }

    class Reservation {
        Long id
        String reference
        Int participants
        BigDecimal montant
        Date dateDebut
        Date dateFin
        String etat
        String carteMasquee
    }

    class Avis {
        Long id
        Int note
        String commentaire
        Date date
        Boolean visible
    }

    class Image {
        Long id
        String nom
        String url
        String description
        Boolean principale
    }

    class Favori {
        Long id
        Date dateAjout
    }

    class Devis {
        Long id
        String reference
        Date dateDebut
        Date dateFin
        Int participants
        BigDecimal prix
        String etat
    }

    class Coupon {
        Long id
        String code
        BigDecimal valeur
        Date dateDebut
        Date dateFin
        Boolean utilise
    }

    Utilisateur "1" --> "*" Reservation : effectue
    Utilisateur "1" --> "*" Avis : rédige
    Utilisateur "1" --> "*" Favori : ajoute
    Utilisateur "1" --> "*" Devis : demande
    Utilisateur "1" --> "*" Coupon : possède
    Voyage "1" --> "*" Reservation : concerne
    Voyage "1" --> "*" Avis : reçoit
    Voyage "1" --> "*" Image : illustre
    Voyage "1" --> "*" Favori : est mis en
    Voyage "1" --> "*" Devis : porte sur
    Coupon "1" --> "*" Reservation : appliqué à
```

**Dictionnaire synthétique**

| Entité | Champs clés |
|---|---|
| **Voyage** (Séjour) | titre, description, destination, prix, dates de départ, durée (jours), places, catégorie, saison, statut |
| **Utilisateur** | nom, email, téléphone, adresse, points de fidélité, niveau, rôle |
| **Réservation** | référence, nombre de participants, montant, dates, état, coordonnées bancaires (masquées) |
| **Avis** | note, commentaire, date, visibilité |
| **Image** | nom, URL, description, image principale |
| **Favori** | utilisateur ↔ voyage |
| **Devis** | référence, dates, participants, prix, état |
| **Coupon** | code, valeur, dates de validité, utilisé |

Exemple de références générées : `RES-2026-A7031CFB`.

---

## 7. Flux applicatifs clés

### 7.1 Parcours de réservation

```mermaid
sequenceDiagram
    actor V as Voyageur
    participant F as Frontend (React)
    participant B as Backend (Spring Boot)
    participant D as MySQL

    V->>F: Choisit un circuit
    F->>B: GET /api/voyages/{id}
    B->>D: SELECT voyage + créneaux
    D-->>B: Voyage + places par créneau
    B-->>F: Détail du circuit
    V->>F: Sélectionne une date de départ
    V->>F: Saisit informations + participants (+ coupon)
    F->>B: POST /api/reservations (pré-réservation)
    B->>D: Vérifie places disponibles du créneau
    D-->>B: Places OK
    B-->>F: Récapitulatif + montant
    V->>F: Saisit carte bancaire (Visa / Mastercard)
    F->>B: POST /api/reservations/{id}/paiement
    B->>B: Validation serveur + validation carte
    B->>D: Enregistre réservation · décrémente places · points fidélité
    B-->>F: Réservation confirmée
    F-->>V: Confirmation + planning PDF
```

### 7.2 Assistant conversationnel

```mermaid
sequenceDiagram
    actor V as Voyageur
    participant F as Widget Chat (React)
    participant B as Backend (Spring Boot)
    participant G as API Groq (Llama 3.1 8B)

    V->>F: « Je cherche un safari de 10 jours »
    F->>B: POST /api/chat { message, langue }
    B->>B: Contexte = catalogue réel des offres (prix MAD, durées)
    B->>G: Prompt système strict + historique + catalogue
    G-->>B: Réponse (destinations, durées, prix « à partir de »)
    B-->>F: Réponse JSON
    F-->>V: Suggestions (Égypte · Tanzanie · Afrique du Sud)
```

> **Règle d'or du prompt système** : l'assistant **ne peut pas inventer** d'offres ni de prix ; il ne s'appuie que sur les données réelles de l'agence.

### 7.3 Mécanisme anti-surréservation

1. Chaque voyage possède des **créneaux de départ** avec un quota de places.
2. Lors de l'affichage du détail et de la réservation, les **places restantes** sont recalculées dynamiquement.
3. Une réservation **close** (compteur épuisé) ne peut plus être sélectionnée : le créneau est verrouillé côté serveur.
4. La décrémentation des places est **transactionnelle**, ce qui empêche deux voyageurs de réserver la même dernière place.

---

## 8. Sécurité

| Axe | Mise en œuvre |
|---|---|
| **Mots de passe** | Hachage **BCrypt** — aucun mot de passe en clair en base. |
| **Authentification fédérée** | **Google Identity Services / OAuth 2.0** (connexion et inscription via Google). |
| **Autorisation** | Rôles **VOYAGEUR / CLIENT** et **ADMIN** — les routes d'administration sont protégées. |
| **Paiement** | Validation **côté serveur** rigoureuse des données bancaires, contrôle de format de carte, `CVV` et date d'expiration ; seuls les **4 derniers chiffres** de la carte sont conservés/affichés. |
| **Transport** | **HTTPS** en production. |
| **Anti-surréservation** | Verrou transactionnel sur les créneaux. |
| **Validation des entrées** | Contrôles systématiques des requêtes côté API. |
| **Données personnelles** | Conformité progressive aux exigences de protection des données (objectif RGPD en perspective). |

---

## 9. Internationalisation

- **3 langues** : 🇫🇷 Français, 🇬🇧 English, 🇸🇦 العربية.
- **Support RTL** (right-to-left) complet pour l'arabe : mise en page miroir, alignements et icônes adaptés.
- **Devise unifiée** : **MAD** (dirham marocain), affichage cohérent sur toute la plateforme.
- **Assertion de langues** : le chatbot répond dans la langue du voyageur.
- **Interface responsive** : adaptation **mobile / tablette / desktop**.

---

## 10. Stack technique

| Couche | Technologie | Version | Usage |
|---|---|---|---|
| **Frontend** | React | 18 | SPA, composants réutilisables |
| | Tailwind CSS | — | Design system et responsive |
| | JavaScript (ES6+) | — | Logique côté client |
| | HTML5 / CSS3 | — | Structure et styles |
| **Backend** | Java | 17+ | Langage serveur |
| | Spring Boot | 4.1 | API REST, services |
| | Spring Data JPA / Hibernate | — | Persistance |
| | Spring Security | — | Authentification & autorisation |
| **Base de données** | MySQL | 8 | Stockage relationnel |
| **Serveur d'application** | Apache Tomcat | — | Conteneur du backend |
| | XAMPP | — | Environnement local (MySQL, Apache) |
| **IA** | API Groq | — | Inférence LLM |
| | Llama 3.1 8B Instruct | — | Modèle de l'assistant |
| **Sécurité** | BCrypt | — | Hachage des mots de passe |
| | Google Identity Services | — | OAuth 2.0 |
| **Outils** | Spring Initializr | — | Génération du squelette Spring Boot |
| | Power AMC | — | Modélisation UML |
| | Postman | — | Tests des API REST |
| | Git | — | Versioning |
| | VS Code / IntelliJ IDEA CE | — | Éditeurs |

---

## 11. Organisation du code

Le dépôt suit une organisation **mono-repo** : `back/` (Spring Boot) et `front/` (React), accompagnés de la documentation et des captures d'écran.

```text
BEL_TRAVEL/
├── README.md
├── docs/
│   └── screenshots/                     # Captures d'écran (extraites du rapport)
├── back/                                # Backend Spring Boot (Gradle)
│   ├── build.gradle / settings.gradle
│   ├── gradlew / gradlew.bat / gradle/
│   ├── docs/diagrams/                   # Diagrammes UML (PlantUML)
│   ├── uploads/images/                  # Images des circuits servies par l'API
│   ├── scripts/                         # Scripts Python de maintenance (itinéraires,
│   │                                    # panoramas 360°, conversion EUR->MAD)
│   └── src/
│       ├── main/java/org/example/back/
│       │   ├── BackApplication.java     # Point d'entrée Spring Boot
│       │   ├── DataLoader.java          # Jeu de données initial
│       │   ├── controllers/             # Sejour, Reservation, Utilisateur,
│       │   │                            # Client, Admin, Image, Itineraire, GoogleAuth
│       │   ├── services/                # Règles métier
│       │   ├── repositories/            # Spring Data JPA
│       │   ├── entities/                # Entités JPA (mapping MySQL)
│       │   ├── dto/                     # Objets de transfert
│       │   └── config/                  # Configuration (CORS, etc.)
│       ├── main/resources/              # application.properties, application-h2.properties
│       └── test/java/...                # Tests (profil H2 en mémoire)
├── front/                               # Frontend React 18 + Tailwind CSS
│   ├── package.json                     # react-scripts, Tailwind, Photo Sphere Viewer
│   ├── postcss.config.js / tailwind.config.js
│   ├── .env                             # Variables d'environnement (non versionné)
│   ├── public/
│   ├── scripts/                         # Scripts Python de maintenance (itinéraires,
│   │                                    # panoramas 360°, conversion EUR->MAD)
│   └── src/
│       ├── api.js                       # Client HTTP vers l'API REST
│       ├── App.jsx / index.jsx          # Routage et point d'entrée
│       ├── pages/                       # Accueil, Circuits, Réservation, Admin…
│       ├── components/                  # Dont ChatBot.jsx (assistant IA)
│       ├── contexts/                    # AuthContext, LanguageContext (i18n)
│       ├── hooks/                       # Hooks personnalisés
│       ├── data/                        # Contenus et traductions
│       ├── styles/                      # Styles globaux
│       └── utils/                       # Fonctions utilitaires
```

### Packages Java

| Package | Contenu |
|---|---|
| `org.example.back.controllers` | Points d'entrée REST (`SejourController`, `ReservationController`, `UtilisateurController`, `ClientController`, `AdminController`, `ImageController`, `ItineraireController`, `GoogleAuthController`) |
| `org.example.back.services` | Logique métier (disponibilités, réservations, itinéraires…) |
| `org.example.back.repositories` | Interfaces Spring Data JPA |
| `org.example.back.entities` | Entités persistées (`Sejour`, `Utilisateur`, `Reservation`, `Avis`, `Image`, `Itineraire`, `Depart`…) |
| `org.example.back.dto` | DTO de requêtes / réponses |
| `org.example.back.config` | Configuration applicative |

---

## 12. Installation & démarrage

### Prérequis

- **Java 17+** (le wrapper Gradle est fourni dans `back/`)
- **Node.js 18+** et **npm**
- **MySQL 8** (le profil `h2` permet de lancer le backend sans MySQL)
- Une clé **Groq API** pour l'assistant IA ([console.groq.com](https://console.groq.com))
- Un **identifiant OAuth Google** pour la connexion Google ([console.cloud.google.com](https://console.cloud.google.com))

### 1) Base de données

```sql
CREATE DATABASE bel_travel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2) Backend (Spring Boot — port 8080)

```bash
cd back
```

Configurer `src/main/resources/application.properties` :

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/bel_travel
spring.datasource.username=root
spring.datasource.password=

spring.jpa.hibernate.ddl-auto=update
server.port=8080

# Authentification Google (OAuth 2.0)
google.client.id=VOTRE_CLIENT_ID.apps.googleusercontent.com
```

Lancer l'API :

```bash
./gradlew bootRun        # Linux / macOS
gradlew.bat bootRun      # Windows
# API disponible sur http://localhost:8080/api
```

> Mode sans MySQL (base H2 en mémoire) : `./gradlew bootRun --args='--spring.profiles.active=h2'`

### 3) Frontend (React — port 3000)

```bash
cd front
npm install
```

Créer `front/.env` (non versionné) :

```env
SKIP_PREFLIGHT_CHECK=true
DISABLE_ESLINT_PLUGIN=true

REACT_APP_API_BASE=http://localhost:8080/api

# Assistant IA (ChatBot.jsx) — jamais commitée
REACT_APP_GROQ_API_KEY=votre_cle_groq
```

Puis :

```bash
npm start      # http://localhost:3000
npm run build  # build de production dans front/build
```

### Variables d'environnement

| Variable | Emplacement | Description |
|---|---|---|
| `REACT_APP_API_BASE` | `front/.env` | URL de base de l'API REST (défaut : `http://localhost:8081/api`) |
| `REACT_APP_GROQ_API_KEY` | `front/.env` | Clé de l'API Groq utilisée par l'assistant |
| `google.client.id` | `back/.../application.properties` | Identifiant client OAuth 2.0 Google |

> ⚠️ **Aucune clé API ne doit être commitée.** `.env`, `node_modules/`, `build/` et `.gradle/` sont ignorés par Git.

---

## 13. API REST (principaux points d'entrée)

> Base : REACT_APP_API_BASE (par défaut http://localhost:8080/api).

| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Inscription d'un voyageur |
| `POST` | `/api/auth/login` | Connexion (email + mot de passe) |
| `POST` | `/api/auth/google` | Connexion via Google (OAuth 2.0) |
| `GET` | `/api/voyages` | Liste des circuits (filtres : destination, catégorie, prix, note) |
| `GET` | `/api/voyages/{id}` | Détail d'un circuit + créneaux et places restantes |
| `GET` | `/api/voyages/populaires` | Circuits et voyages populaires |
| `POST` | `/api/reservations` | Création d'une pré-réservation |
| `POST` | `/api/reservations/{id}/paiement` | Paiement et confirmation |
| `GET` | `/api/reservations/mes-reservations` | Réservations du client connecté |
| `GET` | `/api/reservations/{id}/planning` | Génération du planning PDF |
| `POST` | `/api/coupons/valider` | Validation d'un coupon de réduction |
| `GET` | `/api/fidelite/points` | Solde de points et niveau |
| `POST` | `/api/fidelite/convertir` | Conversion de points en coupon |
| `POST` / `DELETE` | `/api/favoris/{voyageId}` | Ajout / retrait d'un favori |
| `POST` | `/api/avis` | Dépôt d'un avis |
| `POST` | `/api/chat` | Assistant conversationnel (IA) |
| `GET` | `/api/admin/stats` | Statistiques du tableau de bord admin |
| `GET/POST/PUT/DELETE` | `/api/admin/voyages` | CRUD des circuits |
| `GET` | `/api/admin/reservations` | Toutes les réservations |
| `GET` | `/api/admin/clients` | Liste des clients |

> Chemins indicatifs — à ajuster selon les contrôleurs réellement implémentés.

---

## 14. Méthodologie de travail

Le projet a été mené selon la **méthodologie en cascade (waterfall)**, avec un découpage en **5 phases** planifié par un **diagramme de Gantt** :

```text
Initiation  →  Planning  →  Exécution  →  Test  →  Déploiement
   Phase         Phase        Phase       Phase       Phase
```

| Phase | Contenu |
|---|---|
| **Initiation** | Analyse du contexte, problématique, étude fonctionnelle et besoins non fonctionnels. |
| **Planning** | Planification des tâches, estimation des charges, diagramme de Gantt. |
| **Exécution** | Conception UML (cas d'utilisation, séquence, classes), développement du backend, du frontend et de l'assistant IA. |
| **Test** | Tests des API REST avec **Postman**, tests fonctionnels du parcours de réservation. |
| **Déploiement** | Mise en production sur serveurs dédiés, disponibilité optimale pour les voyageurs. |

**Exigences non fonctionnelles cibles**

| Critère | Objectif |
|---|---|
| Chargement des pages | < 3 s |
| Temps de recherche | < 2 s |
| Disponibilité | ≥ 99 % |
| Sécurité | HTTPS, BCrypt, OAuth 2.0 |
| Compatibilité | Responsive (mobile / tablette / desktop) |
| Langues | FR / EN / AR (RTL) |
| Devise | MAD |
| Maintenabilité | Architecture MVC, composants réutilisables |

---

## 15. Perspectives d'amélioration

- 🔒 **Renforcement de la sécurité** : authentification avancée, protection des données sensibles, conformité complète au **RGPD**.
- 🤖 **Amélioration du module IA** : compréhension plus fine des demandes, mémoire conversationnelle.
- 💳 **Passerelle de paiement sécurisée** réelle (CMI, Stripe…) en plus de la validation actuelle.
- 📱 **Application mobile** pour les voyageurs.
- 📊 **Tableau de bord de suivi** des réservations et statistiques avancées.
- 🔔 **Système de notifications** (email, SMS, push).
- 🧪 **Déploiement pilote** en agence de voyage pour mesurer l'impact sur le taux de conversion et la satisfaction client.

---

## 16. Auteure & remerciements

<div align="center">

**Réalisé par** Ahmed Benidar
**Encadré par** Mme Bouchra Laaziri
**Filière** Ingénierie Informatique & Réseau — 2025 / 2026

*« BEL Travel démontre le potentiel de l'intelligence artificielle au service du tourisme en ligne. »*

</div>

---

<div align="center">
<sub>© 2026 BEL Travel — Projet académique. Toutes les marques citées appartiennent à leurs propriétaires respectifs.</sub>
</div>
