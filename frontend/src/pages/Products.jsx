import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Info, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import api from '../services/api';

export function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [productResponse, categoryResponse] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories'),
      ]);
      setProducts(productResponse.data?.data?.data || []);
      setCategories(categoryResponse.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <>
      <PageHero
        eyebrow="Product Catalogue"
        title="Automation Products & Components"
        subtitle="Organized product categories for CNC, PLC, electrical, and mechanical automation components."
        breadcrumbLabel="Products"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          {error && (
            <Card padding="md" className="mt-8 border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          )}

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Categories"
              title="Browse by Automation Category"
            />
          </div>

          {/* Category Filters */}
          <div
            role="group"
            aria-label="Filter products by category"
            className="mt-6 flex flex-wrap gap-2"
          >
            <button
              key="all"
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`min-h-10 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'border border-charcoal-300 bg-white text-charcoal-700 hover:border-brand-500 hover:text-brand-700'
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`min-h-10 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  activeCategory === category
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'border border-charcoal-300 bg-white text-charcoal-700 hover:border-brand-500 hover:text-brand-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Product Grid or Empty State */}
          {loading ? (
            <div className="mt-10 flex min-h-[300px] items-center justify-center">
              <Package className="h-10 w-10 text-charcoal-400 animate-pulse" aria-hidden="true" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <Card padding="lg" className="mt-10 text-center">
              <Package
                className="mx-auto h-10 w-10 text-charcoal-400"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-charcoal-950">
                No products in this category yet
              </h2>
              <p className="mt-1 text-sm text-charcoal-600">
                Please contact us directly for specific component requirements.
              </p>
            </Card>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <Link
                  key={product._id}
                  to={`/products/${product.slug}`}
                  className="block"
                >
                  <Card
                    padding="none"
                    hoverable
                    className="overflow-hidden flex flex-col"
                  >
                  <div className="h-52 w-full object-cover relative cursor-pointer group hover:opacity-90 transition-opacity">
                    {product.images && product.images[0] ? (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <IndustrialImage
                        src={null}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <Badge variant="orange" className="self-start">
                      {product.category}
                    </Badge>
                    <h2 className="mt-3 text-lg font-bold text-charcoal-950 cursor-pointer">
                      {product.name}
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-600">
                      {product.shortDescription}
                    </p>
                    <div className="mt-6 pt-4 border-t border-charcoal-100">
                      <Button
                        to={`/enquiry?item=${encodeURIComponent(product.name)}`}
                        variant="primary"
                        size="sm"
                        className="w-full"
                      >
                        Enquire Now
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default Products;
