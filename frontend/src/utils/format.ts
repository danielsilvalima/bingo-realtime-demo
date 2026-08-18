/** Converte qualquer valor (string MySQL, number JS) para float seguro */
export function toNum(v: unknown): number {
  if (v === null || v === undefined || v === '') return 0
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return isNaN(n) ? 0 : n
}

/** Formata como moeda BRL: R$ 10,00 */
export function brl(v: unknown): string {
  return `R$ ${toNum(v).toFixed(2).replace('.', ',')}`
}

/** Formata número com 2 decimais (sem símbolo) */
export function dec2(v: unknown): string {
  return toNum(v).toFixed(2)
}

/** Quantas unidades de `unitPrice` cabem em `balance` (cálculo em centavos, evita erro de float). */
export function maxUnitsAffordable(balance: number, unitPrice: number): number {
  const b = Math.round(toNum(balance) * 100)
  const u = Math.round(toNum(unitPrice) * 100)
  if (u <= 0) return 0
  return Math.floor(b / u)
}

/** Total em reais para `quantity` × `unitPrice` (centavos). */
export function lineTotal(quantity: number, unitPrice: number): number {
  return Math.round(quantity * Math.round(toNum(unitPrice) * 100)) / 100
}
