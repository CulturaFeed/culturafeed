# CulturaFeed 📚✦

Un feed de culture générale alimenté par l'IA — comme Instagram, mais pour apprendre.

## 🚀 Déployer sur Vercel (étape par étape)

### Pré-requis
- Un compte [GitHub](https://github.com) (gratuit)
- Un compte [Vercel](https://vercel.com) (gratuit)
- Une clé API [Anthropic](https://console.anthropic.com) 

### Étape 1 — Créer le repo GitHub

1. Va sur [github.com/new](https://github.com/new)
2. Nom du repo : `culturafeed`
3. Laisse en **Public** ou **Private**, comme tu veux
4. Clique **Create repository**
5. Upload tous les fichiers de ce dossier dans le repo (glisser-déposer ou git push)

### Étape 2 — Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com) et connecte-toi avec GitHub
2. Clique **"Add New" → "Project"**
3. Sélectionne ton repo `culturafeed`
4. Vercel détecte automatiquement que c'est un projet Create React App
5. **IMPORTANT** — Avant de déployer, ajoute ta variable d'environnement :
   - Clique **"Environment Variables"**
   - Nom : `ANTHROPIC_API_KEY`
   - Valeur : ta clé API Anthropic (commence par `sk-ant-...`)
   - Clique **Add**
6. Clique **Deploy**

### Étape 3 — C'est prêt ! 🎉

Ton app est en ligne. Vercel te donne une URL du type `culturafeed-xxx.vercel.app`.

## 📱 Installer comme app (PWA)

### Sur iPhone
1. Ouvre ton URL dans Safari
2. Tap le bouton **Partager** (carré avec flèche)
3. Tap **"Sur l'écran d'accueil"**

### Sur Android
1. Ouvre ton URL dans Chrome
2. Une bannière apparaît en bas → **"Installer"**
3. Ou : menu ⋮ → **"Installer l'application"**

## 📂 Structure du projet

```
culturafeed/
├── public/
│   ├── index.html        ← Page HTML avec méta PWA
│   ├── manifest.json     ← Config PWA (nom, icônes, couleurs)
│   ├── sw.js             ← Service Worker (cache offline)
│   ├── icon-192.png      ← Icône app 192x192
│   └── icon-512.png      ← Icône app 512x512
├── src/
│   ├── index.js          ← Point d'entrée React
│   ├── index.css         ← Styles globaux (thème sombre)
│   └── App.jsx           ← Composant principal (feed, favoris, streak)
├── api/
│   └── generate.js       ← Fonction serverless Vercel (proxy API Claude)
├── package.json
├── vercel.json           ← Config Vercel
└── README.md
```

## ✨ Fonctionnalités

- **Feed IA** — Cartes de culture générale générées par Claude
- **9 catégories** — Actualités, Histoire, Science, Géo, Art, Philo, Tech, Curiosités
- **Favoris** — Sauvegarde en localStorage, onglet dédié
- **Streak** — Compteur de jours consécutifs d'utilisation
- **PWA** — Installable, fonctionne hors-ligne (assets cachés)
- **Anecdotes** — Tap pour révéler un fait caché sur chaque carte
- **Design magazine** — Fond sombre, typographie serif, ambiance premium
