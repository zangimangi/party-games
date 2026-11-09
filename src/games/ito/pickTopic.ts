export function pickTopic(topics: readonly string[], previousTopic: string | null = null): string | null {
  const uniqueTopics = [...new Set(topics.map((topic) => topic.trim()).filter(Boolean))]
  if (uniqueTopics.length === 0) return null

  const alternatives = uniqueTopics.length > 1
    ? uniqueTopics.filter((topic) => topic !== previousTopic)
    : uniqueTopics
  return alternatives[Math.floor(Math.random() * alternatives.length)]
}
