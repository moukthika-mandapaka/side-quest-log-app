# Side Quest Logger 🌿

A warm, Ghibli-inspired life experiment tracker built with Expo (Android).

## Stack
- **Expo** ~51 (React Native)
- **React Navigation** — bottom tabs + stack
- **AsyncStorage** — local persistence
- **react-native-svg** — trend chart
- **expo-linear-gradient** — parchment backgrounds
- **expo-google-fonts** — Lora + Nunito

## Getting Started

```bash
cd SideQuestLogger
npm install
npx expo start --android
```

Scan the QR code with **Expo Go** on your Android device, or press `a` to open in an emulator.

## Build APK (install on device without Expo Go)

```bash
# Install EAS CLI if needed
npm install -g eas-cli

# Log in to Expo
eas login

# Configure build (first time only)
eas build:configure

# Build APK for Android
eas build --platform android --profile preview
```

Then download the `.apk` from the Expo dashboard and install it on your device.

## Project Structure

```
SideQuestLogger/
├── App.js                    # Root: fonts, navigation
├── src/
│   ├── theme.js              # Colors, fonts, spacing
│   ├── storage.js            # AsyncStorage helpers
│   ├── screens/
│   │   ├── DashboardScreen   # Home: metrics, active quests, trend chart
│   │   ├── QuestsScreen      # All quests list
│   │   ├── NewQuestScreen    # Create experiment form
│   │   └── DetailScreen      # Quest detail + check-in history
│   └── components/
│       ├── QuestCard         # Animated quest card with streak + progress
│       ├── MetricCard        # Avg score display
│       ├── CheckInModal      # Slide-up sheet with 10-tap sliders
│       └── TrendChart        # 14-day SVG line chart
```

## Swapping to Supabase later

All data access goes through `src/storage.js`. To migrate:
1. Replace `getStorage()` / `setStorage()` with Supabase queries
2. No screen or component code needs to change

## Color Palette (Ghibli-inspired)
- **Sienna** `#C1623F` — Mood (terracotta warmth)
- **Wheat** `#C8922A` — Productivity (golden amber)
- **Teal** `#3D7A78` — Focus (forest pool)
- **Moss** `#5C7A4E` — Energy (deep green)
- **Background** `#F5ECD7` — Warm parchment
