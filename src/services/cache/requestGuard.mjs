// Prevent an older ledger/date request from replacing a newer screen result.
export function createRequestGuard() {
  let version = 0
  return {
    start: () => ++version,
    invalidate: () => ++version,
    isCurrent: request => request === version,
  }
}
