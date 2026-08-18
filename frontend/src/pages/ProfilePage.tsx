import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { User, CreditCard, ArrowDownCircle } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { updateProfile, getTransactions, demoCredit } from '../api/profile'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { brl, toNum } from '../utils/format'
import toast from 'react-hot-toast'

type Tab = 'profile' | 'wallet' | 'history'

const txTypeLabels: Record<string, { label: string; color: string; sign: string }> = {
  deposit: { label: 'Depósito', color: 'text-emerald-400', sign: '+' },
  demo_credit: { label: 'Crédito demo', color: 'text-emerald-400', sign: '+' },
  card_purchase: { label: 'Cartelas', color: 'text-amber-400', sign: '-' },
  prize: { label: 'Prêmio', color: 'text-violet-400', sign: '+' },
}

const txStatusColors: Record<string, string> = {
  pending: 'text-amber-400',
  confirmed: 'text-emerald-400',
  failed: 'text-red-400',
  cancelled: 'text-gray-400',
}

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTab = (searchParams.get('tab') as Tab) || 'profile'
  const [activeTab, setActiveTab] = useState<Tab>(
    ['profile', 'wallet', 'history'].includes(initialTab) ? initialTab : 'profile'
  )
  const [fullName, setFullName] = useState(user?.fullName || '')

  const { data: transactions } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => getTransactions(),
    enabled: activeTab === 'history',
  })

  const updateMutation = useMutation({
    mutationFn: () => updateProfile({ fullName }),
    onSuccess: (data) => {
      updateUser(data.user)
      toast.success('Perfil atualizado!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Erro ao atualizar.'),
  })

  const creditMutation = useMutation({
    mutationFn: demoCredit,
    onSuccess: (data) => {
      toast.success(data.message || 'Saldo demo recarregado!')
      if (user) updateUser({ ...user, balance: toNum(data.newBalance) })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Erro ao recarregar saldo.'),
  })

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab)
    setSearchParams(tab === 'profile' ? {} : { tab })
  }

  return (
    <div className="min-h-screen pt-14 pb-8">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center text-2xl font-black text-white">
            {user?.initials || user?.fullName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-black text-white">{user?.fullName}</h1>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <p className="text-emerald-400 font-bold text-lg">{brl(user?.balance)}</p>
          </div>
        </motion.div>

        <div className="flex bg-white/5 rounded-xl p-1 mb-6">
          {([
            { id: 'profile' as const, label: 'Perfil', icon: User },
            { id: 'wallet' as const, label: 'Carteira', icon: CreditCard },
            { id: 'history' as const, label: 'Histórico', icon: ArrowDownCircle },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleTabChange(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === id
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col gap-4"
          >
            <Input
              label="Nome completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Button onClick={() => updateMutation.mutate()} loading={updateMutation.isPending}>
              Salvar alterações
            </Button>
          </motion.div>
        )}

        {activeTab === 'wallet' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col gap-4"
          >
            <div className="bg-gradient-to-br from-violet-900/50 to-violet-800/20 border border-violet-500/30 rounded-2xl p-5 text-center">
              <p className="text-gray-400 text-sm mb-1">Seu saldo na conta</p>
              <p className="text-4xl font-black text-white">{brl(user?.balance)}</p>
              <p className="text-gray-500 text-xs mt-3">
                Use este saldo na página inicial para comprar cartelas nas vendas.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold text-white mb-3">Recarga demo</h3>
              <p className="text-sm text-gray-400 mb-4">
                Este é um ambiente de demonstração. Recarregue saldo fictício para testar o jogo.
              </p>
              <Button
                variant="success"
                onClick={() => creditMutation.mutate()}
                loading={creditMutation.isPending}
                className="w-full"
              >
                Recarregar saldo demo
              </Button>
            </div>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-2">
            {transactions?.data?.length === 0 && (
              <div className="text-center text-gray-500 py-8">Nenhuma transação ainda.</div>
            )}
            {transactions?.data?.map((tx) => {
              const info = txTypeLabels[tx.type] || { label: tx.type, color: 'text-white', sign: '' }
              const statusColor = txStatusColors[tx.status] || 'text-gray-400'
              const isCredit = info.sign === '+'

              return (
                <div
                  key={tx.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className={`font-semibold text-sm ${info.color}`}>{info.label}</p>
                    <p className="text-xs text-gray-400">{tx.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(tx.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${isCredit ? 'text-emerald-400' : 'text-red-400'}`}>
                      {info.sign} {brl(tx.amount)}
                    </p>
                    <p className={`text-xs capitalize ${statusColor}`}>{tx.status}</p>
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}
