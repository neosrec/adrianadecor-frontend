import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import {
  listBrands,
  listCategories,
  listProducts,
  type Brand,
  type Category,
  type ProductPage,
} from '../services/catalogApi'
import { kindLabels } from '../services/format'

const PAGE_SIZE = 12

export function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [result, setResult] = useState<ProductPage | null>(null)
  const [error, setError] = useState('')

  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const brand = params.get('brand') ?? ''
  const kind = params.get('kind') ?? ''
  const sort = params.get('sort') ?? 'newest'
  const page = Number(params.get('page') ?? 1)

  useEffect(() => {
    Promise.all([listCategories(), listBrands()])
      .then(([cats, brs]) => {
        setCategories(cats)
        setBrands(brs)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    let cancelled = false
    listProducts({ search, category, brand, kind, sort, page, pageSize: PAGE_SIZE })
      .then((data) => !cancelled && (setResult(data), setError('')))
      .catch(() => !cancelled && setError('No hemos podido cargar los productos.'))
    return () => {
      cancelled = true
    }
  }, [search, category, brand, kind, sort, page])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const pages = result ? Math.max(1, Math.ceil(result.total / PAGE_SIZE)) : 1

  return (
    <>
      <h1>{search ? `Resultados para “${search}”` : 'Tienda'}</h1>
      <div className="filters">
        <select value={kind} onChange={(event) => update('kind', event.target.value)} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          {Object.entries(kindLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select value={category} onChange={(event) => update('category', event.target.value)} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>{item.name}</option>
          ))}
        </select>
        <select value={brand} onChange={(event) => update('brand', event.target.value)} aria-label="Marca">
          <option value="">Todas las marcas</option>
          {brands.map((item) => (
            <option key={item.id} value={item.slug}>{item.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(event) => update('sort', event.target.value)} aria-label="Ordenar">
          <option value="newest">Novedades</option>
          <option value="price_asc">Precio: menor a mayor</option>
          <option value="price_desc">Precio: mayor a menor</option>
          <option value="name">Nombre</option>
        </select>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {result && <p className="muted small">{result.total} productos</p>}
      {result && result.items.length === 0 && <p className="empty">No hay productos con esos filtros.</p>}

      <div className="grid">
        {result?.items.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>

      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-soft btn-sm" disabled={page <= 1} onClick={() => update('page', String(page - 1))}>
            Anterior
          </button>
          <span className="small muted">Página {page} de {pages}</span>
          <button className="btn btn-soft btn-sm" disabled={page >= pages} onClick={() => update('page', String(page + 1))}>
            Siguiente
          </button>
        </div>
      )}
    </>
  )
}
