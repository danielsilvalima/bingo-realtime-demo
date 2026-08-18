import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import env from '#start/env'
import vine from '@vinejs/vine'

const registerValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(3).maxLength(100),
    email: vine.string().email().normalizeEmail(),
    password: vine.string().minLength(8).maxLength(128),
  })
)

const loginValidator = vine.compile(
  vine.object({
    email: vine.string().email().normalizeEmail(),
    password: vine.string(),
  })
)

function demoStartingBalance(): number {
  const configured = env.get('DEMO_STARTING_BALANCE')
  return configured ?? 50
}

export default class AuthController {
  async register({ request, response }: HttpContext) {
    const data = await request.validateUsing(registerValidator)

    const existing = await User.findBy('email', data.email)
    if (existing) {
      return response.conflict({ message: 'Email já cadastrado.' })
    }

    const user = await User.create({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      balance: demoStartingBalance(),
      cardBalance: 0,
      isFake: false,
      isActive: true,
    })

    const token = await User.accessTokens.create(user)

    return response.created({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        balance: user.balance,
        cardBalance: user.cardBalance,
        cpf: user.cpf,
        pixKey: user.pixKey,
      },
      token: token.value!.release(),
      expiresAt: token.expiresAt,
    })
  }

  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    try {
      const user = await User.verifyCredentials(email, password)

      if (!user.isActive) {
        return response.forbidden({ message: 'Conta desativada.' })
      }

      const token = await User.accessTokens.create(user)

      return {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          balance: user.balance,
          cardBalance: user.cardBalance,
          cpf: user.cpf,
          pixKey: user.pixKey,
          pixKeyType: user.pixKeyType,
        },
        token: token.value!.release(),
        expiresAt: token.expiresAt,
      }
    } catch {
      return response.unauthorized({ message: 'Email ou senha inválidos.' })
    }
  }

  async logout({ auth, response }: HttpContext) {
    const user = auth.user!
    await User.accessTokens.delete(user, user.currentAccessToken!.identifier)
    return response.ok({ message: 'Logout realizado com sucesso.' })
  }

  async me({ auth }: HttpContext) {
    const user = auth.user!
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      balance: user.balance,
      cardBalance: user.cardBalance,
      cpf: user.cpf,
      pixKey: user.pixKey,
      pixKeyType: user.pixKeyType,
      initials: user.initials,
    }
  }
}
