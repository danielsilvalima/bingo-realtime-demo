/**
 * BingoGame - Gerenciador de rodadas do Bingo
 * Orquestra o ciclo completo: waiting → selling → drawing → finished
 */

import env from '#start/env'
import BingoRound from '#models/bingo_round'
import BingoCard from '#models/bingo_card'
import User from '#models/user'
import PrizeHistory from '#models/prize_history'
import Transaction from '#models/transaction'
import {
  generateBingoCard,
  generateDrawSequence,
  checkBingo,
  loadRoundCards,
  getCardNumbers,
} from '#services/draw_engine'
import { DateTime } from 'luxon'
import { getCardPrice } from '../utils/card_price.js'

type IoServer = any // socket.io Server type

let io: IoServer | null = null
let drawTimer: NodeJS.Timeout | null = null
let roundTimer: NodeJS.Timeout | null = null
let currentRoundId: number | null = null
let drawSequence: number[] = []
let drawIndex: number = 0
/** Cartela que deve vencer (única declarada ao bater bingo). */
let currentPresetWinnerCardId: number = -1
/** Último usuário fake ganhador (evita repetir em sequência quando possível). */
let lastFakeWinnerUserId: number | null = null

export function setIoServer(ioInstance: IoServer) {
  io = ioInstance
}

function emit(event: string, data: any) {
  if (io) io.emit(event, data)
}

export function emitToUser(userId: number, event: string, data: unknown) {
  if (io) io.to(`user:${userId}`).emit(event, data)
}

/**
 * Inicia o gerenciador — chame uma vez no boot do servidor
 */
export async function startBingoManager() {
  const activeRound = await BingoRound.query()
    .whereIn('status', ['waiting', 'selling', 'drawing'])
    .first()

  if (activeRound) {
    currentRoundId = activeRound.id
    if (activeRound.status === 'drawing') {
      // Retoma sorteio interrompido
      await resumeDrawing(activeRound)
    } else if (activeRound.status === 'selling') {
      await scheduleDrawStart(activeRound)
    } else {
      await scheduleNextRound(activeRound)
    }
  } else {
    await createNewRound()
  }
}

export async function createNewRound() {
  const intervalSeconds = env.get('BINGO_ROUND_INTERVAL_SECONDS')
  // Abertura das vendas após o intervalo completo (ex.: 5 min).
  // Antes usava 10% do intervalo no agendamento, mas o front contava até `nextRoundAt` (100%),
  // o que gerava salto de tempo (ex.: de 4 min para 1 min ao abrir vendas).
  const sellingStartsAt = DateTime.now().plus({ seconds: intervalSeconds })
  const nextRoundAt = sellingStartsAt

  const round = await BingoRound.create({
    status: 'waiting',
    totalPot: 0,
    drawnNumbers: [],
    nextRoundAt,
    sellingStartsAt,
  })

  currentRoundId = round.id

  // Preenche a rodada com jogadores/cartelas fake já no início,
  // para que o pote e prêmio estimado apareçam desde o começo.
  await fillWithFakePlayers(round)
  await round.refresh()

  emit('round:new', {
    roundId: round.id,
    status: 'waiting',
    nextRoundAt: nextRoundAt.toISO(),
    sellingStartsAt: sellingStartsAt.toISO(),
    cardPrice: getCardPrice(),
    /** Pote após preencher fakes — necessário para o front não exibir prêmio R$ 0,00 */
    totalPot: round.totalPot,
  })

  await scheduleNextRound(round)
  return round
}

async function scheduleNextRound(round: BingoRound) {
  if (roundTimer) clearTimeout(roundTimer)

  const now = DateTime.now()
  const sellingAt = round.sellingStartsAt || DateTime.now().plus({ seconds: 10 })
  const delay = Math.max(0, sellingAt.diff(now).milliseconds)

  roundTimer = setTimeout(async () => {
    await startSelling(round.id)
  }, delay)
}

async function startSelling(roundId: number) {
  const round = await BingoRound.find(roundId)
  if (!round || round.status !== 'waiting') return

  // Fallback: garante preenchimento de fakes também na abertura das vendas
  // (cobre rodadas antigas/criadas antes desta regra).
  await fillWithFakePlayers(round)
  await round.refresh()

  const drawingStartsAt = DateTime.now().plus({ seconds: 60 }) // 1 min para comprar

  round.status = 'selling'
  round.sellingStartsAt = DateTime.now()
  round.drawingStartsAt = drawingStartsAt
  await round.save()

  emit('round:selling', {
    roundId: round.id,
    status: 'selling',
    drawingStartsAt: drawingStartsAt.toISO(),
    cardPrice: getCardPrice(),
    totalPot: round.totalPot,
  })

  if (roundTimer) clearTimeout(roundTimer)
  const delay = drawingStartsAt.diff(DateTime.now()).milliseconds
  roundTimer = setTimeout(async () => {
    await startDrawing(roundId)
  }, Math.max(0, delay))
}

