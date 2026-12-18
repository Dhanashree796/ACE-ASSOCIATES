import { useState } from 'react';
import { ArrowRight, Info, Package } from 'lucide-react';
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
import { PRODUCT_CATEGORIES, SAMPLE_PRODUCTS } from '../data/siteData';

export function Products() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredProducts =
    activeCategory === 'all'
      ? SAMPLE_PRODUCTS
      : SAMPLE_PRODUCTS.filter((p) => p.category === activeCategory);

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
          {/* Sample Placeholder Notice */}
          <div className="mb-8 flex items-start gap-3 rounded-lg border border-brand-200 bg-brand-50/70 p-4 text-sm text-charcoal-800">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
              aria-hidden="true"
            />
            <p>
              <strong>Catalogue Placeholder Notice:</strong> The entries below
              are clearly marked sample placeholders representing our product
              categories. Specific product models and technical specifications
              will be added once official catalogue data is provided.
            </p>
          </div>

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
            {PRODUCT_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category.id)}
                  className={`min-h-10 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'border border-charcoal-300 bg-white text-charcoal-700 hover:border-brand-500 hover:text-brand-700'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {/* Product Grid or Empty State */}
          {filteredProducts.length === 0 ? (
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
                <Card
                  key={product.id}
                  padding="none"
                  hoverable
                  className="overflow-hidden flex flex-col"
                >
                  <IndustrialImage
                    src={product.image}
                    alt={product.title}
                    className="h-52 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <Badge variant="orange" className="self-start">
                      {product.categoryLabel}
                    </Badge>
                    <h2 className="mt-3 text-lg font-bold text-charcoal-950">
                      {product.title}
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-600">
                      {product.description}
                    </p>
                    <div className="mt-6 pt-4 border-t border-charcoal-100">
                      <Button
                        to={`/enquiry?item=${encodeURIComponent(product.title)}`}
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
