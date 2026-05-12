# 👻 Ghost Subscription Finder

A privacy-first web tool that analyzes your bank statement CSV to find forgotten "ghost" subscriptions silently draining your account.

**All processing happens locally in your browser — your financial data never leaves your device.**

![Built with React](https://img.shields.io/badge/React-19-blue) ![Vite](https://img.shields.io/badge/Vite-8-purple) ![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- **🔒 100% Private** — Zero server uploads. Your bank statement is parsed entirely in the browser using [PapaParse](https://www.papaparse.com/).
- **🇳🇬 Naira-Native** — Built for Nigerian bank statements (GTBank, Access, UBA, Kuda, Opay, and more).
- **👻 Ghost Detection** — Smart heuristics identify duplicate services, forgotten trials, and suspicious recurring charges.
- **📊 Dashboard** — Visual breakdown of total spend, ghost count, and potential savings.
- **📥 Export Results** — Download your analysis as a CSV for record-keeping.
- **🎯 Filter & Sort** — Toggle between all subscriptions, ghosts only, or active only.
- **🎨 Premium UI** — Dark glassmorphism design with animated counters and micro-interactions.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/your-username/ghost-subscription-finder.git
cd ghost-subscription-finder

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview  # Preview the production build locally
```

## 📁 Supported CSV Formats

Upload a raw transaction CSV exported from your bank. The parser automatically detects:

| Column Type | Recognized Headers |
|---|---|
| **Date** | `Date`, `Transaction Date`, `Trans Date` |
| **Description** | `Description`, `Narration`, `Particulars`, `Details`, `Remarks`, `Memo` |
| **Amount** | `Amount`, `Debit`, `DR`, `Withdrawal`, `Paid Out`, `Value` |

> **Tip:** The parser skips bank metadata rows (account name, date range, etc.) and finds the header row automatically.

## 🧠 How Ghost Detection Works

1. **Frequency Analysis** — Groups transactions by normalized merchant name and identifies recurring patterns.
2. **Consistency Check** — Filters out variable-amount merchants (e.g., Uber rides) by checking amounts are within 30% of the median.
3. **Duplicate Category Detection** — Flags when you have multiple subscriptions in the same category (e.g., Netflix + Showmax = duplicate video streaming).
4. **Trial Detection** — Flags subscriptions that appeared only once (possible forgotten trial conversions).
5. **Keyword Heuristics** — Catches subscriptions with suspicious names.

## 🏗 Tech Stack

- **React 19** — UI framework
- **Vite 8** — Build tool
- **PapaParse** — CSV parsing
- **Lucide React** — Icons
- **React Router 7** — Client-side routing
- **Vanilla CSS** — Design system with custom properties

## 🔐 Privacy

This application processes everything locally. Specifically:

- ❌ No server-side processing
- ❌ No analytics or tracking
- ❌ No cookies
- ❌ No external API calls with your data
- ✅ All CSV parsing runs in your browser's JavaScript engine
- ✅ Data is discarded when you close/refresh the tab

## 📄 License

MIT
