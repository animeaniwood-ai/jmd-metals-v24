# JMD Metals — Premium Industrial Metal Investment Platform

India's premier industrial and precious metal investment platform, engineered with an industrial luxury aesthetic inspired by Bloomberg Terminals, TradingView, and Groww.

---

## 🌟 Key Features

1. **Fullscreen Trading Terminal**:
   - Powered by official open-source `lightweight-charts`.
   - Real-time candle feeds (LME / COMEX / MCX proxies) with 1m, 5m, 15m, 1H, 4H, 1D timeframes.
   - Professional technical indicators: EMA, SMA, RSI, MACD, VWAP, Bollinger Bands, Volume overlay.
   - Vector drawing tools: Trend Lines, Price Markers, Rectangles, Fibonacci Retracements.
   - Interactive Order Book, Market Depth, and Live Trades ticker.

2. **Android-First UI/UX**:
   - Crafted using Material 3 design and Framer Motion micro-interactions.
   - Mobile-first responsive layouts targeting standard Android breakpoints (360px, 390px, 412px, 430px).
   - Floating glass bottom navigation bar with copper accent badges.
   - Floating single-toast notification queue with horizontal swipe-to-dismiss.

3. **Physical Delivery Engine (Planned Architecture / Demo)**:
   - Apple Store-inspired metal product catalog and specifications: Copper Grade A Cathodes, Iron Ore Pellets, Aluminium Ingots, Nickel Briquettes, Gold & Silver Bars.
   - Planned custody architecture layouts: demo warehouse tracking, simulated vault security levels, sample certificate preview, and planned dispatch workflows (Provider integration required for live operational custody).

4. **100% Free & Open-Source Stack**:
   - Built exclusively with free open-source libraries (React, TypeScript, Tailwind CSS, Framer Motion, Lightweight Charts, Recharts, Lucide Icons).
   - Zero proprietary SDKs or commercial dependencies.

---

## 🏗️ Architecture & Directory Structure

```
├── .vscode/               # VS Code launch debug & task configs
├── public/assets/metals/   # Pure local SVG product renders (Copper, Gold, Iron, Nickel, Aluminium)
├── src/
│   ├── components/        # App UI views, modals, navigation & toast components
│   │   ├── Home/          # Hero Editorial Section, Market Overview & Quick Buy
│   │   ├── Market/        # Metal Categories, Search & Live Ticker
│   │   ├── MetalDetail/   # Metal Detail & Fullscreen Trading Terminal Host
│   │   ├── Physical/      # Apple Store-like Physical Metals & Delivery Tracking
│   │   ├── Portfolio/     # Industrial Asset Holdings & P&L Analytics
│   │   ├── Profile/       # Onboarding, KYC (PAN/Aadhaar) & Bank Accounts
│   │   └── Trading/       # Lightweight Charts TradingView Terminal Engine
│   ├── context/           # MetalContext Global State & Toast Queue Management
│   ├── data/              # Physical Warehouses, Live Quotes & LME Mock Data
│   ├── types.ts           # Central TypeScript Definitions
│   ├── App.tsx            # Main Application Entry Shell
│   └── main.tsx           # React DOM Mount Point
├── server.ts              # Express Backend Server with Yahoo Finance Live Spot API Proxy
├── package.json           # Scripts & Open-Source Dependencies
├── tsconfig.json          # TypeScript Strict Compiler Settings
└── vite.config.ts         # Vite Bundler Setup
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **bun**

### Installation

```bash
# Clone the repository
git clone https://github.com/jmd-metals/jmd-metals-platform.git
cd jmd-metals-platform

# Install dependencies
npm install
```

### Running in Development Mode

```bash
npm run dev
```

The server will launch on `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

This compiles both the frontend static bundle via Vite and the backend Express proxy into `dist/server.cjs` via `esbuild`.

### Running Production Server

```bash
npm start
```

---

## 🔒 Environment Variables

Refer to `.env.example`:

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

---

## 📋 License

This project is licensed under the [MIT License](LICENSE).
