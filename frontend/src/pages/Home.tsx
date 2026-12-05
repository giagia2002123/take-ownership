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

  useEffect(() => {
    getCategories().then(setCategories)
    getGrades().then(setGrades)
  }, [])

  useEffect(() => {
    setLoading(true)
    getProducts({ search, category, grade, sort }).then(data => {
      setProducts(data)
      setLoading(false)
    })
  }, [search, category, grade, sort])

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '1.6rem', marginBottom: 4 }}>
        Thiết bị đã qua sử dụng
      </h1>
      <p style={{ fontFamily: 'var(--font-accent)', fontSize: '1.1rem', color: '#5a7a85', marginBottom: 24 }}>
        Mỗi thiết bị đều đã kiểm tra và ghi rõ tình trạng.
      </p>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <input
          type="text"
          placeholder="Search by name..."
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
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="battery_desc">Battery: best first</option>
          <option value="battery_asc">Battery: worst first</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 20,
        }}>
          {products.map(p => (
            <Link key={p.id} to={`/product/${p.id}`} style={{ textDecoration: 'none' }}>
              <div style={{
                background: 'var(--color-panel)',
                borderRadius: 'var(--radius)',
                overflow: 'hidden',
                transition: 'box-shadow 0.2s',
                boxShadow: '0 1px 4px rgba(7,59,76,0.08)',
              }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(7,59,76,0.14)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 1px 4px rgba(7,59,76,0.08)')}
              >
                <div style={{ position: 'relative', aspectRatio: '4/3', background: '#e8eff1' }}>
                  {p.image ? (
                    <img
                      src={`/images/${p.image.replace('images/', '')}`}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No photo</div>
                  )}
                  {p.stock === 0 && (
                    <div style={{
                      position: 'absolute', inset: 0, background: 'rgba(7,59,76,0.55)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 700, fontSize: '1.1rem',
                    }}>Sold out</div>
                  )}
                </div>
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.3 }}>{p.name}</span>
                    <GradeBadge grade={p.grade} />
                  </div>
                  {p.battery !== null && (
                    <div style={{ marginBottom: 8 }}>
                      <BatteryBar value={p.battery} />
                    </div>
                  )}
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem', color: 'var(--color-midnight)' }}>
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
  border: '1px solid #cdd8db',
  borderRadius: 8,
  fontSize: '0.9rem',
  background: 'var(--color-panel)',
  color: 'var(--color-midnight)',
  outline: 'none',
  minWidth: 160,
}
