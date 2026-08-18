import { AnimatePresence, motion } from 'framer-motion'
import { RotateCw, Sparkles } from 'lucide-react'
import { Button } from '../ui/Button'
import { brl } from '../../utils/format'

export interface LoseRoundPayload {
  roundId: number
  prize: number
}

interface LoserRoundModalProps {
  open: boolean
  data: LoseRoundPayload | null
  onClose: () => void
}

export function LoserRoundModal({ open, data, onClose }: LoserRoundModalProps) {
  if (!data) return null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lose-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-b from-slate-950/95 via-bingo-card to-slate-950/95 p-1 shadow-[0_0_50px_rgba(124,58,237,0.2)]"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 14 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="rounded-[1.35rem] bg-gradient-to-br from-violet-500/10 via-transparent to-fuchsia-500/10 px-8 py-10 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.05 }}
                className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30"
              >
                <RotateCw className="h-10 w-10 text-white" strokeWidth={2.2} />
              </motion.div>

              <div className="mb-2 flex items-center justify-center gap-2 text-violet-300/90">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Próxima rodada</span>
                <Sparkles className="h-4 w-4" />
              </div>

              <h2 id="lose-title" className="mb-2 text-2xl font-black tracking-tight text-white md:text-3xl">
                Quase lá!
              </h2>

              <p className="mb-7 text-sm leading-relaxed text-gray-300">
                Nesta rodada não foi dessa vez — mas a próxima pode ser sua. O prêmio da rodada foi de{' '}
                <span className="font-bold text-amber-300">{brl(data.prize)}</span>. Garanta suas cartelas e volte a
                jogar!
              </p>

              <Button onClick={onClose} className="w-full" size="lg">
                Jogar novamente
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