async function scheduleDrawStart(round: BingoRound) {
  const now = DateTime.now()
  const drawAt = round.drawingStartsAt || DateTime.now()
  const delay = Math.max(0, drawAt.diff(now).milliseconds)

  if (roundTimer) clearTimeout(roundTimer)
  roundTimer = setTimeout(async () => {
    await startDrawing(round.id)
  }, delay)
}

async function startDrawing(roundId: number) {
  const round = await BingoRound.find(roundId)
  if (!round || round.status === 'finished') return

  round.status = 'drawing'
  round.drawingStartsAt = DateTime.now()
  round.drawnNumbers = []
  await round.save()

  const cards = await loadRoundCards(roundId)
  const drawResult = generateDrawSequence(cards, { excludeFakeUserId: lastFakeWinnerUserId })
  drawSequence = drawResult.sequence
  currentPresetWinnerCardId = drawResult.presetWinnerCardId
  drawIndex = 0

  round.drawSequence = drawSequence
  round.presetWinnerCardId = currentPresetWinnerCardId
  await round.save()

  emit('round:drawing', {
    roundId: round.id,
    status: 'drawing',
    totalPlayers: cards.length,
    pot: round.totalPot,
  })

  scheduleDraw()
}

async function resumeDrawing(round: BingoRound) {
  const fresh = await BingoRound.find(round.id)
  if (!fresh) return

  currentRoundId = fresh.id

  if (
    fresh.drawSequence &&
    fresh.drawSequence.length === 75 &&
    fresh.presetWinnerCardId != null &&
    fresh.presetWinnerCardId > 0
  ) {
    drawSequence = fresh.drawSequence
    currentPresetWinnerCardId = fresh.presetWinnerCardId
  } else {
    const cards = await loadRoundCards(fresh.id)
    const drawResult = generateDrawSequence(cards, { excludeFakeUserId: lastFakeWinnerUserId })
    drawSequence = drawResult.sequence
    currentPresetWinnerCardId = drawResult.presetWinnerCardId
    fresh.drawSequence = drawSequence
    fresh.presetWinnerCardId = currentPresetWinnerCardId
    await fresh.save()
  }

  drawIndex = Math.min(fresh.drawnNumbers?.length ?? 0, drawSequence.length)
  scheduleDraw()
}

function scheduleDraw() {
  if (drawTimer) clearTimeout(drawTimer)

  const intervalMs = env.get('BINGO_DRAW_INTERVAL_MS')
  drawTimer = setTimeout(async () => {
    await drawNextBall()
  }, intervalMs)
}

async function drawNextBall() {
  if (!currentRoundId) return

  const round = await BingoRound.find(currentRoundId)
  if (!round || round.status !== 'drawing') return

  if (drawIndex >= drawSequence.length) {
    const preset = await BingoCard.find(currentPresetWinnerCardId)
    await finishRound(round, preset)
    return
  }

  const ball = drawSequence[drawIndex]
  drawIndex++

  const drawnNumbers = [...(round.drawnNumbers || []), ball]
  round.drawnNumbers = drawnNumbers
  round.currentBall = ball
  await round.save()

  // Notifica próxima bola com antecipação (se ainda houver)
  const nextBall = drawIndex < drawSequence.length ? drawSequence[drawIndex] : null

  emit('ball:drawn', {
    roundId: round.id,
    ball,
    nextBall,
    drawnNumbers,
    drawIndex,
  })

  const winner = await checkForWinner(round.id, drawnNumbers, currentPresetWinnerCardId)
  if (winner) {
    await finishRound(round, winner)
    return
  }

  scheduleDraw()
}

/**
 * Atualiza marcações de todas as cartelas; só retorna vencedor se for a cartela preset
 * (garante um ganhador alinhado à sequência e evita “bingo” antecipado de outra cartela).
 */
async function checkForWinner(
  roundId: number,
  drawnNumbers: number[],
  presetWinnerCardId: number
): Promise<BingoCard | null> {
  const cards = await BingoCard.query()
    .where('round_id', roundId)
    .where('is_winner', false)
    .preload('user')

  for (const card of cards) {
    const newMarked = getCardNumbers(card.numbers).filter((n) => drawnNumbers.includes(n))
    card.markedNumbers = newMarked
    await card.save()
  }

  if (presetWinnerCardId <= 0) {
    for (const card of cards) {
      if (checkBingo(card.numbers, card.markedNumbers)) return card
    }
    return null
  }

  const preset = cards.find((c) => c.id === presetWinnerCardId)
  if (preset && checkBingo(preset.numbers, preset.markedNumbers)) return preset

  return null
}

/** Lê inteiro ≥ 0 do env (opcional); fallback se ausente ou inválido. */
function envUInt(key: 'BINGO_MIN_FAKE_PLAYERS' | 'BINGO_MAX_FAKE_PLAYERS', fallback: number): number {
  const raw = env.get(key)
  const n = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(n) || n < 0) return fallback
  return Math.floor(n)
}

