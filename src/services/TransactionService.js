import {
  Timestamp,
  addDoc,
  collection,
  count,
  deleteDoc,
  deleteField,
  doc,
  getAggregateFromServer,
  limit,
  orderBy,
  query,
  startAfter,
  sum,
  updateDoc,
  where,
} from 'firebase/firestore'
import { clearReadCache, getCachedAggregate, getCachedDocs, peekDocs } from '@/services/ReadService'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

function getUserAndLedgerIds() {
  const user = useUserDataStore().getUserProfile()
  const ledger = useUserDataStore().getLedger()

  if (!user?.id || !ledger?.id)
    return null

  return { userId: user.id, ledgerId: ledger.id }
}

function getTransactionsCollectionRef() {
  const ids = getUserAndLedgerIds()
  if (!ids)
    return null

  return collection(db, 'users', ids.userId, 'Ledgers', ids.ledgerId, 'Transactions')
}

function getDateRangeQuery(transactionsRef, from, to) {
  const startTimestamp = Timestamp.fromDate(from)
  const endTimestamp = Timestamp.fromDate(to)

  return query(
    transactionsRef,
    where('date', '>=', startTimestamp),
    where('date', '<=', endTimestamp),
    orderBy('date', 'desc'),
  )
}

function createPaginatedDateRangeQuery(transactionsRef, from, to, pageSize, cursor = null) {
  const baseQuery = getDateRangeQuery(transactionsRef, from, to)
  const constraints = cursor ? [startAfter(cursor), limit(pageSize)] : [limit(pageSize)]

  return query(baseQuery, ...constraints)
}

export async function getTransactionsByDateRange(from, to, options = {}) {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const pageSize = options.pageSize ?? 50
      const includeCompleteLastDateGroup = options.includeCompleteLastDateGroup ?? true
      // Overview may have already fetched this entire period, including in-flight reads.
      const period = await peekDocs(getDateRangeQuery(transactionsRef, from, to))
      const offset = (options.lastVisible && period)
        ? period.docs.findIndex(item => item.id === options.lastVisible.id) + 1
        : 0
      const reuse = period && (!options.lastVisible || offset > 0)
      const snapshot = reuse
        ? period
        : await getCachedDocs(createPaginatedDateRangeQuery(transactionsRef, from, to, pageSize + 1, options.lastVisible))
      let confirmed = !snapshot.metadata?.hasPendingWrites
      const docs = snapshot.docs.slice(reuse ? offset : 0)
      const loadedDocs = docs.slice(0, pageSize)
      let hasMore = docs.length > pageSize

      if (includeCompleteLastDateGroup && hasMore) {
        const boundaryStart = loadedDocs.at(-1).data().date.toDate()
        boundaryStart.setHours(0, 0, 0, 0)
        if (reuse) {
          while (loadedDocs.length < docs.length && docs[loadedDocs.length].data().date.toDate() >= boundaryStart)
            loadedDocs.push(docs[loadedDocs.length])
          hasMore = loadedDocs.length < docs.length
        }
        else if (docs[pageSize].data().date.toDate() >= boundaryStart) {
          loadedDocs.push(docs[pageSize])
          const earlierEnd = new Date(boundaryStart.getTime() - 1)
          const [remainder, earlier] = await Promise.all([
            getCachedDocs(query(
              getDateRangeQuery(transactionsRef, new Date(Math.max(from.getTime(), boundaryStart.getTime())), to),
              startAfter(loadedDocs.at(-1)),
            )),
            earlierEnd >= from && getCachedDocs(query(getDateRangeQuery(transactionsRef, from, earlierEnd), limit(1))),
          ])
          loadedDocs.push(...remainder.docs)
          if (remainder.metadata?.hasPendingWrites)
            confirmed = false
          hasMore = Boolean(earlier && !earlier.empty)
        }
      }

      const transactions = loadedDocs.map(snapshotDoc => ({
        id: snapshotDoc.id,
        ...snapshotDoc.data(),
      }))
      const lastVisible = loadedDocs.at(-1) ?? null

      return {
        success: true,
        transactions,
        confirmed,
        lastVisible,
        hasMore,
      }
    }
    return { success: false, transactions: [], lastVisible: null, hasMore: false }
  }
  catch (error) {
    console.error('Error fetching transactions', error)
    const denied = ['permission-denied', 'unauthenticated'].includes(error.code)
    return { success: false, denied, transactions: [], lastVisible: null, hasMore: false }
  }
}

