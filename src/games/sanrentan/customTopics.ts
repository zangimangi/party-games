import type { SanrentanTopic } from './topics'

// User-created sanrentan topics, persisted across sessions.
// This is the only place that reads or writes this storage key.
export const CUSTOM_TOPICS_KEY = 'party-games-sanrentan-custom-topics'

function isValidTopic(value: unknown): value is SanrentanTopic {
  if (typeof value !== 'object' || value === null) return false
  const topic = value as { question?: unknown; choices?: unknown }
  if (typeof topic.question !== 'string' || topic.question.trim() === '') return false
  if (!Array.isArray(topic.choices) || topic.choices.length !== 7) return false
  return topic.choices.every((choice) => typeof choice === 'string' && choice.trim() !== '')
}

/** Load saved custom topics; any malformed data is ignored and treated as empty. */
export function loadCustomTopics(): SanrentanTopic[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TOPICS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidTopic)
  } catch {
    return []
  }
}

/** Persist the full custom topic list (single write path for this key). */
export function saveCustomTopics(topics: SanrentanTopic[]) {
  try {
    localStorage.setItem(CUSTOM_TOPICS_KEY, JSON.stringify(topics))
  } catch { /* storage may be unavailable */ }
}

// Built-in topics the user removed from the pool on the manage page.
// Built-ins cannot be deleted, so their questions are recorded here and
// they are excluded from the draw pool and the manage list until restored.
export const HIDDEN_TOPICS_KEY = 'party-games-sanrentan-hidden-topics'

/** Load hidden built-in questions; malformed data is ignored. */
export function loadHiddenTopics(): string[] {
  try {
    const raw = localStorage.getItem(HIDDEN_TOPICS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const questions = parsed.filter((entry): entry is string => typeof entry === 'string' && entry.trim() !== '')
    return [...new Set(questions)]
  } catch {
    return []
  }
}

/** Persist the hidden built-in question list (single write path for this key). */
export function saveHiddenTopics(questions: string[]) {
  try {
    localStorage.setItem(HIDDEN_TOPICS_KEY, JSON.stringify(questions))
  } catch { /* storage may be unavailable */ }
}
