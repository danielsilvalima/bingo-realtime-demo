import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'

const DEMO_EMAIL = 'demo@demo.local'
const DEMO_PASSWORD = 'Demo@123456'

export default class DemoUserSeeder extends BaseSeeder {
  static environment = ['development', 'production']

  async run() {
    const existing = await User.findBy('email', DEMO_EMAIL)
    if (existing) {
      console.log('✓ Usuário demo já existe. Seeder ignorado.')
      return
    }

    await User.create({
      fullName: 'Demo User',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      balance: 100,
      cardBalance: 0,
      isFake: false,
      isActive: true,
    })

    console.log(`✓ Usuário demo criado: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
  }
}
