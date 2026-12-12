import { addDoc, collection, deleteDoc, doc, getDocsFromServer, orderBy, query, where, writeBatch } from 'firebase/firestore'
import { clearReadCache, getCachedDocs } from '@/services/ReadService'
import { db } from '@/firebase'
import { useUserDataStore } from '@/stores/userDataStore'

// 👉 Fetching PaymentType
export async function getAllPaymentTypesService() {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user.id) {
      const userDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id)
      const PaymentTypeCollectionRef = collection(userDocRef, 'PaymentTypes')
      const q = query(PaymentTypeCollectionRef, orderBy('last_updated_date', 'desc'))
      const PaymentTypeSnapshot = await getCachedDocs(q)

      const PaymentTypes = PaymentTypeSnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
        }))
      return { success: true, PaymentTypes }
    }
    return { success: false, PaymentTypes: null }
  }
  catch (error) {
    console.error('Error fetching payment types: ', error)
  }
}

// delete to firebase
export async function deletePaymentTypeService(PaymentType_id) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (user) {
      const PaymentTypeDocRef = doc(db, 'users', user.id, 'Ledgers', ledger.id, 'PaymentTypes', PaymentType_id)
      await deleteDoc(PaymentTypeDocRef)
      clearReadCache()
      return { success: true, PaymentTypes: null }
    }
  }
  catch (error) {
    console.error('Error deleting payment type: ', error)
    return { success: false, PaymentTypes: null }
  }
}

async function clearExistingDefaultPaymentTypes(batch, paymentTypesCollectionRef, userId, excludeId = null) {
  const defaultQuery = query(paymentTypesCollectionRef, where('is_default', '==', true))
  const defaultSnapshot = await getDocsFromServer(defaultQuery)

  defaultSnapshot.forEach((snapshotDoc) => {
    if (snapshotDoc.id !== excludeId) {
      batch.update(snapshotDoc.ref, {
        is_default: false,
        last_updated_date: new Date(),
        last_updated_by: userId,
      })
    }
  })
}

export async function setDefaultPaymentTypeService(paymentTypeId) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id || !paymentTypeId)
      return { success: false }

    const paymentTypesCollectionRef = collection(db, 'users', user.id, 'Ledgers', ledger.id, 'PaymentTypes')
    const batch = writeBatch(db)
    await clearExistingDefaultPaymentTypes(batch, paymentTypesCollectionRef, user.id, paymentTypeId)

    const targetDocRef = doc(paymentTypesCollectionRef, paymentTypeId)
    batch.update(targetDocRef, {
      is_default: true,
      last_updated_date: new Date(),
      last_updated_by: user.id,
    })

    await batch.commit()
    clearReadCache()
    return { success: true }
  }
  catch (error) {
    console.error('Error setting default payment type: ', error)
    return { success: false }
  }
}

// upsert to firebase
export async function upsertPaymentTypeService(newPaymentType) {
  try {
    const user = useUserDataStore().getUserProfile()
    const ledger = useUserDataStore().getLedger()
    if (!user?.id || !ledger?.id)
      return { success: false }

    const paymentTypesCollectionRef = collection(db, 'users', user.id, 'Ledgers', ledger.id, 'PaymentTypes')
    const isDefault = Boolean(newPaymentType.is_default)

    if (newPaymentType.id) {
      const batch = writeBatch(db)
      if (isDefault)
        await clearExistingDefaultPaymentTypes(batch, paymentTypesCollectionRef, user.id, newPaymentType.id)

      const paymentTypeDocRef = doc(paymentTypesCollectionRef, newPaymentType.id)
      batch.update(paymentTypeDocRef, {
        name: newPaymentType.name,
        is_default: isDefault,
        last_updated_date: new Date(),
        last_updated_by: user.id,
      })

      await batch.commit()
      clearReadCache()
      return { success: true }
    }

    if (isDefault) {
      const batch = writeBatch(db)
      await clearExistingDefaultPaymentTypes(batch, paymentTypesCollectionRef, user.id)
      await batch.commit()
      clearReadCache()
    }

    await addDoc(paymentTypesCollectionRef, {
      name: newPaymentType.name,
      is_default: isDefault,
      created_date: new Date(),
      created_by: user.id,
      last_updated_date: new Date(),
      last_updated_by: user.id,
    })
    clearReadCache()

    return { success: true }
  }
  catch (error) {
    console.error('Error processing payment type: ', error)
    return { success: false }
  }
}
