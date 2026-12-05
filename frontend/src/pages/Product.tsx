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
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    if (id) getProduct(id).then(setProduct)
  }, [id])

  if (!product) return <div style={{ padding: 32 }}>Loading...</div>

  const soldOut = product.stock === 0

  const handleAdd = () => {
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
      <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', marginTop: 16 }}>
        <div style={{ flex: '1 1 320px', maxWidth: 420 }}>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', background: '#e8eff1', aspectRatio: '4/3' }}>
            {product.image ? (
              <img
                src={`/images/${product.image.replace('images/', '')}`}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No photo</div>
            )}
          </div>
        </div>

        <div style={{ flex: '1 1 280px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 12 }}>{product.name}</h1>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: '0.85rem', color: '#5a7a85' }}>{gradeLabel(product.grade)}</span>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 4 }}>Battery health</div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          {product.description && (
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#3a5a65', marginBottom: 16 }}>
              {product.description}
            </p>
          )}

          <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: 8 }}>
            Stock: <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{product.stock}</span>
          </div>

          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, marginBottom: 20 }}>
            <Money amount={product.price} />
          </div>

          {soldOut ? (
            <div style={{ padding: '12px 20px', background: '#f0f4f5', borderRadius: 8, color: '#5a7a85', fontWeight: 600 }}>
              Sold out
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cdd8db', borderRadius: 8, overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={qtyBtn}>−</button>
                <span style={{ padding: '8px 16px', fontFamily: 'var(--font-mono)', minWidth: 40, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={qtyBtn}>+</button>
              </div>
              <button onClick={handleAdd} style={addBtn}>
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
  background: 'none',
  border: 'none',
  color: 'var(--color-midnight)',
  fontSize: '0.9rem',
  cursor: 'pointer',
  padding: '4px 0',
  opacity: 0.6,
}

const qtyBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: '8px 14px',
  fontSize: '1.1rem',
  cursor: 'pointer',
  color: 'var(--color-midnight)',
}

const addBtn: React.CSSProperties = {
  background: 'var(--color-primary)',
  color: 'var(--color-midnight)',
  border: 'none',
  borderRadius: 8,
  padding: '10px 24px',
  fontWeight: 700,
  fontSize: '0.95rem',
  cursor: 'pointer',
}
