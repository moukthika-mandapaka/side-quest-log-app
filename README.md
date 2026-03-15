# Side Quest Log 🗺️

> *Run side quests to boost XP points*

A gamified life experiment tracker built with Expo (React Native) for Android. Log small daily experiments — waking up earlier, cutting sugar, daily journaling — and track how they affect your mood, focus, energy and productivity over time. Earn XP for every day you show up.

---

## Screenshots

> Add your screenshots here once the app is running.

---

## Features

- **Onboarding** — name entry + areas of curiosity, persisted locally
- **Quest creation** — emoji picker, colour picker, target duration, metric selection
- **Daily check-ins** — tap-to-score sliders (1–10) for Mood, Productivity, Focus and Energy, plus an optional note
- **XP system** — earn 10 XP per daily log; each quest has a total XP value of `targetDays × 10`; animated `+10 XP` toast on every check-in
- **Dashboard** — live XP pill, greeting, avg metric cards, active quest cards with XP progress bars and streak counters
- **14-day trend chart** — rolling average of all metrics across active quests
- **Quest history** — all quests with status badges (active / completed / abandoned) and verdict tags (helped / neutral / hurt)
- **Inspiration prompts** — quick-start chips on the empty state that pre-fill the new quest form
- **Warm Ghibli theme** — earthy palette (terracotta, sage, amber, teal), Lora + Nunito fonts, spring animations throughout

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 54 (React Native) |
| Navigation | React Navigation (Stack + Bottom Tabs) |
| Storage | AsyncStorage (local, no backend) |
| Charts | react-native-svg (custom SVG line chart) |
| Fonts | Lora (display) + Nunito (body) via expo-google-fonts |
| Gradients | expo-linear-gradient |
| Animations | React Native Animated API |

---

## Project Structure

```
SideQuestLogger/
├── App.js                          # Root: font loading, user check, navigation
├── app.json                        # Expo config (SDK 54, Android)
├── package.json
├── babel.config.js
│
└── src/
    ├── theme.js                    # Colors, fonts, spacing, shadows
    ├── storage.js                  # AsyncStorage helpers + XP logic
    │
    ├── screens/
    │   ├── OnboardingScreen.js     # 3-step first-time setup
    │   ├── DashboardScreen.js      # Home: XP tracker, metrics, quests, chart
    │   ├── QuestsScreen.js         # All quests list with verdicts
    │   ├── NewQuestScreen.js       # Create experiment form
    │   └── DetailScreen.js         # Quest detail + check-in history
    │
    └── components/
        ├── MetricCard.js           # Avg score display card
        ├── QuestCard.js            # Animated quest card with XP bar + streak
        ├── CheckInModal.js         # Slide-up sheet with metric sliders
        ├── TrendChart.js           # 14-day SVG line chart
        └── XPToast.js              # Floating +XP animation on check-in
```

---

## XP System

| Action | XP |
|---|---|
| Daily check-in logged | +10 XP |
| Quest total value | `targetDays × 10` XP |
| Quest with no target set | 100 XP total |

XP is stored on the user profile in AsyncStorage and persists across sessions.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- Expo Go app on your Android device (SDK 54)

### Run locally

```bash
git clone https://github.com/your-username/side-quest-log.git
cd side-quest-log

npm install --legacy-peer-deps

# Connect phone and Mac to the same network (use phone hotspot for best results)
npx expo start --tunnel
```

Scan the QR code with Expo Go.

> **Tip:** If you're having network issues, use your phone as a mobile hotspot and connect your Mac to it. This avoids AP isolation issues on home/office routers.

---

## Build APK for Android

Uses [EAS Build](https://docs.expo.dev/build/introduction/) (free tier — 30 builds/month).

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Make sure your `eas.json` has a preview profile:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

Then build:

```bash
eas build --platform android --profile preview
```

Download the `.apk` from the Expo dashboard link and install it on your device. You may need to enable **Install from unknown sources** in Android Settings → Security.

---

## Migrating to Supabase

All data access is abstracted through `src/storage.js`. To swap AsyncStorage for Supabase:

1. Replace `getStorage()` / `setStorage()` with Supabase table queries
2. Replace `getUser()` / `saveUser()` with Supabase auth
3. No screen or component code needs to change

---

## Color Palette

| Name | Hex | Used for |
|---|---|---|
| Sienna | `#C1623F` | Mood, streak counter |
| Wheat | `#C8922A` | Productivity, XP pill |
| Teal | `#3D7A78` | Focus |
| Moss | `#5C7A4E` | Energy, success states |
| Parchment | `#F5ECD7` | Background |
| Ink | `#2C1F0E` | Primary text |

---

## Roadmap

- [ ] Push notifications for daily check-in reminders
- [ ] Weekly summary screen
- [ ] XP levels and badges (e.g. "Streak Master", "Quest Finisher")
- [ ] Supabase backend for cross-device sync
- [ ] iOS support

---
