import { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BingoBall, DrawnBall, getColumn } from './BingoBall'
import { useSocket } from '../../contexts/SocketContext'

/** Ripple que explode quando a bola toca o fundo */
function LandingRipple({ color }: { color: string }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{ background: color, bottom: 0, left: '50%', translateX: '-50%' }}
      initial={{ width: 20, height: 20, opacity: 0.8, y: 0 }}
      animate={{ width: 160, height: 160, opacity: 0, y: 40 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    />
  )
}

/** Partículas que saem ao sortear a bola */
function Sparks({ color }: { color: string }) {
  const sparks = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * 360
    const rad = (angle * Math.PI) / 180
    return { dx: Math.cos(rad) * 55, dy: Math.sin(rad) * 55, angle }
  })

  return (
    <>
      {sparks.map((s, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full pointer-events-none"
          style={{ background: color, left: '50%', top: '50%' }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: s.dx, y: s.dy, opacity: 0, scale: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: i * 0.02 }}
        />
      ))}
    </>
  )
}

const BALL_GLOW_COLORS: Record<string, string> = {
  B: 'rgba(59,130,246,0.45)',
  I: 'rgba(239,68,68,0.45)',
  N: 'rgba(226,232,240,0.35)',
  G: 'rgba(16,185,129,0.45)',
  O: 'rgba(245,158,11,0.45)',
}

export function DrawDisplay() {
  const { lastBall, nextBall, drawnNumbers } = useSocket()
  const [showRipple, setShowRipple] = useState(false)
  const [showSparks, setShowSparks] = useState(false)
  const prevBall = useRef<number | null>(null)

  const col = lastBall ? getColumn(lastBall) : 'B'
  const glowColor = BALL_GLOW_COLORS[col]

  // Dispara efeitos quando entra nova bola
  useEffect(() => {
    if (lastBall && lastBall !== prevBall.current) {
      prevBall.current = lastBall
      setShowRipple(true)
      setShowSparks(true)
      const t1 = setTimeout(() => setShowRipple(false), 700)
      const t2 = setTimeout(() => setShowSparks(false), 600)
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
  }, [lastBall])

  return (
    <div className="flex flex-col items-center gap-6">

      {/* ── Máquina de bingo ── */}
      <div className="relative flex flex-col items-center">

        {/* Tubo de queda */}
        <div
          className="w-1 h-14 rounded-full mb-1"
          style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.15), rgba(255,255,255,0))' }}
        />

        {/* Palco da bola */}
        <div
          className="relative flex items-center justify-center"
          style={{ width: 132, height: 132 }}
        >
          {/* Glow de fundo que muda de cor */}
          <AnimatePresence mode="wait">
            {lastBall && (
              <motion.div
                key={`glow-${lastBall}`}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ background: glowColor, filter: 'blur(28px)' }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            )}
          </AnimatePresence>

          {/* Ripple de aterrissagem */}
          {showRipple && <LandingRipple color={glowColor} />}

          {/* Partículas */}
          {showSparks && lastBall && (
            <Sparks color={BALL_GLOW_COLORS[getColumn(lastBall)]} />
          )}

          {/* A bola em si */}
          <AnimatePresence mode="wait">
            {lastBall ? (
              <motion.div
                key={lastBall}
                className="relative z-10"
                /* Entra pelo tubo lá de cima, gira, cai com bounce */
                initial={{ y: -260, rotate: -540, scale: 0.4, opacity: 0 }}
                animate={{ y: 0, rotate: 0, scale: 1, opacity: 1 }}
                exit={{ y: 80, rotate: 180, scale: 0.6, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 160,
                  damping: 12,        // baixo damping = mais bounces
                  mass: 1.1,
                  restDelta: 0.001,
                }}
              >
                {/* Sombra dinâmica que encolhe/cresce junto com o bounce */}
                <motion.div
                  className="absolute bottom-[-8px] left-1/2 rounded-full pointer-events-none"
                  style={{ translateX: '-50%', background: 'rgba(0,0,0,0.5)', filter: 'blur(5px)' }}
                  initial={{ width: 20, height: 6, opacity: 0 }}
                  animate={{ width: 88, height: 14, opacity: 0.6 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 12, mass: 1.1 }}
                />
                <BingoBall number={lastBall} size="xl" isNew />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="w-24 h-24 rounded-full border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 text-gray-600"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <span className="text-3xl">?</span>
                <span className="text-[10px] tracking-widest uppercase">sorteando</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Suporte da máquina */}
        <div
          className="w-32 h-2 rounded-full mt-1"
          style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)' }}
        />
      </div>

      {/* ── Próxima bola ── */}
      <AnimatePresence>
        {nextBall && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-2 bg-amber-900/20 border border-amber-500/25 rounded-xl px-3 py-1.5"
          >
            <motion.span
              className="text-amber-400 text-xs font-semibold uppercase tracking-wide"
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
            >
              Próxima
            </motion.span>
            <BingoBall number={nextBall} size="sm" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Histórico de bolas sorteadas ── */}
      {drawnNumbers.length > 0 && (
        <div className="w-full">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Sorteadas</p>
            <p className="text-xs font-bold text-gray-400">
              {drawnNumbers.length} <span className="text-gray-600">/ 75</span>
            </p>
          </div>

          {/* Barra de progresso */}
          <div className="w-full h-1 bg-white/5 rounded-full mb-2 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #7c3aed, #f59e0b)' }}
              animate={{ width: `${(drawnNumbers.length / 75) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 justify-center content-start min-h-[12.5rem] max-h-60 overflow-y-auto py-1">
            <AnimatePresence>
              {[...drawnNumbers].reverse().map((n) => (
                <DrawnBall key={n} number={n} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}
