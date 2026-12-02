export function parseQuizAnswers(
  serializedAnswers: string,
  options: string[],
  canonicalAnswers?: unknown
): string[] {
  if (Array.isArray(canonicalAnswers)) {
    return [...new Set(canonicalAnswers.filter(
      (answer): answer is string => typeof answer === 'string' && answer.trim().length > 0
    ).map((answer) => answer.trim()))]
  }

  const source = serializedAnswers.trim()
  if (!source) return []

  const candidates = [...new Set(options.map((option) => option.trim()).filter(Boolean))]
    .sort((a, b) => b.length - a.length)

  const parseRemaining = (remaining: string, selected: string[]): string[] | null => {
    for (const option of candidates) {
      if (selected.includes(option) || !remaining.startsWith(option)) continue

      const rest = remaining.slice(option.length)
      if (!rest) return [...selected, option]

      const separator = /^\s*[,;]\s*/.exec(rest)
      if (!separator) continue

      const parsed = parseRemaining(rest.slice(separator[0].length), [...selected, option])
      if (parsed) return parsed
    }
    return null
  }

  return parseRemaining(source, []) ??
    source.split(/[,;]/).map((answer) => answer.trim()).filter(Boolean)
}

export function formatQuizAnswers(answers: string[]): string {
  return answers.join(', ')
}
