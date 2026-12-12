import { getDocsFromServer, queryEqual } from 'firebase/firestore'
import { clearPreview } from './cache/historyPreview.mjs'
import { createReadCache } from './cache/readCache.mjs'

const documents = createReadCache({ equal: queryEqual, canCache: snapshot => !snapshot.metadata.hasPendingWrites })
const aggregates = createReadCache()

export const peekDocs = query => documents.peek(query)
export const getCachedDocs = query => documents.read(query, () => getDocsFromServer(query))
export const getCachedAggregate = (key, loader) => aggregates.read(key, loader)
export function clearReadCache({ keepPreview = false } = {}) {
  if (!keepPreview)
    clearPreview()
  documents.clear()
  aggregates.clear()
}
