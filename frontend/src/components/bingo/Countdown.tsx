import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface CountdownProps {
  targetDate: string | null
  label: string
  onExpire?: () => void
}

export function Countdown({ targetDate, label, onExpire }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0, total: 0 })

  useEffect(() => {
    if (!targetDate) return

    const update = () => {
      const diff = new Date(targetDate).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft({ h: 0, m: 0, s: 0, total: 0 })
        onExpire?.()
        return
      }
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setTimeLeft({ h, m, s, total: diff })
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [targetDate, onExpire])

  const urgent = timeLeft.total > 0 && timeLeft.total < 30000

  return (
    <div className="flex flex-col items-center gap-1">
      <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
      <div className="flex items-center gap-1">
        {timeLeft.h > 0 && (
          <>
            <TimeUnit value={timeLeft.h} unit="h" urgent={urgent} />
            <span className="text-gray-500 text-xl">:</span>
          </>
        )}
        <TimeUnit value={timeLeft.m} unit="m" urgent={urgent} />
        <span className={`text-xl ${urgent ? 'text-red-400' : 'text-gray-500'}`}>:</span>
        <TimeUnit value={timeLeft.s} unit="s" urgent={urgent} />
      </div>
    </div>
  )
}

function TimeUnit({ value, unit, urgent }: { value: number; unit: string; urgent: boolean }) {
  return (
    <motion.div
      key={value}
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`flex flex-col items-center min-w-[3rem] bg-white/5 rounded-lg px-2 py-1 ${
        urgent ? 'bg-red-900/30 text-red-400' : ''
      }`}
    >
      <span className={`text-2xl font-black tabular-nums ${urgent ? 'text-red-400' : 'text-white'}`}>
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9px] text-gray-500 uppercase">{unit}</span>
    </motion.div>
  )
}
