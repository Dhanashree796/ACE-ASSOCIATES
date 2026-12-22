import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Package, Phone } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  PageHero,
} from '../components/common';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';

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

  const rawImages = typeof product.images === 'string'
    ? (() => { try { return JSON.parse(product.images); } catch { return []; } })()
    : (product.images || []);
  const images = Array.isArray(rawImages) ? rawImages : [];
  const primaryImage = images.length > 0 ? (images.find((img) => img.isPrimary) || images[0]) : null;
  const primaryImageUrl = primaryImage ? getImageUrl(primaryImage.url || primaryImage.path || primaryImage) : '';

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
                {primaryImageUrl ? (
                  <img
                    src={primaryImageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling?.style && (e.currentTarget.nextSibling.style.display = 'flex'); }}
                  />
                ) : null}
                <div className={`h-full w-full items-center justify-center bg-charcoal-100 text-charcoal-500 ${primaryImageUrl ? 'hidden' : 'flex'}`}>
                  <div className="text-center">
                    <Package className="mx-auto h-10 w-10 text-charcoal-300" aria-hidden="true" />
                    <p className="mt-2 text-sm">No image</p>
                  </div>
                </div>
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {images.map((img, index) => {
                    const url = getImageUrl(img?.url || img?.path || img);
                    return (
                      <img
                        key={img?._id || img?.path || index}
                        src={url}
                        alt={`${product.name} ${index + 1}`}
                        className="h-24 w-full object-cover rounded-lg"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    );
                  })}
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

              {(() => {
                const raw = Array.isArray(product.features)
                  ? product.features
                  : (typeof product.features === 'string' ? [product.features] : []);
                const features = raw.flatMap((f) => String(f).split(/,|\r?\n/)).map((f) => f.trim()).filter(Boolean);
                return features.length > 0 ? (
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                      Key Features
                    </h3>
                    <ul className="space-y-2 text-sm text-charcoal-700">
                      {features.map((feature, index) => (
                        <li key={`${feature}-${index}`} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-600 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null;
              })()}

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
