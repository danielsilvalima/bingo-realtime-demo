import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ShoppingCart, Trophy, Users, Wallet } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { getCurrentRound, getMyCards, getRoundParticipants, buyCardsWithBalance } from '../api/bingo'
import { BingoCard } from '../components/bingo/BingoCard'
import { DrawDisplay } from '../components/bingo/DrawDisplay'
import { RoundParticipants } from '../components/bingo/RoundParticipants'
import { Countdown } from '../components/bingo/Countdown'
import { RecentWinners } from '../components/bingo/RecentWinners'
import { WinnerCelebrationModal } from '../components/bingo/WinnerCelebrationModal'
import { LoserRoundModal } from '../components/bingo/LoserRoundModal'
import { Button } from '../components/ui/Button'
import { toNum, brl, maxUnitsAffordable, lineTotal } from '../utils/format'
import appEnv from '../utils/env'
import toast from 'react-hot-toast'

export function HomePage() {
  const { user, updateUser } = useAuth()
  const {
    currentRound,
    setCurrentRound,
    lastBall,
    winCelebration,
    loseCelebration,
    dismissWinCelebration,
    dismissLoseCelebration,
  } = useSocket()
  const queryClient = useQueryClient()

  const [buyQty, setBuyQty] = useState(1)
  const [buying, setBuying] = useState(false)

  const { data: roundData } = useQuery({
    queryKey: ['current-round'],
    queryFn: getCurrentRound,
    refetchInterval: (query) => {
      const st = query.state.data?.round?.status
      if (st === 'selling') return 5000
      if (st === 'drawing') return 4000
      return 12000
    },
  })

  useEffect(() => {
    if (roundData?.round && !currentRound) {
      setCurrentRound(roundData.round)
    }
  }, [roundData, currentRound, setCurrentRound])

  const { data: cardsData, refetch: refetchCards } = useQuery({
    queryKey: ['my-cards'],
    queryFn: getMyCards,
    refetchInterval: currentRound?.status === 'drawing' ? 3000 : 10000,
  })

  const round = currentRound || roundData?.round

  const { data: participantsData } = useQuery({
    queryKey: ['round-participants', round?.id],
    queryFn: getRoundParticipants,
    enabled: !!round?.id,
    refetchInterval: round?.status === 'drawing' || round?.status === 'selling' ? 12000 : 20000,
  })

  const myCards = cardsData?.cards ?? []
  const maxCards = 4
  const alreadyHas = myCards.length
  const canBuyMore = maxCards - alreadyHas
  const userBalance = toNum(user?.balance)
  const cardPriceNum = toNum(roundData?.cardPrice ?? round?.cardPrice ?? appEnv.CARD_PRICE)
  const maxAffordable = maxUnitsAffordable(userBalance, cardPriceNum)
  const maxBuyThisRound = Math.max(0, Math.min(canBuyMore, maxAffordable))

  useEffect(() => {
    if (maxBuyThisRound < 1) return
    setBuyQty((q) => Math.min(Math.max(1, q), maxBuyThisRound))
  }, [maxBuyThisRound])

  const canBuyCards = round?.status === 'selling' && canBuyMore > 0

  const handleBuyCards = async () => {
    if (!canBuyCards || buyQty < 1 || buyQty > maxBuyThisRound) return
    setBuying(true)
    try {
      const res = await buyCardsWithBalance(buyQty)
      updateUser({ ...user!, balance: toNum(res.balance) })
      await refetchCards()
      queryClient.invalidateQueries({ queryKey: ['current-round'] })
      toast.success(res.message, { duration: 4000 })
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined
      toast.error(msg || 'Não foi possível comprar as cartelas.')
    } finally {
      setBuying(false)
    }
  }

  const statusLabels = {
    waiting: { label: 'Aguardando próxima rodada', color: 'text-amber-400', bg: 'bg-amber-900/20' },
    selling: { label: 'Vendas abertas!', color: 'text-emerald-400', bg: 'bg-emerald-900/20' },
    drawing: { label: 'Sorteio em andamento!', color: 'text-violet-400', bg: 'bg-violet-900/20' },
    finished: { label: 'Rodada encerrada', color: 'text-gray-400', bg: 'bg-gray-900/20' },
  }

  const statusInfo = round ? statusLabels[round.status] : statusLabels.waiting

  const estimatedPrize = toNum(round?.totalPot) * (appEnv.PRIZE_PERCENT / 100)
  const roundPlayersCount = participantsData?.participants?.length ?? 0

  return (
    <div className="min-h-screen pt-14 pb-8">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl font-black text-white mb-1">
            <span className="text-violet-400">Bingo</span>Online
          </h1>

          <motion.div
            key={round?.status}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium mt-2 ${statusInfo.bg} ${statusInfo.color}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {statusInfo.label}
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="flex flex-col gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              {round &&
                (round.status === 'waiting' ||
                  round.status === 'selling' ||
                  round.status === 'drawing') && (
                  <div className="text-center pb-4 mb-4 border-b border-white/10">
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Prêmio estimado</p>
                    <p className="text-2xl sm:text-3xl font-black text-amber-400 tabular-nums">
                      {brl(estimatedPrize)}
                    </p>
                  </div>
                )}
              {round?.status === 'waiting' && (round.sellingStartsAt || round.nextRoundAt) && (
                <Countdown
                  targetDate={round.sellingStartsAt ?? round.nextRoundAt}
                  label="Abertura das vendas em"
                />
              )}
              {round?.status === 'selling' && round.drawingStartsAt && (
                <Countdown targetDate={round.drawingStartsAt} label="Sorteio começa em" />
              )}
              {round?.status === 'finished' && (
                <div className="text-center">
                  <Trophy className="text-amber-400 mx-auto mb-2" size={32} />
                  <p className="text-sm text-gray-400">Rodada #{round.id} encerrada</p>
                  {round.prizeAmount != null && (
                    <p className="text-xl font-bold text-amber-400 mt-1">
                      Prêmio: {brl(round.prizeAmount)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {round?.status === 'drawing' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/5 border border-violet-500/30 rounded-2xl p-5 min-h-[22rem]"
              >
                <p className="text-sm text-gray-400 text-center mb-4 leading-relaxed">
                  As bolas são sorteadas uma a uma até um jogador completar o bingo e sair o ganhador
                  desta rodada.
                </p>
                <DrawDisplay />
              </motion.div>
            )}

            {round?.status === 'selling' && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                  <ShoppingCart size={16} className="text-violet-400" />
                  Comprar cartelas
                </h3>
                <p className="text-sm text-gray-400 mb-3">
                  O valor de cada cartela ({brl(cardPriceNum)}) é debitado do seu{' '}
                  <strong className="text-gray-300">saldo em reais</strong>. Recarregue com PIX em{' '}
                  <Link to="/profile" className="text-violet-400 underline underline-offset-2">
                    Perfil → Carteira
                  </Link>
                  .
                </p>
                <p className="text-sm text-emerald-400/90 mb-3">
                  Saldo disponível: <span className="font-bold text-white">{brl(userBalance)}</span>
                </p>
                {canBuyMore <= 0 ? (
                  <p className="text-sm text-amber-200/90">
                    Você já tem o máximo de {maxCards} cartelas nesta rodada.
                  </p>
                ) : maxAffordable < 1 ? (
                  <p className="text-sm text-amber-200/90">
                    Saldo insuficiente para pelo menos uma cartela. Deposite via PIX no perfil.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => setBuyQty((q) => Math.max(1, q - 1))}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-white">{buyQty}</span>
                      <button
                        type="button"
                        onClick={() => setBuyQty((q) => Math.min(maxBuyThisRound, q + 1))}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
                      >
                        +
                      </button>
                      <span className="text-sm text-gray-400 ml-2">
                        Total {brl(lineTotal(buyQty, cardPriceNum))} · até {maxBuyThisRound} nesta
                        rodada
                      </span>
                    </div>
                    <Button
                      onClick={handleBuyCards}
                      loading={buying}
                      disabled={!canBuyCards}
                      className="w-full"
                      variant="success"
                    >
                      <Wallet size={15} />
                      Comprar com saldo
                    </Button>
                  </>
                )}
              </div>
            )}

            {round?.status === 'waiting' && (
              <p className="text-sm text-gray-500 text-center px-2">
                Quando as vendas abrirem, você poderá comprar cartelas com o saldo da conta.
              </p>
            )}
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <div>
              <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                <Users size={16} className="text-violet-400" />
                Suas cartelas nesta rodada
                <span className="text-gray-400 font-normal text-sm tabular-nums">({alreadyHas})</span>
              </h3>

              {myCards.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <AnimatePresence>
                    {myCards.map((card, i) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <BingoCard card={card} highlightNew={lastBall} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                round?.status !== 'finished' && (
                  <div className="flex flex-col items-center justify-center min-h-[12rem] bg-white/3 border border-dashed border-white/10 rounded-2xl text-gray-500 px-4">
                    <p className="text-sm font-medium text-gray-400 mb-1">Nenhuma cartela nesta rodada</p>
                    <p className="text-sm text-center">
                      Compre com seu saldo quando as vendas estiverem abertas.
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl p-[1px] bg-gradient-to-r from-violet-500/70 via-fuchsia-500/60 to-amber-400/70 shadow-[0_0_30px_rgba(139,92,246,0.25)]">
          <div className="bg-slate-950/90 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="text-violet-300" size={18} />
                <p className="text-sm font-semibold text-violet-100 uppercase tracking-wide">
                  Jogadores nesta rodada
                </p>
              </div>
              <span className="text-3xl sm:text-4xl font-black text-violet-200 tabular-nums leading-none">
                {roundPlayersCount}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-xs text-gray-300">Atualizado automaticamente</p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <RecentWinners />
        </div>

        {round?.status === 'drawing' && (
          <div className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-4">
            <RoundParticipants participants={participantsData?.participants ?? []} />
          </div>
        )}
      </div>

      <WinnerCelebrationModal
        open={!!winCelebration}
        data={winCelebration}
        onClose={() => {
          dismissWinCelebration()
          import('../api/auth').then(({ me }) =>
            me().then((u) => updateUser({ ...user!, balance: toNum(u.balance) }))
          )
        }}
      />

      <LoserRoundModal
        open={!!loseCelebration}
        data={loseCelebration}
        onClose={dismissLoseCelebration}
      />
    </div>
  )
}
