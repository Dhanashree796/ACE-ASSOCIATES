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
  fetchClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  toggleClient,
} from '../../services/adminApi';

const COLUMNS = [
  { key: 'companyName', label: 'Client Name' },
  { key: 'industry', label: 'Industry' },
  {
    key: 'isActive',
    label: 'Active',
    render: (row) => (
      <Badge variant={row.isActive ? 'success' : 'neutral'}>
        {row.isActive ? 'Active' : 'Inactive'}
      </Badge>
    ),
  },
  { key: 'createdAt', label: 'Added' },
];

const INITIAL_FORM = {
  companyName: '',
  website: '',
  description: '',
  industry: '',
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
};

export function Clients() {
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
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState({ url: null, source: null, path: null });
  const [logoToDelete, setLogoToDelete] = useState(false);
  const formRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchClients({ page, pageSize, search });
      setData(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load clients');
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
    setLogoFile(null);
    setLogoPreview({ url: null, source: null, path: null });
    setLogoToDelete(false);
    setFormError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const openEdit = async (id) => {
    setFormMode('edit');
    setEditId(id);
    setFormError(null);
    try {
      const response = await getClient(id);
      const c = response.data.client;
      setFormData({
        companyName: c.companyName || '',
        website: c.website || '',
        description: c.description || '',
        industry: c.industry || '',
        isActive: c.isActive,
        isFeatured: c.isFeatured,
        displayOrder: c.displayOrder || 0,
      });
      setLogoPreview({
        url: c.logo?.url || null,
        source: c.logo ? 'existing' : null,
        path: c.logo?.path || null,
      });
      setLogoFile(null);
      setLogoToDelete(false);
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      setFormError(err.message || 'Failed to load client');
    }
  };

  const closeForm = () => {
    setFormMode(null);
    setEditId(null);
    setFormData(INITIAL_FORM);
    setLogoFile(null);
    setLogoPreview({ url: null, source: null, path: null });
    setLogoToDelete(false);
    setFormError(null);
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview({ url: URL.createObjectURL(file), source: 'new', path: null });
      setLogoToDelete(false);
    } else {
      setLogoPreview({ url: null, source: null, path: null });
    }
    event.target.value = '';
  };

  const removeLogo = () => {
    if (logoPreview.source === 'existing' && logoPreview.path) {
      setLogoToDelete(true);
    }
    setLogoFile(null);
    setLogoPreview({ url: null, source: null, path: null });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formDataObj = new FormData();
    formDataObj.append('companyName', formData.companyName);
    formDataObj.append('website', formData.website);
    formDataObj.append('description', formData.description);
    formDataObj.append('industry', formData.industry);
    formDataObj.append('isActive', String(formData.isActive));
    formDataObj.append('isFeatured', String(formData.isFeatured));
    formDataObj.append('displayOrder', String(formData.displayOrder));

    if (logoFile) {
      formDataObj.append('logo', logoFile);
    }
    if (logoToDelete) {
      formDataObj.append('logoToDelete', 'true');
    }

    setFormLoading(true);
    try {
      if (formMode === 'create') {
        await createClient(formDataObj);
      } else {
        await updateClient(editId, formDataObj);
      }
      closeForm();
      fetchData();
    } catch (err) {
      setFormError(err.message || 'Failed to save client');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteClient(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete client');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await toggleClient(id, isActive);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update client');
    }
  };

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Client Management"
        title="Clients"
        subtitle="Manage client companies and organizations associated with ACE ASSOCIATES."
        breadcrumbLabel="Clients"
      />

      <PageHeader
        title="All Clients"
        subtitle="View, add, and manage client records."
        actions={
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by client name or location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Client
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
        emptyTitle="No clients found"
        emptySubtitle="No clients have been added yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={{
          view: (row) => handleToggleActive(row.id, row.isActive),
          edit: (row) => openEdit(row.id),
          delete: (row) => setDeleteId(row.id),
        }}
      />

      {formMode && (
        <Card padding="lg" className="mt-8 max-w-2xl" ref={formRef}>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-charcoal-950">
              {formMode === 'create' ? 'Add New Client' : 'Edit Client'}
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
                  Company Name <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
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
                  rows={3}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Industry
                </label>
                <input
                  type="text"
                  name="industry"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Client Logo
              </label>
              <div className="flex items-start gap-3">
                {logoPreview.url && (
                  <div className="relative">
                    <img
                      src={logoPreview.url}
                      alt="Client logo preview"
                      className="h-24 w-32 object-contain rounded-lg border border-charcoal-300 bg-white p-2"
                    />
                    {logoPreview.source === 'existing' && (
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition-colors"
                        aria-label="Remove logo"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleLogoChange}
                  className="block w-full text-sm text-charcoal-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                />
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
                {formMode === 'create' ? 'Create Client' : 'Update Client'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Client"
        message="This client record will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default Clients;
