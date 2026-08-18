/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

// Auth
const AuthController = () => import('#controllers/auth_controller')
// Bingo
const BingoController = () => import('#controllers/bingo_controller')
// Profile
const ProfileController = () => import('#controllers/profile_controller')

// Health check
router.get('/', () => ({ status: 'ok', app: 'Bingo Realtime Demo API' }))
router.get('/health', () => ({ status: 'ok', app: 'Bingo Realtime Demo API' }))

router
  .group(() => {
    // Auth routes
    router.group(() => {
      router.post('/register', [AuthController, 'register'])
      router.post('/login', [AuthController, 'login'])
      router.post('/logout', [AuthController, 'logout']).use(middleware.auth())
      router.get('/me', [AuthController, 'me']).use(middleware.auth())
    }).prefix('/auth')

    // Bingo routes (protegidas)
    router
      .group(() => {
        router.get('/round/current', [BingoController, 'currentRound'])
        router.get('/round/participants', [BingoController, 'roundParticipants'])
        router.get('/round/:id', [BingoController, 'showRound'])
        router.get('/my-cards', [BingoController, 'myCards'])
        router.post('/buy-cards', [BingoController, 'buyCards'])
        router.get('/prizes/history', [BingoController, 'prizeHistory'])
      })
      .prefix('/bingo')
      .use(middleware.auth())

    // Profile routes (protegidas)
    router
      .group(() => {
        router.get('/', [ProfileController, 'show'])
        router.put('/', [ProfileController, 'update'])
        router.get('/transactions', [ProfileController, 'transactions'])
        router.post('/demo-credit', [ProfileController, 'demoCredit'])
      })
      .prefix('/profile')
      .use(middleware.auth())
  })
  .prefix('/api/v1')
