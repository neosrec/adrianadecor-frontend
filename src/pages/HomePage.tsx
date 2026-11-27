import { ArrowRight, Droplets, Truck, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { listCategories, listProducts, type Category, type Product } from '../services/catalogApi'

export function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([listProducts({ featured: true, pageSize: 8 }), listCategories()])
      .then(([products, cats]) => {
        setFeatured(products.items)
        setCategories(cats.filter((category) => !category.parentId))
      })
      .catch(() => setError('No hemos podido cargar el catálogo.'))
  }, [])

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Tintas y equipamientos</span>
          <h1>Dale color a tus espacios, sin complicaciones.</h1>
          <p className="lead">
            Pinturas, esmaltes, accesorios y equipamiento profesional con envío a domicilio. Elige el color, nosotros
            nos ocupamos del resto.
          </p>
          <div className="row">
            <Link to="/productos" className="btn btn-primary">
              Ver tienda <ArrowRight size={18} />
            </Link>
            <Link to="/productos?kind=PAINT" className="btn btn-soft">Explorar tintas</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          {['#F4B9A4', '#B7C4A8', '#B9CBD9', '#E8DCC8', '#CFCBEA', '#F6D9A8'].map((color) => (
            <span key={color} style={{ background: color }} />
          ))}
        </div>
      </section>

      <section className="perks">
        <div><Truck size={22} /><strong>Envío gratis desde 60 €</strong><span className="muted small">Entrega a domicilio</span></div>
        <div><Droplets size={22} /><strong>Calidad profesional</strong><span className="muted small">Marcas seleccionadas</span></div>
        <div><ShieldCheck size={22} /><strong>Compra segura</strong><span className="muted small">Devoluciones sencillas</span></div>
      </section>

      {error && <p className="alert alert-error">{error}</p>}

      <section>
        <h2>Categorías</h2>
        <div className="chips">
          {categories.map((category) => (
            <Link key={category.id} to={`/productos?category=${category.slug}`} className="chip-card">
              <strong>{category.name}</strong>
              <span className="muted small">{category.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Destacados</h2>
          <Link to="/productos" className="link">Ver todo</Link>
        </div>
        <div className="grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  )
}
