import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../CartContext'

export function Header() {
  const { totalCount } = useCart()
  const loc = useLocation()
  const isAdmin = loc.pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'var(--color-midnight)',
      color: 'var(--color-sea-mist)',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <Link to="/" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-primary)', letterSpacing: '-0.5px' }}>
        Take Ownership
      </Link>
      <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        {!isAdmin && (
          <>
            <Link to="/" style={{ color: 'var(--color-sea-mist)', fontSize: '0.9rem' }}>Shop</Link>
            <Link to="/cart" style={{ position: 'relative', color: 'var(--color-sea-mist)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              Cart
              {totalCount > 0 && (
                <span style={{
                  background: 'var(--color-highlight)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: 20,
                  height: 20,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                }}>
                  {totalCount}
                </span>
              )}
            </Link>
          </>
        )}
        {isAdmin ? (
          <>
            <Link to="/admin/products" style={{ color: 'var(--color-sea-mist)', fontSize: '0.9rem' }}>Products</Link>
            <Link to="/admin/orders" style={{ color: 'var(--color-sea-mist)', fontSize: '0.9rem' }}>Orders</Link>
            <Link to="/" style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>← Store</Link>
          </>
        ) : (
          <Link to="/admin/products" style={{ color: 'var(--color-sea-mist)', fontSize: '0.85rem', opacity: 0.6 }}>Admin</Link>
        )}
      </nav>
    </header>
  )
}
