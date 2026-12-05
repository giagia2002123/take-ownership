import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { Money } from '../components/Money'

const THRESHOLD = 500_000
const FEE = 30_000

export function Cart() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = items.length > 0 ? (subtotal >= THRESHOLD ? 0 : FEE) : 0
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <p style={{ fontSize: '1rem', color: '#5a7a85', marginBottom: 16 }}>Your cart is empty.</p>
        <Link to="/" style={{ color: 'var(--c-info)', textDecoration: 'underline', fontSize: '0.9rem' }}>Browse products</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: '1.4rem', marginBottom: 24 }}>Cart</h1>

      <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', marginBottom: 20, overflow: 'hidden' }}>
        {items.map((item, i) => (
          <div key={item.id} style={{
            display: 'flex', gap: 16, alignItems: 'center', padding: '16px 20px',
            borderTop: i > 0 ? '1px solid var(--c-bg)' : 'none',
          }}>
            <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden', background: 'var(--c-bg)', flexShrink: 0 }}>
              {item.image && <img src={`/images/${item.image.replace('images/', '')}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#5a7a85' }}><Money amount={item.price} /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--c-sea-mist)', borderRadius: 8, overflow: 'hidden' }}>
              <button onClick={() => updateQty(item.id, item.quantity - 1)} style={qtyBtn} aria-label="Decrease">−</button>
              <span style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', minWidth: 32, textAlign: 'center', fontSize: '0.9rem' }}>{item.quantity}</span>
              <button onClick={() => updateQty(item.id, Math.min(item.stock, item.quantity + 1))} style={qtyBtn} aria-label="Increase">+</button>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, minWidth: 100, textAlign: 'right', fontSize: '0.9rem' }}>
              <Money amount={item.price * item.quantity} />
            </div>
            <button onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}
              style={{ background: 'none', border: 'none', color: 'var(--c-alert)', cursor: 'pointer', fontSize: '1rem', padding: 4, lineHeight: 1 }}>
              ✕
            </button>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-card)', padding: '20px 24px' }}>
        <Row label="Subtotal" value={<Money amount={subtotal} />} />
        <Row label="Shipping" value={shipping === 0 ? 'Free' : <Money amount={shipping} />} />
        <div style={{ borderTop: '1px solid var(--c-bg)', marginTop: 10, paddingTop: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem' }}>
          <span>Total</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}><Money amount={total} /></span>
        </div>
        <button onClick={() => navigate('/checkout')} style={{
          marginTop: 18, width: '100%',
          background: 'var(--c-primary)', color: '#03563f',
          border: 'none', borderRadius: 8, padding: 12,
          fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
        }}>
          Checkout
        </button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
      <span style={{ color: '#5a7a85' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)' }}>{value}</span>
    </div>
  )
}

const qtyBtn: React.CSSProperties = {
  background: 'none', border: 'none', padding: '6px 11px', fontSize: '1rem', cursor: 'pointer', color: 'var(--c-midnight)',
}
