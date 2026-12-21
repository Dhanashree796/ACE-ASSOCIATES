import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Trash2, Edit2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  Modal,
  PageHero,
  SectionHeading,
} from '../../components/common';
import { DataTable, PageHeader, ConfirmDialog } from '../../components/admin';
import {
  fetchProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/adminApi';

const COLUMNS = [
  { key: 'name', label: 'Product Name' },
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
  { key: 'createdAt', label: 'Added' },
];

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
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formMode, setFormMode] = useState(null); // 'create' | 'edit' | null
  const [editId, setEditId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState(new Set());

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
  };

  const openEdit = async (id) => {
    setFormMode('edit');
    setEditId(id);
    setFormError(null);
    try {
      const response = await getProduct(id);
      const p = response.data.product;
      setFormData({
        name: p.name || '',
        slug: p.slug || '',
        category: p.category || '',
        shortDescription: p.shortDescription || '',
        fullDescription: p.fullDescription || '',
        features: (p.features || []).join('\n'),
        isActive: p.isActive,
        isFeatured: p.isFeatured,
      });
      setImagePreviews(
        (p.images || []).map((img) => ({
          url: img.url,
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
    setFormMode(null);
    setEditId(null);
    setFormData(INITIAL_FORM);
    setImagePreviews([]);
    setImagesToDelete(new Set());
    setFormError(null);
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      setImagePreviews((prev) => [...prev, { url, source: 'new', file }]);
    });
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

    const formDataObj = new FormData();
    formDataObj.append('name', formData.name);
    formDataObj.append('slug', formData.slug);
    formDataObj.append('category', formData.category);
    formDataObj.append('shortDescription', formData.shortDescription);
    formDataObj.append('fullDescription', formData.fullDescription);
    if (formData.features.trim()) {
      const featuresArray = formData.features.split('\n').filter(Boolean);
      featuresArray.forEach((feature) => {
        formDataObj.append('features', feature);
      });
    }
    formDataObj.append('isActive', String(formData.isActive));
    formDataObj.append('isFeatured', String(formData.isFeatured));
    const newFiles = imagePreviews.filter((p) => p.source === 'new').map((p) => p.file);
    newFiles.forEach((file) => formDataObj.append('images', file));
    formDataObj.append('imagesToDelete', JSON.stringify([...imagesToDelete]));

    setFormLoading(true);
    try {
      if (formMode === 'create') {
        await createProduct(formDataObj);
      } else {
        await updateProduct(editId, formDataObj);
      }
      closeForm();
      fetchData();
    } catch (err) {
      const data = err.response?.data;
      if (data?.details?.length) {
        const fieldErrors = data.details.map((d) => `${d.field}: ${d.message}`).join('; ');
        setFormError(`Validation failed: ${fieldErrors}`);
      } else if (data?.message) {
        setFormError(data.message);
      } else {
        setFormError('Failed to save product. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteProduct(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete product');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await updateProduct(id, { isActive: !isActive });
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update product');
    }
  };

  return (
    <Container className="py-6">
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
        columns={COLUMNS}
        data={data}
        loading={loading}
        emptyTitle="No products found"
        emptySubtitle="No products have been added yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={{
          view: (row) => handleToggleActive(row._id, row.isActive),
          edit: (row) => openEdit(row._id),
          delete: (row) => setDeleteId(row._id),
        }}
      />

      {/* Create/Edit Modal */}
      {formMode !== null && (
        <Modal
          isOpen={formMode !== null}
          onClose={closeForm}
          title={formMode === 'create' ? 'Add New Product' : 'Edit Product'}
          loading={formLoading}
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-charcoal-950">
              {formMode === 'create' ? 'Add New Product' : 'Edit Product'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={closeForm}
            >
              Cancel
            </Button>
          </div>

          {formError && (
            <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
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
                  placeholder="Feature 1\nFeature 2\nFeature 3"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Product Images
              </label>
              <div className="flex flex-wrap gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview.url}
                      alt={`Product image ${index + 1}`}
                      className="h-24 w-32 object-cover rounded-lg border border-charcoal-300"
                    />
                    <button
                      type="button"
                      onClick={() => removePreview(index)}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition-colors"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                  onChange={handleImageChange}
                  className="block w-full text-sm text-charcoal-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                />
                {imagePreviews.filter((p) => p.source === 'new').length > 0 && (
                  <p className="text-xs text-charcoal-500">
                    {imagePreviews.filter((p) => p.source === 'new').length} image(s) selected. Upload on save.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                  />
                  Active
                </label>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) =>
                      setFormData({ ...formData, isFeatured: e.target.checked })
                    }
                    className="rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                  />
                  Featured Product
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                disabled={formLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={formLoading}
              >
                {formMode === 'create' ? 'Create Product' : 'Update Product'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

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
