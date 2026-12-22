import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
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
  fetchEnquiries,
  createEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
} from '../../services/adminApi';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'replied', label: 'Replied' },
  { value: 'closed', label: 'Closed' },
];

const STATUS_LABELS = {
  new: 'New',
  'in-progress': 'In Progress',
  replied: 'Replied',
  responded: 'Replied',
  closed: 'Closed',
};

const STATUS_VARIANTS = {
  new: 'orange',
  'in-progress': 'navy',
  replied: 'success',
  responded: 'success',
  closed: 'neutral',
};

const normalizeStatus = (status) => (status === 'responded' ? 'replied' : status || 'new');

const INITIAL_FORM = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  interest: '',
  subject: '',
  requirement: '',
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const datePart = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div className="fixed right-4 top-4 z-[70]" aria-live="polite" aria-atomic="true">
      <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${styles}`}>
        <p className="text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 opacity-70 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function Enquiries() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [viewItem, setViewItem] = useState(null);
  const viewTriggerRef = useRef(null);
  const viewDialogRef = useRef(null);

  const [editItem, setEditItem] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editError, setEditError] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [formMode, setFormMode] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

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

  const closeView = useCallback(() => {
    setViewItem(null);
    const trigger = viewTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  useEffect(() => {
    if (!viewItem) return undefined;

    const dialog = viewDialogRef.current;
    const focusableSelector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusables = dialog
      ? Array.from(dialog.querySelectorAll(focusableSelector)).filter(
          (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
        )
      : [];
    (focusables[0] || dialog)?.focus?.();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeView();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;
      const items = Array.from(dialog.querySelectorAll(focusableSelector)).filter(
        (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
      );
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [viewItem, closeView]);

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteEnquiry(id);
      setDeleteTarget(null);
      setData((prev) => prev.filter((item) => item._id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      showToast('Enquiry deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete enquiry', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (row) => {
    setEditItem(row);
    setEditStatus(normalizeStatus(row.status));
    setEditError(null);
  };

  const closeEdit = () => {
    if (editLoading) return;
    setEditItem(null);
    setEditStatus('new');
    setEditError(null);
  };

  const handleUpdateEnquiry = async (event) => {
    event.preventDefault();
    if (!editItem) return;
    setEditLoading(true);
    setEditError(null);
    try {
      const statusValue = normalizeStatus(editStatus);
      const response = await updateEnquiryStatus(editItem._id, statusValue);
      const updated = response?.data?.enquiry || { ...editItem, status: statusValue };

      setData((prev) => prev.map((item) => (item._id === editItem._id ? { ...item, ...updated } : item)));
      setViewItem((prev) => (prev && prev._id === editItem._id ? { ...prev, ...updated } : prev));
      setEditItem(null);
      showToast('Status updated');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Failed to update status';
      setEditError(message);
    } finally {
      setEditLoading(false);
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

    const companyName = formData.companyName.trim();
    const fullName = formData.fullName.trim() || companyName;
    const payload = {
      fullName,
      companyName: companyName || fullName,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      interest: formData.interest.trim(),
      subject: formData.subject.trim(),
      requirement: formData.requirement.trim(),
    };

    setFormLoading(true);
    try {
      // Temporary debug log for create-enquiry troubleshooting
      console.log('[Enquiries] create payload:', { ...payload });
      const response = await createEnquiry(payload);
      console.log('[Enquiries] create response:', response?.status, response?.data);

      const created = response?.data?.enquiry;
      closeForm();
      setFormData(INITIAL_FORM);
      setSearch(''); // ensure new row is visible
      if (page === 1) {
        if (created) {
          setData((prev) => [created, ...prev.filter((item) => item._id !== created._id)]);
          setTotal((prev) => prev + 1);
        }
        await fetchData();
      } else {
        setPage(1); // triggers fetchData via effect
      }
      showToast('Enquiry created');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      console.error('[Enquiries] create failed:', status, data || err.message);
      let message = 'Failed to create enquiry. Please try again.';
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

  const columns = [
    {
      key: 'fullName',
      label: 'Customer',
      render: (row) => {
        const name = row.fullName?.trim() || row.companyName?.trim();
        const phone = row.phone?.trim();
        return (
          <div className="min-w-0">
            {name ? (
              <p className="font-medium text-charcoal-900">{name}</p>
            ) : (
              <p className="text-charcoal-400">Not provided</p>
            )}
            {phone ? <p className="mt-0.5 text-xs text-charcoal-500">{phone}</p> : null}
          </div>
        );
      },
    },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Subject' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const status = normalizeStatus(row.status);
        return (
          <Badge variant={STATUS_VARIANTS[status] || 'neutral'}>
            {STATUS_LABELS[status] || 'New'}
          </Badge>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Received',
      render: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span>,
    },
  ];

  const rowActions = {
    view: (row) => {
      viewTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setViewItem(row);
    },
    edit: (row) => openEdit(row),
    delete: (row) => setDeleteTarget(row),
  };

  return (
    <Container className="py-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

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
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="Search by name, email, or subject..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none sm:w-72"
              aria-label="Search enquiries"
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
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="No enquiries found"
        emptySubtitle="No business enquiries have been received yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={rowActions}
        rowActionLabels={{
          view: 'View enquiry',
          edit: 'Update status',
          delete: 'Delete enquiry',
        }}
      />

      {viewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enquiry details"
        >
          <style>{`
            @keyframes enquiryModalFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes enquiryModalScaleIn { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
            @media (prefers-reduced-motion: reduce) {
              .enquiry-modal-backdrop, .enquiry-modal-panel { animation: none !important; }
            }
          `}</style>
          <button
            type="button"
            className="enquiry-modal-backdrop absolute inset-0"
            aria-label="Close enquiry details"
            onClick={closeView}
            style={{ backgroundColor: 'rgba(0,0,0,0.45)', animation: 'enquiryModalFadeIn 200ms ease-out' }}
          />
          <div
            ref={viewDialogRef}
            tabIndex={-1}
            className="enquiry-modal-panel relative z-10 flex w-full flex-col bg-white outline-none"
            style={{
              width: '640px',
              maxWidth: '92vw',
              maxHeight: '85vh',
              borderRadius: '16px',
              boxShadow: '0 20px 45px rgba(0,0,0,0.18)',
              animation: 'enquiryModalScaleIn 200ms ease-out',
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-charcoal-200 px-6 py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-500">Enquiry Details</p>
                <h3 className="mt-1 text-xl font-semibold text-charcoal-950 break-words">
                  {viewItem.fullName?.trim() || viewItem.companyName?.trim() || 'Not provided'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeView}
                className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-100 hover:text-charcoal-900"
                aria-label="Close enquiry details"
                title="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5">
              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Customer Name</dt>
                  <dd className="mt-1 text-charcoal-900 break-words">
                    {viewItem.fullName?.trim() || viewItem.companyName?.trim() || <span className="text-charcoal-400">Not provided</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Email</dt>
                  <dd className="mt-1 text-charcoal-900 break-words">{viewItem.email || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Phone</dt>
                  <dd className="mt-1 text-charcoal-900">{viewItem.phone?.trim() || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Subject</dt>
                  <dd className="mt-1 text-charcoal-900 break-words">{viewItem.subject || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Status</dt>
                  <dd className="mt-2">
                    <Badge variant={STATUS_VARIANTS[normalizeStatus(viewItem.status)] || 'neutral'}>
                      {STATUS_LABELS[normalizeStatus(viewItem.status)] || 'New'}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Received</dt>
                  <dd className="mt-1 text-charcoal-900">{formatDateTime(viewItem.createdAt)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Message</dt>
                  <dd className="mt-2 max-h-64 overflow-y-auto rounded-md border border-charcoal-200 bg-charcoal-50 p-3 whitespace-pre-wrap break-words text-charcoal-800">
                    {viewItem.requirement?.trim() || 'No message provided.'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center justify-end border-t border-charcoal-200 px-6 py-4">
              <Button variant="primary" size="sm" onClick={closeView}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(editItem)}
        onClose={closeEdit}
        title="Update enquiry"
        loading={editLoading}
        className="!max-w-[min(480px,92vw)]"
      >
        {editError && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            {editError}
          </div>
        )}
        <form onSubmit={handleUpdateEnquiry} className="space-y-4">
          <div>
            <label htmlFor="enquiry-status" className="mb-1 block text-xs font-medium text-charcoal-600">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              id="enquiry-status"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              disabled={editLoading}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" type="button" onClick={closeEdit} disabled={editLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              loading={editLoading}
              disabled={editLoading || normalizeStatus(editStatus) === normalizeStatus(editItem?.status)}
            >
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {formMode === 'create' && (
        <Modal
          isOpen={formMode === 'create'}
          onClose={closeForm}
          title="Create Enquiry"
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 gap-4 space-y-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="John Doe"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="ABC Manufacturing"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 234 567 8900"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Interest
              </label>
              <input
                type="text"
                value={formData.interest}
                onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                placeholder="PLC Automation"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Inquiry about CNC services"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-charcoal-600">
                Requirement <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.requirement}
                onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                placeholder="Describe the requirement in detail..."
                className="w-full resize-y rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 md:col-span-2">
              <Button variant="ghost" size="sm" type="button" onClick={closeForm} disabled={formLoading}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" loading={formLoading} disabled={formLoading}>
                Create Enquiry
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget?._id)}
        title="Delete Enquiry"
        message="Delete this enquiry? This cannot be undone."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default Enquiries;
