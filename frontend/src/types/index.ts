export interface User {
  id: number
  fullName: string
  email: string
  balance: number
  /** Legado (não usado no fluxo atual; compra só com saldo em R$). */
  cardBalance?: number
  cpf: string | null
  pixKey: string | null
  pixKeyType: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random' | null
  referralCode?: string | null
  referredByUserId?: number | null
  initials?: string
  /** GET /profile: taxa (%) sobre o valor líquido do PIX no saque. */
  withdrawFeePercent?: number
  /** GET /profile: máximo valor líquido a receber no PIX com o saldo atual. */
  maxWithdrawNet?: number
}

export interface BingoRound {
  id: number
  status: 'waiting' | 'selling' | 'drawing' | 'finished'
  winnerId: number | null
  prizeAmount: number | null
  totalPot: number
  drawnNumbers: number[]
  currentBall: number | null
  nextRoundAt: string | null
  sellingStartsAt: string | null
  drawingStartsAt: string | null
  finishedAt: string | null
  /** Preenchido pelo cliente: vem da API/socket (BINGO_CARD_PRICE), não da tabela. */
  cardPrice?: number
}

export interface BingoCard {
  id: number
  userId: number
  roundId: number
  numbers: (number | null)[][] // 5x5
  markedNumbers: number[]
  isWinner: boolean
  isFake: boolean
  pricePaid: number
}

export interface Transaction {
  id: number
  userId: number
  type:
    | 'deposit'
    | 'withdrawal'
    | 'card_purchase'
    | 'prize'
    | 'affiliate_commission_l1'
    | 'affiliate_commission_l2'
  amount: number
  status: 'pending' | 'confirmed' | 'failed' | 'cancelled'
  pixId: string | null
  pixQrCode: string | null
  pixQrCodeBase64: string | null
  description: string | null
  expiresAt: string | null
  paidAt: string | null
  createdAt: string
}

export interface AffiliateSummary {
  referralCode: string | null
  referralLink: string | null
  affiliates: {
    direct: number
    indirect: number
    total: number
  }
  totalEarned: number
  levels: {
    level1Percent: number
    level2Percent: number
  }
  howItWorks: string[]
}

export interface PrizeHistory {
  id: number
  roundId: number
  winnerId: number
  winnerName: string
  prizeAmount: number
  ballsDrawn: number
  isFakeWinner: boolean
  wonAt: string
}

export interface PixPayment {
  id: number
  pixId: string
  qrCode: string
  qrCodeBase64: string
  amount: number
  expiresAt: string
}

export interface RoundParticipant {
  id: number
  displayName: string
  cardsCount: number
}
