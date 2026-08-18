import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CircleDot } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import toast from 'react-hot-toast'

export function LoginPage() {
  const { user, login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (user) return <Navigate to="/" replace />

  const validate = () => {
    const errs: Record<string, string> = {}
    if (mode === 'register' && !form.fullName.trim())
      errs.fullName = 'Nome obrigatório.'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      errs.email = 'Email inválido.'
    if (form.password.length < 8)
      errs.password = 'Senha deve ter ao menos 8 caracteres.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        toast.success('Bem-vindo de volta.')
      } else {
        await register(form.fullName, form.email, form.password)
        toast.success('Conta criada com saldo demo. Boa sorte!')
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message || (mode === 'login' ? 'Email ou senha inválidos.' : 'Erro ao criar conta.')
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-24 h-24 rounded-full opacity-5"
          style={{
            background: `radial-gradient(circle, ${['#7c3aed', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#ec4899'][i]}, transparent)`,
          }}
          animate={{
            x: [0, Math.random() * 200 - 100],
            y: [0, Math.random() * 200 - 100],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
          initial={{
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800),
            y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 600),
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
            className="flex justify-center mb-3"
          >
            <CircleDot className="w-16 h-16 text-violet-400" strokeWidth={1.5} />
          </motion.div>
          <h1 className="text-3xl font-black text-white">
            <span className="text-violet-400">Bingo</span>{' '}
            <span className="text-gray-300">Demo</span>
          </h1>
          <p className="text-gray-400 mt-1 text-sm">Demonstração de bingo em tempo real</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex bg-white/5 rounded-xl p-1 mb-6">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  mode === m
                    ? 'bg-violet-600 text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <Input
                    label="Nome completo"
                    placeholder="João da Silva"
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    error={errors.fullName}
                    autoComplete="name"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <Input
              label="Email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={errors.email}
              autoComplete="email"
            />

            <Input
              label="Senha"
              type="password"
              placeholder={mode === 'register' ? 'Mínimo 8 caracteres' : '••••••••'}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              error={errors.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />

            {mode === 'register' && (
              <p className="text-xs text-gray-400 -mt-2">
                Ao criar sua conta, você recebe saldo demo para experimentar o jogo.
              </p>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
              {mode === 'login' ? 'Entrar e jogar' : 'Criar minha conta'}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-500 mt-4">
          Ambiente de demonstração — valores fictícios, sem pagamentos reais.
        </p>
      </motion.div>
    </div>
  )
}
