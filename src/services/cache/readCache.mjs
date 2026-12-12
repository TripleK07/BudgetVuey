// Ephemeral server-read reuse only. Never persists data or queues writes.
export function createReadCache({ ttl = 30000, maxEntries = 100, equal = Object.is, now = Date.now, canCache = () => true } = {}) {
  let entries = []
  return {
    clear() { entries = [] },
    peek(key) {
      return entries.find(entry => (entry.pending || entry.expires > now()) && equal(entry.key, key))?.promise
    },
    read(key, loader) {
      entries = entries.filter(entry => entry.pending || entry.expires > now())
      const existing = entries.find(entry => equal(entry.key, key))
      if (existing)
        return existing.promise
      const entry = { key, pending: true, expires: 0 }
      entry.promise = Promise.resolve().then(loader).then((value) => {
        if (!canCache(value))
          entries = entries.filter(item => item !== entry)
        entry.pending = false
        entry.expires = now() + ttl
        return value
      }, (error) => {
        entries = entries.filter(item => item !== entry)
        throw error
      })
      entries.push(entry)
      if (entries.length > maxEntries)
        entries.shift()
      return entry.promise
    },
  }
}
