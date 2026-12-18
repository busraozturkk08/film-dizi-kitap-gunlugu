export function filterEntries(entries, { type = '', status = '', text = '' } = {}) {
  const needle = text.trim().toLocaleLowerCase('tr')
  return entries.filter(
    (e) =>
      (!type || e.mediaType === type) &&
      (!status || e.status === status) &&
      (!needle || e.title.toLocaleLowerCase('tr').includes(needle)),
  )
}