async function fillWithFakePlayers(round: BingoRound) {
  const minFakePlayers = envUInt('BINGO_MIN_FAKE_PLAYERS', 50)
  const maxFakePlayers = Math.max(minFakePlayers, envUInt('BINGO_MAX_FAKE_PLAYERS', 100))
  const targetFakePlayers =
    minFakePlayers + Math.floor(Math.random() * (maxFakePlayers - minFakePlayers + 1))
  const cardPrice = getCardPrice()
  const existingFakeCards = await BingoCard.query().where('round_id', round.id).where('is_fake', true)
  const currentFakeUserIds = new Set<number>(existingFakeCards.map((c) => c.userId))
  const fakePlayersToAdd = targetFakePlayers - currentFakeUserIds.size

  if (fakePlayersToAdd <= 0) return

  // Busca usuários fake ainda não adicionados nesta rodada.
  const fakeUsers = await User.query()
    .where('is_fake', true)
    .where('is_active', true)
    .whereNotIn('id', [...currentFakeUserIds])
    .orderByRaw('RAND()')
    .limit(fakePlayersToAdd)

  const maxCards = env.get('BINGO_MAX_CARDS_PER_USER')

  for (const fakeUser of fakeUsers) {
    // Entre 1 e maxCards (ex.: 1–4 quando BINGO_MAX_CARDS_PER_USER=4)
    const numCards = 1 + Math.floor(Math.random() * maxCards)
    for (let i = 0; i < numCards; i++) {
      const grid = generateBingoCard()
      await BingoCard.create({
        userId: fakeUser.id,
        roundId: round.id,
        numbers: grid,
        markedNumbers: [],
        isWinner: false,
        isFake: true,
        pricePaid: cardPrice,
      })
      round.totalPot = parseFloat((round.totalPot + cardPrice).toFixed(2))
    }
  }

  await round.save()
}

async function finishRound(round: BingoRound, winnerCard: BingoCard | null) {
  if (drawTimer) clearTimeout(drawTimer)

  let card = winnerCard
  if (!card && currentPresetWinnerCardId > 0) {
    card = await BingoCard.find(currentPresetWinnerCardId)
  }

  const prizePercent = env.get('BINGO_PRIZE_PERCENTAGE') / 100
  const prize = parseFloat((round.totalPot * prizePercent).toFixed(2))

  round.status = 'finished'
  round.finishedAt = DateTime.now()
  round.prizeAmount = prize

  let winnerUser: User | null = null
  let isFakeWinner = true

  if (card) {
    if (!card.isWinner) {
      card.isWinner = true
      await card.save()
    }

    winnerUser = await User.find(card.userId)
    isFakeWinner = card.isFake || winnerUser?.isFake || false

    if (isFakeWinner && winnerUser) {
      lastFakeWinnerUserId = winnerUser.id
    } else {
      lastFakeWinnerUserId = null
    }

    if (winnerUser && !isFakeWinner) {
      winnerUser.balance = parseFloat((winnerUser.balance + prize).toFixed(2))
      await winnerUser.save()

      await Transaction.create({
        userId: winnerUser.id,
        type: 'prize',
        amount: prize,
        status: 'confirmed',
        description: `Prêmio Bingo - Rodada #${round.id}`,
        roundId: round.id,
      })
    }

    round.winnerId = card.userId
  }

  await round.save()

  // Salva no histórico
  if (winnerUser) {
    await PrizeHistory.create({
      roundId: round.id,
      winnerId: winnerUser.id,
      winnerName: winnerUser.fullName,
      prizeAmount: prize,
      ballsDrawn: round.drawnNumbers?.length || 0,
      isFakeWinner,
      wonAt: DateTime.now(),
    })
  }

  emit('round:finished', {
    roundId: round.id,
    status: 'finished',
    winnerId: round.winnerId,
    winnerName: winnerUser?.fullName || 'Sem vencedor',
    isFakeWinner,
    prize,
    totalPot: round.totalPot,
    drawnNumbers: round.drawnNumbers,
  })

  // Modal de "derrota" só para quem comprou cartela (real) nesta rodada e não ganhou
  const realCards = await BingoCard.query().where('round_id', round.id).where('is_fake', false)
  const realParticipantIds = [...new Set(realCards.map((c) => c.userId))]
  const winnerRealId =
    winnerUser && !isFakeWinner && !winnerUser.isFake ? winnerUser.id : null

  for (const uid of realParticipantIds) {
    if (winnerRealId != null && uid === winnerRealId) continue
    emitToUser(uid, 'round:lost', {
      roundId: round.id,
      prize,
    })
  }

  // Agenda próxima rodada
  setTimeout(async () => {
    await createNewRound()
  }, 5000)
}

export function getCurrentRoundId() {
  return currentRoundId
}
