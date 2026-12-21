import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Trash2, Edit2, Eye } from 'lucide-react';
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
  fetchEnquiries,
  createEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
  addEnquiryNote,
} from '../../services/adminApi';

const STATUS_VARIANTS = {
  new: 'neutral',
  'in-progress': 'navy',
  responded: 'success',
  closed: 'danger',
};

const STATUS_LABELS = {
  new: 'New',
  'in-progress': 'In Progress',
  responded: 'Responded',
  closed: 'Closed',
};

const INITIAL_FORM = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  interest: '',
  subject: '',
  requirement: '',
};

const COLUMNS = [
  { key: 'name', label: 'Customer' },
  { key: 'email', label: 'Email' },
  { key: 'subject', label: 'Subject' },
  {
    key: 'status',
    label: 'Status',
    render: (row) => (
      <Badge variant={STATUS_VARIANTS[row.status] || 'neutral'}>
        {STATUS_LABELS[row.status] || row.status || 'New'}
      </Badge>
    ),
  },
  { key: 'createdAt', label: 'Received' },
];

export function Enquiries() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [noteId, setNoteId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);
  const [statusId, setStatusId] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const [formMode, setFormMode] = useState(null); // 'create' | null
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchEnquiries({
        page,
        pageSize,
        search,
      });
      setData(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load enquiries');
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteEnquiry(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete enquiry');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateEnquiryStatus(id, status);
      setStatusId(null);
      setNewStatus('');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !noteId) return;
    setNoteLoading(true);
    try {
      await addEnquiryNote(noteId, noteText.trim());
      setNoteId(null);
      setNoteText('');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to add note');
    } finally {
      setNoteLoading(false);
    }
  };

  const openCreate = () => {
    setFormMode('create');
    setFormData(INITIAL_FORM);
    setFormError(null);
  };

  const closeForm = () => {
    setFormMode(null);
    setFormData(INITIAL_FORM);
    setFormError(null);
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formDataObj = new FormData();
    formDataObj.append('fullName', formData.fullName);
    formDataObj.append('companyName', formData.companyName);
    formDataObj.append('email', formData.email);
    formDataObj.append('phone', formData.phone);
    formDataObj.append('interest', formData.interest);
    formDataObj.append('subject', formData.subject);
    formDataObj.append('requirement', formData.requirement);

    setFormLoading(true);
    try {
      await createEnquiry(formDataObj);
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
        setFormError('Failed to create enquiry. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const statusOptions = [
    { value: 'new', label: 'New' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'responded', label: 'Responded' },
    { value: 'closed', label: 'Closed' },
  ];

  const rowActions = {
    view: (row) => {},
    edit: (row) => {
      setStatusId(row._id);
      setNewStatus(row.status || 'new');
    },
    delete: (row) => setDeleteId(row._id),
  };

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Enquiry Management"
        title="Business Enquiries"
        subtitle="Manage and respond to customer enquiries received through the website."
        breadcrumbLabel="Enquiries"
      />

      <PageHeader
        title="All Enquiries"
        subtitle="View, filter, and manage customer enquiries."
        actions={
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by name, email, or subject..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Enquiry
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
        emptyTitle="No enquiries found"
        emptySubtitle="No business enquiries have been received yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={rowActions}
      />

      {statusId && (
        <Card padding="md" className="mt-4 max-w-md">
          <PageHeader
            title="Change Status"
            subtitle="Select a new status for this enquiry."
          />
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors mb-4"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStatusId(null);
                setNewStatus('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleStatusChange(statusId, newStatus)}
            >
              Save
            </Button>
          </div>
        </Card>
      )}

      {noteId && (
        <Card padding="md" className="mt-4 max-w-md">
          <PageHeader
            title="Add Internal Note"
            subtitle="Add an internal note to this enquiry record."
          />
          <form onSubmit={handleAddNote} className="space-y-3">
            <textarea
              rows={4}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Enter your internal note..."
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => {
                  setNoteId(null);
                  setNoteText('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                loading={noteLoading}
              >
                Add Note
              </Button>
            </div>
          </form>
        </Card>
      )}

      {formMode === 'create' && (
        <Modal
          isOpen={formMode === 'create'}
          onClose={closeForm}
          title="Create Enquiry"
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreateSubmit} className="space-y-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="John Doe"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="ABC Manufacturing"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 234 567 8900"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Interest
              </label>
              <input
                type="text"
                value={formData.interest}
                onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                placeholder="PLC Automation"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Inquiry about CNC services"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Requirement <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.requirement}
                onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                placeholder="Describe the requirement in detail..."
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={closeForm}
                disabled={formLoading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                loading={formLoading}
                disabled={formLoading}
              >
                Create Enquiry
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Enquiry"
        message="This enquiry record will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default Enquiries;
