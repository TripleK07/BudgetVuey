# <img src="./src/assets/images/logo.svg" alt="Expense Tracker Logo" width="30"> Personal Expense Tracker

A **personal expense tracker** designed to help you monitor your spending, manage budgets, and stay on top of your finances. The app is built using **Vue 3** and **Firebase**, and includes notifications to remind you to log daily transactions.

> **Hobby project — free to fork or clone!**

## Where to start

- `src/main.js` starts the app. `src/router/index.js` applies the layouts and sign-in checks to routes generated from `src/pages/`.
- `src/layouts/default.vue` defines both the desktop sidebar and the mobile menu. The profile menu lives in `src/layouts/components/UserProfile.vue`.
- `src/components/` holds shared controls and edit dialogs. `src/views/` holds parts of individual screens, including transaction lists and date pickers.
- `src/stores/` holds Pinia state. Follow a page's service imports into `src/services/` to see how it reads and writes Firebase data.
- `src/styles/global.css` contains app styles. `src/@core/` and `src/@layouts/` contain shared theme code.
- `tests/` contains regression tests. Run `npm test`, `npm run lint:check`, and `npm run build` before committing.

## ⚡ Features

- **Dashboard** – overview of your expenses and budget
- **Ledger** – track expenses by events or projects for detailed accounting
- **Transactions** – add, edit, and delete transactions
- **Budget Management** – set monthly budgets and track spending  
- **Payment Types** – manage multiple payment methods (cash, card, etc.)
- **Categories** – categorize your transactions for better analysis
- **Notifications** – daily reminder to log transactions



## 🛠 Tech Stack

- **Frontend:** Vue 3  
- **Backend / Database:** Firebase Firestore  
- **Authentication:** Firebase Auth  
- **Notifications:** Firebase Cloud Messaging



## 📊 Architecture Overview

```mermaid
flowchart LR
    User --> VueApp
    VueApp --> FirebaseAuth
    VueApp --> FirestoreDB
    FirestoreDB --> VueApp
    FirebaseAuth --> VueApp
```

- **VueApp** – handles UI, transactions, dashboards, budgets  
- **FirestoreDB** – stores transactions, categories, budgets, and user data  
- **FirebaseAuth** – user authentication and security



## 🔧 Installation

1. Clone the repository:

```bash
git clone https://github.com/TripleK07/BudgetVuey.git
```

2. Navigate to the project folder:

```bash
cd BudgetVuey
```

3. Use Node.js 24.12 or newer and npm 11. Install the locked dependencies.

```bash
npm ci
```

4. Configure Firebase:

- Create a Firebase project
- Add Firebase values to `.env` (see below)
- Add the same values into `public/firebase-config.js` for background notifications (service worker scope)

5. Run the development server:

```bash
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in the browser. For phone testing on a trusted network, use `npm run dev:lan` and the network URL printed by Vite. Stop it after testing.

## Security checks before release

Use `npm test`, `npm run lint:check`, `npm audit`, and `npm run build`. Confirm the deployment environment uses Node.js 24.12 or newer. Review the [Firestore rules and release checklist](docs/SECURITY.md) before deploying.



## 🔑 Environment Variables

Create a `.env` file in the root directory and add:

```bash
cp .env.example .env
```

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
VITE_FIREBASE_VAPID_KEY=your_web_push_certificate_key_pair
```

For FCM background notifications, also populate `public/firebase-config.js` with the same Firebase project values.



## 💡 Future Improvements

- Dark mode support  
- Analytics dashboard with charts  
- Recurring transactions and budgets  
- Export to CSV / PDF  
- Multi-currency support

## Firestore performance and roadmap

See [Firestore read reductions and future improvements](docs/FIRESTORE_IMPROVEMENTS.md) for the memory-only read policy, aggregation-index deployment, verification steps, and longer-term recommendations.
