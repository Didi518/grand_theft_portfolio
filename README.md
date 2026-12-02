# Grand Theft Developer

> **Portfolio interactif de développeur full-stack, inspiré de l'univers visuel et stylistique de GTA VI.**

[![Vite](https://img.shields.io/badge/Vite-8.3.6-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-38BDF8?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![GSAP](https://img.shields.io/badge/GSAP-3.15.1-88CE02?style=flat&logo=greensock&logoColor=white)](https://greensock.com/gsap/)
[![License: Private](https://img.shields.io/badge/License-Private-red.svg)](./package.json)

---

## 📌 À propos du projet

**Grand Theft Developer** est un portfolio web immersif haut de gamme conçu pour **Kevin**, développeur full-stack basé à Montpellier. Le projet fusionne le design iconique, les animations fluides et l'ambiance néon rétro-futuriste inspirée de la franchise *Grand Theft Auto* (GTA VI), tout en maintenant des standards de performance et d'ergonomie irréprochables.

* **Auteur / Développeur :** Kevin
* **Localisation :** Montpellier, France
* **Disponibilité :** Printemps 2027 (Freelance / CDI, à distance ou sur site)
* **Disclaimer :** Portfolio de fan, style GTA VI. Sans aucun lien officiel avec Rockstar Games.

---

## 🚀 Fonctionnalités principales

- **Séquence d'introduction immersive** : Écran de chargement stylisé et animations d'introduction synchronisées (`src/intro/`).
- **Défilement fluide haute performance** : Intégration de la bibliothèque **Lenis** pour un *smooth scrolling* maîtrisé.
- **Animations complexes & Scrubs** : Utilisation poussée de **GSAP** pour animer les transitions, les carousels et les effets liés au défilement (`src/scroll/`).
- **Design System Rétro-Néon** : Esthétique visuelle inspirée des menus de jeux vidéo, typographies percutantes et palettes de couleurs sombres et vibrantes.
- **Sections interactives complètes** :
  - **Hero Section** : Accroche percutante, mise en avant des technologies clés (React, Node.js, PostgreSQL) et badges de disponibilité.
  - **Projets / Cas pratiques** : Vitrine des réalisations (*6 Stars Food*, *Vicecode*, *GroovyTube*) avec liens externes et descriptions détaillées.
  - **Services** : Présentation des prestations (« Sauvetage de code » & « Création full-stack »).
  - **Bio & Localisation** : Présentation de Kevin et de son attachement à l'écosystème tech de Montpellier.
  - **Blog & Témoignages** : Carousels dynamiques d'articles de blog et retours clients.
- **Responsive Design** : Expérience utilisateur optimisée sur mobile, tablette et desktop avec menu de navigation mobile dédié.

---

## 🛠️ Stack technique

| Domaine | Technologies / Bibliothèques |
|---|---|
| **Framework UI** | React 19 (`react`, `react-dom`) |
| **Build & Dev Tool** | Vite |
| **Styles** | Tailwind CSS v4 (`@tailwindcss/vite`, `tailwindcss`) |
| **Animations** | GSAP (GreenSock Animation Platform v3.15) |
| **Smooth Scroll** | Lenis v1.3 |
| **Qualité & Linter** | ESLint (`@eslint/js`, `eslint-plugin-react-hooks`) |

---

## 📂 Structure du projet

```text
grand-theft-developer/
├── public/                 # Assets statiques publics
├── src/
│   ├── assets/             # Images, icônes et médias localisés
│   ├── components/         # Composants React de l'interface
│   │   ├── Collections.jsx # Carousels de cartes larges (disponibilité, communauté, etc.)
│   │   ├── Footer.jsx      # Pied de page et réseaux sociaux
│   │   ├── Hero.jsx        # Section d'accueil principale
│   │   ├── MeetTheDeveloper.jsx # Vitrine projets et présentation
│   │   ├── Miami.jsx       # Section biographique (Montpellier)
│   │   ├── Navbar.jsx      # Barre de navigation et menu mobile
│   │   └── Services.jsx    # Section prestations de services
│   ├── intro/              # Séquence de chargement et d'introduction initiale
│   ├── scroll/             # Gestion du défilement, curseur lumineux et scrubs vidéo
│   ├── App.jsx             # Composant racine de l'application
│   ├── content.js          # Source de vérité textuelle (français)
│   ├── index.css           # Styles globaux et variables CSS personnalisées
│   └── main.jsx            # Point d'entrée React
├── tools/                  # Scripts ou outils utilitaires additionnels
├── CONTENT.md              # Spécifications textuelles et documentation des contenus
├── AGENTS.md               # Guide d'instructions pour les agents IA / assistants
├── eslint.config.js        # Configuration du linter ESLint
├── index.html              # Template HTML principal
├── package.json            # Dépendances et scripts npm
└── vite.config.js          # Configuration du bundler Vite
```

---

## ⚙️ Installation et lancement

### Prérequis
Assurez-vous d'avoir installé **Node.js** (recommandé : version 18 ou supérieure) ainsi que **npm**.

### 1. Cloner le dépôt et installer les dépendances
```bash
git clone <url-du-depot>
cd grand-theft-developer
npm install
```

### 2. Lancer le serveur de développement (HMR)
```bash
npm run dev
```
L'application sera accessible localement sur `http://localhost:5173` (ou le port indiqué dans votre terminal).

### 3. Compiler pour la production
Pour générer les fichiers optimisés dans le dossier `dist/` :
```bash
npm run build
```

### 4. Prévisualiser la version de production
```bash
npm run preview
```

### 5. Lancer le linter
Pour vérifier la qualité et la conformité du code :
```bash
npm run lint
```

---

## 📄 Gestion des contenus (`content.js` & `CONTENT.md`)

Tous les textes, libellés, liens de projets, articles de blog et sections du portfolio sont centralisés dans **`src/content.js`**, en accord strict avec les spécifications rédigées dans **`CONTENT.md`**. Toute modification textuelle doit y être effectuée pour garantir la cohérence globale de l'application.

---

## 🛡️ Licence

Ce projet est développé à des fins de portfolio personnel. Tous droits réservés. L'univers visuel s'inspire de *Grand Theft Auto VI* (propriété de Rockstar Games).
