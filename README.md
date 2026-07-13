# ClipForge

Application web moderne qui utilise l'IA pour transformer automatiquement des vidéos YouTube en Shorts, TikTok et Instagram Reels.

## Fonctionnalités

- **Import** : Collez un lien YouTube ou importez une vidéo depuis votre appareil
- **Analyse IA** : Détection automatique des moments forts (émotions, humour, conseils, actions)
- **Génération de clips** : Plusieurs clips verticaux 9:16 de 15 à 60 secondes
- **Recadrage intelligent** : Suivi du visage avec recadrage manuel
- **Sous-titres animés** : Générés automatiquement, modifiables et personnalisables
- **Éditeur complet** : Titre, couleurs, logo/filigrane, découpe, durée
- **Score de viralité** : Estimation pour chaque clip généré
- **Historique** : Projets sauvegardés avec renommage, duplication et suppression
- **Mode clair/sombre** : Interface adaptative
- **Responsive** : Fonctionne sur ordinateur et mobile

## Démarrage

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

## Stack technique

- React 19 + TypeScript
- Vite
- Tailwind CSS 4
- Zustand (état global)
- Radix UI (composants accessibles)
- Canvas API (aperçu vidéo et recadrage)

## Structure

```
src/
├── components/     # Composants UI réutilisables
├── pages/          # Pages de l'application
├── stores/         # État global (Zustand)
├── lib/            # Utilitaires et processeur IA
└── types/          # Types TypeScript
```
