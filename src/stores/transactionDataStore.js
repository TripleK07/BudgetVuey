import { defineStore } from "pinia";

export const useTransactionDataStore = defineStore('transactionData', {
  state: () => ({
    filter: {
      type: 'This Month',
      from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      to: new Date(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).setHours(23, 59, 59, 999)),
    },
    refreshTrigger: 0,
  }),
  actions: {
    getFilter() {
      return this.filter // Returns the reactive filter object
    },
    updateFilter(newFilter) {
      this.filter = newFilter
    },
    triggerRefresh() {
      this.refreshTrigger += 1
    },
  },
  persist: true, // Assuming you're using pinia-plugin-persist or similar
});