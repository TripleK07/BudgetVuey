import { useUserDataStore } from "@/stores/userDataStore";

export const formattedDate = (pdate) => {
  const date = new Date(pdate);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export const formattedDateMMMYYYY = (pdate) => {
  const date = new Date(pdate);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short'
  });
}

export const formattedDateMMM = (pdate) => {
  const date = new Date(pdate);
  return date.toLocaleDateString('en-US', {
    month: 'short'
  });
}

export const formattedDateDDMMM = (pdate) => {
  const date = new Date(pdate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export const formattedMoney = (pAmt) => {
  const userDataStore = useUserDataStore();
  const preferences = userDataStore.getPreferences()

  return Intl.NumberFormat('en-US',{
    minimumFractionDigits: preferences.fractionDigit,  // Ensures at least two decimal places
    maximumFractionDigits: preferences.fractionDigit,   // Limits to two decimal places)
    useGrouping: preferences.thousand_separator,     // Conditionally enable thousand separator
  }).format(pAmt);
}

export const formattedMoneyNoPrecision = (pAmt) => {
  const userDataStore = useUserDataStore();
  const preferences = userDataStore.getPreferences()

  return Intl.NumberFormat('en-US',{
    minimumFractionDigits: 0,  // Ensures at least two decimal places
    maximumFractionDigits: 0,   // Limits to two decimal places)
    useGrouping: preferences.thousand_separator,     // Conditionally enable thousand separator
  }).format(pAmt);
}