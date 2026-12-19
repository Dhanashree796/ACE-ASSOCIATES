import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import api from '../services/api';

export function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/products/slug/${slug}`);
      setProduct(response.data.product);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (loading) {
    return (
      <Container className="py-16">
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="animate-pulse h-10 w-10 rounded-full bg-charcoal-200" />
        </div>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container className="py-16">
        <Card padding="lg" className="mt-10 text-center border-red-200 bg-red-50 text-red-900">
          <ArrowLeft className="mx-auto h-10 w-10 text-red-400 mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold">{error || 'Product not found'}</h2>
          <p className="mt-1 text-sm">
            The product you are looking for does not exist or is no longer available.
          </p>
          <Button
            to="/products"
            variant="primary"
            size="sm"
            className="mt-6"
          >
            Browse Products
          </Button>
        </Card>
      </Container>
    );
  }

  const primaryImage =
    product.images && product.images.length > 0
      ? product.images.find((img) => img.isPrimary) || product.images[0]
      : null;

  return (
    <>
      <PageHero
        eyebrow="Product Details"
        title={product.name}
        subtitle={product.shortDescription}
        breadcrumbLabel="Products"
      />

      <section className="py-16 sm:py-20 bg-white">
        <Container>
          {error && (
            <div className="mb-8">
              <Card padding="md" className="border-red-200 bg-red-50 text-red-900">
                <p className="text-sm">{error}</p>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Product Images */}
            <div className="lg:col-span-5 space-y-4">
              <div className="aspect-video bg-charcoal-100 rounded-xl overflow-hidden">
                {primaryImage ? (
                  <img
                    src={primaryImage.url}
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
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {product.images.map((img, index) => (
                    <img
                      key={img._id}
                      src={img.url}
                      alt={`${product.name} ${index + 1}`}
                      className="h-24 w-full object-cover rounded-lg cursor-pointer hover:ring-2 hover:ring-brand-600 transition-ring"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="lg:col-span-7 space-y-6">
              <Badge variant="orange" className="inline-block">
                {product.category}
              </Badge>
              {product.isFeatured && (
                <Badge variant="secondary" className="inline-block">
                  Featured
                </Badge>
              )}
              <h1 className="text-3xl font-bold text-charcoal-950">{product.name}</h1>
              <p className="text-lg leading-relaxed text-charcoal-600">
                {product.fullDescription || product.shortDescription}
              </p>

              {product.features && product.features.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                    Key Features
                  </h3>
                  <ul className="space-y-2 text-sm text-charcoal-700">
                    {product.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.specifications && product.specifications.length > 0 && (
                <div className="border border-charcoal-200 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                    Specifications
                  </h3>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-charcoal-200">
                      {product.specifications.map((spec) => (
                        <tr key={spec.key}>
                          <td className="py-2 text-charcoal-600 w-1/3">
                            {spec.key}
                          </td>
                          <td className="py-2 text-charcoal-900">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="pt-6 border-t border-charcoal-200">
                <Button
                  to={`/enquiry?item=${encodeURIComponent(product.name)}`}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Enquire Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export default ProductDetail;
