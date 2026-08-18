import type { HttpContext } from '@adonisjs/core/http'
import BingoRound from '#models/bingo_round'
import BingoCard from '#models/bingo_card'
import PrizeHistory from '#models/prize_history'
import Transaction from '#models/transaction'
import User from '#models/user'
import { generateBingoCard } from '#services/draw_engine'
import { emitToUser } from '#services/bingo_game'
import env from '#start/env'
import { DateTime } from 'luxon'
import { maskDisplayName } from '../utils/mask_display_name.js'
import { getCardPrice } from '../utils/card_price.js'

export default class BingoController {
  /**
   * Retorna a rodada atual (ativa)
   */
  async currentRound({ response }: HttpContext) {
    const round = await BingoRound.query()
      .whereIn('status', ['waiting', 'selling', 'drawing'])
      .orderBy('created_at', 'desc')
      .first()

    const cardPrice = getCardPrice()

    if (!round) {
      return response.ok({ round: null, cardPrice, hasRealPlayers: false, realPlayersCount: 0 })
    }

    const realCards = await BingoCard.query()
      .where('round_id', round.id)
      .whereHas('user', (q) => q.where('is_fake', false))

    const realPlayersCount = new Set(realCards.map((c) => c.userId)).size

    return response.ok({
      round,
      cardPrice,
      hasRealPlayers: realPlayersCount > 0,
      realPlayersCount,
    })
  }

  /**
   * Retorna os detalhes de uma rodada específica
   */
  async showRound({ params, response }: HttpContext) {
    const round = await BingoRound.query()
      .where('id', params.id)
      .preload('winner')
      .firstOrFail()

    return response.ok({ round })
  }

  /**
   * Retorna as cartelas do usuário logado na rodada atual
   */
  async myCards({ auth, response }: HttpContext) {
    const user = auth.user!

    const round = await BingoRound.query()
      .whereIn('status', ['waiting', 'selling', 'drawing'])
      .orderBy('created_at', 'desc')
      .first()

    if (!round) {
      return response.ok({ cards: [] })
    }

    const cards = await BingoCard.query()
      .where('user_id', user.id)
      .where('round_id', round.id)

    return response.ok({ cards, round })
  }

  /**
   * Compra cartelas debitando o saldo em reais (BINGO_CARD_PRICE × quantidade).
   * Só na fase de vendas; cartelas entram na rodada na hora.
   */
  async buyCards({ auth, request, response }: HttpContext) {
    const authUser = auth.user!
    const quantity = Number(request.input('quantity', 1))

    if (quantity < 1 || quantity > env.get('BINGO_MAX_CARDS_PER_USER')) {
      return response.badRequest({
        message: `Você pode comprar entre 1 e ${env.get('BINGO_MAX_CARDS_PER_USER')} cartelas.`,
      })
    }

    const round = await BingoRound.query()
      .whereIn('status', ['waiting', 'selling'])
      .orderBy('created_at', 'desc')
      .first()

    if (!round || round.status !== 'selling') {
      return response.badRequest({
        message: 'As vendas não estão abertas. Aguarde a próxima rodada.',
      })
    }

    const existingCards = await BingoCard.query()
      .where('user_id', authUser.id)
      .where('round_id', round.id)

    const maxCards = env.get('BINGO_MAX_CARDS_PER_USER')
    if (existingCards.length + quantity > maxCards) {
      return response.badRequest({
        message: `Você já tem ${existingCards.length} cartela(s). Máximo de ${maxCards} por rodada.`,
      })
    }

    const cardPrice = getCardPrice()
    const totalAmount = Math.round(cardPrice * quantity * 100) / 100

    const user = await User.find(authUser.id)
    if (!user) {
      return response.badRequest({ message: 'Usuário não encontrado.' })
    }

    if (Math.round(user.balance * 100) < Math.round(totalAmount * 100)) {
      return response.badRequest({
        message: `Saldo insuficiente. Necessário R$ ${totalAmount.toFixed(2)} e seu saldo é R$ ${user.balance.toFixed(2)}. Recarregue em Perfil → Depositar via PIX.`,
      })
    }

    user.balance = parseFloat((user.balance - totalAmount).toFixed(2))
    await user.save()

    round.totalPot = parseFloat((round.totalPot + totalAmount).toFixed(2))
    await round.save()

    const created: { id: number; roundId: number }[] = []
    for (let i = 0; i < quantity; i++) {
      const grid = generateBingoCard()
      const card = await BingoCard.create({
        userId: user.id,
        roundId: round.id,
        numbers: grid,
        markedNumbers: [],
        isWinner: false,
        isFake: false,
        pricePaid: cardPrice,
      })
      created.push({ id: card.id, roundId: round.id })
    }

    await Transaction.create({
      userId: user.id,
      type: 'card_purchase',
      amount: totalAmount,
      status: 'confirmed',
      pixId: null,
      description: `${quantity} cartela(s) com saldo em conta - Rodada #${round.id}`,
      roundId: round.id,
      paidAt: DateTime.now(),
      gatewayResponse: { quantity, roundId: round.id, source: 'account_balance' },
    })

    emitToUser(user.id, 'cards:activated', {
      cards: created,
      roundId: round.id,
      balance: user.balance,
    })

    return response.ok({
      message: `${quantity} cartela(s) comprada(s). Boa sorte!`,
      balance: user.balance,
      cardsCreated: created.length,
    })
  }

  /**
   * Participantes com cartela na rodada atual (nomes mascarados).
   * Não expõe se o participante é fake ou real.
   */
  async roundParticipants({ response }: HttpContext) {
    const round = await BingoRound.query()
      .whereIn('status', ['waiting', 'selling', 'drawing'])
      .orderBy('created_at', 'desc')
      .first()

    if (!round) {
      return response.ok({ participants: [] })
    }

    const cards = await BingoCard.query().where('round_id', round.id).preload('user')

    const byUser = new Map<number, { fullName: string; cardsCount: number }>()

    for (const card of cards) {
      const u = card.user
      if (!u) continue
      const cur = byUser.get(card.userId)
      if (cur) cur.cardsCount += 1
      else byUser.set(card.userId, { fullName: u.fullName, cardsCount: 1 })
    }

    const participants = [...byUser.entries()].map(([id, data]) => ({
      id,
      displayName: maskDisplayName(data.fullName),
      cardsCount: data.cardsCount,
    }))

    participants.sort((a, b) =>
      a.displayName.localeCompare(b.displayName, 'pt-BR', { sensitivity: 'base' })
    )

    return response.ok({ participants, roundId: round.id })
  }

  /**
   * Histórico de prêmios (nomes mascarados).
   * Não expõe se o vencedor é fake ou real.
   */
  async prizeHistory({ request, response }: HttpContext) {
    const limit = Math.min(50, Math.max(1, Number(request.input('limit', 20))))

    const history = await PrizeHistory.query()
      .orderBy('won_at', 'desc')
      .limit(limit)
      .preload('winner')

    const sanitizedHistory = history.map((item) => {
      const payload = item.serialize()
      return {
        id: payload.id,
        roundId: payload.roundId,
        winnerId: payload.winnerId,
        winnerName: maskDisplayName(payload.winnerName),
        prizeAmount: payload.prizeAmount,
        ballsDrawn: payload.ballsDrawn,
        wonAt: payload.wonAt,
      }
    })

    return response.ok({ history: sanitizedHistory })
  }
}
