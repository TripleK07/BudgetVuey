import { db } from "@/firebase"
import {
  doc,
  collection,
  getDocs,
  updateDoc,
  addDoc,
  deleteDoc,
  Timestamp,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from "firebase/firestore"
import { useUserDataStore } from "@/stores/userDataStore"

const getUserAndLedgerIds = () => {
  const user = useUserDataStore().getUserProfile()
  const ledger = useUserDataStore().getLedger()

  if (!user?.id || !ledger?.id) {
    return null
  }

  return { userId: user.id, ledgerId: ledger.id }
}

const getTransactionsCollectionRef = () => {
  const ids = getUserAndLedgerIds()
  if (!ids) {
    return null
  }

  return collection(db, "users", ids.userId, "Ledgers", ids.ledgerId, "Transactions")
}

const getDateRangeQuery = (transactionsRef, from, to) => {
  const startTimestamp = Timestamp.fromDate(from)
  const endTimestamp = Timestamp.fromDate(to)

  return query(
    transactionsRef,
    where("date", ">=", startTimestamp),
    where("date", "<=", endTimestamp),
    orderBy("date", "desc")
  )
}

const getDateKey = (value) => {
  const date = value?.toDate ? value.toDate() : new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

const createPaginatedDateRangeQuery = (transactionsRef, from, to, pageSize, cursor = null) => {
  const baseQuery = getDateRangeQuery(transactionsRef, from, to)
  const constraints = cursor ? [startAfter(cursor), limit(pageSize)] : [limit(pageSize)]

  return query(baseQuery, ...constraints)
}

export const getTransactionsByDateRange = async (from, to, options = {}) => {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const pageSize = options.pageSize ?? 50
      const includeCompleteLastDateGroup = options.includeCompleteLastDateGroup ?? true
      const initialSnapshot = await getDocs(
        createPaginatedDateRangeQuery(transactionsRef, from, to, pageSize, options.lastVisible ?? null)
      )

      const loadedDocs = [...initialSnapshot.docs]

      if (includeCompleteLastDateGroup && loadedDocs.length === pageSize) {
        const boundaryDateKey = getDateKey(loadedDocs.at(-1).data().date)
        let cursor = loadedDocs.at(-1)
        let hasReachedNextDate = false
        let reachedEnd = false

        while (!hasReachedNextDate && !reachedEnd) {
          const extraSnapshot = await getDocs(
            createPaginatedDateRangeQuery(transactionsRef, from, to, pageSize, cursor)
          )

          if (extraSnapshot.empty) {
            reachedEnd = true
            break
          }

          const extraDocs = extraSnapshot.docs

          for (const extraDoc of extraDocs) {
            if (getDateKey(extraDoc.data().date) !== boundaryDateKey) {
              hasReachedNextDate = true
              break
            }
            loadedDocs.push(extraDoc)
          }

          if (!hasReachedNextDate) {
            cursor = extraDocs.at(-1)
            if (extraDocs.length < pageSize) {
              reachedEnd = true
            }
          }
        }
      }

      const transactions = loadedDocs.map((snapshotDoc) => ({
        id: snapshotDoc.id,
        ...snapshotDoc.data(),
      }))
      const lastVisible = loadedDocs.at(-1) ?? null
      let hasMore = false

      if (lastVisible) {
        const hasMoreSnapshot = await getDocs(
          query(getDateRangeQuery(transactionsRef, from, to), startAfter(lastVisible), limit(1))
        )
        hasMore = !hasMoreSnapshot.empty
      }

      return {
        success: true,
        transactions,
        lastVisible,
        hasMore,
      }
    }
    return { success: false, transactions: [], lastVisible: null, hasMore: false }
  } catch (error) {
    console.log("Error fetching transactions", error)
    return { success: false, transactions: [], lastVisible: null, hasMore: false }
  }
}

export const getTotalAmtByCategory = async (from, to) => {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const transactionSnapshot = await getDocs(getDateRangeQuery(transactionsRef, from, to))
      const sumByTypeArray = {}

      transactionSnapshot.forEach((snapshotDoc) => {
        const transaction = snapshotDoc.data()
        const { category_description, amount, date } = transaction

        if (date.toDate() >= from && date.toDate() <= to) {
          if (!sumByTypeArray[category_description]) {
            sumByTypeArray[category_description] = 0
          }
          sumByTypeArray[category_description] += amount
        }
      })

      return { success: true, transactionByCategory: sumByTypeArray }
    }
    return { success: false, transactionByCategory: null }
  } catch (error) {
    console.error("Error deleting transaction: ", error)
    return { success: false, transactionByCategory: null }
  }
}

export const getTotalExpenseByCategoryForThisMonth = async (filteredDate) => {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const startDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth(), 1)
      const endDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth() + 1, 0, 23, 59, 59, 999)
      const startTimestamp = Timestamp.fromDate(startDate)
      const endTimestamp = Timestamp.fromDate(endDate)

      const expensesQuery = query(
        transactionsRef,
        where("date", ">=", startTimestamp),
        where("date", "<=", endTimestamp),
        orderBy("date", "desc")
      )
      const transactionSnapshot = await getDocs(expensesQuery)
      const sumByTypeArray = {}

      transactionSnapshot.forEach((snapshotDoc) => {
        const transaction = snapshotDoc.data()
        const { category_description, amount, category_type } = transaction
        if (category_type !== "Expense") {
          return
        }

        if (!sumByTypeArray[category_description]) {
          sumByTypeArray[category_description] = 0
        }
        sumByTypeArray[category_description] += amount
      })

      return { success: true, transactionByCategory: sumByTypeArray }
    }
    return { success: false, transactionByCategory: null }
  } catch (error) {
    console.error("Error deleting transaction: ", error)
    return { success: false, transactionByCategory: null }
  }
}

