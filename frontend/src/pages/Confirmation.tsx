import { useLocation, Link } from 'react-router-dom'
import { Money } from '../components/Money'

export function Confirmation() {
  const { state } = useLocation() as { state: { code: string; total: number } | null }

  if (!state) {
    return (
      <div style={{ maxWidth: 480, margin: '64px auto', padding: '0 16px', textAlign: 'center' }}>
        <p>No order found. <Link to="/" style={{ color: 'var(--color-info)', textDecoration: 'underline' }}>Shop</Link></p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 480, margin: '64px auto', padding: '0 16px', textAlign: 'center' }}>
      <div style={{ background: 'var(--color-panel)', borderRadius: 'var(--radius)', padding: '40px 32px' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.5rem' }}>
          ✓
        </div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>Order placed</h1>
        <p style={{ color: '#5a7a85', marginBottom: 24, fontSize: '0.95rem' }}>
          We will contact you to confirm delivery.
        </p>
        <div style={{ background: 'var(--color-bg)', borderRadius: 8, padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 4 }}>Order code</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 700, letterSpacing: 2 }}>{state.code}</div>
        </div>
        <div style={{ fontSize: '0.9rem', marginBottom: 24 }}>
          Total: <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}><Money amount={state.total} /></span>
        </div>
        <Link to="/" style={{
          display: 'inline-block', background: 'var(--color-primary)',
          color: 'var(--color-midnight)', borderRadius: 8,
          padding: '10px 24px', fontWeight: 700, fontSize: '0.95rem',
        }}>
          Back to shop
        </Link>
      </div>
    </div>
  )
}
