import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, Search, Trash2, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  Modal,
  PageHero,
} from '../../components/common';
import { DataTable, PageHeader, ConfirmDialog } from '../../components/admin';
import {
  fetchProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/adminApi';
import { getImageUrl } from '../../utils/imageUrl';

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const datePart = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${datePart}, ${timePart}`;
};

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);
  if (!toast) return null;
  const styles = toast.type === 'error'
    ? 'border-red-200 bg-red-50 text-red-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  return (
    <div className="fixed right-4 top-4 z-[70]" aria-live="polite" aria-atomic="true">
      <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${styles}`}>
        <p className="text-sm font-medium">{toast.message}</p>
        <button type="button" onClick={onClose} className="rounded p-0.5 opacity-70 hover:opacity-100" aria-label="Dismiss notification">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const normalizeFeaturesForForm = (features) => {
  if (Array.isArray(features)) {
    return features
      .flatMap((f) => String(f).split(','))
      .map((f) => f.trim())
      .filter(Boolean)
      .join('\n');
  }
  if (typeof features === 'string') {
    return features.split(/\r?\n|,/).map((f) => f.trim()).filter(Boolean).join('\n');
  }
  return '';
};

const parseImageList = (images) => {
  let list = images;
  if (typeof list === 'string') {
    try { list = JSON.parse(list); } catch { list = []; }
  }
  return Array.isArray(list) ? list : [];
};

const INITIAL_FORM = {
  name: '',
  slug: '',
  category: '',
  shortDescription: '',
  fullDescription: '',
  features: '',
  isActive: true,
  isFeatured: false,
};

