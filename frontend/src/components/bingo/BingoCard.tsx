import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { Trophy } from 'lucide-react'
import type { BingoCard as BingoCardType } from '../../types'

interface BingoCardProps {
  card: BingoCardType
  highlightNew?: number | null
}

const columns = ['B', 'I', 'N', 'G', 'O']

export function BingoCard({ card, highlightNew }: BingoCardProps) {
  const marked = new Set(card.markedNumbers)

  const isMarked = (value: number | null) => {
    if (value === null || value === 0) return true // free space
    return marked.has(value)
  }

  const isNew = (value: number | null) => value !== null && value !== 0 && value === highlightNew

  return (
    <div
      className={clsx(
        'bg-bingo-card rounded-xl p-3 border select-none',
        card.isWinner
          ? 'border-emerald-400 shadow-lg shadow-emerald-900/50'
          : 'border-white/10'
      )}
    >
      {/* BINGO header */}
      <div className="grid grid-cols-5 gap-1 mb-1">
        {columns.map((col) => (
          <div
            key={col}
            className="flex items-center justify-center h-8 font-black text-lg text-violet-300"
          >
            {col}
          </div>
        ))}
      </div>

      {/* Grid 5x5 */}
      <div className="grid grid-cols-5 gap-1">
        {card.numbers.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            const cellMarked = isMarked(cell)
            const cellNew = isNew(cell)
            const isFree = cell === null || cell === 0

            return (
              <motion.div
                key={`${rowIdx}-${colIdx}`}
                className={clsx(
                  'aspect-square rounded-lg flex items-center justify-center',
                  'font-bold text-sm transition-all duration-300',
                  isFree && 'bg-violet-600 text-white text-xs',
                  !isFree && cellMarked && 'bg-emerald-500 text-white shadow-sm shadow-emerald-900',
                  !isFree && !cellMarked && 'bg-white/5 text-gray-400 border border-white/5',
                  cellNew && 'ring-2 ring-amber-400'
                )}
                animate={cellNew ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.4 }}
              >
                {isFree ? <span className="font-semibold tracking-tight">Livre</span> : cell}
              </motion.div>
            )
          })
        )}
      </div>

      {card.isWinner && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-sm"
        >
          <Trophy className="w-4 h-4" strokeWidth={2} />
          BINGO!
        </motion.div>
      )}
    </div>
  )
}
