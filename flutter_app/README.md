# JMD Metals — Flutter Native Companion Application

This repository contains the complete cross-platform Flutter native codebase for **JMD Metals**, matching the React Web Terminal design system pixel-by-pixel.

---

## 🛠️ Stack & Dependencies

- **Flutter 3.35+** (Material 3)
- **State Management**: `flutter_riverpod` (^2.4.9)
- **Router**: `go_router` (^13.0.0)
- **Charts**: `fl_chart` (^0.66.2)
- **Animations**: `flutter_animate` (^4.5.0)
- **Typography**: `google_fonts` (^6.1.0)

---

## 📱 Features

1. **Native Trading Terminal**:
   - 70% height responsive chart built with `fl_chart`.
   - Real-time timeframes (1m, 5m, 15m, 1H, 4H, 1D, 1W).
   - High-contrast dark theme (#0D1117) with copper accent indicators.

2. **Full Screen Coverage**:
   - **Home**: Editorial hero section & real-time LME / MCX spot quotes.
   - **Markets**: Category filter chips (Industrial / Precious / LME / MCX) & live search bar.
   - **Charts**: Professional candlestick & line terminal with Buy/Sell order execution.
   - **Portfolio**: Real-time asset holdings, total valuation & P&L return calculations.
   - **Physical**: Insured SEBI & BIS hallmarked vault locations (Bhiwandi, Kandla, Chennai).
   - **Profile**: PAN & Aadhaar KYC verification status & settlement bank accounts.

---

## 🚀 Build Instructions

### Prerequisites
- Install [Flutter SDK 3.35+](https://docs.flutter.dev/get-started/install)
- Android Studio / VS Code with Flutter extension
- Android SDK 34+

### Step-by-Step Execution

1. **Navigate to the flutter directory**:
   ```bash
   cd flutter_app
   ```

2. **Fetch Dependencies**:
   ```bash
   flutter pub get
   ```

3. **Run Android Emulator / Device**:
   ```bash
   flutter run
   ```

4. **Build Production APK**:
   ```bash
   flutter build apk --release
   ```
   *Output Location*: `build/app/outputs/flutter-apk/app-release.apk`

5. **Build Android App Bundle (AAB for Google Play Store)**:
   ```bash
   flutter build appbundle --release
   ```
   *Output Location*: `build/app/outputs/bundle/release/app-release.aab`
