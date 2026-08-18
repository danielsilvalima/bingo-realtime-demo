import api from './client'
import type { BingoRound, BingoCard, PrizeHistory, RoundParticipant } from '../types'

export const getCurrentRound = () =>
  api
    .get<{
      round: BingoRound | null
      cardPrice: number
      hasRealPlayers: boolean
      realPlayersCount: number
    }>('/bingo/round/current')
    .then((r) => r.data)

export const getRoundParticipants = () =>
  api
    .get<{ participants: RoundParticipant[]; roundId: number }>('/bingo/round/participants')
    .then((r) => r.data)

export const getMyCards = () =>
  api.get<{ cards: BingoCard[]; round: BingoRound | null }>('/bingo/my-cards').then((r) => r.data)

export const buyCardsWithBalance = (quantity: number) =>
  api
    .post<{ message: string; balance: number; cardsCreated: number }>('/bingo/buy-cards', {
      quantity,
    })
    .then((r) => r.data)

export const getPrizeHistory = (limit = 20) =>
  api
    .get<{ history: Record<string, unknown>[] }>(`/bingo/prizes/history?limit=${limit}`)
    .then((r) => {
      const history: PrizeHistory[] = (r.data.history ?? []).map((item) => {
        const winnerNameRaw = String(item.winnerName ?? item.winner_name ?? '')
        return {
          id: Number(item.id ?? 0),
          roundId: Number(item.roundId ?? item.round_id ?? 0),
          winnerId: Number(item.winnerId ?? item.winner_id ?? 0),
          winnerName: winnerNameRaw || '—',
          prizeAmount: Number(item.prizeAmount ?? item.prize_amount ?? 0),
          ballsDrawn: Number(item.ballsDrawn ?? item.balls_drawn ?? 0),
          isFakeWinner: Boolean(item.isFakeWinner ?? item.is_fake_winner),
          wonAt: String(item.wonAt ?? item.won_at ?? ''),
        }
      })
      return { history }
    })
