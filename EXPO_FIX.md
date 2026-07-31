# Corriger l'erreur PlatformConstants (Expo)

## Erreur
```
[runtime not ready]: Invariant Violation:
TurboModuleRegistry.getEnforcing(...):
'PlatformConstants' could not be found.
```

## Cause fréquente
Cache Metro corrompu, `node_modules` incohérents, ou lancement hors Expo Go / mauvais SDK.

## Correctif rapide (à lancer dans le dossier du projet)

```bash
cd taxicpam-app

# 1. Nettoyer
rm -rf node_modules .expo
npm cache clean --force

# 2. Réinstaller
npm install

# 3. Démarrer avec cache vidé
npx expo start -c
```

Puis scanner le **QR code avec Expo Go** (pas un build natif custom sauf si tu as fait `prebuild`).

## Si ça échoue encore

```bash
npx expo install --fix
npx expo start -c
```

Ou réinstaller les packages critiques :

```bash
npx expo install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated @react-native-async-storage/async-storage
npx expo start -c
```

## Important
- Utilise **Expo Go** sur le téléphone (même major SDK 51).
- Ne lance pas `expo run:android` / `run:ios` sauf si tu as configuré un dev client.
- Sur Render free tier, le 1er appel API peut prendre 30–50 secondes.

## Version web (sans Expo)
Ouvre simplement le fichier :

```
web/index.html
```

dans un navigateur, ou sers-le en local :

```bash
npx serve web
```
