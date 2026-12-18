// Store calendar keys, not midnight timestamps. UTC arithmetic avoids DST gaps.
export function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export const localDate = day => new Date(`${day}T00:00:00`)
export const distance = (a, b) => (Date.parse(a) - Date.parse(b)) / 86400000

export function advance(start, n, unit = 'days') {
  const d = new Date(start)
  const day = d.getUTCDate()
  if (unit === 'months' || unit === 'years') {
    d.setUTCMonth(d.getUTCMonth() + n * (unit === 'years' ? 12 : 1) + 1, 0)
    d.setUTCDate(Math.min(day, d.getUTCDate()))
  }
  else {
    d.setUTCDate(day + n * (unit === 'weeks' ? 7 : 1))
  }
  return d.toISOString().slice(0, 10)
}

export function defaults() {
  return {
    frequency: 'Monthly',
    unit: 'months',
    interval: 1,
    ending: 'Never',
    until: '',
    limit: 1,
    variable: false,
    automatic: false,
    reminder: -1,
  }
}

export function nth(s, index) {
  const custom = s.frequency === 'Custom'
  if (custom && (!Number.isInteger(s.interval) || s.interval < 1))
    throw new RangeError('Repeat interval must be a positive integer')
  const unit = custom ? s.unit : { Weekly: 'weeks', Monthly: 'months', Yearly: 'years' }[s.frequency]
  return advance(s.anchor, index * (custom ? s.interval : 1), unit)
}

export function firstIndex(s, from) {
  let i = 0
  while (nth(s, i) < from)
    i++
  return i
}

// Keep prior dates addressable for history, deletion and manual review.
export function cadenceChange(s, settings, effective) {
  const { frequency, unit, interval, anchor, start } = s
  if (frequency === settings.frequency && (frequency !== 'Custom' || (unit === settings.unit && interval === settings.interval)))
    return {}
  const previous = [...(s.previous || []), { frequency, unit, interval, anchor, start, before: effective }]
  return { anchor: effective, start: 0, previous }
}

// Only a deliberate date change resets the anchor (e.g. keep Jan 31 through February).
export function scheduleEdit(s, settings, effective, day, entry) {
  const { frequency, unit, interval, ending, limit, until, variable, automatic, reminder } = settings
  return {
    ...(day === effective ? cadenceChange(s, settings, effective) : { anchor: day, start: 0, previous: [] }),
    frequency,
    unit,
    interval,
    ending,
    limit,
    until,
    variable,
    automatic,
    reminder,
    changes: {
      ...Object.fromEntries(Object.entries(s.changes || {}).filter(([key]) => key < day)),
      [day]: entry,
    },
  }
}

export function templateAt(s, day) {
  const key = Object.keys(s.changes || {}).filter(k => k <= day).sort().at(-1)
  return key ? s.changes[key] : s.entry
}

export function preview(s, records, through, count = Infinity) {
  if (s.status !== 'Active')
    return []
  const rows = []
  const segments = [...(s.previous || []), s]
  const capacity = s.ending === 'Count' ? s.limit - s.completed : Infinity
  for (const segment of segments) {
    for (let i = segment.start; rows.length < Math.min(count, capacity); i++) {
      const day = nth(segment, i)
      if (segment.before && day >= segment.before)
        break
      if (day > through || (s.ending === 'Date' && day > s.until))
        break
      const key = `${s.id}_${day}`
      const record = records[key]
      if (record?.state === 'paid' || record?.state === 'skipped')
        continue
      if (s.pauses.some(({ from, to }) => day >= from && day < to))
        continue
      rows.push({ key, day, schedule: s, entry: templateAt(s, day), pending: record?.state === 'pending' })
    }
  }
  return rows
}

export function matches(row, item) {
  if (item.id && item.id === row.schedule?.sourceId)
    return false
  return item.category_id === row.entry.category_id && item.category_type === row.entry.category_type
    && Math.abs(distance(row.day, item.day)) <= 14
}

export function closest(rows, item) {
  return rows.filter(row => matches(row, item)).sort((a, b) =>
    Math.abs(distance(a.day, item.day)) - Math.abs(distance(b.day, item.day)) || a.day.localeCompare(b.day))
}

export function forecast(rows, today, month) {
  const upcoming = rows.filter(r => r.day >= today && r.day.startsWith(month))
  const sum = kind => upcoming.reduce((total, r) => total + (r.entry.category_type === kind ? r.entry.amount : 0), 0)
  return { upcoming, expenses: sum('Expense'), income: sum('Income'), overdue: rows.filter(r => r.day < today) }
}
