import type { ApplicationService } from '@adonisjs/core/types'
import { Server as SocketServer } from 'socket.io'
import { setIoServer, startBingoManager } from '#services/bingo_game'
import env from '#start/env'

export default class SocketProvider {
  constructor(protected app: ApplicationService) {}

  async ready() {
    const server = await this.app.container.make('server')
    const httpServer = server.getNodeServer()

    if (!httpServer) {
      console.warn('[SocketProvider] HTTP server not available yet.')
      return
    }

    const io = new SocketServer(httpServer, {
      cors: {
        origin: [env.get('CORS_ORIGIN') || 'http://localhost:5173', env.get('FRONTEND_URL')],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
    })

    setIoServer(io)

    io.on('connection', (socket) => {
      const userId = socket.handshake.query.userId
      if (userId) {
        socket.join(`user:${userId}`)
      }

      socket.on('join:round', (roundId: number) => {
        socket.join(`round:${roundId}`)
      })

      socket.on('leave:round', (roundId: number) => {
        socket.leave(`round:${roundId}`)
      })
    })

    // Inicia o motor do bingo
    try {
      await startBingoManager()
      console.log('[BingoManager] Motor iniciado com sucesso.')
    } catch (err) {
      console.error('[BingoManager] Erro ao iniciar:', err)
    }
  }
}
