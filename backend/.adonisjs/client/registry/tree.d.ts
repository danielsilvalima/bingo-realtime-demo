/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  webhook: {
    pixup: typeof routes['webhook.pixup']
  }
  auth: {
    register: typeof routes['auth.register']
    login: typeof routes['auth.login']
    logout: typeof routes['auth.logout']
    me: typeof routes['auth.me']
  }
  bingo: {
    currentRound: typeof routes['bingo.current_round']
    roundParticipants: typeof routes['bingo.round_participants']
    showRound: typeof routes['bingo.show_round']
    myCards: typeof routes['bingo.my_cards']
    buyCards: typeof routes['bingo.buy_cards']
    prizeHistory: typeof routes['bingo.prize_history']
  }
  profile: {
    show: typeof routes['profile.show']
    update: typeof routes['profile.update']
    transactions: typeof routes['profile.transactions']
    affiliateSummary: typeof routes['profile.affiliate_summary']
    withdraw: typeof routes['profile.withdraw']
    deposit: typeof routes['profile.deposit']
    checkDeposit: typeof routes['profile.check_deposit']
  }
}
