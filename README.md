# Image en son

- `ui/` : interface HTML commune aux deux versions
- `electron/` : version Windows
- `src-tauri/` : version Android (Rust + Tauri)

## Obtenir le .exe et le .apk avec GitHub (rien à installer)
1. Créez un dépôt sur github.com et déposez-y tout le contenu de ce dossier,
   y compris le dossier caché `.github`.
2. Onglet **Actions** : la construction démarre seule.
3. Une fois terminée, ouvrez-la et téléchargez **ImageEnSon-Windows** et
   **ImageEnSon-Android** en bas de la page.

## Construire le .exe sur votre PC
Installez Node.js, puis dans ce dossier : `npm install` et `npm run build:win`.
Résultat : `dist/ImageEnSon.exe`.

## Installation
- Windows : double-clic. L'application n'est pas signée, SmartScreen peut avertir.
- Android : copiez l'APK sur le téléphone et autorisez l'installation.
  C'est un APK de test (signature de débogage), pas destiné au Play Store.
