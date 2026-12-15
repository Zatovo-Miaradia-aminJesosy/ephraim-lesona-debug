# YFD · PRO — Téléchargeur Vidéo & Audio (PWA)

Application web modulaire au thème **Monochrome Studio & Bleu Électrique**, conçue pour une fluidité maximale sur mobile et desktop, installable comme une **application Android (PWA)**, et prête pour **GitHub Pages** comme pour un hébergement **local**.

## Structure du projet

```text
yfd-pro-pwa/
├── index.html               # Point d'entrée sémantique + balises PWA Android
├── manifest.webmanifest     # Configuration d'installation Android (standalone, icônes)
├── sw.js                    # Service Worker (cache App Shell & support hors-ligne)
├── 404.html                 # Redirection propre pour GitHub Pages
├── .nojekyll                # Désactive Jekyll sur GitHub Pages
├── assets/
│   ├── icons/               # Icônes PNG (192, 512, maskable) + favicon SVG
│   └── img/                 # Image OpenGraph
├── css/
│   ├── tokens.css           # Variables monochrome + bleu (thèmes sombre & clair)
│   ├── base.css             # Reset & arrière-plan studio
│   ├── layout.css           # Grille responsive & barre de navigation Android
│   ├── components.css       # Composants UI haute précision
│   └── animations.css       # Transitions GPU 60/120fps
├── js/
│   ├── app.js               # Contrôleur principal ES Module
│   ├── config.js            # Plateformes & qualités vidéo/audio
│   ├── pwa.js               # Service Worker & prompt d'installation Android
│   ├── api/downloader.js    # Moteur hybride (oEmbed, lien direct, API Cobalt / locale)
│   ├── state/store.js       # Store réactif & historique localStorage
│   └── ui/                  # Modules DOM, toasts & modale
└── server/
    └── local_server.py      # Backend Python local optionnel (avec yt-dlp)
```

## Démarrage rapide

### 1. En local
Servez le dossier avec un serveur HTTP statique (indispensable pour les ES Modules et le Service Worker) :
```bash
python3 -m http.server 8080
```
Puis ouvrez `http://localhost:8080`.

*(Optionnel)* Pour activer l'extraction binaire réelle en local :
```bash
pip install yt-dlp
python3 server/local_server.py
```
Renseignez ensuite `http://localhost:8787` dans l'onglet **Réglages** de l'application.

### 2. Sur GitHub Pages
1. Poussez le contenu du dossier `yfd-pro-pwa` sur un dépôt GitHub.
2. Allez dans **Settings → Pages** et sélectionnez la branche `main` (racine `/`).
3. Tous les chemins étant relatifs (`./`), le site et la PWA fonctionnent immédiatement sur `https://<utilisateur>.github.io/<depot>/`.

### 3. Installer sur Android
Ouvrez l'URL GitHub Pages dans **Chrome sur Android**, puis touchez le bouton **Installer** dans l'en-tête (ou `⋮ → Installer l'application`).
