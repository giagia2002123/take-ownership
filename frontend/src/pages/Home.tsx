import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getCategories, getGrades, Product, Category, Grade } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { Money } from '../components/Money'

export function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
    getGrades().then(setGrades).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    getProducts({ search, category, grade, sort })
      .then(data => { setProducts(data); setLoading(false) })
      .catch(() => { setError('Could not load products. Is the server running?'); setLoading(false) })
  }, [search, category, grade, sort])

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontWeight: 700, fontSize: '1.6rem', marginBottom: 4 }}>
        Thiết bị đã qua sử dụng
      </h1>
      <p style={{ fontSize: '1rem', color: '#5a7a85', marginBottom: 24 }}>
        Mỗi thiết bị đều đã kiểm tra và ghi rõ tình trạng.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <input
          type="text"
          placeholder="Search by name…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">All categories</option>
          {categories.map(c => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={inputStyle}>
          <option value="">All grades</option>
          {grades.map(g => (
            <option key={g.code} value={g.code}>Grade {g.code}</option>
          ))}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
          <option value="">Sort by</option>
          <option value="price_asc">Price: low → high</option>
          <option value="price_desc">Price: high → low</option>
          <option value="battery_desc">Battery: best first</option>
          <option value="battery_asc">Battery: worst first</option>
        </select>
      </div>

      {loading && <p style={{ color: '#5a7a85' }}>Loading…</p>}

      {error && (
        <p style={{ color: '#c0392b', background: '#fdecea', padding: '12px 16px', borderRadius: 8 }}>
          {error}
        </p>
      )}

      {!loading && !error && products.length === 0 && (
        <p style={{ color: '#5a7a85' }}>No products match your filters.</p>
      )}

      {!loading && !error && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 20,
        }}>
          {products.map(p => (
            <Link key={p.id} to={`/product/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{
                background: '#fff',
                borderRadius: 10,
                overflow: 'hidden',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                transition: 'box-shadow 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.13)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)')}
              >
                {/* Photo */}
                <div style={{ position: 'relative', aspectRatio: '4/3', background: '#f0f0f0' }}>
                  {p.image ? (
                    <img
                      src={`/images/${p.image.replace('images/', '')}`}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontSize: '0.85rem' }}>
                      No photo
                    </div>
                  )}
                  {p.stock === 0 && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 700, fontSize: '1rem', letterSpacing: 1,
                    }}>
                      Sold out
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.3 }}>{p.name}</span>
                    <GradeBadge grade={p.grade} />
                  </div>

                  {p.battery !== null && (
                    <div style={{ marginBottom: 6 }}>
                      <BatteryBar value={p.battery} />
                    </div>
                  )}

                  <div style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 700, fontSize: '1rem' }}>
                    <Money amount={p.price} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1px solid #ccc',
  borderRadius: 8,
  fontSize: '0.9rem',
  background: '#fff',
  outline: 'none',
  minWidth: 150,
}
