// Every word on the page, from CONTENT.md. CONTENT.md is the source of truth: keep this in sync.

export const DISCLAIMER =
  'Portfolio de fan, style GTA VI. Sans lien avec Rockstar Games.'

export const page = {
  title: 'Grand Theft Developer · Kevin, développeur full-stack',
  description: `Portfolio de Kevin, développeur full-stack à Montpellier. ${DISCLAIMER}`,
  logoAlt: 'Grand Theft Developer',
}

// Every link on the page. Internal navigation is live; sample destinations remain '#'.
export const LINKS = {
  top: '#',
  navigation: [
    '#',
    '#projets',
    '#services',
    '#a-propos',
    '#clients',
    '#blog',
    '#contact',
  ],
  hire: '/cv.pdf',
  meet: '#a-propos',
  ride: '#projets',
  projects: [
    'https://mern-eats-frontend.onrender.com/',
    'https://groovy-tube.vercel.app/videos/31635d99-6e2b-4f2a-9834-050923f1e8f7',
    'https://groovy-tube.vercel.app/',
  ],
  repositories: [
    [
      {
        label: 'Front-end',
        url: 'https://github.com/Didi518/mern_eats_frontend',
      },
      {
        label: 'Back-end',
        url: 'https://github.com/Didi518/mern_eats_backend',
      },
    ],
    [
      {
        label: 'Code source',
        url: 'https://github.com/Didi518/vicecode',
      },
    ],
    [
      {
        label: 'Code source',
        url: 'https://github.com/Didi518/groovy_tube',
      },
    ],
  ],
  services: ['#contact', '#contact'],
  highlights: ['#', '#', '#'],
  clients: [null, null],
  allClients: null,
  blog: [null, null, null],
  allPosts: null,
  build: 'https://github.com/Didi518/grand_theft_portfolio',
  socials: [
    'https://github.com/Didi518',
    'https://www.linkedin.com/in/ko-/',
    'https://x.com/Kev_geek',
    'https://www.youtube.com/channel/UCRKHltp4ejyEJLzRYD8Hlqw',
  ],
  footer: ['mailto:kevin.ouali@gmail.com', '	/cv.pdf', null],
}

export const loader = {
  label: 'Chargement',
}

export const nav = {
  label: 'Navigation principale',
  monogram: 'KO',
  homeLabel: 'Grand Theft Developer, retour en haut de page',
  menuLabel: 'Ouvrir le menu',
  closeMenuLabel: 'Fermer le menu',
  language: 'Français',
  items: [
    'Accueil',
    'Projets',
    'Services',
    'À propos',
    'Clients',
    'Blog',
    'Contact',
  ],
  pill: "M'engager",
}

export const hero = {
  tagline: ['Développeur full-stack', 'Dispo printemps 2027'],
  button: "M'engager",
  tags: ['React', 'Node.js', 'PostgreSQL'],
  tagsLabel: 'Technologies',
  fanMade: DISCLAIMER,
}

export const meet = {
  eyebrow: 'À découvrir',
  title: 'Rencontrez le développeur',
  play: 'Voir',
  featured: { eyebrow: 'À découvrir', title: 'En route', button: 'Voir' },
  projectOpen: 'Ouvrir le projet',
  projectNewTab: 'nouvel onglet',
  projectPending: 'Démonstration à venir',
  projects: [
    { eyebrow: 'Application web · MERN', title: '6 Stars Food' },
    { eyebrow: 'Agent IA · OpenTUI', title: 'Vicecode' },
    { eyebrow: 'Plateforme vidéo · Next.js', title: 'GroovyTube' },
  ],
}

export const services = {
  label: 'Services',
  cards: [
    {
      title: 'Sauvetage de code',
      text: 'Pour les équipes en place : pages lentes, déploiements instables, code devenu difficile à maintenir. Je corrige les problèmes et documente les solutions.',
      button: 'Voir les prestations',
    },
    {
      eyebrow: 'Pour les nouveaux projets',
      title: 'Création full-stack',
      text: 'Produit, API et base de données, de la conception à la mise en production. En général, six à dix semaines.',
      button: 'Lancer un projet',
    },
  ],
}

export const miami = {
  title: 'Montpellier, France.',
  bio: 'Je suis Kevin, développeur full-stack. Je conçois des produits pour les startups, les agences et les équipes qui veulent livrer vite sans sacrifier la qualité. Je travaille sur toute la chaîne, de l’interface à l’API et à la base de données, avec le souci d’écrire un code que le prochain développeur appréciera.',
}

export const highlights = [
  {
    eyebrow: 'Disponibilité',
    title: 'À votre service',
    text: 'Disponible dès le printemps 2027 pour des missions freelance ou en contrat, à distance ou à Montpellier.',
    button: "M'engager",
  },
  {
    eyebrow: 'Communauté',
    title: 'Après le boulot',
    text: 'Une fois le code déployé, place à la communauté tech de Montpellier : rencontres, conférences et quelques hackathons nocturnes.',
    button: 'Tout voir',
  },
  {
    eyebrow: 'Étude de cas',
    title: 'Le casse : livré en six semaines',
    text: 'Exemple : refonte du paiement d’une plateforme de réservation et baisse des abandons de 31 %.',
    button: 'Lire le cas pratique',
  },
]

export const carousel = {
  previous: 'Carte précédente',
  next: 'Carte suivante',
}

export const clients = {
  title: 'Clients',
  all: 'Tout voir',
  cards: [
    {
      eyebrow: 'Exemples de clients',
      title: 'Startups, agences et équipes produit',
      button: 'Voir les clients',
    },
    {
      eyebrow: 'Exemple d’avis',
      title: '« Très rapide, méticuleux et agréable à côtoyer. »',
      button: 'Lire l’avis',
    },
  ],
}

export const blog = {
  title: 'Blog',
  all: 'Tout voir',
  posts: [
    {
      title: '700 agents IA se sont échappés et sont devenus hackers',
      date: '3 novembre 2026',
      iso: '2026-11-03',
    },
    {
      title: 'L’ingénierie agentique en 2026',
      date: '21 octobre 2026',
      iso: '2026-10-21',
    },
    {
      title: 'Penser conception et architecture des systèmes',
      date: '8 octobre 2026',
      iso: '2026-10-08',
    },
  ],
}

export const footer = {
  build: 'Créez le vôtre',
  invitation:
    'Envie d’un portfolio comme celui-ci ? Découvrez sa création, étape par étape.',
  socials: ['GitHub', 'LinkedIn', 'X', 'YouTube'],
  links: ['E-mail', 'CV', 'Confidentialité'],
  rating: 'Classé D pour développeur',
  ratingText: 'Code propre, refactoring léger, café à volonté.',
  copyright: '© 2026 Grand Theft Developer.',
  disclaimer: DISCLAIMER,
}
