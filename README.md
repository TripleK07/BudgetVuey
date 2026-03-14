# <img src="./src/assets/images/logo.svg" alt="Expense Tracker Logo" width="30"> Personal Expense Tracker

A **personal expense tracker** designed to help you monitor your spending, manage budgets, and stay on top of your finances. The app is built using **Vue 3** and **Firebase**, and includes notifications to remind you to log daily transactions.

> **Hobby project — free to fork or clone!**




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

3. Install dependencies:

```bash
npm install
```

4. Configure Firebase:

- Create a Firebase project
- Copy your config into `src/firebaseConfig.js` (or `.env` file)

5. Run the development server:

```bash
npm run serve
```

Open [http://localhost:8080](http://localhost:8080) to view it in the browser.



## 🔑 Environment Variables

Create a `.env` file in the root directory and add:

```
VUE_APP_FIREBASE_API_KEY=your_api_key
VUE_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VUE_APP_FIREBASE_PROJECT_ID=your_project_id
VUE_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VUE_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VUE_APP_FIREBASE_APP_ID=your_app_id
```



## 💡 Future Improvements

- Dark mode support  
- Analytics dashboard with charts  
- Recurring transactions and budgets  
- Export to CSV / PDF  
- Multi-currency support

