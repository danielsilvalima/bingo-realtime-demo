/**
 * DrawEngine — Motor de sorteio do Bingo
 *
 * Regras:
 * - Sequência = permutação de 1–75 (nenhuma bola repetida).
 * - Para cada usuário real, uma jogada (0–100) < BINGO_WIN_CHANCE_PERCENT define se ele
 *   entra no pool de possíveis vencedores. Se ninguém entrar, o vencedor vem dos fakes
 *   (quando existir cartela fake; senão obrigatoriamente um real).
 * - Se não houver cartelas fake e o sorteio “mandou” fake, cai para vitória real.
 * - A cartela vencedora é escolhida aleatoriamente no pool (fake evita repetir o mesmo
 *   userId do último ganhador fake, quando possível).
 * - A sequência é re-sortida até que a cartela pré-definida seja a primeira a completar
 *   bingo (empate na mesma bola com outra cartela é aceito; o backend declara o preset).
 * - bingo_game só encerra quando essa cartela bate bingo — sempre há ganhador.
 */

import env from '#start/env'
import BingoCard from '#models/bingo_card'

export interface CardGrid {
  numbers: (number | null)[][]
  cardId: number
  userId: number
  isFake: boolean
}

export interface DrawResult {
  /** Permutação de 1..75 */
  sequence: number[]
  presetWinnerCardId: number
  realUserWins: boolean
}

export interface GenerateDrawOptions {
  /** Evita escolher de novo o mesmo usuário fake como vencedor (última rodada). */
  excludeFakeUserId?: number | null
}

// ─────────────────────────────────────────────
// Geração de cartela
// ─────────────────────────────────────────────

export function generateBingoCard(): (number | null)[][] {
  const ranges = [
    [1, 15],
    [16, 30],
    [31, 45],
    [46, 60],
    [61, 75],
  ]
  const grid: (number | null)[][] = Array.from({ length: 5 }, () => Array(5).fill(null))

  for (let col = 0; col < 5; col++) {
    const [min, max] = ranges[col]
    const selected = shuffleArray(
      Array.from({ length: max - min + 1 }, (_, i) => i + min)
    ).slice(0, 5)
    for (let row = 0; row < 5; row++) grid[row][col] = selected[row]
  }

  grid[2][2] = null
  return grid
}

export function getCardNumbers(grid: (number | null)[][]): number[] {
  return grid.flat().filter((n): n is number => n !== null)
}

export function checkBingo(grid: (number | null)[][], markedNumbers: number[]): boolean {
  const marked = new Set(markedNumbers)
  const ok = (r: number, c: number) => grid[r][c] === null || marked.has(grid[r][c]!)

  for (let r = 0; r < 5; r++) if ([0, 1, 2, 3, 4].every((c) => ok(r, c))) return true
  for (let c = 0; c < 5; c++) if ([0, 1, 2, 3, 4].every((r) => ok(r, c))) return true
  if ([0, 1, 2, 3, 4].every((i) => ok(i, i))) return true
  if ([0, 1, 2, 3, 4].every((i) => ok(i, 4 - i))) return true

  return false
}

function shortestWinCombo(grid: (number | null)[][]): number[] {
  const combos: number[][] = []

  for (let r = 0; r < 5; r++) {
    combos.push([0, 1, 2, 3, 4].map((c) => grid[r][c]).filter((v): v is number => v !== null))
  }
  for (let c = 0; c < 5; c++) {
    combos.push([0, 1, 2, 3, 4].map((r) => grid[r][c]).filter((v): v is number => v !== null))
  }
  combos.push([0, 1, 2, 3, 4].map((i) => grid[i][i]).filter((v): v is number => v !== null))
  combos.push([0, 1, 2, 3, 4].map((i) => grid[i][4 - i]).filter((v): v is number => v !== null))

  return combos.reduce((best, curr) => (curr.length < best.length ? curr : best))
}

/** Índice 1-based: após quantas bolas da sequência a cartela fecha bingo (ou null). */
function firstBingoIndexForCard(card: CardGrid, sequence: number[]): number | null {
  const nums = getCardNumbers(card.numbers)
  const drawn: number[] = []
  for (let i = 0; i < sequence.length; i++) {
    drawn.push(sequence[i])
    const marked = nums.filter((n) => drawn.includes(n))
    if (checkBingo(card.numbers, marked)) return i + 1
  }
  return null
}

