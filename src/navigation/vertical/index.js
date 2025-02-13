export default [
  {
    title: 'Dashboard',
    to: { name: 'index' },
    icon: { icon: 'tabler-smart-home' },
  },
  {
    title: 'Transactions',
    to: { name: 'transactions-transaction' },
    icon: { icon: 'tabler-receipt-2' }
  },
  {
    title: 'Setups',
    icon: { icon: 'tabler-settings' },
    children: [
      { title: 'Budget', to: 'setups-budget' },
      { title: 'Category', to: 'setups-category' },
      { title: 'Payment Type', to: 'setups-payment-type' },
    ],
  },
]
