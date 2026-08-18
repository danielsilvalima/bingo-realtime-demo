/**
 * Mascara nome para exibição pública:
 * - primeiro nome fica visível (com inicial maiúscula)
 * - demais nomes ficam mascarados
 * - toda palavra começa com inicial maiúscula
 */
function capitalizeWord(word: string): string {
  const w = word.trim()
  if (!w) return ''
  const chars = [...w]
  const first = chars[0]!.toLocaleUpperCase('pt-BR')
  if (chars.length === 1) return first
  return first + chars.slice(1).join('').toLocaleLowerCase('pt-BR')
}

function maskWord(word: string): string {
  const normalized = capitalizeWord(word)
  if (!normalized) return ''
  const chars = [...normalized]
  if (chars.length === 1) return chars[0]!
  return chars[0]! + '*'.repeat(chars.length - 1)
}

export function maskDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '—'
  if (parts.length === 1) return capitalizeWord(parts[0]!)

  const firstName = capitalizeWord(parts[0]!)
  const maskedOthers = parts.slice(1).map((p) => maskWord(p))
  return [firstName, ...maskedOthers].join(' ')
}
