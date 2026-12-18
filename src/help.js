export const helpSections = [
  {
    title: 'Getting Started',
    topics: [
      {
        title: 'Set up your first ledger',
        text: 'A ledger keeps a set of transactions and budgets together. Select your everyday ledger at the top of the screen, or open Ledgers and choose + to create one.',
        steps: [
          'Check Categories for the income and expenses you track, such as Salary and Rent.',
          'Open Payment Methods and add any missing options, such as Cash or Card.',
          'To set a spending limit, open Budgets and choose +.',
        ],
      },
      {
        title: 'Record your first transaction',
        text: 'Use a transaction to record money you received or spent.',
        steps: [
          'Choose Add Transaction on desktop or the center + on mobile.',
          'Select Income or Expense, enter the amount and description, and choose the date and category.',
          'For an expense, choose how you paid. Save and check Transactions (History on mobile).',
        ],
      },
    ],
  },
  {
    title: 'Feature Guides',
    topics: [
      {
        title: 'Overview',
        text: 'Open Overview to check your remaining budget, recent transactions and spending trends. Select a month to see its totals. Use the forecast to see how upcoming income and expenses could change your budget.',
      },
      {
        title: 'Transactions and History',
        text: 'To find a saved entry, open Transactions on desktop or History on mobile. Choose a date range, then search by description or filter by category or payment method. Expand a day and select an entry to edit or delete it.',
      },
      {
        title: 'Budgets',
        text: 'Use a budget to set a monthly spending limit. Open Budgets, choose +, select the month and enter your limit. Save it, then check Overview to see how much you have left.',
      },
      {
        title: 'Recurring transactions',
        text: 'Use Recurring for regular income and expenses such as salary, rent, subscriptions and installments.',
        steps: [
          'Open Recurring from the sidebar or More on mobile. Choose +, enter the transaction details and set the first date.',
          'Repeat weekly, monthly, yearly or at a custom interval. Choose an end date, a number of completed transactions or no end.',
          'For a fixed amount, choose automatic recording or confirm each time. For a variable amount, enter an estimate and confirm the actual amount when due.',
        ],
      },
      {
        title: 'Change or pause a schedule',
        text: 'In Recurring, choose Edit to change the next date or future schedule. Previously recorded payments stay in your history. Choose Skip to miss one date, or Pause for a longer break. Choose Resume when you want to restart.',
      },
      {
        title: 'Categories',
        text: 'Use categories to group similar transactions, such as groceries or salary. Open Categories, choose +, enter a name and select Income or Expense. Choose that category when recording a transaction.',
      },
      {
        title: 'Payment Methods',
        text: 'Use payment methods to track how you paid for expenses. Open Payment Methods, choose + and save a name such as Cash or Card. Filter History by payment method to see those expenses.',
      },
      {
        title: 'Ledgers',
        text: 'Use separate ledgers for everyday spending, a trip or a project. Open Ledgers and choose + to create one. Select the ledger name at the top to switch between them. Check the active ledger before adding a transaction.',
      },
      {
        title: 'Settings',
        text: 'Open Settings to choose a theme, change the thousands separator or adjust decimal places. To get a daily reminder, turn it on under Notifications and choose a time.',
      },
      {
        title: 'Install BudgetVuey',
        text: 'For quick access from your home screen, open BudgetVuey in your browser. On iPhone, use Share in Safari and choose Add to Home Screen. On Android, look for Install app or Add to Home screen in the browser menu. You can also choose Install App in the profile menu when available.',
      },
    ],
  },
  {
    title: 'Frequently Asked Questions',
    topics: [
      {
        title: 'Why does my rent need review if I already recorded it?',
        text: 'A saved transaction in the same category and direction within 14 days before or after the scheduled date may match, even if the amount differs. Choose Review, check the suggested date and link the saved rent if it matches. Record a new entry only for a separate payment.',
      },
      {
        title: 'Can I repeat a transaction I already saved?',
        text: 'Yes. Edit the transaction and choose Make recurring. The schedule starts on the next upcoming date. Only future transactions count toward the limit.',
      },
      {
        title: 'When are automatic transactions recorded?',
        text: 'BudgetVuey checks the active ledger when you open the app, switch ledgers or choose Refresh in Recurring. Check for possible matches if an entry is missing. Automatic recording only updates your ledger. It never moves money.',
      },
      {
        title: 'What happens when a month has fewer days?',
        text: 'BudgetVuey uses the last available day. A monthly schedule for January 31 falls on the last day of February and returns to March 31.',
      },
      {
        title: 'Can I extend a completed schedule?',
        text: 'You can extend a schedule before it ends. Skipped dates do not count toward a transaction limit. Once completed, the schedule is read-only under Archived. Create a new schedule to continue.',
      },
      {
        title: 'Why is my forecast different from my recorded totals?',
        text: 'Recorded totals include saved transactions. The forecast shows upcoming scheduled amounts separately. Past dates still waiting for confirmation or review appear separately too.',
      },
      {
        title: 'Can I use BudgetVuey offline or on another device?',
        text: 'BudgetVuey needs an internet connection, even when installed. To see your data on another device, sign in with the same account and select the same ledger.',
      },
      {
        title: 'How do I protect my account on a shared device?',
        text: 'Open the profile menu and choose Logout when you finish. Avoid saving your password on a shared device.',
      },
    ],
  },
]
