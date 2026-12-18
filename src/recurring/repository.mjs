import { collection, deleteField, doc, getDocsFromServer, query, runTransaction, serverTimestamp, where } from 'firebase/firestore'
import { advance, dayKey, localDate, matches, preview } from './calendar.mjs'

async function list(source) {
  const snapshot = await getDocsFromServer(source)
  return snapshot.docs.map(d => ({ ...d.data(), id: d.id }))
}

export function repository(db, uid, ledger, current = () => true) {
  const base = doc(db, 'users', uid, 'Ledgers', ledger)
  const schedules = collection(base, 'RecurringSchedules')
  const occurrences = collection(base, 'RecurringOccurrences')
  const payments = collection(base, 'Transactions')
  const check = () => {
    if (!current())
      throw new Error('Ledger changed')
  }
  const stamp = () => ({ last_updated_by: uid, last_updated_date: serverTimestamp() })
  const created = () => ({ created_by: uid, created_date: serverTimestamp() })
  const update = entry => ({
    ...entry,
    ...stamp(),
    ...(entry.category_type === 'Income'
      ? { payment_type_id: deleteField(), payment_type_name: deleteField() }
      : {}),
  })

  async function load() {
    const plans = await list(schedules)
    const records = plans.length ? await list(occurrences) : []
    check()
    return { plans, records: Object.fromEntries(records.map(r => [r.id, r])) }
  }

  async function nearby(from, to) {
    const items = await list(query(payments, where('date', '>=', localDate(advance(from, -14))),
      where('date', '<', localDate(advance(to, 15)))))
    check()
    return items.map(t => ({ ...t, date: t.date.toDate(), day: dayKey(t.date.toDate()) }))
  }

  // New payments and their initial schedule must succeed together.
  async function create(plan, initial, sourceId) {
    const ref = doc(schedules)
    const payment = initial && doc(payments)
    await runTransaction(db, async (tx) => {
      if (sourceId) {
        const source = await tx.get(doc(payments, sourceId))
        if (!source.exists() || source.data().occurrenceKey)
          throw new Error('Unavailable source')
      }
      check()
      tx.set(ref, {
        ...plan,
        ...(sourceId && { sourceId }),
        version: 0,
        completed: initial ? 1 : 0,
        status: (initial && plan.ending === 'Count' && plan.limit === 1) ? 'Completed' : 'Active',
      })
      if (!initial)
        return
      const key = `${ref.id}_${plan.anchor}`
      tx.set(payment, { ...plan.entry, date: localDate(plan.anchor), occurrenceKey: key, ...created(), ...stamp() })
      tx.set(doc(occurrences, key), { scheduleId: ref.id, day: plan.anchor, state: 'paid', transactionId: payment.id })
    })
  }

  // A schedule version serializes count changes and invalidates stale reviews.
  async function change(s, patch) {
    const ref = doc(schedules, s.id)
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      check()
      if (!['Active', 'Paused'].includes(snap.data()?.status) || snap.data().version !== s.version)
        throw new Error('Schedule changed')
      const next = { ...snap.data(), ...patch }
      if (next.ending === 'Count' && next.completed >= next.limit && ['Active', 'Paused'].includes(next.status))
        throw new Error('Limit must exceed completed payments')
      tx.update(ref, { ...patch, version: s.version + 1 })
    })
  }

  // Detach preserved ledger entries in bounded batches. A retry can finish
  // remaining batches while the cancelled schedule is still in the archive.
  async function purge(s) {
    const ref = doc(schedules, s.id)
    const records = await list(query(occurrences, where('scheduleId', '==', s.id)))
    do {
      const batch = records.splice(0, 100)
      await runTransaction(db, async (tx) => {
        const plan = (await tx.get(ref)).data()
        if (plan?.status !== 'Cancelled' || plan.version !== s.version)
          throw new Error('Schedule changed')
        const linked = batch.filter(r => r.transactionId)
        const entries = await Promise.all(linked.map(r => tx.get(doc(payments, r.transactionId))))
        check()
        entries.forEach((snap, i) => {
          if (snap.data()?.occurrenceKey === linked[i].id)
            tx.update(snap.ref, { occurrenceKey: deleteField() })
        })
        batch.forEach(r => tx.delete(doc(occurrences, r.id)))
        if (!records.length)
          tx.delete(ref)
      })
    } while (records.length)
  }

  async function resolve(row, action, options = {}) {
    const { schedule: s, day, key } = row
    const ref = doc(schedules, s.id)
    const occurrence = doc(occurrences, key)
    const { entry = row.entry, existing, future, automatic, date = localDate(day) } = options
    const payment = existing ? doc(payments, existing) : doc(payments)
    return runTransaction(db, async (tx) => {
      const [plan, record] = await Promise.all([tx.get(ref), tx.get(occurrence)])
      const old = record.data()
      const wasPaid = old?.state === 'paid'
      const editing = wasPaid && existing === old.transactionId
      if (wasPaid && !editing)
        return false
      const saved = plan.data()
      const closed = saved?.status === 'Completed'
      const outstanding = closed && saved.ending === 'Date' && day <= saved.until && !automatic && old?.state !== 'skipped'
      if (saved?.version !== s.version || saved.status !== s.status || (!editing && saved.status !== 'Active' && !outstanding)
        || (future && !['Active', 'Paused'].includes(saved.status)))
        throw new Error('Schedule changed')
      if (automatic && (old || !s.automatic || s.variable))
        return false
      const previous = existing && (await tx.get(payment)).data()
      if (existing && (!previous || (editing ? previous.occurrenceKey !== key : previous.occurrenceKey)))
        throw new Error('Transaction changed')
      if (action === 'link' && !matches({ ...row, schedule: saved }, { ...previous, id: existing, day: dayKey(previous.date.toDate()) }))
        throw new Error('Match changed')
      check()
      const paid = action === 'pay' || action === 'link'
      const completed = s.completed + Number(paid) - Number(wasPaid)
      const changes = { completed, version: s.version + 1 }
      if (s.ending === 'Count' && s.status !== 'Cancelled') {
        if (completed > s.limit)
          throw new Error('Limit reached')
        if (completed === s.limit)
          changes.status = 'Completed'
      }
      if (future)
        changes.changes = { ...Object.fromEntries(Object.entries(s.changes).filter(([k]) => k < day)), [day]: entry }
      if (paid) {
        if (action === 'link')
          tx.update(payment, { occurrenceKey: key })
        else if (editing)
          tx.update(payment, update({ ...entry, date }))
        else tx.set(payment, { ...entry, date, occurrenceKey: key, ...created(), ...stamp() })
      }
      else if (editing) {
        tx.delete(payment)
      }
      tx.set(occurrence, {
        scheduleId: s.id,
        day,
        state: paid ? 'paid' : closed ? 'skipped' : action,
        ...(paid && { transactionId: payment.id, automatic: !!(automatic || old?.automatic) }),
      })
      if (!closed)
        tx.update(ref, changes)
      return true
    })
  }

  async function catchUp(data, today) {
    let changed = false
    for (const s of data.plans) {
      check()
      const expired = s.ending === 'Date' && today > s.until
      if (s.status === 'Paused' && expired) {
        await change(s, { status: 'Completed' })
        changed = true
      }
      if (s.status !== 'Active')
        continue
      const due = preview(s, data.records, today)
      if (s.automatic && !s.variable && due.length) {
        const items = await nearby(due[0].day, today)
        for (const row of due) {
          if (row.pending || items.some(t => !t.occurrenceKey && matches(row, t)))
            continue
          if (!await resolve(row, 'pay', { automatic: true }))
            return true
          changed = true
          s.version++
          s.completed++
          data.records[row.key] = { state: 'paid', transactionId: true }
        }
      }
      if (expired) {
        await change(s, { status: 'Completed' })
        changed = true
      }
    }
    return changed
  }

  return { load, create, change, purge, resolve, nearby, catchUp }
}
