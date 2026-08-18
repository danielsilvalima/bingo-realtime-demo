import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Sparkles } from 'lucide-react'
import { Button } from '../ui/Button'
import { brl } from '../../utils/format'

export interface WinCelebrationPayload {
  prize: number
  roundId: number
}

interface WinnerCelebrationModalProps {
  open: boolean
  data: WinCelebrationPayload | null
  onClose: () => void
}

export function WinnerCelebrationModal({ open, data, onClose }: WinnerCelebrationModalProps) {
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
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="win-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-400/40 bg-gradient-to-b from-violet-950/95 via-bingo-card to-zinc-950/98 p-1 shadow-[0_0_60px_rgba(251,191,36,0.15)]"
            initial={{ scale: 0.85, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="rounded-[1.35rem] bg-gradient-to-br from-amber-500/10 via-transparent to-violet-600/10 px-8 py-10 text-center">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.05 }}
                className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/30"
              >
                <Trophy className="h-10 w-10 text-amber-950" strokeWidth={2} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-2 flex items-center justify-center gap-2 text-amber-300/90"
              >
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Vitória confirmada</span>
                <Sparkles className="h-4 w-4" />
              </motion.div>

              <h2 id="win-title" className="mb-2 text-2xl font-black tracking-tight text-white md:text-3xl">
                Você cravou o Bingo!
              </h2>
              <p className="mb-8 text-sm leading-relaxed text-gray-400">
                A rodada foi sua. O prêmio já foi creditado no seu saldo e está disponível para saque conforme as
                regras da plataforma.
              </p>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
                className="mb-8 rounded-2xl border border-white/10 bg-white/5 px-6 py-5"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Prêmio líquido</p>
                <p className="mt-1 text-4xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
                  {brl(data.prize)}
                </p>
                <p className="mt-2 text-xs text-gray-500">Rodada #{data.roundId}</p>
              </motion.div>

              <Button onClick={onClose} className="w-full" size="lg">
                Continuar jogando
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
