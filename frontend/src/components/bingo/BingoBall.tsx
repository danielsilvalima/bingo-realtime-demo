import { motion } from 'framer-motion'

/**
 * Paleta de cores realistas estilo bola de sinuca.
 * Cada número (1-75) tem sua própria cor vibrante.
 * Agrupados por coluna BINGO mas com variações individuais para parecer
 * com as bolas coloridas de uma gaiola de bingo real.
 */
const BALL_COLORS: Record<number, { base: string; mid: string; dark: string; glow: string }> = {
  // B — Azuis (1-15)
  1:  { base:'#3B82F6', mid:'#1D4ED8', dark:'#1e3a8a', glow:'rgba(59,130,246,0.7)' },
  2:  { base:'#60A5FA', mid:'#2563EB', dark:'#1e40af', glow:'rgba(96,165,250,0.7)' },
  3:  { base:'#2563EB', mid:'#1E40AF', dark:'#1e3a8a', glow:'rgba(37,99,235,0.7)' },
  4:  { base:'#38BDF8', mid:'#0284C7', dark:'#0c4a6e', glow:'rgba(56,189,248,0.7)' },
  5:  { base:'#0EA5E9', mid:'#0369A1', dark:'#082f49', glow:'rgba(14,165,233,0.7)' },
  6:  { base:'#6366F1', mid:'#4338CA', dark:'#312e81', glow:'rgba(99,102,241,0.7)' },
  7:  { base:'#818CF8', mid:'#4F46E5', dark:'#3730a3', glow:'rgba(129,140,248,0.7)' },
  8:  { base:'#A78BFA', mid:'#7C3AED', dark:'#4c1d95', glow:'rgba(167,139,250,0.7)' },
  9:  { base:'#4F46E5', mid:'#3730A3', dark:'#1e1b4b', glow:'rgba(79,70,229,0.7)' },
  10: { base:'#06B6D4', mid:'#0891B2', dark:'#164e63', glow:'rgba(6,182,212,0.7)' },
  11: { base:'#0891B2', mid:'#0E7490', dark:'#083344', glow:'rgba(8,145,178,0.7)' },
  12: { base:'#22D3EE', mid:'#06B6D4', dark:'#0e7490', glow:'rgba(34,211,238,0.7)' },
  13: { base:'#1D4ED8', mid:'#1E3A8A', dark:'#172554', glow:'rgba(29,78,216,0.7)' },
  14: { base:'#7C3AED', mid:'#6D28D9', dark:'#4c1d95', glow:'rgba(124,58,237,0.7)' },
  15: { base:'#4338CA', mid:'#3730A3', dark:'#312e81', glow:'rgba(67,56,202,0.7)' },
  // I — Vermelhos/Rosa (16-30)
  16: { base:'#EF4444', mid:'#B91C1C', dark:'#7f1d1d', glow:'rgba(239,68,68,0.7)' },
  17: { base:'#F87171', mid:'#DC2626', dark:'#991b1b', glow:'rgba(248,113,113,0.7)' },
  18: { base:'#DC2626', mid:'#991B1B', dark:'#450a0a', glow:'rgba(220,38,38,0.7)' },
  19: { base:'#EC4899', mid:'#BE185D', dark:'#831843', glow:'rgba(236,72,153,0.7)' },
  20: { base:'#F43F5E', mid:'#BE123C', dark:'#4c0519', glow:'rgba(244,63,94,0.7)' },
  21: { base:'#FB7185', mid:'#E11D48', dark:'#881337', glow:'rgba(251,113,133,0.7)' },
  22: { base:'#E11D48', mid:'#9F1239', dark:'#4c0519', glow:'rgba(225,29,72,0.7)' },
  23: { base:'#FF6B6B', mid:'#C0392B', dark:'#7f1d1d', glow:'rgba(255,107,107,0.7)' },
  24: { base:'#F97316', mid:'#C2410C', dark:'#431407', glow:'rgba(249,115,22,0.7)' },
  25: { base:'#FB923C', mid:'#EA580C', dark:'#7c2d12', glow:'rgba(251,146,60,0.7)' },
  26: { base:'#C2410C', mid:'#9A3412', dark:'#431407', glow:'rgba(194,65,12,0.7)' },
  27: { base:'#EF4444', mid:'#7F1D1D', dark:'#450a0a', glow:'rgba(239,68,68,0.7)' },
  28: { base:'#DB2777', mid:'#9D174D', dark:'#500724', glow:'rgba(219,39,119,0.7)' },
  29: { base:'#E879A0', mid:'#BE185D', dark:'#831843', glow:'rgba(232,121,160,0.7)' },
  30: { base:'#BE185D', mid:'#9D174D', dark:'#500724', glow:'rgba(190,24,93,0.7)' },
  // N — Brancos/Cinzas (31-45)  — usamos branco com detalhes escuros
  31: { base:'#F8FAFC', mid:'#CBD5E1', dark:'#64748b', glow:'rgba(248,250,252,0.6)' },
  32: { base:'#E2E8F0', mid:'#94A3B8', dark:'#475569', glow:'rgba(226,232,240,0.6)' },
  33: { base:'#F1F5F9', mid:'#CBD5E1', dark:'#64748b', glow:'rgba(241,245,249,0.6)' },
  34: { base:'#E7E7E7', mid:'#B0B0B0', dark:'#555555', glow:'rgba(231,231,231,0.6)' },
  35: { base:'#DBEAFE', mid:'#93C5FD', dark:'#1d4ed8', glow:'rgba(219,234,254,0.6)' },
  36: { base:'#FCE7F3', mid:'#F9A8D4', dark:'#be185d', glow:'rgba(252,231,243,0.6)' },
  37: { base:'#D1FAE5', mid:'#6EE7B7', dark:'#065f46', glow:'rgba(209,250,229,0.6)' },
  38: { base:'#FEF3C7', mid:'#FCD34D', dark:'#92400e', glow:'rgba(254,243,199,0.6)' },
  39: { base:'#F3F4F6', mid:'#D1D5DB', dark:'#374151', glow:'rgba(243,244,246,0.6)' },
  40: { base:'#FFFFFF', mid:'#E5E7EB', dark:'#6b7280', glow:'rgba(255,255,255,0.5)' },
  41: { base:'#F9FAFB', mid:'#E5E7EB', dark:'#374151', glow:'rgba(249,250,251,0.5)' },
  42: { base:'#EEF2FF', mid:'#A5B4FC', dark:'#3730a3', glow:'rgba(238,242,255,0.6)' },
  43: { base:'#E0F2FE', mid:'#7DD3FC', dark:'#0369a1', glow:'rgba(224,242,254,0.6)' },
  44: { base:'#FDF4FF', mid:'#E879F9', dark:'#7e22ce', glow:'rgba(253,244,255,0.6)' },
  45: { base:'#FFFBEB', mid:'#FDE68A', dark:'#92400e', glow:'rgba(255,251,235,0.6)' },
  // G — Verdes (46-60)
  46: { base:'#10B981', mid:'#047857', dark:'#064e3b', glow:'rgba(16,185,129,0.7)' },
  47: { base:'#34D399', mid:'#059669', dark:'#065f46', glow:'rgba(52,211,153,0.7)' },
  48: { base:'#059669', mid:'#047857', dark:'#022c22', glow:'rgba(5,150,105,0.7)' },
  49: { base:'#22C55E', mid:'#16A34A', dark:'#14532d', glow:'rgba(34,197,94,0.7)' },
  50: { base:'#4ADE80', mid:'#22C55E', dark:'#166534', glow:'rgba(74,222,128,0.7)' },
  51: { base:'#16A34A', mid:'#15803D', dark:'#14532d', glow:'rgba(22,163,74,0.7)' },
  52: { base:'#86EFAC', mid:'#4ADE80', dark:'#166534', glow:'rgba(134,239,172,0.7)' },
  53: { base:'#15803D', mid:'#166534', dark:'#052e16', glow:'rgba(21,128,61,0.7)' },
  54: { base:'#84CC16', mid:'#65A30D', dark:'#365314', glow:'rgba(132,204,22,0.7)' },
  55: { base:'#A3E635', mid:'#84CC16', dark:'#365314', glow:'rgba(163,230,53,0.7)' },
  56: { base:'#65A30D', mid:'#4D7C0F', dark:'#1a2e05', glow:'rgba(101,163,13,0.7)' },
  57: { base:'#4D7C0F', mid:'#3F6212', dark:'#1a2e05', glow:'rgba(77,124,15,0.7)' },
  58: { base:'#78716C', mid:'#57534E', dark:'#1c1917', glow:'rgba(120,113,108,0.6)' },
  59: { base:'#14B8A6', mid:'#0F766E', dark:'#042f2e', glow:'rgba(20,184,166,0.7)' },
  60: { base:'#2DD4BF', mid:'#14B8A6', dark:'#134e4a', glow:'rgba(45,212,191,0.7)' },
  // O — Laranjas/Amarelos (61-75)
  61: { base:'#F59E0B', mid:'#D97706', dark:'#78350f', glow:'rgba(245,158,11,0.7)' },
  62: { base:'#FCD34D', mid:'#F59E0B', dark:'#92400e', glow:'rgba(252,211,77,0.7)' },
  63: { base:'#D97706', mid:'#B45309', dark:'#451a03', glow:'rgba(217,119,6,0.7)' },
  64: { base:'#FBBF24', mid:'#F59E0B', dark:'#78350f', glow:'rgba(251,191,36,0.7)' },
  65: { base:'#EAB308', mid:'#CA8A04', dark:'#422006', glow:'rgba(234,179,8,0.7)' },
  66: { base:'#FDE047', mid:'#EAB308', dark:'#713f12', glow:'rgba(253,224,71,0.7)' },
  67: { base:'#CA8A04', mid:'#A16207', dark:'#422006', glow:'rgba(202,138,4,0.7)' },
  68: { base:'#FFA500', mid:'#E07B00', dark:'#7c2d12', glow:'rgba(255,165,0,0.7)' },
  69: { base:'#FB923C', mid:'#F97316', dark:'#431407', glow:'rgba(251,146,60,0.7)' },
  70: { base:'#F97316', mid:'#EA580C', dark:'#7c2d12', glow:'rgba(249,115,22,0.7)' },
  71: { base:'#EA580C', mid:'#C2410C', dark:'#431407', glow:'rgba(234,88,12,0.7)' },
  72: { base:'#FF8C42', mid:'#E05C10', dark:'#7c2d12', glow:'rgba(255,140,66,0.7)' },
  73: { base:'#FDBA74', mid:'#FB923C', dark:'#7c2d12', glow:'rgba(253,186,116,0.7)' },
  74: { base:'#A16207', mid:'#854D0E', dark:'#422006', glow:'rgba(161,98,7,0.7)' },
  75: { base:'#78350F', mid:'#451A03', dark:'#1c0a00', glow:'rgba(120,53,15,0.7)' },
}

