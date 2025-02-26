import { defineStore } from "pinia";

export const useTransactionDataStore = defineStore('transactionData', {
  state: () => ({
    filter: {
      type: null,
      from: null,
      to: null,
    },
  }),
  actions: {
    getFilter() {
      return this.filter; // Returns the reactive filter object
    },
    updateFilter(newFilter) {
      this.filter = newFilter
    },
  },
  persist: true, // Assuming you're using pinia-plugin-persist or similar
});