export async function getTotalAmtByCategory(from, to) {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (transactionsRef) {
      const transactionSnapshot = await getCachedDocs(getDateRangeQuery(transactionsRef, from, to))
      const sumByTypeArray = {}

      transactionSnapshot.forEach((snapshotDoc) => {
        const transaction = snapshotDoc.data()
        const { category_description, amount, date } = transaction

        if (date.toDate() >= from && date.toDate() <= to) {
          if (!sumByTypeArray[category_description])
            sumByTypeArray[category_description] = 0

          sumByTypeArray[category_description] += amount
        }
      })

      return { success: true, transactionByCategory: sumByTypeArray }
    }
    return { success: false, transactionByCategory: null }
  }
  catch (error) {
    console.error('Error deleting transaction: ', error)
    return { success: false, transactionByCategory: null }
  }
}

export async function getMonthlyExpenseBreakdowns(filteredDate) {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (!transactionsRef)
      return { success: false, byCategory: null, byPaymentType: null }

    const startDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth(), 1)
    const endDate = new Date(filteredDate.getFullYear(), filteredDate.getMonth() + 1, 0, 23, 59, 59, 999)
    const expensesQuery = getDateRangeQuery(transactionsRef, startDate, endDate)
    const transactionSnapshot = await getCachedDocs(expensesQuery)
    const activity = []
    let spent = 0
    let income = 0
    const byCategory = Object.create(null)
    const byPaymentType = Object.create(null)

    transactionSnapshot.forEach((snapshotDoc) => {
      const transaction = snapshotDoc.data()
      const date = transaction.date.toDate()
      if (date < startDate || date > endDate)
        return
      activity.push({ ...transaction, id: snapshotDoc.id, date })
      if (transaction.category_type === 'Income')
        income += Number(transaction.amount ?? 0)
      if (transaction.category_type !== 'Expense')
        return

      const amount = Number(transaction.amount ?? 0)
      spent += amount
      const categoryKey = transaction.category_description
      const paymentTypeKey = transaction.payment_type_name

      byCategory[categoryKey] = (byCategory[categoryKey] ?? 0) + amount
      byPaymentType[paymentTypeKey] = (byPaymentType[paymentTypeKey] ?? 0) + amount
    })

    activity.sort((a, b) => b.date - a.date)
    return { success: true, byCategory, byPaymentType, income, spent, recent: activity.slice(0, 5) }
  }
  catch (error) {
    console.error('Error fetching monthly expense breakdowns: ', error)
    return { success: false, byCategory: null, byPaymentType: null }
  }
}

async function monthExpense(ref, year, month) {
  const from = new Date(year, month, 1)
  const to = new Date(year, month + 1, 0, 23, 59, 59, 999)
  const range = getDateRangeQuery(ref, from, to)
  const cached = peekDocs(range)
  if (cached)
    return sumExpenses(await cached)

  const key = JSON.stringify(['expenses', ref.path, from.getTime(), to.getTime()])
  return getCachedAggregate(key, async () => {
    try {
      const expenses = query(ref,
        where('category_type', '==', 'Expense'),
        where('date', '>=', Timestamp.fromDate(from)),
        where('date', '<=', Timestamp.fromDate(to)),
      )
      const result = await getAggregateFromServer(expenses, { total: sum('amount') })
      return result.data().total
    }
    catch (error) {
      if (error.code !== 'failed-precondition' || !/index/i.test(error.message ?? ''))
        throw error
      console.warn('Expense index unavailable. Reading monthly records.')
      return sumExpenses(await getCachedDocs(range))
    }
  })
}

function sumExpenses(snapshot) {
  return snapshot.docs.reduce((total, item) => {
    const transaction = item.data()
    return transaction.category_type === 'Expense' ? total + Number(transaction.amount ?? 0) : total
  }, 0)
}

export async function getMonthlyExpensesForYear(year) {
  try {
    const ref = getTransactionsCollectionRef()
    if (!ref)
      return { success: false }
    const monthlyExpenses = await Promise.all(Array.from({ length: 12 }, (_, month) => monthExpense(ref, year, month)))
    return { success: true, monthlyExpenses }
  }
  catch (error) {
    console.error('Error fetching yearly expenses: ', error)
    return { success: false }
  }
}

function periodTotals(snapshot) {
  let incomeTotal = 0
  let expenseTotal = 0
  snapshot.forEach((doc) => {
    const tx = doc.data()
    if (tx.category_type === 'Income')
      incomeTotal += Number(tx.amount ?? 0)
    if (tx.category_type === 'Expense')
      expenseTotal += Number(tx.amount ?? 0)
  })
  return { incomeTotal, expenseTotal, totalCount: snapshot.size }
}

