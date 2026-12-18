# <img src="./src/assets/images/logo.svg" alt="Expense Tracker Logo" width="30"> BudgetVuey
BudgetVuey is a personal finance app for tracking income, expenses, and monthly budgets. Keep separate ledgers for everyday spending, trips, or projects, and see how upcoming transactions could affect each budget.

Built with Vue 3, Vuetify, Pinia, Vite, and Firebase.

## Features

| Area | What you can do |
| --- | --- |
| Overview | Check your remaining budget, compare monthly spending across the year, and see recent transactions. View forecasts separately from recorded totals. |
| Transactions | Add, edit, and delete income and expenses. Search by date range, category, or payment method and check net income for the selected period. |
| Budgets | Set a monthly spending limit and track how much you have left or how far you’ve gone over. |
| Recurring | Schedule rent, subscriptions, salary, and installments. Review possible matches with transactions you’ve already saved. |
| Ledgers | Switch between separate sets of transactions and budgets. Manage categories and payment methods for each ledger. |
| Settings | Choose a theme, set the thousands separator, and configure a daily reminder. |

BudgetVuey works in a desktop or mobile browser and can be installed as a progressive web app (PWA). An internet connection is required.

## Getting started with BudgetVuey

1. Create or select a ledger, then set up your categories and payment methods.
2. Open **Budgets** and select **+** to set your monthly budget.
3. Choose **Add Transaction** on desktop or the center **+** on mobile to record income or an expense.
4. Open **Overview** to check your budget or **Transactions** (**History** on mobile) to find a specific entry.

### Recurring transactions

Open **Recurring** from the sidebar or **More** on mobile, then select **+**. You can also choose **Make recurring** when adding or editing a transaction. If you start from an existing transaction, the schedule begins on the next upcoming date. Only future payments count toward its limit.

- **Timing** — Repeat weekly, monthly, yearly, or at a custom interval. If a date is missing from a month, BudgetVuey uses that month’s last day.
- **Recording** — Fixed amounts can be recorded automatically or confirmed each time. Variable amounts use an estimate and always require confirmation. Automatic recording only creates ledger entries. It never moves money.
- **Reminders** — BudgetVuey checks the active ledger when you open the app, switch ledgers, or refresh. Upcoming and overdue items appear separately.
- **Ending** — Keep a schedule running indefinitely, choose an inclusive end date, or stop after a set number of completed transactions. Skipped dates don’t count. You can extend an ongoing schedule or pause and resume it manually. Completed schedules are read-only under **Archived**. Create a new schedule to start again.

### When to use Review

For example, if you already recorded rent before creating a rent schedule, choose **Review** and link the saved payment. This avoids counting rent twice. If the payment is unrelated, record a new transaction instead.

BudgetVuey suggests transactions in the same category and direction (income or expense) within 14 days before or after the scheduled date. Amounts can differ. The closest scheduled date takes priority, and you decide whether to link the entries.

## Local development

Use Node.js 24.12 or newer and npm 11. From the repository root, install the locked dependencies and create a local configuration file if you don’t already have one.

```sh
npm ci
cp -n .env.example .env
```

Complete the local configuration for your Firebase project, then start the development server.

```sh
npm run dev
```

Open [BudgetVuey locally](http://127.0.0.1:5173).

### Development commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the unit and regression tests. |
| `npm run lint:check` | Check code style without modifying files. |
| `npm run build` | Build the production app in `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Project structure

| Directory | Contents |
| --- | --- |
| [src/pages](src/pages/) | Page components and file-based routes |
| [src/layouts](src/layouts/) | Desktop and mobile navigation |
| [src/components](src/components/) and [src/views](src/views/) | Shared controls, dialogs, and sections of individual pages |
| [src/recurring](src/recurring/) | Scheduling, transaction matching, and forecasts |
| [src/stores](src/stores/) and [src/services](src/services/) | Pinia stores and Firebase data access |
| [src/styles](src/styles/) | Global styles and theme settings |
| [tests](tests/) | Automated tests |
