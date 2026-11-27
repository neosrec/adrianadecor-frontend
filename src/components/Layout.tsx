import { Home, Menu, Paintbrush, Search, ShoppingBag, User, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Logo } from './Logo'

export function Layout() {
  const { user } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/productos?search=${encodeURIComponent(search.trim())}`)
    setMenuOpen(false)
  }

  const close = () => setMenuOpen(false)

  return (
    <div className="shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <button className="icon-btn menu-toggle" aria-label="Menú" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="brand" onClick={close}>
            <Logo />
          </Link>
          <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
            <NavLink to="/productos" end onClick={close}>Tienda</NavLink>
            <NavLink to="/productos?kind=PAINT" onClick={close}>Tintas</NavLink>
            <NavLink to="/productos?kind=ACCESSORY" onClick={close}>Accesorios</NavLink>
            <NavLink to="/productos?kind=EQUIPMENT" onClick={close}>Equipamiento</NavLink>
            {user?.role === 'ADMIN' && <NavLink to="/admin" onClick={close}>Administración</NavLink>}
          </nav>
          <form className="searchbox" onSubmit={submit} role="search">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar productos" />
          </form>
          <div className="topbar-actions">
            <Link to={user ? '/cuenta' : '/login'} className="icon-btn" aria-label="Mi cuenta">
              <User size={22} />
            </Link>
            <Link to="/carrito" className="icon-btn cart-btn" aria-label="Carrito">
              <ShoppingBag size={22} />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <Logo />
            <p className="muted small">Tintas y equipamientos para dar color a tu hogar.</p>
          </div>
          <div className="small muted">
            Envío gratis desde 60 € · Precios con IVA incluido
            <br />© {new Date().getFullYear()} Adriana Decor
          </div>
        </div>
      </footer>

      <nav className="tabbar" aria-label="Navegación principal">
        <NavLink to="/" end><Home size={20} />Inicio</NavLink>
        <NavLink to="/productos"><Paintbrush size={20} />Tienda</NavLink>
        <NavLink to="/carrito" className="tab-cart">
          <ShoppingBag size={20} />Carrito
          {count > 0 && <span className="cart-count">{count}</span>}
        </NavLink>
        <NavLink to={user ? '/cuenta' : '/login'}><User size={20} />Cuenta</NavLink>
      </nav>
    </div>
  )
}
