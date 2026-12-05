import { useState, useEffect } from 'react'
import { getOverview, Overview } from '../api'
import { Money } from '../components/Money'

export function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getOverview().then(setData).catch(() => setError('Could not load overview.'))
  }, [])

  if (error) return <div style={{ padding: 32, color: 'var(--c-alert)' }}>{error}</div>
  if (!data) return <div style={{ padding: 32, color: '#5a7a85' }}>Loading…</div>

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Overview</h1>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard label="Revenue (non-cancelled)" value={<Money amount={data.revenue} />} color="var(--c-primary)" />
        <StatCard label="Orders (non-cancelled)" value={String(data.order_count)} color="var(--c-info)" />
        <StatCard label="Low-stock products" value={String(data.low_stock.length)} color={data.low_stock.length > 0 ? 'var(--c-alert)' : 'var(--c-primary)'} />
      </div>

      {/* Low stock table */}
      {data.low_stock.length > 0 && (
        <>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Low stock (≤ 3)</h2>
          <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: 'var(--c-bg)' }}>
                  {['Name', 'Category', 'Stock'].map((h, i) => (
                    <th key={i} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.78rem', color: '#6b8c97' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.low_stock.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--c-bg)' }}>
                    <td style={{ padding: '10px 16px', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '10px 16px', color: '#5a7a85' }}>{p.category}</td>
                    <td style={{ padding: '10px 16px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: p.stock === 0 ? 'var(--c-alert)' : 'var(--c-midnight)' }}>
                      {p.stock === 0 ? 'Sold out' : p.stock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow-card)',
      padding: '22px 24px',
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ fontSize: '0.75rem', color: '#6b8c97', marginBottom: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--c-midnight)' }}>{value}</div>
    </div>
  )
}
