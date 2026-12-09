function parseDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00`)
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "31 jul 2021" */
export function formatShortDate(dateStr: string): string {
  const d = parseDate(dateStr)
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
