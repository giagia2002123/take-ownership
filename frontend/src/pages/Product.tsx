import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, Product } from '../api'
import { GradeBadge, gradeLabel } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { Money } from '../components/Money'
import { useCart } from '../CartContext'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    getProduct(id)
      .then(p => { setProduct(p); setLoading(false) })
      .catch(() => { setError('Product not found.'); setLoading(false) })
  }, [id])

  if (loading) return <div style={{ padding: 48, color: '#5a7a85' }}>Loading…</div>
  if (error || !product) return <div style={{ padding: 48, color: 'var(--c-alert)' }}>{error || 'Not found.'}</div>

  const soldOut = product.stock === 0
  const overStock = qty > product.stock

  const handleAdd = () => {
    if (soldOut || overStock) return
    addItem({ id: product.id, name: product.name, price: product.price, stock: product.stock, image: product.image }, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#5a7a85', fontSize: '0.88rem', cursor: 'pointer', marginBottom: 20, padding: 0 }}>
        ← Back
      </button>

      <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
        {/* Photo */}
        <div style={{ flex: '1 1 300px', maxWidth: 420 }}>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--c-bg)', aspectRatio: '4/3' }}>
            {product.image
              ? <img src={`/images/${product.image.replace('images/', '')}`} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb' }}>No photo</div>
            }
          </div>
        </div>

        {/* Details */}
        <div style={{ flex: '1 1 260px' }}>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 14 }}>{product.name}</h1>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: '0.85rem', color: '#5a7a85' }}>{gradeLabel(product.grade)}</span>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginBottom: 4 }}>Battery health</div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          {product.description && (
            <p style={{ fontSize: '0.9rem', lineHeight: 1.65, color: '#3a5a65', marginBottom: 14 }}>
              {product.description}
            </p>
          )}

          <div style={{ fontSize: '0.82rem', color: '#5a7a85', marginBottom: 10 }}>
            In stock: <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--c-midnight)' }}>{product.stock}</strong>
          </div>

          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, marginBottom: 22 }}>
            <Money amount={product.price} />
          </div>

          {soldOut ? (
            <div style={{ padding: '10px 18px', background: 'var(--c-bg)', borderRadius: 8, color: '#5a7a85', fontWeight: 600, display: 'inline-block' }}>
              Sold out
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--c-sea-mist)', borderRadius: 8, overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={qtyBtn} aria-label="Decrease">−</button>
                <span style={{ padding: '8px 14px', fontFamily: 'var(--font-mono)', minWidth: 36, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={qtyBtn} aria-label="Increase">+</button>
              </div>
              <button
                onClick={handleAdd}
                disabled={soldOut || overStock}
                style={{
                  background: 'var(--c-primary)', color: '#03563f',
                  border: 'none', borderRadius: 8, padding: '10px 24px',
                  fontWeight: 700, fontSize: '0.95rem',
                  opacity: soldOut || overStock ? 0.5 : 1,
                  cursor: soldOut || overStock ? 'not-allowed' : 'pointer',
                }}
              >
                {added ? '✓ Added' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const qtyBtn: React.CSSProperties = {
  background: 'none', border: 'none', padding: '8px 14px', fontSize: '1.1rem', cursor: 'pointer', color: 'var(--c-midnight)',
}