/** Preset é o primeiro a fechar: nenhuma outra cartela fecha em menos bolas. */
function isPresetFirstToBingo(cards: CardGrid[], sequence: number[], presetId: number): boolean {
  const preset = cards.find((c) => c.cardId === presetId)
  if (!preset) return false
  const presetIdx = firstBingoIndexForCard(preset, sequence)
  if (presetIdx === null) return false

  for (const c of cards) {
    if (c.cardId === presetId) continue
    const idx = firstBingoIndexForCard(c, sequence)
    if (idx !== null && idx < presetIdx) return false
  }
  return true
}

function isPermutation1To75(sequence: number[]): boolean {
  if (sequence.length !== 75) return false
  const set = new Set(sequence)
  if (set.size !== 75) return false
  return sequence.every((n) => Number.isInteger(n) && n >= 1 && n <= 75)
}

/**
 * Monta uma sequência candidata (permutação) onde a cartela vencedora fecha no winBall-ésimo sorteio.
 */
function buildSequenceForWinner(winNumbers: number[], winBall: number): number[] {
  const allBalls = Array.from({ length: 75 }, (_, i) => i + 1)
  const otherBalls = shuffleArray(allBalls.filter((n) => !winNumbers.includes(n)))
  const fillerCount = winBall - winNumbers.length
  const filler = otherBalls.slice(0, fillerCount)
  const trailer = otherBalls.slice(fillerCount)
  const firstSection = shuffleArray([...winNumbers, ...filler])
  return [...firstSection, ...trailer]
}

function tryOnceGenerateDrawSequence(
  cards: CardGrid[],
  excludeFakeUserId: number | null
): DrawResult | null {
  const winChancePct = env.get('BINGO_WIN_CHANCE_PERCENT')
  const realCards = cards.filter((c) => !c.isFake)
  const fakeCards = cards.filter((c) => c.isFake)

  const byUser = new Map<number, CardGrid[]>()
  for (const c of realCards) {
    const list = byUser.get(c.userId) ?? []
    list.push(c)
    byUser.set(c.userId, list)
  }

  const luckyUserIds: number[] = []
  for (const uid of byUser.keys()) {
    if (Math.random() * 100 < winChancePct) luckyUserIds.push(uid)
  }

  let realUserWins = luckyUserIds.length > 0
  let pool: CardGrid[] = []

  if (realUserWins) {
    pool = realCards.filter((c) => luckyUserIds.includes(c.userId))
  } else if (fakeCards.length === 0) {
    if (realCards.length === 0) return null
    realUserWins = true
    pool = realCards
  } else {
    pool = fakeCards
    if (excludeFakeUserId != null) {
      const filtered = pool.filter((c) => c.userId !== excludeFakeUserId)
      if (filtered.length > 0) pool = filtered
    }
  }

  if (pool.length === 0) return null

  const winnerCard = pool[Math.floor(Math.random() * pool.length)]
  const winNumbers = shortestWinCombo(winnerCard.numbers)

  const minBingo = Math.max(winNumbers.length + 5, 15)
  const maxBingo = 45
  const winBall = minBingo + Math.floor(Math.random() * (maxBingo - minBingo + 1))

  const sequence = buildSequenceForWinner(winNumbers, winBall)

  return {
    sequence,
    presetWinnerCardId: winnerCard.cardId,
    realUserWins,
  }
}

export function generateDrawSequence(
  cards: CardGrid[],
  options?: GenerateDrawOptions
): DrawResult {
  const excludeFakeUserId = options?.excludeFakeUserId ?? null
  const maxAttempts = 280

  for (let a = 0; a < maxAttempts; a++) {
    const candidate = tryOnceGenerateDrawSequence(cards, excludeFakeUserId)
    if (!candidate) continue
    if (!isPermutation1To75(candidate.sequence)) continue
    if (!isPresetFirstToBingo(cards, candidate.sequence, candidate.presetWinnerCardId)) continue
    return candidate
  }

  // Fallback extremo: permutação honesta; vencedor = primeira cartela que fechar na simulação
  const honest = shuffleArray(Array.from({ length: 75 }, (_, i) => i + 1))
  let bestId = cards[0]?.cardId ?? -1
  let bestIdx = 999
  for (const c of cards) {
    const idx = firstBingoIndexForCard(c, honest)
    if (idx !== null && idx < bestIdx) {
      bestIdx = idx
      bestId = c.cardId
    }
  }

  return {
    sequence: honest,
    presetWinnerCardId: bestId,
    realUserWins: !!cards.find((c) => c.cardId === bestId && !c.isFake),
  }
}

export function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export async function loadRoundCards(roundId: number): Promise<CardGrid[]> {
  const cards = await BingoCard.query().where('round_id', roundId).preload('user')
  return cards.map((card) => ({
    numbers: card.numbers,
    cardId: card.id,
    userId: card.userId,
    isFake: card.isFake || card.user?.isFake || false,
  }))
}
