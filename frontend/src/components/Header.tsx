import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../CartContext'

export function Header() {
  const { totalCount } = useCart()
  const loc = useLocation()
  const isAdmin = loc.pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'var(--c-midnight)',
      color: 'var(--c-sea-mist)',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      /* no border-bottom — brand says avoid single-line page-top borders */
    }}>
      <Link to="/" style={{
        fontFamily: 'var(--font-body)',
        fontWeight: 700,
        fontSize: '1.05rem',
        color: 'var(--c-primary)',
        letterSpacing: '-0.3px',
      }}>
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        {isAdmin ? (
          <>
            <NavLink to="/admin">Overview</NavLink>
            <NavLink to="/admin/products">Products</NavLink>
            <NavLink to="/admin/orders">Orders</NavLink>
            <Link to="/" style={{ fontSize: '0.85rem', color: 'var(--c-primary)', fontWeight: 600 }}>← Store</Link>
          </>
        ) : (
          <>
            <NavLink to="/">Shop</NavLink>
            <Link to="/cart" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: '0.9rem', color: 'var(--c-sea-mist)', fontWeight: 500,
            }}>
              Cart
              {totalCount > 0 && (
                <span style={{
                  background: 'var(--c-alert)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: 20, height: 20,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  lineHeight: 1,
                }}>
                  {totalCount}
                </span>
              )}
            </Link>
            <NavLink to="/admin/products" style={{ opacity: 0.45, fontSize: '0.82rem' }}>Admin</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

function NavLink({ to, children, style }: { to: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <Link to={to} style={{ fontSize: '0.9rem', color: 'var(--c-sea-mist)', fontWeight: 500, ...style }}>
      {children}
    </Link>
  )
}