function getBallColor(n: number) {
  return BALL_COLORS[n] || { base:'#7C3AED', mid:'#5B21B6', dark:'#3B0764', glow:'rgba(124,58,237,0.7)' }
}

/** Número da coluna BINGO */
export function getColumn(n: number): 'B' | 'I' | 'N' | 'G' | 'O' {
  if (n <= 15) return 'B'
  if (n <= 30) return 'I'
  if (n <= 45) return 'N'
  if (n <= 60) return 'G'
  return 'O'
}

const sizes = {
  sm: { px: 32, fontSize: 11, labelSize: 7, strokeW: 1 },
  md: { px: 42, fontSize: 14, labelSize: 9, strokeW: 1.5 },
  lg: { px: 58, fontSize: 18, labelSize: 11, strokeW: 2 },
  xl: { px: 100, fontSize: 30, labelSize: 15, strokeW: 3 },
}

interface BingoBallSVGProps {
  number: number
  size?: keyof typeof sizes
  isNew?: boolean
}

/**
 * Bola de bingo estilo sinuca — renderizada em SVG puro para
 * máximo realismo (gradientes radiais, brilho, sombra interna).
 */
export function BingoBall({ number, size = 'md', isNew = false }: BingoBallSVGProps) {
  const color = getBallColor(number)
  const col = getColumn(number)
  const { px, fontSize, labelSize, strokeW } = sizes[size]
  const r = px / 2
  const cx = r
  const cy = r
  const id = `ball-${number}-${size}`

  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      style={{ filter: isNew ? `drop-shadow(0 0 8px ${color.glow})` : 'none', flexShrink: 0 }}
      aria-label={`Bola ${number}`}
    >
      <defs>
        {/* Gradiente principal da esfera — simula iluminação lateral */}
        <radialGradient id={`${id}-grad`} cx="35%" cy="30%" r="65%">
          <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="12%"  stopColor={color.base} stopOpacity="0.9" />
          <stop offset="55%"  stopColor={color.base} />
          <stop offset="80%"  stopColor={color.mid} />
          <stop offset="100%" stopColor={color.dark} />
        </radialGradient>

        {/* Sombra interna na borda inferior */}
        <radialGradient id={`${id}-shadow`} cx="50%" cy="75%" r="55%">
          <stop offset="0%"   stopColor="rgba(0,0,0,0)" />
          <stop offset="70%"  stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.45)" />
        </radialGradient>

        {/* Reflexo secundário (brilho difuso no centro) */}
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={color.base} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color.base} stopOpacity="0" />
        </radialGradient>

        {/* Faixa branca da coluna N (igual bola de sinuca branca) */}
        <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="rgba(255,255,255,0)" />
          <stop offset="30%"  stopColor="rgba(255,255,255,0.12)" />
          <stop offset="50%"  stopColor="rgba(255,255,255,0.25)" />
          <stop offset="70%"  stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>

        <clipPath id={`${id}-clip`}>
          <circle cx={cx} cy={cy} r={r - 1} />
        </clipPath>
      </defs>

      {/* Sombra exterior */}
      <ellipse
        cx={cx + 2}
        cy={cy + r * 0.55}
        rx={r * 0.82}
        ry={r * 0.22}
        fill="rgba(0,0,0,0.35)"
        style={{ filter: 'blur(4px)' }}
      />

      {/* Esfera principal */}
      <circle cx={cx} cy={cy} r={r - 1} fill={`url(#${id}-grad)`} />

      {/* Sombra interna */}
      <circle cx={cx} cy={cy} r={r - 1} fill={`url(#${id}-shadow)`} />

      {/* Faixa de reflexo central */}
      <rect
        x={1}
        y={r * 0.25}
        width={px - 2}
        height={r * 1.1}
        fill={`url(#${id}-stripe)`}
        clipPath={`url(#${id}-clip)`}
      />

      {/* Disco branco com a letra da coluna (fundo do número) */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.44}
        fill="rgba(255,255,255,0.92)"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth={strokeW}
      />

      {/* Letra da coluna acima do número */}
      <text
        x={cx}
        y={cy - fontSize * 0.55}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={labelSize}
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        fill={color.mid}
        letterSpacing="1"
      >
        {col}
      </text>

      {/* Número */}
      <text
        x={cx}
        y={cy + fontSize * 0.45}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fontSize}
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        fill={color.dark}
      >
        {number}
      </text>

      {/* Ponto de brilho specular (highlight) */}
      <ellipse
        cx={cx - r * 0.28}
        cy={cy - r * 0.32}
        rx={r * 0.22}
        ry={r * 0.14}
        fill="rgba(255,255,255,0.65)"
        style={{ filter: 'blur(1px)' }}
        transform={`rotate(-35, ${cx - r * 0.28}, ${cy - r * 0.32})`}
      />

      {/* Segundo brilho menor */}
      <ellipse
        cx={cx - r * 0.38}
        cy={cy - r * 0.45}
        rx={r * 0.06}
        ry={r * 0.04}
        fill="rgba(255,255,255,0.9)"
      />
    </svg>
  )
}

/**
 * Bola já sorteada — menor, sem animação de entrada, usada no histórico.
 */
export function DrawnBall({ number }: { number: number }) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0, rotate: -90 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      style={{ width: 36, height: 36, flexShrink: 0 }}
    >
      <BingoBall number={number} size="sm" />
    </motion.div>
  )
}
