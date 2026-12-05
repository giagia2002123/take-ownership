export function formatMoney(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'
}

export function Money({ amount }: { amount: number }) {
  return <span style={{ fontFamily: 'var(--font-mono)' }}>{formatMoney(amount)}</span>
}
