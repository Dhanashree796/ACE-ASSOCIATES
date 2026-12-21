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
  fetchServices,
  getService,
  createService,
  updateService,
  deleteService,
} from '../../services/adminApi';

const COLUMNS = [
  { key: 'title', label: 'Service Name' },
  { key: 'isActive', label: 'Active', render: (row) => (
    <Badge variant={row.isActive ? 'success' : 'neutral'}>
      {row.isActive ? 'Active' : 'Inactive'}
    </Badge>
  )},
  { key: 'displayOrder', label: 'Order' },
  { key: 'createdAt', label: 'Added' },
];

const INITIAL_FORM = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  benefits: '',
  isActive: true,
  displayOrder: 0,
};

export function Services() {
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
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchServices({ page, pageSize, search });
      setData(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load services');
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
    setImageFile(null);
    setImagePreview(null);
    setFormError(null);
  };

  const openEdit = async (id) => {
    setFormMode('edit');
    setEditId(id);
    setFormError(null);
    try {
      const response = await getService(id);
      const s = response.data.service;
      setFormData({
        title: s.title || '',
        slug: s.slug || '',
        shortDescription: s.shortDescription || '',
        fullDescription: s.fullDescription || '',
        benefits: (s.benefits || []).join('\n'),
        isActive: s.isActive,
        displayOrder: s.displayOrder || 0,
      });
      setImageFile(null);
      setImagePreview(s.image ? s.image.url : null);
    } catch (err) {
      setFormError(err.message || 'Failed to load service');
    }
  };

  const closeForm = () => {
    setFormMode(null);
    setEditId(null);
    setFormData(INITIAL_FORM);
    setImageFile(null);
    setImagePreview(null);
    setFormError(null);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }
    event.target.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formDataObj = new FormData();
    formDataObj.append('title', formData.title);
    formDataObj.append('slug', formData.slug);
    formDataObj.append('shortDescription', formData.shortDescription);
    formDataObj.append('fullDescription', formData.fullDescription);
    if (formData.benefits.trim()) {
      const benefitsArray = formData.benefits.split('\n').filter(Boolean);
      benefitsArray.forEach((benefit) => {
        formDataObj.append('benefits', benefit);
      });
    }
    formDataObj.append('isActive', String(formData.isActive));
    formDataObj.append('displayOrder', String(formData.displayOrder));
    if (imageFile) {
      formDataObj.append('image', imageFile);
    }

    setFormLoading(true);
    try {
      if (formMode === 'create') {
        await createService(formDataObj);
      } else {
        await updateService(editId, formDataObj);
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
        setFormError('Failed to save service. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteService(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete service');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await updateService(id, { isActive: !isActive });
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update service');
    }
  };

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Services Management"
        title="Services"
        subtitle="Manage industrial automation services offered by ACE ASSOCIATES."
        breadcrumbLabel="Services"
      />

      <PageHeader
        title="All Services"
        subtitle="View, add, and manage services."
        actions={
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by service name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Service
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
        emptyTitle="No services found"
        emptySubtitle="No services have been added yet."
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

      {/* Create/Edit Form */}
      {formMode !== null && (
        <Modal
          isOpen={formMode !== null}
          onClose={closeForm}
          title={formMode === 'create' ? 'Add New Service' : 'Edit Service'}
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Service Title <span className="text-brand-600" aria-hidden="true">*</span>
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
                  Benefits (one per line)
                </label>
                <textarea
                  name="benefits"
                  value={formData.benefits}
                  onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                  rows={4}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  placeholder="Benefit 1\nBenefit 2\nBenefit 3"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Service Image
              </label>
              <div className="flex items-start gap-3">
                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Service image preview"
                      className="h-24 w-32 object-cover rounded-lg border border-charcoal-300"
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-charcoal-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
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
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                />
                Active
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-6">
              <Button type="button" variant="outline" onClick={closeForm} disabled={formLoading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={formLoading}>
                {formMode === 'create' ? 'Create Service' : 'Update Service'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Service"
        message="This service will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default Services;
