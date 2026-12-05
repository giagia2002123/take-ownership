import { useLocation, Link } from 'react-router-dom'
import { Money } from '../components/Money'

export function Confirmation() {
  const { state } = useLocation() as { state: { code: string; total: number } | null }

  if (!state) {
    return (
      <div style={{ maxWidth: 480, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <p style={{ color: '#5a7a85' }}>No order found. <Link to="/" style={{ color: 'var(--c-info)', textDecoration: 'underline' }}>Shop</Link></p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 480, margin: '64px auto', padding: '0 20px', textAlign: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', padding: '44px 32px' }}>
        {/* Check mark */}
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          background: 'var(--c-primary)', color: '#03563f',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px', fontSize: '1.4rem', fontWeight: 700,
        }}>✓</div>

        <h1 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Order placed</h1>
        <p style={{ color: '#5a7a85', fontSize: '0.9rem', marginBottom: 28 }}>
          We will contact you to confirm delivery.
        </p>

        <div style={{ background: 'var(--c-bg)', borderRadius: 10, padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ fontSize: '0.75rem', color: '#5a7a85', marginBottom: 4 }}>Order code</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 700, letterSpacing: 2 }}>{state.code}</div>
        </div>

        <div style={{ marginBottom: 28, fontSize: '0.9rem' }}>
          Total: <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}><Money amount={state.total} /></span>
        </div>

        <Link to="/" style={{
          display: 'inline-block',
          background: 'var(--c-primary)', color: '#03563f',
          borderRadius: 8, padding: '10px 28px',
          fontWeight: 700, fontSize: '0.95rem',
        }}>
          Back to shop
        </Link>
      </div>
    </div>
  )
}
