import { Users } from 'lucide-react'
import type { RoundParticipant } from '../../types'

interface RoundParticipantsProps {
  participants: RoundParticipant[]
}

export function RoundParticipants({ participants }: RoundParticipantsProps) {
  if (participants.length === 0) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-2 mb-2">
          <Users className="text-violet-400 shrink-0" size={14} />
          <p className="text-xs text-gray-500 uppercase tracking-wider">Jogadores na rodada</p>
        </div>
        <p className="text-sm text-gray-600 text-center py-2">Nenhum jogador com cartela ainda.</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Users className="text-violet-400 shrink-0" size={14} />
          <p className="text-xs text-gray-500 uppercase tracking-wider">Jogadores na rodada</p>
        </div>
        <span className="text-[10px] text-gray-600 tabular-nums">{participants.length}</span>
      </div>
      <ul className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-1 text-sm">
        {participants.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2 border border-white/5"
          >
            <span className="font-semibold text-gray-200 tracking-wide">{p.displayName}</span>
            <span className="text-gray-500 text-xs tabular-nums shrink-0">
              {p.cardsCount === 1 ? '1 cartela' : `${p.cardsCount} cartelas`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
