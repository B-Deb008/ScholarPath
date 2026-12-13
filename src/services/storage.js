
const STORAGE_PREFIX = 'scholarpath'

export function loadFromStorage(key, fallback) {
  try {
    const savedValue = localStorage.getItem(
      `${STORAGE_PREFIX}:${key}`
    )

    return savedValue === null
      ? fallback
      : JSON.parse(savedValue)
  } catch {
    return fallback
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(
      `${STORAGE_PREFIX}:${key}`,
      JSON.stringify(value)
    )
  } catch (error) {
    console.error('Could not save ScholarPath data:', error)
  }
}
