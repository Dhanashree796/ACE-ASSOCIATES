import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Package,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { Container, CtaBanner, IndustrialImage } from '../components/common';
import {
  PublicButton,
  PublicPageHero,
  PublicSectionHeading,
  Reveal,
} from '../components/public';
import usePublicResource from '../hooks/usePublicResource';
import { fetchPublicProducts } from '../services/publicApi';
import { getImageUrl } from '../utils/imageUrl';

const getProductImage = (product) => {
  let images = product?.images;
  if (typeof images === 'string') {
    try { images = JSON.parse(images); } catch { images = []; }
  }
  const first = Array.isArray(images) ? images[0] : null;
  if (!first) return '';
  if (typeof first === 'string') return getImageUrl(first);
  return getImageUrl(first.url || first.path || '');
};

function ProductsSkeleton() {
  return (
    <div className="mt-10" aria-busy="true">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="ace-pub-skeleton h-11 w-32" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border border-[#1e2023]/10 bg-white">
            <div className="ace-pub-skeleton aspect-[4/3] w-full" />
            <div className="space-y-4 p-7">
              <div className="ace-pub-skeleton h-4 w-24" />
              <div className="ace-pub-skeleton h-6 w-3/4" />
              <div className="ace-pub-skeleton h-4 w-full" />
              <div className="ace-pub-skeleton h-4 w-5/6" />
              <div className="ace-pub-skeleton mt-6 h-[52px] w-44" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductsStateCard({ title, message, onRetry }) {
  return (
    <div className="mt-10 border border-[#1e2023]/10 bg-white p-8 text-center sm:p-14">
      <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#fd5f04]/25 bg-[#fff3ed] text-[#fd5f04]">
        <Package className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-6 text-xl font-bold text-[#1e2023] sm:text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#555555]">
        {message}
      </p>
      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {onRetry && (
          <PublicButton
            variant="primary"
            icon={RefreshCw}
            iconPosition="left"
            onClick={onRetry}
          >
            Try Again
          </PublicButton>
        )}
        <PublicButton to="/contact" variant="outline" icon={ArrowRight}>
          Contact Us
        </PublicButton>
      </div>
    </div>
  );
}

export function Products() {
  const { data, loading, error, reload } = usePublicResource(fetchPublicProducts);
  const [activeCategory, setActiveCategory] = useState('all');

  const products = useMemo(
    () => (Array.isArray(data?.products) ? data.products : []),
    [data]
  );
  const categories = useMemo(
    () => (Array.isArray(data?.categories) ? data.categories : []),
    [data]
  );

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      !loading &&
      data &&
      !categories.includes(activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, categories, data, loading]);

  const counts = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      const category = typeof product.category === 'string' ? product.category.trim() : '';
      if (category) map.set(category, (map.get(category) || 0) + 1);
    });
    return map;
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      activeCategory === 'all'
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory, products]
  );

  return (
    <div className="ace-pub">
      <PublicPageHero
        eyebrow="Product Catalogue"
        title="Automation Products & Components"
        subtitle="Organized product categories for CNC, PLC, electrical, and mechanical automation components."
        breadcrumbLabel="Products"
      />

      <section className="relative overflow-hidden bg-[#fffaf5] py-20 sm:py-24">
        <div
          className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-[#fd5f04]/5 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <PublicSectionHeading
              eyebrow="Categories"
              title="Browse by Automation Category"
              subtitle="Explore our range of CNC, PLC, electrical and mechanical automation components."
            />
            <div className="flex shrink-0 items-center gap-4 border-l-4 border-[#fd5f04] pl-5">
              <SlidersHorizontal
                className="h-7 w-7 shrink-0 text-[#fd5f04]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="ace-pub-display text-3xl font-bold leading-none text-[#1e2023]">
                  {loading ? '—' : String(filteredProducts.length).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#555555]">
                  {activeCategory === 'all' ? 'Total Products' : 'In Category'}
                </span>
              </div>
            </div>
          </div>

          {loading ? (
            <ProductsSkeleton />
          ) : error ? (
            <ProductsStateCard
              title="Unable to load products"
              message={
                error ||
                'Our product catalogue could not be loaded right now. Please try again in a moment.'
              }
              onRetry={reload}
            />
          ) : products.length === 0 ? (
            <ProductsStateCard
              title="No products available yet"
              message="Please contact us directly for specific component requirements."
              onRetry={reload}
            />
          ) : (
            <>
              <div
                role="group"
                aria-label="Filter products by category"
                className="mt-10 flex flex-wrap gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => setActiveCategory('all')}
                  className="ace-pub-filter"
                >
                  All Products
                  <span className="ace-pub-filter__count">{products.length}</span>
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={activeCategory === category}
                    onClick={() => setActiveCategory(category)}
                    className="ace-pub-filter"
                  >
                    {category}
                    <span className="ace-pub-filter__count">
                      {counts.get(category) || 0}
                    </span>
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="mt-8 border border-[#1e2023]/10 bg-white p-8 text-center sm:p-12">
                  <Package
                    className="mx-auto h-10 w-10 text-[#1e2023]/25"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 text-lg font-bold text-[#1e2023]">
                    No products in this category yet
                  </h2>
                  <p className="mt-2 text-sm text-[#555555]">
                    Please contact us directly for specific component requirements.
                  </p>
                  <div className="mt-6">
                    <PublicButton
                      variant="dark"
                      icon={ArrowRight}
                      onClick={() => setActiveCategory('all')}
                    >
                      Show All Products
                    </PublicButton>
                  </div>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product, index) => {
                    const title = product.name || 'Untitled Product';
                    const imageUrl = getProductImage(product);
                    const detailSlug = product.slug || product._id;
                    const features = Array.isArray(product.features)
                      ? product.features.filter(Boolean).slice(0, 3)
                      : [];

                    return (
                      <Reveal
                        key={product._id || `${title}-${index}`}
                        delay={(index % 3) * 100}
                      >
                        <article className="ace-pub-card group h-full overflow-hidden max-w-[340px] mx-auto">
                          <div className="ace-pub-card__media aspect-[4/3] w-full">
                            <IndustrialImage
                              src={imageUrl || null}
                              alt={title}
                              loading={index < 3 ? 'eager' : 'lazy'}
                              className="h-full w-full object-cover"
                            />
                            <div className="ace-pub-card__shine" aria-hidden="true" />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1119]/45 via-transparent to-transparent" />
                            {product.category && (
                              <span className="absolute left-4 top-4 z-10 bg-[#fd5f04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                                {product.category}
                              </span>
                            )}
                            {product.featured && (
                              <span className="absolute right-4 top-4 z-10 border border-white/25 bg-[#0a1119]/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                                Featured
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <h2 className="text-lg font-bold leading-snug text-[#1e2023]">
                              {title}
                            </h2>
                            <div className="mt-3 flex-1">
                              <p className="text-[14px] leading-relaxed text-[#555555]">
                                {product.shortDescription ||
                                  'Contact our team for full technical specifications.'}
                              </p>
                              {features.length > 0 && (
                                <ul className="mt-4 space-y-2 border-t border-[#1e2023]/10 pt-4">
                                  {features.map((feature, featureIndex) => (
                                    <li
                                      key={`${feature}-${featureIndex}`}
                                      className="flex items-start gap-2 text-sm leading-relaxed text-[#3f454c]"
                                    >
                                      <CheckCircle2
                                        className="mt-0.5 h-4 w-4 shrink-0 text-[#fd5f04]"
                                        aria-hidden="true"
                                      />
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#1e2023]/10 pt-5">
                              {detailSlug ? (
                                <PublicButton
                                  to={`/products/${detailSlug}`}
                                  variant="primary"
                                  icon={ArrowRight}
                                >
                                  View Details
                                </PublicButton>
                              ) : (
                                <PublicButton
                                  to={`/enquiry?item=${encodeURIComponent(title)}`}
                                  variant="primary"
                                  icon={ArrowRight}
                                >
                                  Enquire Now
                                </PublicButton>
                              )}
                              {detailSlug && (
                                <Link
                                  to={`/enquiry?item=${encodeURIComponent(title)}`}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#1e2023] transition-colors hover:text-[#fd5f04]"
                                >
                                  Enquire
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      <CtaBanner variant="light" headingColor="#FFFFFF" />
    </div>
  );
}

export default Products;
