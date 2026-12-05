export function BatteryBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value))
  const color = pct >= 80 ? '#06D6A0' : pct >= 50 ? '#FFC145' : '#EF476F'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 80,
        height: 10,
        background: '#CDD8DB',
        borderRadius: 5,
        overflow: 'hidden',
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 5 }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{pct}%</span>
    </div>
  )
}
