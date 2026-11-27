import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  createAdminProduct,
  deactivateAdminProduct,
  getAdminProduct,
  getStats,
  listAdminCategories,
  listAdminOrders,
  listAdminProducts,
  setOrderStatus,
  updateAdminProduct,
  type AdminOrder,
  type AdminProduct,
  type AdminStats,
  type ProductInput,
} from '../services/adminApi'
import { listBrands, type Brand, type Category } from '../services/catalogApi'
import { formatDate, formatMoney, kindLabels } from '../services/format'
import { statusLabels, type OrderStatus } from '../services/orderApi'
import { Link } from 'react-router-dom'

function Dashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  useEffect(() => {
    getStats().then(setStats).catch(() => undefined)
  }, [])
  if (!stats) return <p className="muted">Cargando…</p>
  const cards: [string, string][] = [
    ['Pedidos', String(stats.orders)],
    ['Pendientes', String(stats.pendingOrders)],
    ['Facturación', formatMoney(stats.revenueCents)],
    ['Productos activos', String(stats.activeProducts)],
    ['Variantes con poco stock', String(stats.lowStockVariants)],
    ['Clientes', String(stats.customers)],
  ]
  return (
    <div className="stats">
      {cards.map(([label, value]) => (
        <div key={label} className="card stat"><span className="muted small">{label}</span><strong>{value}</strong></div>
      ))}
    </div>
  )
}

function OrdersAdmin() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    listAdminOrders().then(setOrders).catch(() => setError('No se pudieron cargar los pedidos.'))
  }, [])

  const change = async (id: string, status: OrderStatus) => {
    try {
      const updated = await setOrderStatus(id, status)
      setOrders((list) => list.map((order) => (order.id === id ? { ...order, status: updated.status } : order)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    }
  }

  return (
    <div className="stack">
      {error && <p className="alert alert-error">{error}</p>}
      {orders.map((order) => (
        <article key={order.id} className="card">
          <div className="section-head">
            <strong>#{order.number} · {order.user.firstName} {order.user.lastName}</strong>
            <select
              value={order.status}
              disabled={order.status === 'CANCELLED'}
              onChange={(event) => void change(order.id, event.target.value as OrderStatus)}
            >
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <p className="small muted">{formatDate(order.createdAt)} · {order.user.email} · {order.user.phone ?? 'sin teléfono'}</p>
          <ul className="plain small">
            {order.items.map((item) => <li key={item.id}>{item.quantity} × {item.productName} ({item.variantName})</li>)}
          </ul>
          <strong>{formatMoney(order.totalCents)}</strong>
        </article>
      ))}
      {orders.length === 0 && !error && <p className="empty">Sin pedidos.</p>}
    </div>
  )
}

function ProductsAdmin() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const load = () => listAdminProducts().then(setProducts).catch(() => undefined)
  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="stack">
      <Link to="/admin/productos/nuevo" className="btn btn-primary">Nuevo producto</Link>
      {products.map((product) => (
        <div key={product.id} className="card row-between">
          <span>
            <strong>{product.name}</strong> {!product.active && <span className="badge badge-muted">Inactivo</span>}<br />
            <span className="small muted">{kindLabels[product.kind]} · {product.category.name} · {product.variants.length} variantes</span>
          </span>
          <span className="row">
            <Link to={`/admin/productos/${product.id}`} className="btn btn-soft btn-sm">Editar</Link>
            {product.active && (
              <button className="btn btn-soft btn-sm" onClick={() => void deactivateAdminProduct(product.id).then(load)}>Desactivar</button>
            )}
          </span>
        </div>
      ))}
    </div>
  )
}

type VariantRow = { sku: string; name: string; colorName: string; colorHex: string; price: string; stock: string }
const emptyVariant: VariantRow = { sku: '', name: '', colorName: '', colorHex: '', price: '', stock: '0' }

