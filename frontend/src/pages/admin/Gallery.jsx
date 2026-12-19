import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Search, Trash2, Edit2, Eye, ToggleLeft, ToggleRight } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  PageHero,
  SectionHeading,
} from '../../components/common';
import { DataTable, PageHeader, ConfirmDialog } from '../../components/admin';
import {
  fetchGallery,
  getGalleryItem,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  toggleGalleryItem,
} from '../../services/adminApi';

const COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  {
    key: 'isActive',
    label: 'Visible',
    render: (row) => (
      <Badge variant={row.isActive ? 'success' : 'neutral'}>
        {row.isActive ? 'Visible' : 'Hidden'}
      </Badge>
    ),
  },
  { key: 'createdAt', label: 'Added' },
];

const INITIAL_FORM = {
  title: '',
  slug: '',
  category: '',
  description: '',
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
};

export function GalleryAdmin() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formMode, setFormMode] = useState(null);
  const [editId, setEditId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState(new Set());
  const formRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchGallery({ page, pageSize, search });
      setData(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load gallery items');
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
    setImageFiles([]);
    setImagePreviews([]);
    setImagesToDelete(new Set());
    setFormError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const openEdit = async (id) => {
    setFormMode('edit');
    setEditId(id);
    setFormError(null);
    try {
      const response = await getGalleryItem(id);
      const item = response.data.item;
      setFormData({
        title: item.title || '',
        slug: item.slug || '',
        category: item.category || '',
        description: item.description || '',
        isActive: item.isActive,
        isFeatured: item.isFeatured,
        displayOrder: item.displayOrder || 0,
      });
      setImagePreviews(
        (item.images || []).map((img) => ({
          url: img.url,
          source: 'existing',
          path: img.path,
        }))
      );
      setImagesToDelete(new Set());
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      setFormError(err.message || 'Failed to load gallery item');
    }
  };

  const closeForm = () => {
    setFormMode(null);
    setEditId(null);
    setFormData(INITIAL_FORM);
    setImageFiles([]);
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
    formDataObj.append('title', formData.title);
    formDataObj.append('slug', formData.slug);
    formDataObj.append('category', formData.category);
    formDataObj.append('description', formData.description);
    formDataObj.append('isActive', String(formData.isActive));
    formDataObj.append('isFeatured', String(formData.isFeatured));
    formDataObj.append('displayOrder', String(formData.displayOrder));

    const newFiles = imagePreviews.filter((p) => p.source === 'new').map((p) => p.file);
    newFiles.forEach((file) => formDataObj.append('images', file));
    formDataObj.append('imagesToDelete', JSON.stringify([...imagesToDelete]));

    setFormLoading(true);
    try {
      if (formMode === 'create') {
        await createGalleryItem(formDataObj);
      } else {
        await updateGalleryItem(editId, formDataObj);
      }
      closeForm();
      fetchData();
    } catch (err) {
      setFormError(err.message || 'Failed to save gallery item');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteGalleryItem(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete gallery item');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleVisible = async (id, isActive) => {
    try {
      await toggleGalleryItem(id, isActive);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update gallery item');
    }
  };

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Gallery Management"
        title="Gallery Images"
        subtitle="Manage equipment and workshop photographs displayed in the public gallery."
        breadcrumbLabel="Gallery"
      />

      <PageHeader
        title="All Gallery Images"
        subtitle="View, add, and manage gallery photographs."
        actions={
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by title or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Image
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
        emptyTitle="No gallery images found"
        emptySubtitle="No gallery images have been added yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={{
          view: (row) => handleToggleVisible(row.id, row.isActive),
          edit: (row) => openEdit(row.id),
          delete: (row) => setDeleteId(row.id),
        }}
      />

      {formMode && (
        <Card padding="lg" className="mt-8 max-w-2xl" ref={formRef}>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-charcoal-950">
              {formMode === 'create' ? 'Add New Gallery Item' : 'Edit Gallery Item'}
            </h2>
            <Button variant="ghost" size="sm" onClick={closeForm}>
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
                  Title <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Slug <span className="text-charcoal-400">(auto-generated from title)</span>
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
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Gallery Images
              </label>
              <div className="flex flex-wrap gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview.url}
                      alt={`Gallery image ${index + 1}`}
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

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Display Order
                </label>
                <input
                  type="number"
                  name="displayOrder"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) || 0 })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                />
              </div>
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
                  Featured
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
                {formMode === 'create' ? 'Create Gallery Item' : 'Update Gallery Item'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Gallery Image"
        message="This gallery image will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default GalleryAdmin;
