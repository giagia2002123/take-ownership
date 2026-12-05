export function BatteryBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value))
  const fill = pct >= 80 ? '#06D6A0' : pct >= 50 ? '#FFC145' : '#EF476F'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 72, height: 8, background: '#CDD8DB',
        borderRadius: 4, overflow: 'hidden', flexShrink: 0,
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: fill, borderRadius: 4 }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--c-midnight)' }}>
        {pct}%
      </span>
    </div>
  )
}
