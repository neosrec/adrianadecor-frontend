import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard, ProductImage } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { getProduct, type ProductDetail } from '../services/catalogApi'
import { formatMoney } from '../services/format'

export function ProductDetailPage() {
  const { slug = '' } = useParams()
  const { add } = useCart()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [variantId, setVariantId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    let cancelled = false
    getProduct(slug)
      .then((data) => {
        if (cancelled) return
        setProduct(data)
        setVariantId((data.variants.find((variant) => variant.stock > 0) ?? data.variants[0])?.id ?? '')
        setQuantity(1)
      })
      .catch(() => !cancelled && setError('Producto no encontrado.'))
    return () => {
      cancelled = true
    }
  }, [slug])

  if (error) return <p className="alert alert-error">{error} <Link to="/productos">Volver a la tienda</Link></p>
  if (!product) return <p className="muted">Cargando…</p>

  const variant = product.variants.find((item) => item.id === variantId)
  const hasColors = product.variants.some((item) => item.colorHex)

  const addToCart = () => {
    if (!variant) return
    add(variant.id, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <>
      <p className="small muted">
        <Link to="/productos">Tienda</Link> / <Link to={`/productos?category=${product.category.slug}`}>{product.category.name}</Link>
      </p>
      <div className="detail">
        <div className="detail-media">
          <ProductImage product={product} />
        </div>
        <div className="detail-info">
          {product.brand && <span className="eyebrow">{product.brand.name}</span>}
          <h1>{product.name}</h1>
          <p className="lead">{product.summary}</p>

          {variant && (
            <div className="price-row">
              <strong className="price price-lg">{formatMoney(variant.priceCents)}</strong>
              {variant.compareAtCents && <s className="muted">{formatMoney(variant.compareAtCents)}</s>}
              <span className="small muted">IVA incluido</span>
            </div>
          )}

          <label className="field">
            <span>{hasColors ? 'Formato y color' : 'Formato'}</span>
            <div className="variants">
              {product.variants.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`variant ${item.id === variantId ? 'variant-active' : ''}`}
                  disabled={item.stock <= 0}
                  onClick={() => setVariantId(item.id)}
                >
                  {item.colorHex && <i className="swatch" style={{ background: item.colorHex }} />}
                  {item.name}
                </button>
              ))}
            </div>
          </label>

          {variant && (
            <p className={`small ${variant.stock > 0 ? 'ok' : 'muted'}`}>
              {variant.stock > 5 ? 'En stock' : variant.stock > 0 ? `Últimas ${variant.stock} unidades` : 'Agotado'}
            </p>
          )}

          <div className="row">
            <div className="qty">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Menos">−</button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(q + 1, variant?.stock ?? 1, 99))}
                aria-label="Más"
              >
                +
              </button>
            </div>
            <button className="btn btn-primary grow" disabled={!variant || variant.stock <= 0} onClick={addToCart}>
              {added ? '¡Añadido!' : 'Añadir al carrito'}
            </button>
          </div>

          {product.description && <p>{product.description}</p>}
          {Object.keys(product.specs).length > 0 && (
            <dl className="specs">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {product.related.length > 0 && (
        <section>
          <h2>También te puede interesar</h2>
          <div className="grid">
            {product.related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </>
  )
}
