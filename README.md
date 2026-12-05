# Trading Discipline Dashboard

A real-time trading discipline tracker with MetaTrader 5 (MT5) auto-sync, Firebase Realtime Database persistence, and daily risk/profit rule monitoring.

## Features

- **MT5 Auto-Sync (`mt5_connector.py`)** — Monitors closed MT5 positions and deposit/withdrawal balance transactions, syncing them to Firebase Realtime Database.
- **Discipline Status (`DisciplineStatus`)** — Tracks daily P/L against configurable max daily loss (%) and daily profit target (%) rules (`TARGET_HIT`, `MAX_LOSS`, `CONTINUE`).
- **Balance & Financial Charts (`BalanceChart`, `FinancialDonutChart`)** — Displays total deposits, withdrawals, profit/loss, and net worth breakdown.
- **Total & Daily Summaries (`TotalSummary`, `DailySummary`, `HistoryTable`)** — Summarizes trade progression, drawdown %, and recent trade history.

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Vite
- **Database:** Firebase Realtime Database (`firebase` v12)
- **MT5 Bridge:** Python 3 (`MetaTrader5`, `firebase-admin`, `python-dotenv`)
- **Hosting:** GitHub Pages (`base: '/Trading-discipline/'`) or Firebase Hosting

## Getting Started

### Web Dashboard

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000`.

### Scripts

```bash
npm run dev      # Start Vite dev server
npm run build    # Type-check with tsc and build to dist/
npm run preview  # Preview production build
npm run deploy   # Build and publish dist/ to gh-pages branch
```

### MT5 Python Connector

1. Copy `.env.example` to `.env` and fill in `MT5_ACCOUNT`, `MT5_PASSWORD`, `MT5_SERVER`, and `FIREBASE_CREDENTIALS_PATH`.
2. Place your Firebase Admin service account JSON file at the configured path (gitignored).
3. Install Python dependencies and run the connector:

```bash
pip install -r requirements-mt5.txt
python mt5_connector.py
```

See [MT5_SETUP.md](MT5_SETUP.md), [FIREBASE_SETUP.md](FIREBASE_SETUP.md), and [STARTUP_SETUP.md](STARTUP_SETUP.md) for detailed instructions.