export const getTotalExpenseByPaymentTypeForThisMonth = async (
  filteredDate
) => {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const startDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth(), 1)
      const endDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth() + 1, 0, 23, 59, 59, 999)
      const startTimestamp = Timestamp.fromDate(startDate)
      const endTimestamp = Timestamp.fromDate(endDate)

      const expensesQuery = query(
        transactionsRef,
        where("date", ">=", startTimestamp),
        where("date", "<=", endTimestamp),
        orderBy("date", "desc")
      )
      const transactionSnapshot = await getDocs(expensesQuery)
      const sumByTypeArray = {}

      transactionSnapshot.forEach((snapshotDoc) => {
        const transaction = snapshotDoc.data()
        const { payment_type_name, amount, category_type } = transaction
        if (category_type !== "Expense") {
          return
        }

        if (!sumByTypeArray[payment_type_name]) {
          sumByTypeArray[payment_type_name] = 0
        }
        sumByTypeArray[payment_type_name] += amount
      })

      return { success: true, transactionByCategory: sumByTypeArray }
    }
    return { success: false, transactionByCategory: null }
  } catch (error) {
    console.error("Error deleting transaction: ", error)
    return { success: false, transactionByCategory: null }
  }
}

export const getTransactionTotalsByDateRange = async (from, to) => {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (!transactionsRef) {
      return { success: false, totals: null }
    }

    const snapshot = await getDocs(getDateRangeQuery(transactionsRef, from, to))
    let incomeTotal = 0
    let expenseTotal = 0
    snapshot.forEach((snapshotDoc) => {
      const transaction = snapshotDoc.data()
      if (transaction.category_type === "Income") {
        incomeTotal += Number(transaction.amount ?? 0)
      } else if (transaction.category_type === "Expense") {
        expenseTotal += Number(transaction.amount ?? 0)
      }
    })

    return {
      success: true,
      totals: {
        incomeTotal,
        expenseTotal,
        netTotal: incomeTotal - expenseTotal,
      },
    }
  } catch (error) {
    console.error("Error fetching totals: ", error)
    return { success: false, totals: null }
  }
}

export const getTotalTransForMonth = async (year, month, categoryType = 'Expense') => {
  try {
    const ids = getUserAndLedgerIds()
    if (ids) {

      const startOfMonth = new Date(year, month - 1, 1)  // First day of the month
      const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999) // Last day of the month
      
      // Firestore's Timestamp object
      const startTimestamp = Timestamp.fromDate(startOfMonth)
      const endTimestamp = Timestamp.fromDate(endOfMonth)

      // Firestore query to filter by category and date range
      const transactionsQuery = query(
        collection(db, 'users', ids.userId, "Ledgers", ids.ledgerId, 'Transactions'),
        where('date', '>=', startTimestamp),
        where('date', '<=', endTimestamp),
        orderBy('date', 'desc')
      )

      const querySnapshot = await getDocs(transactionsQuery)
      let totalAmount = 0

      querySnapshot.forEach((doc) => {
        const transaction = doc.data()
        if (transaction.category_type === categoryType) {
          totalAmount += transaction.amount  // Sum the amount
        }
      })

      return totalAmount 
    }
    return 0
  } catch (error) {
    console.error("Error fetching transactions: ", error)
    return 0
  }
}

//upsert to firebase
export const upsertTransactionService = async (newTransaction) => {
  // separate id not to duplicate id property in firebase using ...newTransaction
  const { id, ...transactionWithoutId } = newTransaction

  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id) {
      return { success: false, message: "Missing user or ledger context." }
    }

    if (id) {
      // Update item
      const transactionDocRef = doc(db, "users", user.id, "Ledgers", ledger.id, "Transactions", id)
      await updateDoc(transactionDocRef, {
        ...transactionWithoutId,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })
    } else {
      // Add a new item to the collection
      const transactionDocRef = collection(
        db,
        "users",
        user.id,
        "Ledgers",
        ledger.id, 
        "Transactions"
      )
      await addDoc(transactionDocRef, {
        ...transactionWithoutId,
        created_date: new Date(),
        created_by: user.id,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })
    }

    return { success: true, message: null }
  } catch (error) {
    console.error("Error processing transaction: ", error)
    return { success: false, message: error?.message ?? "Unable to save transaction." }
  }
}

//delete
export const deleteTransactionService = async (tran_id) => {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const tranRefDoc = doc(db, "users", user.id, "Ledgers", ledger.id, "Transactions", tran_id)
      await deleteDoc(tranRefDoc)
      return { success: true, transactions: null }
    }
  } catch (error) {
    console.error("Error deleting transaction: ", error)
    return { success: false, transactions: null }
  }
}
