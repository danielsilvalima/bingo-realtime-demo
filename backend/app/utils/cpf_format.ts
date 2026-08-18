/** Remove tudo que não é dígito */
export function cpfDigits(input: string): string {
  return input.replace(/\D/g, '')
}

/** Formato brasileiro 000.000.000-00 (14 chars) ou null se não tiver 11 dígitos */
export function formatCpfBr(input: string): string | null {
  const d = cpfDigits(input)
  if (d.length !== 11) return null
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`
}
