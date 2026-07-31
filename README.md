# TaxiCPAM – Application mobile Expo

Application professionnelle de facturation CPAM + veille réglementaire pour chauffeurs de taxi.

**Dépôt public** : https://github.com/TAXI84/taxicpam-app

## Prérequis

- Node.js 18+
- Expo Go sur téléphone (App Store / Play Store)

## Installation

```bash
git clone https://github.com/TAXI84/taxicpam-app.git
cd taxicpam-app
npm install
npx expo start
```

Scanner le QR code avec **Expo Go**.

## API Backend

```
https://taxi-app.onrender.com
```

Endpoints :
- `GET/POST /courses`
- `POST /courses/{id}/verify`
- `POST /courses/{id}/generate-invoice`
- `GET /alerts`
- `POST /alerts/refresh`

## Écrans (7)

1. **Accueil (Dashboard)** – stats jour, alertes, actions rapides
2. **Nouvelle Course** – formulaire + scan Vitale simulé
3. **Vérification** – conformité T1-T5, montant, export PDF/XML
4. **Historique** – liste filtrable
5. **Profil** – compte, préférences, aide
6. **Veille** – alertes réglementaires + refresh
7. **Paiements** – suivi CA + factures

## Navigation

- Bottom Tabs : Accueil · Historique · Alertes · Profil
- FAB (bouton +) toujours visible → Nouvelle course

## Design

- Dark mode forcé (`#0f172a`)
- Boutons ≥ 48 px
- Police ≥ 16 px
- Icônes Ionicons

## Structure

```
taxicpam-app/
├── App.js
├── package.json
├── app.json
├── babel.config.js
├── constants/theme.js
├── services/api.js
├── components/
│   ├── Button.js
│   ├── Card.js
│   └── FAB.js
├── navigation/AppNavigator.js
└── screens/
    ├── DashboardScreen.js
    ├── NewCourseScreen.js
    ├── VerificationScreen.js
    ├── HistoryScreen.js
    ├── AlertsScreen.js
    ├── PaymentsScreen.js
    └── ProfileScreen.js
```

## Notes

- Scan Carte Vitale simulé
- Profil stocké en AsyncStorage
- Si l'API Render est endormie (free tier), le 1er appel peut prendre 30-50 s
