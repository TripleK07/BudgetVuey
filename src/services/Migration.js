import {
  collection,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore'
import { db } from '@/firebase'

// Example of moving data from the old subcollections (Categories, Budgets, etc.)
export async function migrateUserSubcollections(userId, ledgerId) {
  if (!userId || !ledgerId)
    throw new Error('Specify both the user and destination ledger.')
  const userRef = doc(db, 'users', userId)

  // Reference to the new 'Ledgers' subcollection for this user
  const ledgersRef = collection(userRef, 'Ledgers')
  const ledgerRef = doc(ledgersRef, ledgerId)
  const categoriesRef = collection(ledgerRef, 'Categories')
  const budgetsRef = collection(ledgerRef, 'Budgets')
  const paymentTypesRef = collection(ledgerRef, 'PaymentTypes')
  const transactionsRef = collection(ledgerRef, 'Transactions')

  try {
    // Migrate the Categories subcollection
    const categoriesSnapshot = await getDocs(collection(userRef, 'Categories'))
    categoriesSnapshot.forEach((d) => {
      setDoc(doc(categoriesRef, d.id), d.data()) // Copy each document to the new location
    })

    // Migrate the Budgets subcollection
    const budgetsSnapshot = await getDocs(collection(userRef, 'Budgets'))
    budgetsSnapshot.forEach((d) => {
      setDoc(doc(budgetsRef, d.id), d.data())
    })

    // Migrate the PaymentTypes subcollection
    const paymentTypesSnapshot = await getDocs(collection(userRef, 'PaymentTypes'))
    paymentTypesSnapshot.forEach((d) => {
      setDoc(doc(paymentTypesRef, d.id), d.data())
    })

    // Migrate the Transactions subcollection
    const transactionsSnapshot = await getDocs(collection(userRef, 'Transactions'))
    transactionsSnapshot.forEach((d) => {
      setDoc(doc(transactionsRef, d.id), d.data())
    })
  }
  catch (error) {
    console.error('Error migrating user subcollections:', error)
  }
}
