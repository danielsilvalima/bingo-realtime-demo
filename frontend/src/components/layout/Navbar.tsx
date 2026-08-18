import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, User, LogOut, Wifi, WifiOff, CircleDot } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useSocket } from '../../contexts/SocketContext'
import { brl } from '../../utils/format'

export function Navbar() {
  const { user, logout } = useAuth()
  const { connected } = useSocket()
  const location = useLocation()

  const links = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/profile', label: 'Perfil', icon: User },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-bingo-dark/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <CircleDot className="w-7 h-7 text-violet-400 shrink-0" strokeWidth={2} />
          <span className="font-black text-white text-lg">
            <span className="text-violet-400">Bingo</span>{' '}
            <span className="text-gray-300 font-bold">Demo</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to

            return (
              <Link
                key={to}
                to={to}
                className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-violet-600/20 rounded-lg"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon size={15} className={isActive ? 'text-violet-400' : 'text-gray-400'} />
                <span className={isActive ? 'text-white' : 'text-gray-400'}>{label}</span>
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1 text-xs ${connected ? 'text-emerald-400' : 'text-red-400'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className="hidden sm:inline">{connected ? 'Online' : 'Offline'}</span>
          </div>

          {user && (
            <Link
              to="/profile?tab=wallet"
              className="bg-white/5 hover:bg-white/10 rounded-lg px-3 py-1 text-sm transition-colors border border-white/10 hover:border-white/20"
              title="Ver carteira"
            >
              <span className="text-gray-400 text-xs">Saldo </span>
              <span className="text-emerald-400 font-bold">{brl(user.balance)}</span>
            </Link>
          )}

          {user && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold text-white">
                {user.initials || user.fullName.slice(0, 2).toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="text-gray-400 hover:text-white transition-colors"
                title="Sair"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
