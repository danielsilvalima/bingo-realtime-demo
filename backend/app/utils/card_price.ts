import env from '#start/env'

/**
 * Preço unitário da cartela a partir de `BINGO_CARD_PRICE` (.env).
 * Aceita vírgula ou ponto (ex.: 0.50, 0,50, 2, 10.00).
 */
export function getCardPrice(): number {
  const raw = String(env.get('BINGO_CARD_PRICE')).trim().replace(/\s/g, '').replace(',', '.')
  const n = parseFloat(raw)
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`BINGO_CARD_PRICE inválido ou não positivo: "${env.get('BINGO_CARD_PRICE')}"`)
  }
  return Math.round(n * 100) / 100
}
