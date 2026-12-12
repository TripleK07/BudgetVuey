import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel, updateDoc } from 'firebase/firestore'

let env
let owner
let other
let visitor
const root = 'users/alice'
const ledger = `${root}/Ledgers/home`

before(async () => {
  setLogLevel('silent')
  env = await initializeTestEnvironment({
    projectId: 'demo-budgetvuey',
    firestore: {
      host: '127.0.0.1',
      port: 8790,
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  })
  owner = env.authenticatedContext('alice').firestore()
  other = env.authenticatedContext('bob').firestore()
  visitor = env.unauthenticatedContext().firestore()
})

after(async () => env?.cleanup())

test('private profiles cannot be enumerated or modified by other accounts', async () => {
  await assertSucceeds(setDoc(doc(owner, root), { username: 'Alice' }))
  await assertSucceeds(getDoc(doc(owner, root)))
  await assertSucceeds(updateDoc(doc(owner, root), { username: 'A' }))
  await assertFails(getDocs(collection(owner, 'users')))
  await assertFails(getDoc(doc(visitor, root)))
  await assertFails(setDoc(doc(other, root), { username: 'Bob' }))
  await assertFails(getDoc(doc(other, root)))
  await assertFails(setDoc(doc(owner, root, 'Unknown', 'abc'), { value: 1 }))
  await assertFails(setDoc(doc(owner, ledger, 'Unknown', 'abc'), { value: 1 }))
})

for (const path of [
  `${root}/Ledgers`, `${root}/Preference`, `${root}/FCM`,
  ...['Transactions', 'Categories', 'Budgets', 'PaymentTypes'].map(name => `${ledger}/${name}`),
]) {
  test(`only the owner may read and write ${path}`, async () => {
    const item = doc(owner, path, 'record')
    await assertSucceeds(setDoc(item, { value: 1 }))
    await assertSucceeds(updateDoc(item, { value: 2 }))
    await assertSucceeds(getDocs(collection(owner, path)))
    assert.equal((await getDoc(item)).data().value, 2)
    for (const client of [other, visitor]) {
      await assertFails(getDocs(collection(client, path)))
      await assertFails(getDoc(doc(client, path, 'record')))
      await assertFails(setDoc(doc(client, path, 'new'), { value: 0 }))
      await assertFails(updateDoc(doc(client, path, 'record'), { value: 0 }))
      await assertFails(deleteDoc(doc(client, path, 'record')))
    }
    await assertSucceeds(deleteDoc(item))
  })
}
