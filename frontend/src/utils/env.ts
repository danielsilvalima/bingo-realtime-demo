// Exported for use in components that can't use import.meta.env directly
const env = {
  /** Fallback se a API ainda não devolveu `cardPrice` (use o mesmo valor que BINGO_CARD_PRICE). */
  CARD_PRICE: parseFloat(import.meta.env.VITE_CARD_PRICE || '10'),
  PRIZE_PERCENT: parseFloat(import.meta.env.VITE_PRIZE_PERCENT || '70'),
  API_URL: import.meta.env.VITE_API_URL || '/api/v1',
}

export default env