export function Products() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formMode, setFormMode] = useState(null); // 'create' | 'edit' | null
  const [editId, setEditId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [imageError, setImageError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState(new Set());
  const [viewItem, setViewItem] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewMainImage, setViewMainImage] = useState('');
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchProducts({ page, pageSize, search });
      setData(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load products');
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setFormMode('create');
    setEditId(null);
    setFormData(INITIAL_FORM);
    setImagePreviews([]);
    setImagesToDelete(new Set());
    setFormError(null);
    setImageError(null);
  };

  const openEdit = async (id) => {
    setFormMode('edit');
    setEditId(id);
    setFormError(null);
    setImageError(null);
    try {
      const response = await getProduct(id);
      const p = response.data.product;
      setFormData({
        name: p.name || '',
        slug: p.slug || '',
        category: p.category || '',
        shortDescription: p.shortDescription || '',
        fullDescription: p.fullDescription || '',
        features: normalizeFeaturesForForm(p.features),
        isActive: Boolean(p.isActive),
        isFeatured: Boolean(p.isFeatured),
      });
      const images = parseImageList(p.images);
      setImagePreviews(
        images.map((img) => ({
          url: getImageUrl(img.url || img.path || img),
          source: 'existing',
          path: img.path,
        }))
      );
      setImagesToDelete(new Set());
    } catch (err) {
      setFormError(err.message || 'Failed to load product');
    }
  };

  const closeForm = () => {
    if (formLoading) return;
    setFormMode(null);
    setEditId(null);
    setFormData(INITIAL_FORM);
    setImagePreviews([]);
    setImagesToDelete(new Set());
    setFormError(null);
    setImageError(null);
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const allowedExt = ['.jpg', '.jpeg', '.png', '.webp'];
    const maxBytes = 5 * 1024 * 1024;
    const errors = [];
    const next = [];

    files.forEach((file) => {
      const lower = file.name.toLowerCase();
      const extOk = allowedExt.some((ext) => lower.endsWith(ext));
      const mimeOk = allowed.has(file.type) || !file.type;
      if (!extOk || !mimeOk) {
        errors.push(`${file.name}: only JPG, PNG, WEBP allowed.`);
        return;
      }
      if (file.size > maxBytes) {
        errors.push(`${file.name}: max 5 MB.`);
        return;
      }
      next.push({ url: URL.createObjectURL(file), source: 'new', file });
    });

    setImageError(errors.length ? errors.join(' ') : null);
    if (next.length) {
      setImagePreviews((prev) => [...prev, ...next]);
    }
    event.target.value = '';
  };

  const removePreview = (index) => {
    const preview = imagePreviews[index];
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    if (preview?.source === 'existing' && preview.path) {
      setImagesToDelete((prev) => {
        const next = new Set(prev);
        next.add(preview.path);
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);
    setImageError(null);

    const newFiles = imagePreviews.filter((p) => p.source === 'new').map((p) => p.file).filter(Boolean);

    const formDataObj = new FormData();
    formDataObj.append('name', formData.name.trim());
    formDataObj.append('slug', formData.slug.trim());
    formDataObj.append('category', formData.category.trim());
    formDataObj.append('shortDescription', formData.shortDescription.trim());
    formDataObj.append('fullDescription', formData.fullDescription.trim());
    const featuresArray = formData.features
      .split(/\r?\n/)
      .map((f) => f.trim())
      .filter(Boolean);
    featuresArray.forEach((feature) => formDataObj.append('features', feature));
    // Ensure empty features can be cleared on update
    if (featuresArray.length === 0) formDataObj.append('features', JSON.stringify([]));

    formDataObj.append('isActive', String(formData.isActive));
    formDataObj.append('isFeatured', String(formData.isFeatured));
    newFiles.forEach((file) => formDataObj.append('images', file));
    formDataObj.append('imagesToDelete', JSON.stringify([...imagesToDelete]));

    setFormLoading(true);
    try {
      let response;
      if (formMode === 'create') {
        response = await createProduct(formDataObj);
      } else {
        response = await updateProduct(editId, formDataObj);
      }

      const saved = response?.data?.product;
      if (saved) {
        setData((prev) => {
          const exists = prev.some((p) => p._id === saved._id);
          if (formMode === 'create') return exists ? prev.map((p) => (p._id === saved._id ? saved : p)) : [saved, ...prev];
          return prev.map((p) => (p._id === saved._id ? { ...p, ...saved } : p));
        });
        if (formMode === 'create') setTotal((prev) => prev + 1);
      }

      showToast(formMode === 'create' ? 'Product created' : 'Product updated');
      setFormMode(null);
      setEditId(null);
      setFormData(INITIAL_FORM);
      setImagePreviews([]);
      setImagesToDelete(new Set());
      setImageError(null);
      await fetchData();
    } catch (err) {
      const data = err.response?.data;
      let message = 'Failed to save product. Please try again.';
      if (data?.details?.length) {
        const fieldErrors = data.details.map((d) => `${d.field}: ${d.message}`).join('; ');
        message = `Validation failed: ${fieldErrors}`;
      } else if (data?.message) {
        message = data.message;
      } else if (err.message) {
        message = err.message;
      }
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteProduct(id);
      setDeleteId(null);
      setData((prev) => prev.filter((item) => item._id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (viewItem?._id === id) setViewItem(null);
      showToast('Product deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openView = async (row) => {
    setViewItem(row);
    const images = parseImageList(row.images);
    const primary = images.find((img) => img?.isPrimary) || images[0];
    setViewMainImage(getImageUrl(primary?.url || primary?.path || primary || ''));
    setViewLoading(true);
    try {
      const response = await getProduct(row._id);
      const product = response?.data?.product || row;
      setViewItem(product);
      const imgs = parseImageList(product.images);
      const prim = imgs.find((img) => img?.isPrimary) || imgs[0];
      setViewMainImage(getImageUrl(prim?.url || prim?.path || prim || ''));
    } catch (err) {
      showToast(err.message || 'Failed to load product details', 'error');
    } finally {
      setViewLoading(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Product Name',
      render: (row) => {
        const images = parseImageList(row.images);
        const primary = images.find((img) => img?.isPrimary) || images[0];
        const src = getImageUrl(primary?.url || primary?.path || primary || '');
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-14 flex-shrink-0 overflow-hidden rounded border border-charcoal-200 bg-charcoal-100">
              {src ? (
                <img
                  src={src}
                  alt={row.name || 'Product'}
                  className="h-full w-full object-cover"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] text-charcoal-400">No image</div>
              )}
            </div>
            <span className="truncate font-medium text-charcoal-900">{row.name || '—'}</span>
          </div>
        );
      },
    },
    { key: 'category', label: 'Category' },
    { key: 'isActive', label: 'Active', render: (row) => (
      <Badge variant={row.isActive ? 'success' : 'neutral'}>
        {row.isActive ? 'Active' : 'Inactive'}
      </Badge>
    )},
    { key: 'isFeatured', label: 'Featured', render: (row) => (
      <Badge variant={row.isFeatured ? 'success' : 'neutral'}>
        {row.isFeatured ? 'Yes' : 'No'}
      </Badge>
    )},
    { key: 'createdAt', label: 'Added', render: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span> },
  ];

  return (
    <Container className="py-6">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHero
        eyebrow="Product Catalogue"
        title="Products"
        subtitle="Manage automation products listed in the catalogue."
        breadcrumbLabel="Products"
      />

      <PageHeader
        title="All Products"
        subtitle="View, add, and manage products."
        actions={
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by product name or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Product
            </Button>
          </div>
        }
      />

      {error && (
        <Card padding="md" className="mt-4 border-red-200 bg-red-50 text-red-900">
          <p className="text-sm">{error}</p>
        </Card>
      )}

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="No products found"
        emptySubtitle="No products have been added yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={{
          view: (row) => openView(row),
          edit: (row) => openEdit(row._id),
          delete: (row) => setDeleteId(row._id),
        }}
        rowActionLabels={{ view: 'View product', edit: 'Edit product', delete: 'Delete product' }}
        rowActionIcons={{ view: Eye }}
      />

      {/* Create/Edit Modal */}
      {formMode !== null && (
        <Modal
          isOpen={formMode !== null}
          onClose={closeForm}
          title={formMode === 'create' ? 'Add New Product' : 'Edit Product'}
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Product Name <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Slug <span className="text-charcoal-400">(auto-generated from name)</span>
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  disabled={formLoading}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Category <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Short Description <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <textarea
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  rows={3}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Full Description
                </label>
                <textarea
                  name="fullDescription"
                  value={formData.fullDescription}
                  onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                  rows={4}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  disabled={formLoading}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Features (one per line)
                </label>
                <textarea
                  name="features"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  rows={4}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  placeholder={'Feature 1\nFeature 2\nFeature 3'}
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Product Images
              </label>
              <p className="text-xs text-charcoal-500">JPG, PNG, WEBP. Max 5 MB each.</p>

              <div className="flex flex-wrap gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={`${preview.source}-${preview.path || preview.url}-${index}`} className="relative">
                    <img
                      src={preview.url}
                      alt={`Product image ${index + 1}`}
                      className="h-24 w-32 rounded-lg border border-charcoal-300 object-cover bg-charcoal-50"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <button
                      type="button"
                      onClick={() => removePreview(index)}
                      className="absolute -top-2 -right-2 rounded-full bg-red-600 p-1 text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                      aria-label="Remove image"
                      disabled={formLoading}
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                    {preview.source === 'new' && (
                      <span className="absolute bottom-1 left-1 rounded bg-charcoal-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        New
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-2">
                <label className={`inline-flex cursor-pointer items-center rounded-md border border-charcoal-300 bg-white px-3 py-2 text-sm font-medium text-charcoal-800 hover:bg-charcoal-50 ${formLoading ? 'pointer-events-none opacity-60' : ''}`}>
                  <span>Choose images</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    className="sr-only"
                    disabled={formLoading}
                  />
                </label>
                <span className="ml-3 text-sm text-charcoal-600">
                  {imagePreviews.filter((p) => p.source === 'new').length > 0
                    ? `${imagePreviews.filter((p) => p.source === 'new').length} image(s) selected. Upload on save.`
                    : 'No new images selected.'}
                </span>
              </div>

              {imageError && (
                <p className="mt-2 text-sm text-red-700" role="alert">{imageError}</p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                  disabled={formLoading}
                />
                <span className="text-sm text-charcoal-800">Active</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                  disabled={formLoading}
                />
                <span className="text-sm text-charcoal-800">Featured Product</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={closeForm} disabled={formLoading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={formLoading} disabled={formLoading}>
                {formLoading ? 'Saving...' : (formMode === 'create' ? 'Create Product' : 'Update Product')}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Product details view */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => { if (!viewLoading) { setViewItem(null); setViewMainImage(''); } }}
        title={viewItem?.name || 'Product details'}
        loading={viewLoading}
      >
        {viewItem && (() => {
          const images = parseImageList(viewItem.images);
          const imageUrls = images.map((img) => getImageUrl(img?.url || img?.path || img)).filter(Boolean);
          const main = viewMainImage || imageUrls[0] || '';
          const features = Array.isArray(viewItem.features)
            ? viewItem.features.flatMap((f) => String(f).split(',')).map((f) => f.trim()).filter(Boolean)
            : normalizeFeaturesForForm(viewItem.features).split('\n').filter(Boolean);

          return (
            <div className="space-y-5">
              <div className="rounded-lg border border-charcoal-200 bg-charcoal-50 p-3">
                <div className="flex min-h-[220px] max-h-[280px] items-center justify-center overflow-hidden rounded-md bg-white">
                  {main ? (
                    <img
                      src={main}
                      alt={viewItem.name || 'Product image'}
                      className="max-h-[280px] w-full object-contain"
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling?.classList?.remove('hidden'); e.currentTarget.nextSibling?.classList?.add('flex'); }}
                    />
                  ) : null}
                  <div className={`${main ? 'hidden' : 'flex'} h-[220px] w-full flex-col items-center justify-center text-charcoal-400`}>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal-100 text-charcoal-400">
                      <Eye className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-sm font-medium">No image</p>
                  </div>
                </div>
                {imageUrls.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {imageUrls.map((url, index) => (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        onClick={() => setViewMainImage(url)}
                        className={`h-16 w-20 overflow-hidden rounded border bg-white ${main === url ? 'border-brand-600 ring-2 ring-brand-100' : 'border-charcoal-200 hover:border-charcoal-400'}`}
                        aria-label={`Show image ${index + 1}`}
                      >
                        <img
                          src={url}
                          alt={`${viewItem.name || 'Product'} thumbnail ${index + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={viewItem.isActive ? 'success' : 'neutral'}>{viewItem.isActive ? 'Active' : 'Inactive'}</Badge>
                <Badge variant={viewItem.isFeatured ? 'success' : 'neutral'}>{viewItem.isFeatured ? 'Featured' : 'Not Featured'}</Badge>
                {viewItem.category && <Badge variant="purple">{viewItem.category}</Badge>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Name</p>
                  <p className="mt-1 text-sm text-charcoal-900">{viewItem.name || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Category</p>
                  <p className="mt-1 text-sm text-charcoal-900">{viewItem.category || '—'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Short Description</p>
                <p className="mt-1 text-sm text-charcoal-800 whitespace-pre-wrap">{viewItem.shortDescription || '—'}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Full Description</p>
                <p className="mt-1 text-sm text-charcoal-800 whitespace-pre-wrap">{viewItem.fullDescription || '—'}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Features</p>
                {features.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-charcoal-800">
                    {features.map((feature, index) => (
                      <li key={`${feature}-${index}`}>{feature}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-charcoal-500">—</p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-4">
                <Button variant="outline" onClick={() => { setViewItem(null); setViewMainImage(''); }} disabled={viewLoading}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    const id = viewItem._id;
                    setViewItem(null);
                    setViewMainImage('');
                    openEdit(id);
                  }}
                  disabled={viewLoading}
                >
                  Edit Product
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Product"
        message="This product will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default Products;