export async function getTransactionTotalsByDateRange(from, to) {
  try {
    const transactionsRef = getTransactionsCollectionRef()
    if (!transactionsRef)
      return { success: false, totals: null }

    const totalsQuery = query(
      transactionsRef,
      where('date', '>=', Timestamp.fromDate(from)),
      where('date', '<=', Timestamp.fromDate(to)),
    )
    const key = JSON.stringify([transactionsRef.path, from.getTime(), to.getTime()])
    const { incomeTotal, expenseTotal, totalCount } = await getCachedAggregate(key, async () => {
      const cached = peekDocs(getDateRangeQuery(transactionsRef, from, to))
      if (cached)
        return periodTotals(await cached)
      try {
        const [income, expense, all] = await Promise.all([
          getAggregateFromServer(query(totalsQuery, where('category_type', '==', 'Income')), { amount: sum('amount') }),
          getAggregateFromServer(query(totalsQuery, where('category_type', '==', 'Expense')), { amount: sum('amount') }),
          getAggregateFromServer(totalsQuery, { total: count() }),
        ])
        return { incomeTotal: income.data().amount, expenseTotal: expense.data().amount, totalCount: all.data().total }
      }
      catch (error) {
        // Keep existing installations usable while the aggregate index builds.
        if (error.code !== 'failed-precondition' || !/index/i.test(error.message ?? ''))
          throw error
        console.warn('Totals index is not ready; using the date-range query temporarily.', error.message)
        const snapshot = await getCachedDocs(totalsQuery)
        return periodTotals(snapshot)
      }
    })

    return {
      success: true,
      totals: {
        incomeTotal,
        expenseTotal,
        netTotal: incomeTotal - expenseTotal,
        totalCount,
      },
    }
  }
  catch (error) {
    console.error('Error fetching totals: ', error)
    return { success: false, totals: null }
  }
}

export async function getTotalTransForMonth(year, month, categoryType = 'Expense') {
  try {
    const ids = getUserAndLedgerIds()
    if (ids) {
      const startOfMonth = new Date(year, month - 1, 1) // First day of the month
      const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999) // Last day of the month

      // Firestore's Timestamp object
      const startTimestamp = Timestamp.fromDate(startOfMonth)
      const endTimestamp = Timestamp.fromDate(endOfMonth)

      // Firestore query to filter by category and date range
      const transactionsQuery = query(
        collection(db, 'users', ids.userId, 'Ledgers', ids.ledgerId, 'Transactions'),
        where('date', '>=', startTimestamp),
        where('date', '<=', endTimestamp),
        orderBy('date', 'desc'),
      )

      const querySnapshot = await getCachedDocs(transactionsQuery)
      let totalAmount = 0

      querySnapshot.forEach((doc) => {
        const transaction = doc.data()
        if (transaction.category_type === categoryType)
          totalAmount += transaction.amount // Sum the amount
      })

      return totalAmount
    }
    return 0
  }
  catch (error) {
    console.error('Error fetching transactions: ', error)
    return 0
  }
}

// upsert to firebase
export async function upsertTransactionService(newTransaction) {
  // separate id not to duplicate id property in firebase using ...newTransaction
  const { id, ...transactionWithoutId } = newTransaction

  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id)
      return { success: false, message: 'Missing user or ledger context.' }

    // An edit can turn an existing expense into income.
    if (transactionWithoutId.category_type === 'Income') {
      delete transactionWithoutId.payment_type_id
      delete transactionWithoutId.payment_type_name
      if (id) {
        transactionWithoutId.payment_type_id = deleteField()
        transactionWithoutId.payment_type_name = deleteField()
      }
    }

    if (id) {
      // Update item
      const transactionDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Transactions', id)
      await updateDoc(transactionDocRef, {
        ...transactionWithoutId,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })
      clearReadCache()
    }
    else {
      // Add a new item to the collection
      const transactionDocRef = collection(
        db,
        'users',
        user.id,
        'Ledgers',
        ledger.id,
        'Transactions',
      )
      await addDoc(transactionDocRef, {
        ...transactionWithoutId,
        created_date: new Date(),
        created_by: user.id,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })
      clearReadCache()
    }

    return { success: true, message: null }
  }
  catch (error) {
    console.error('Error processing transaction: ', error)
    return { success: false, message: error?.message ?? 'Unable to save transaction.' }
  }
}

// delete
export async function deleteTransactionService(tran_id) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const tranRefDoc = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'Transactions', tran_id)
      await deleteDoc(tranRefDoc)
      clearReadCache()
      return { success: true, transactions: null }
    }
  }
  catch (error) {
    console.error('Error deleting transaction: ', error)
    return { success: false, transactions: null }
  }
}
