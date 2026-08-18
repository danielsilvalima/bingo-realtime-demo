import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import env from '#start/env'
import Transaction from '#models/transaction'
import { DateTime } from 'luxon'

const updateProfileValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(3).maxLength(100),
  })
)

function demoCreditAmount(): number {
  return env.get('DEMO_STARTING_BALANCE') ?? 50
}

export default class ProfileController {
  async show({ auth }: HttpContext) {
    const user = auth.user!
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      balance: user.balance,
      cardBalance: user.cardBalance,
      initials: user.initials,
    }
  }

  async update({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const data = await request.validateUsing(updateProfileValidator)

    user.fullName = data.fullName
    await user.save()

    return response.ok({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        balance: user.balance,
        cardBalance: user.cardBalance,
      },
    })
  }

  async transactions({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const page = request.input('page', 1)

    const transactions = await Transaction.query()
      .where('user_id', user.id)
      .orderBy('created_at', 'desc')
      .paginate(page, 20)

    return response.ok(transactions)
  }

  async demoCredit({ auth, response }: HttpContext) {
    const user = auth.user!
    const amount = demoCreditAmount()

    user.balance = parseFloat((user.balance + amount).toFixed(2))
    await user.save()

    const transaction = await Transaction.create({
      userId: user.id,
      type: 'deposit',
      amount,
      status: 'confirmed',
      description: 'Crédito demo (portfólio)',
      paidAt: DateTime.now(),
    })

    return response.ok({
      message: `Crédito demo de R$ ${amount.toFixed(2)} adicionado.`,
      transaction: {
        id: transaction.id,
        amount,
        status: transaction.status,
      },
      newBalance: user.balance,
    })
  }
}
