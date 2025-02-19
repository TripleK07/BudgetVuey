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
  return Intl.NumberFormat('en-US',{
    minimumFractionDigits: 2,  // Ensures at least two decimal places
    maximumFractionDigits: 2   // Limits to two decimal places)
  }).format(pAmt);
}

export const thousandSeparator = (pAmt) => {
  return new Intl.NumberFormat("en-US").format(pAmt)
}