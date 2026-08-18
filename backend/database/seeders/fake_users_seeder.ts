import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

const firstNames = [
  'Ana', 'Carlos', 'Maria', 'João', 'Pedro', 'Fernanda', 'Lucas', 'Juliana',
  'Rafael', 'Camila', 'Bruno', 'Larissa', 'Rodrigo', 'Patrícia', 'Diego',
  'Amanda', 'Felipe', 'Natalia', 'Gustavo', 'Vanessa', 'Thiago', 'Renata',
  'Marcelo', 'Aline', 'Eduardo', 'Carla', 'Paulo', 'Sandra', 'André', 'Tatiane',
  'Roberto', 'Claudia', 'Ricardo', 'Priscila', 'Leandro', 'Mariana', 'Daniel',
  'Leticia', 'Henrique', 'Simone', 'Alexandre', 'Débora', 'Mauro', 'Cristina',
  'Wilson', 'Denise', 'Nelson', 'Beatriz', 'Fábio', 'Adriana',
]

const lastNames = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves',
  'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho',
  'Almeida', 'Lopes', 'Sousa', 'Fernandes', 'Vieira', 'Barbosa', 'Rocha',
  'Dias', 'Nascimento', 'Andrade', 'Moreira', 'Nunes', 'Marques', 'Machado',
  'Mendes', 'Freitas', 'Cardoso', 'Ramos', 'Moraes', 'Correia', 'Teixeira',
  'Araújo', 'Monteiro', 'Cavalcanti', 'Bezerra', 'Castro', 'Pinto', 'Cunha',
  'Magalhães', 'Melo', 'Fonseca', 'Borges', 'Campos', 'Azevedo', 'Cruz',
]

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateEmail(name: string, index: number): string {
  const normalized = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '.')
  const domains = ['gmail.com', 'hotmail.com', 'yahoo.com.br', 'outlook.com', 'bol.com.br']
  return `${normalized}${index}@${randomItem(domains)}`
}

export default class FakeUsersSeeder extends BaseSeeder {
  static environment = ['development', 'production']

  async run() {
    const TOTAL = 30
    const hashedPassword = await hash.make('FakeUser@123')

    const existingCount = await User.query().where('is_fake', true).count('* as total')
    const current = Number((existingCount[0] as any).$extras.total || 0)

    if (current >= TOTAL) {
      console.log(`✓ Já existem ${current} usuários fake. Seeder ignorado.`)
      return
    }

    const toCreate = TOTAL - current
    console.log(`→ Criando ${toCreate} usuários fake...`)

    const batch: Partial<User>[] = []

    for (let i = 0; i < toCreate; i++) {
      const firstName = randomItem(firstNames)
      const lastName = randomItem(lastNames)
      const fullName = `${firstName} ${lastName}`
      const email = generateEmail(fullName, current + i + 1)

      batch.push({
        fullName,
        email,
        password: hashedPassword,
        balance: parseFloat((Math.random() * 200).toFixed(2)),
        isFake: true,
        isActive: true,
      })

      if (batch.length >= 50) {
        await User.createMany(batch as any)
        batch.length = 0
        process.stdout.write(`\r→ Criados ${Math.min(i + 1, toCreate)}/${toCreate}`)
      }
    }

    if (batch.length > 0) {
      await User.createMany(batch as any)
    }

    console.log(`\n✓ ${toCreate} usuários fake criados com sucesso!`)
  }
}
