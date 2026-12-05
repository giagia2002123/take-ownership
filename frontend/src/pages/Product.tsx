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

  if (loading) return <div style={{ padding: 32, color: '#5a7a85' }}>Loading…</div>
  if (error || !product) return <div style={{ padding: 32, color: '#c0392b' }}>{error || 'Not found.'}</div>

  const soldOut = product.stock === 0
  // qty is always clamped to [1, stock], so this is always false in practice,
  // but guard explicitly as the spec requires.
  const overStock = qty > product.stock

  const handleAdd = () => {
    if (soldOut || overStock) return
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      image: product.image,
    }, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>
      <button onClick={() => navigate(-1)} style={backBtn}>← Back</button>

      <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', marginTop: 20 }}>
        {/* Photo */}
        <div style={{ flex: '1 1 320px', maxWidth: 420 }}>
          <div style={{ borderRadius: 10, overflow: 'hidden', background: '#f0f0f0', aspectRatio: '4/3' }}>
            {product.image ? (
              <img
                src={`/images/${product.image.replace('images/', '')}`}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb' }}>
                No photo
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div style={{ flex: '1 1 260px' }}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 12 }}>{product.name}</h1>

          {/* Grade */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: '0.85rem', color: '#5a7a85' }}>{gradeLabel(product.grade)}</span>
          </div>

          {/* Battery */}
          {product.battery !== null && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 4 }}>Battery health</div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          {/* Description */}
          {product.description && (
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#444', marginBottom: 14 }}>
              {product.description}
            </p>
          )}

          {/* Stock */}
          <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: 10 }}>
            In stock: <strong>{product.stock}</strong>
          </div>

          {/* Price */}
          <div style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '1.4rem', fontWeight: 700, marginBottom: 20 }}>
            <Money amount={product.price} />
          </div>

          {/* Add to cart */}
          {soldOut ? (
            <div style={{ padding: '10px 18px', background: '#f0f0f0', borderRadius: 8, color: '#888', fontWeight: 600, display: 'inline-block' }}>
              Sold out
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ccc', borderRadius: 8, overflow: 'hidden' }}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={qtyBtn}
                  aria-label="Decrease quantity"
                >−</button>
                <span style={{ padding: '8px 14px', fontFamily: 'var(--font-mono, monospace)', minWidth: 36, textAlign: 'center' }}>
                  {qty}
                </span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  style={qtyBtn}
                  aria-label="Increase quantity"
                >+</button>
              </div>
              <button
                onClick={handleAdd}
                disabled={soldOut || overStock}
                style={{
                  ...addBtn,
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

const backBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: '#555',
  fontSize: '0.9rem', cursor: 'pointer', padding: '4px 0',
}

const qtyBtn: React.CSSProperties = {
  background: 'none', border: 'none',
  padding: '8px 14px', fontSize: '1.1rem', cursor: 'pointer',
}

const addBtn: React.CSSProperties = {
  background: '#06D6A0', color: '#073B4C', border: 'none',
  borderRadius: 8, padding: '10px 22px',
  fontWeight: 700, fontSize: '0.95rem',
}
