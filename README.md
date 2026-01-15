# 🌿 Metha-Smart

> Application Progressive Web App (PWA) professionnelle pour la gestion et l'optimisation des rations de méthanisation agricole.

![Version](https://img.shields.io/badge/version-1.0.0-green)
![React](https://img.shields.io/badge/React-18+-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Description

**Metha-Smart** est une application web moderne conçue pour les exploitants agricoles et les gestionnaires de sites de méthanisation. Elle permet de :

- 🧪 **Simuler des rations** en temps réel avec calcul automatique des indicateurs
- 📊 **Visualiser la santé du digesteur** via des jauges COV, TSH et risque de sédimentation
- ⚡ **Prédire la production** de biogaz/méthane
- 📈 **Suivre l'historique** des rations et de la production
- 📄 **Générer des rapports PDF** pour la traçabilité réglementaire
- 📱 **Fonctionner hors-ligne** grâce au mode PWA

## 🚀 Fonctionnalités

### Simulation de Ration
- Bibliothèque de 30+ intrants pré-configurés (lisiers, ensilages, déchets industriels, etc.)
- Ajout d'intrants avec tonnage personnalisé
- Calcul instantané des indicateurs

### Indicateurs en Temps Réel
- **COV** (Charge Organique Volumique) : kg MO / m³ / jour
- **TSH** (Temps de Séjour Hydraulique) : jours
- **Score de Sédimentation** : niveau 1-5
- **Production estimée** : Nm³/h de CH₄

### Système d'Alertes Intelligent
- Alertes automatiques en cas de surcharge ou sous-charge
- Conseils d'optimisation contextuels
- Indicateurs visuels colorés (vert/orange/rouge)

### Historique et Statistiques
- Graphiques d'évolution de la production
- Tableau des rations passées
- Export des données en PDF

### Mode Offline (PWA)
- Installation sur mobile/desktop
- Synchronisation automatique des données
- Stockage local via IndexedDB

## 🛠️ Stack Technique

| Technologie | Usage |
|-------------|-------|
| **React 18+** | Framework UI avec Hooks modernes |
| **Vite** | Build tool ultra-rapide |
| **Tailwind CSS 3** | Styling utility-first |
| **Recharts** | Graphiques de production |
| **jsPDF** | Génération de rapports PDF |
| **idb** | IndexedDB wrapper pour offline |
| **Supabase** | Backend-as-a-Service (optionnel) |
| **lucide-react** | Icônes modernes |

## 📦 Installation

### Prérequis
- Node.js 18+
- npm ou yarn

### Installation locale

\`\`\`bash
# Cloner le repository
git clone https://github.com/votre-username/metha-smart.git
cd metha-smart

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Démarrer en mode développement
npm run dev
\`\`\`

L'application sera accessible sur \`http://localhost:5173\`

### Configuration Supabase (optionnel)

Pour utiliser le backend Supabase :

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Copiez l'URL et la clé anon dans \`.env\`
3. Exécutez le script SQL de création des tables (voir \`/docs/schema.sql\`)

Sans Supabase, l'application fonctionne en **mode démo** avec stockage localStorage.

## 🏗️ Structure du Projet

\`\`\`
metha-smart/
├── public/
│   ├── icons/           # Icônes PWA
│   ├── manifest.json    # Manifest PWA
│   ├── service-worker.js
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Common/      # Layout, Navigation, Loader
│   │   ├── Dashboard/   # Jauges, Indicateurs, Simulation
│   │   ├── HealthCheck/ # Alertes, Conseiller
│   │   ├── Historique/  # Graphiques, Tableaux
│   │   └── Ration/      # Formulaires, Listes
│   ├── data/
│   │   └── seed-intrants.js  # Bibliothèque d'intrants
│   ├── hooks/
│   │   ├── useRation.js
│   │   ├── useOfflineSync.js
│   │   └── useDigesteurConfig.js
│   ├── pages/
│   │   ├── PageHistorique.jsx
│   │   └── PageConfiguration.jsx
│   ├── services/
│   │   └── api.js       # API Supabase / Demo
│   ├── utils/
│   │   ├── calculs.js   # Formules de calcul
│   │   ├── formatters.js
│   │   ├── validation.js
│   │   └── pdf-generator.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tests/
│   └── calculs.test.js  # Tests unitaires
├── .env.example
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
\`\`\`

## 🧮 Formules de Calcul

### Matière Sèche (MS)
\`\`\`
MS_kg = tonnage × 1000 × (MS% / 100)
\`\`\`

### Matière Organique (MO)
\`\`\`
MO_kg = MS_kg × (MO%_MS / 100)
\`\`\`

### Charge Organique Volumique (COV)
\`\`\`
COV = total_MO_kg / volume_digesteur_m³
\`\`\`
- **Optimal** : 1.5 - 4.5 kg/m³/jour
- **Attention** : < 1.5 (sous-charge) ou > 4.5 (surcharge)

### Temps de Séjour Hydraulique (TSH)
\`\`\`
TSH = volume_digesteur_m³ / tonnage_journalier
\`\`\`
- **Optimal** : 30 - 60 jours
- **Attention** : < 25 jours (lessivage bactérien)

### Production de Méthane
\`\`\`
CH4_Nm³ = MO_kg × potentiel_méthanogène × efficacité
\`\`\`

## 🧪 Tests

\`\`\`bash
# Exécuter les tests unitaires
npm run test

# Mode watch
npm run test:watch

# Couverture de code
npm run test:coverage
\`\`\`

## 📱 Installation PWA

L'application peut être installée comme une application native :

1. Ouvrez l'application dans Chrome/Edge/Safari
2. Cliquez sur l'icône "Installer" dans la barre d'adresse
3. L'application apparaît sur votre écran d'accueil

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créez une branche feature (\`git checkout -b feature/AmazingFeature\`)
3. Commit vos changements (\`git commit -m 'Add AmazingFeature'\`)
4. Push sur la branche (\`git push origin feature/AmazingFeature\`)
5. Ouvrez une Pull Request

## 📄 License

Ce projet est sous licence MIT.

## 🙏 Remerciements

- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)
- [Lucide Icons](https://lucide.dev)
- [Supabase](https://supabase.com)

---

**Metha-Smart** - Optimisez votre méthanisation, naturellement. 🌿⚡
