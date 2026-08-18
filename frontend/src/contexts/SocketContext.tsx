import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'
import type { BingoRound } from '../types'
import type { WinCelebrationPayload } from '../components/bingo/WinnerCelebrationModal'
import type { LoseRoundPayload } from '../components/bingo/LoserRoundModal'
import toast from 'react-hot-toast'

interface SocketContextType {
  socket: Socket | null
  connected: boolean
  currentRound: BingoRound | null
  setCurrentRound: (r: BingoRound | null) => void
  lastBall: number | null
  nextBall: number | null
  drawnNumbers: number[]
  winCelebration: WinCelebrationPayload | null
  loseCelebration: LoseRoundPayload | null
  dismissWinCelebration: () => void
  dismissLoseCelebration: () => void
}

const SocketContext = createContext<SocketContextType | null>(null)

export function SocketProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { user, updateUser } = useAuth()
  const userRef = useRef(user)
  const updateUserRef = useRef(updateUser)
  userRef.current = user
  updateUserRef.current = updateUser

  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const [currentRound, setCurrentRound] = useState<BingoRound | null>(null)
  const [lastBall, setLastBall] = useState<number | null>(null)
  const [nextBall, setNextBall] = useState<number | null>(null)
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([])
  const [winCelebration, setWinCelebration] = useState<WinCelebrationPayload | null>(null)
  const [loseCelebration, setLoseCelebration] = useState<LoseRoundPayload | null>(null)

  useEffect(() => {
    if (!user?.id) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setConnected(false)
      }
      setWinCelebration(null)
      setLoseCelebration(null)
      return
    }

    if (socketRef.current?.connected) return

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3334'
    const socket = io(socketUrl, {
      query: { userId: String(user.id) },
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      timeout: 10000,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
    })

    socket.on('disconnect', (reason) => {
      setConnected(false)
      if (reason === 'io server disconnect') {
        socket.connect()
      }
    })

    socket.on('connect_error', () => {
      setConnected(false)
    })

    socket.on('round:new', (data) => {
      const potRaw = (data as { totalPot?: unknown; pot?: unknown }).totalPot ?? (data as { pot?: unknown }).pot
      const totalPot = Number(potRaw ?? 0)
      setCurrentRound({
        id: data.roundId,
        status: 'waiting',
        drawnNumbers: [],
        nextRoundAt: data.nextRoundAt,
        sellingStartsAt: data.sellingStartsAt,
        totalPot: Number.isFinite(totalPot) ? totalPot : 0,
        winnerId: null,
        prizeAmount: null,
        currentBall: null,
        finishedAt: null,
        drawingStartsAt: null,
        cardPrice: (() => {
          const cp =
            typeof data.cardPrice === 'number' ? data.cardPrice : Number(data.cardPrice)
          return Number.isFinite(cp) ? cp : undefined
        })(),
      })
      setLastBall(null)
      setNextBall(null)
      setDrawnNumbers([])
      setLoseCelebration(null)
      void queryClient.invalidateQueries({ queryKey: ['current-round'] })
    })

    socket.on('round:selling', (data) => {
      const cpRaw =
        typeof data.cardPrice === 'number' ? data.cardPrice : Number(data.cardPrice)
      const cp = Number.isFinite(cpRaw) ? cpRaw : undefined
      const potRaw = (data as { totalPot?: unknown; pot?: unknown }).totalPot ?? (data as { pot?: unknown }).pot
      const totalPot = Number(potRaw ?? 0)
      setCurrentRound((prev) =>
        prev
          ? {
              ...prev,
              status: 'selling',
              drawingStartsAt: data.drawingStartsAt,
              cardPrice: cp ?? prev.cardPrice,
              totalPot: Number.isFinite(totalPot) ? totalPot : prev.totalPot,
            }
          : prev
      )
      void queryClient.invalidateQueries({ queryKey: ['current-round'] })
    })

    socket.on('round:drawing', (data) => {
      setCurrentRound((prev) =>
        prev ? { ...prev, status: 'drawing', totalPot: Number(data.pot || 0) } : prev
      )
      toast('O sorteio começou.', { duration: 3000 })
    })

    socket.on('ball:drawn', (data) => {
      setLastBall(data.ball)
      setNextBall(data.nextBall ?? null)
      setDrawnNumbers(data.drawnNumbers)
      setCurrentRound((prev) =>
        prev ? { ...prev, drawnNumbers: data.drawnNumbers, currentBall: data.ball } : prev
      )
    })

    socket.on('round:finished', (data) => {
      setCurrentRound((prev) =>
        prev
          ? {
              ...prev,
              status: 'finished',
              winnerId: data.winnerId,
              prizeAmount: Number(data.prize || 0),
              drawnNumbers: data.drawnNumbers,
            }
          : prev
      )

      const u = userRef.current
      if (
        u &&
        data.winnerId != null &&
        Number(data.winnerId) === Number(u.id) &&
        !data.isFakeWinner
      ) {
        setWinCelebration({
          prize: Number(data.prize || 0),
          roundId: data.roundId,
        })
      }

      queryClient.invalidateQueries({ queryKey: ['prize-history'] })
    })

    socket.on('round:lost', (data: { roundId: number; prize: number }) => {
      setLoseCelebration({
        roundId: Number(data.roundId || 0),
        prize: Number(data.prize || 0),
      })
    })

    socket.on('cards:activated', (data: { balance?: number }) => {
      const u = userRef.current
      if (typeof data.balance === 'number' && u) {
        updateUserRef.current({ ...u, balance: data.balance })
      }
      queryClient.invalidateQueries({ queryKey: ['my-cards'] })
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [user?.id, queryClient])

  const dismissWinCelebration = () => setWinCelebration(null)
  const dismissLoseCelebration = () => setLoseCelebration(null)

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        connected,
        currentRound,
        setCurrentRound,
        lastBall,
        nextBall,
        drawnNumbers,
        winCelebration,
        loseCelebration,
        dismissWinCelebration,
        dismissLoseCelebration,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used within SocketProvider')
  return ctx
}
