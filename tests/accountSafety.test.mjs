import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { transformSync } from 'esbuild'

function service(name, sdk) {
  const path = new URL(`../src/services/${name}.js`, import.meta.url)
  const code = transformSync(readFileSync(path, 'utf8'), { format: 'cjs' }).code
  const module = { exports: {} }
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require: id => id === 'firebase/firestore' ? sdk : {},
  })
  return module.exports
}

test('a returning Google user keeps the original name, avatar and profile fields', async () => {
  let saved
  let writes = 0
  const api = service('UserService', {
    doc: (_, collection, id) => `${collection}/${id}`,
    runTransaction: (_, run) => run({
      get: () => ({ exists: () => Boolean(saved), data: () => saved }),
      set: (ref, data) => {
        assert.equal(ref, 'users/alice')
        saved = data
        writes++
      },
    }),
  })
  const user = { uid: 'alice', email: 'alice@example.invalid', displayName: 'Alice' }
  await api.getOrCreateProfile(user)
  saved = { ...saved, username: 'Al', avatar: 'avatar-4.png', extra: 'kept' }
  const profile = await api.getOrCreateProfile(user)
  assert.equal(writes, 1)
  assert.equal(profile.username, 'Al')
  assert.equal(profile.avatar, 'avatar-4.png')
  assert.equal(profile.extra, 'kept')
})

test('logout removes only the current device from every matching notification record', async () => {
  const updates = []
  const api = service('FcmService', {
    collection: (_, ...parts) => parts.join('/'),
    getDocs: (path) => {
      assert.equal(path, 'users/alice/FCM')
      return {
        docs: [['mobile', 'desktop'], ['mobile'], ['desktop']].map((tokens, ref) => ({
          ref, data: () => ({ tokens }),
        })),
      }
    },
    arrayRemove: token => token,
    updateDoc: (ref, data) => updates.push([ref, data.tokens]),
  })
  await api.removeNotificationToken('alice', 'mobile')
  assert.deepEqual(updates, [[0, 'mobile'], [1, 'mobile']])
})
