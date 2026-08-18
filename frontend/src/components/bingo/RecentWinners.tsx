import { useQuery } from '@tanstack/react-query'
import { getPrizeHistory } from '../../api/bingo'
import { Trophy } from 'lucide-react'
import { brl } from '../../utils/format'

export function RecentWinners() {
  const { data } = useQuery({
    queryKey: ['prize-history', 50],
    queryFn: () => getPrizeHistory(50),
    refetchInterval: 30000,
  })

  const list = (data?.history ?? []).slice(0, 10)

  if (list.length === 0) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="text-amber-400" size={16} />
          <h3 className="text-sm font-semibold text-white">Últimos ganhadores</h3>
        </div>
        <p className="text-sm text-gray-500">Ainda não há vitórias registradas.</p>
      </div>
    )
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Trophy className="text-amber-400" size={16} />
        <h3 className="text-sm font-semibold text-white">Últimos ganhadores</h3>
      </div>
      <ul className="flex flex-col">
        {list.map((prize) => (
          <li
            key={prize.id}
            className="py-2.5 border-b border-white/5 last:border-0 last:pb-0"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-white font-medium truncate">{prize.winnerName}</span>
              <span className="text-amber-400 font-bold tabular-nums shrink-0">
                {brl(prize.prizeAmount)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Rodada #{prize.roundId} · {prize.ballsDrawn} bolas ·{' '}
              {new Date(prize.wonAt).toLocaleDateString('pt-BR')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