function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [form, setForm] = useState({
    name: '', kind: 'PAINT' as ProductInput['kind'], summary: '', description: '', imageUrl: '',
    featured: false, active: true, categoryId: '', brandId: '',
  })
  const [variants, setVariants] = useState<VariantRow[]>([{ ...emptyVariant }])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([listAdminCategories(), listBrands()]).then(([cats, brs]) => {
      setCategories(cats)
      setBrands(brs)
      if (!id) setForm((f) => ({ ...f, categoryId: cats[0]?.id ?? '' }))
    }).catch(() => undefined)
  }, [id])

  useEffect(() => {
    if (!id) return
    getAdminProduct(id).then((product) => {
      setForm({
        name: product.name, kind: product.kind, summary: product.summary ?? '', description: product.description ?? '',
        imageUrl: product.imageUrl ?? '', featured: product.featured, active: product.active,
        categoryId: product.categoryId, brandId: product.brandId ?? '',
      })
      setVariants(product.variants.filter((v) => (v as { active?: boolean }).active !== false).map((v) => ({
        sku: v.sku, name: v.name, colorName: v.colorName ?? '', colorHex: v.colorHex ?? '',
        price: (v.priceCents / 100).toFixed(2), stock: String(v.stock),
      })))
    }).catch(() => setError('No se pudo cargar el producto.'))
  }, [id])

  const setVariant = (index: number, key: keyof VariantRow, value: string) =>
    setVariants((rows) => rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const body: ProductInput = {
      name: form.name,
      kind: form.kind,
      summary: form.summary || undefined,
      description: form.description || undefined,
      imageUrl: form.imageUrl || undefined,
      featured: form.featured,
      active: form.active,
      categoryId: form.categoryId,
      brandId: form.brandId || undefined,
      variants: variants.map((row) => ({
        sku: row.sku.trim(),
        name: row.name.trim(),
        colorName: row.colorName.trim() || undefined,
        colorHex: row.colorHex.trim() || undefined,
        priceCents: Math.round(Number(row.price.replace(',', '.')) * 100),
        stock: Math.max(0, Math.floor(Number(row.stock) || 0)),
      })),
    }
    try {
      if (id) await updateAdminProduct(id, body)
      else await createAdminProduct(body)
      navigate('/admin/productos')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      {error && <p className="alert alert-error">{error}</p>}
      <section className="card stack-sm">
        <div className="form-grid">
          <label className="field span-2"><span>Nombre</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field"><span>Tipo</span>
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as ProductInput['kind'] })}>
              {Object.entries(kindLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="field"><span>Categoría</span>
            <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Marca</span>
            <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
              <option value="">Sin marca</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
          <label className="field"><span>URL de imagen</span><input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label>
          <label className="field span-2"><span>Resumen</span><input maxLength={300} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></label>
          <label className="field span-2"><span>Descripción</span><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        </div>
        <label className="check"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Destacado en portada</label>
        <label className="check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Activo</label>
      </section>

      <section className="card stack-sm">
        <h2>Variantes</h2>
        {variants.map((row, index) => (
          <div key={index} className="variant-row">
            <input placeholder="SKU" required value={row.sku} onChange={(e) => setVariant(index, 'sku', e.target.value)} />
            <input placeholder="Nombre (ej. 4 L · Blanco)" required value={row.name} onChange={(e) => setVariant(index, 'name', e.target.value)} />
            <input placeholder="Color" value={row.colorName} onChange={(e) => setVariant(index, 'colorName', e.target.value)} />
            <input placeholder="#RRGGBB" value={row.colorHex} onChange={(e) => setVariant(index, 'colorHex', e.target.value)} />
            <input placeholder="Precio €" required inputMode="decimal" value={row.price} onChange={(e) => setVariant(index, 'price', e.target.value)} />
            <input placeholder="Stock" required inputMode="numeric" value={row.stock} onChange={(e) => setVariant(index, 'stock', e.target.value)} />
            <button type="button" className="btn btn-soft btn-sm" disabled={variants.length === 1} onClick={() => setVariants((rows) => rows.filter((_, i) => i !== index))}>Quitar</button>
          </div>
        ))}
        <button type="button" className="btn btn-soft" onClick={() => setVariants((rows) => [...rows, { ...emptyVariant }])}>Añadir variante</button>
      </section>
      <button className="btn btn-primary">Guardar producto</button>
    </form>
  )
}

export function AdminPage() {
  return (
    <>
      <h1>Administración</h1>
      <div className="tabs">
        <NavLink to="/admin" end>Resumen</NavLink>
        <NavLink to="/admin/pedidos">Pedidos</NavLink>
        <NavLink to="/admin/productos">Productos</NavLink>
      </div>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="pedidos" element={<OrdersAdmin />} />
        <Route path="productos" element={<ProductsAdmin />} />
        <Route path="productos/nuevo" element={<ProductForm />} />
        <Route path="productos/:id" element={<ProductForm />} />
      </Routes>
    </>
  )
}
