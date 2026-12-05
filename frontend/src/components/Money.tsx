export function formatMoney(amount: number): string {
  // vi-VN locale uses '.' as thousands separator → 190.000 ₫
  return amount.toLocaleString('vi-VN') + '\u00a0₫'
}

export function Money({ amount }: { amount: number }) {
  return (
    <span style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
      {formatMoney(amount)}
    </span>
  )
}
