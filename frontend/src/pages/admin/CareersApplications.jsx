import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eye, Plus, X } from 'lucide-react';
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
  fetchCareerApplications,
  getCareerApplication,
  updateApplicationStatus,
  createApplication,
  deleteCareerApplication,
} from '../../services/adminApi';
import api from '../../services/api';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'hired', label: 'Hired' },
];

const STATUS_LABELS = {
  new: 'New',
  reviewing: 'Reviewing',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  hired: 'Hired',
};

const STATUS_VARIANTS = {
  new: 'orange',
  reviewing: 'navy',
  shortlisted: 'purple',
  hired: 'success',
  rejected: 'danger',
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

const INITIAL_FORM = {
  applicantName: '',
  email: '',
  phone: '',
  position: '',
};

export function CareersApplications() {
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
  const [viewLoading, setViewLoading] = useState(false);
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
  const [resumeFile, setResumeFile] = useState(null);

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchCareerApplications({
        page,
        pageSize,
        search,
      });
      setData(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load career applications');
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
    setViewLoading(false);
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
      await deleteCareerApplication(id);
      setDeleteTarget(null);
      setData((prev) => prev.filter((item) => item._id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (viewItem?._id === id) setViewItem(null);
      if (editItem?._id === id) setEditItem(null);
      showToast('Application deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete application', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openView = async (row) => {
    viewTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setViewItem(row);
    setViewLoading(true);
    try {
      const response = await getCareerApplication(row._id);
      const application = response.data?.application || row;
      setViewItem(application);
    } catch (err) {
      showToast(err.message || 'Failed to load application details', 'error');
    } finally {
      setViewLoading(false);
    }
  };

  const openEdit = (row) => {
    setEditItem(row);
    setEditStatus(row.status || 'new');
    setEditError(null);
  };

  const closeEdit = () => {
    if (editLoading) return;
    setEditItem(null);
    setEditStatus('new');
    setEditError(null);
  };

  const handleUpdateStatus = async (event) => {
    event.preventDefault();
    if (!editItem) return;
    setEditLoading(true);
    setEditError(null);
    try {
      const response = await updateApplicationStatus(editItem._id, editStatus);
      const updated = response?.data?.application || { ...editItem, status: editStatus };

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

  const handleDownloadResume = async (application) => {
    if (!application?._id || !application?.resumePath) return;
    try {
      const response = await api.get(`/careers/${application._id}/resume`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = application.resumeOriginalName || 'resume';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err.message || 'Failed to download resume', 'error');
    }
  };

  const openCreate = () => {
    setFormMode('create');
    setFormData(INITIAL_FORM);
    setResumeFile(null);
    setFormError(null);
  };

  const closeForm = () => {
    setFormMode(null);
    setFormData(INITIAL_FORM);
    setResumeFile(null);
    setFormError(null);
  };

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0] || null;
    setResumeFile(file);
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!resumeFile) {
      setFormError('Resume file is required.');
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append('applicantName', formData.applicantName.trim());
    formDataObj.append('email', formData.email.trim());
    formDataObj.append('phone', formData.phone.trim());
    formDataObj.append('position', formData.position.trim());
    formDataObj.append('resume', resumeFile);

    setFormLoading(true);
    try {
      const response = await createApplication(formDataObj);
      const created = response?.data?.application;
      closeForm();
      setSearch('');
      if (page === 1) {
        if (created) {
          setData((prev) => [created, ...prev.filter((item) => item._id !== created._id)]);
          setTotal((prev) => prev + 1);
        }
        await fetchData();
      } else {
        setPage(1);
      }
      showToast('Application created');
    } catch (err) {
      const data = err.response?.data;
      let message = 'Failed to create application. Please try again.';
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
      key: 'applicantName',
      label: 'Applicant',
      render: (row) => {
        const name = row.applicantName?.trim();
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
    { key: 'position', label: 'Position' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const status = row.status || 'new';
        return (
          <Badge variant={STATUS_VARIANTS[status] || 'neutral'}>
            {STATUS_LABELS[status] || 'New'}
          </Badge>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Applied',
      render: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span>,
    },
  ];

  const rowActions = {
    view: (row) => openView(row),
    edit: (row) => openEdit(row),
    delete: (row) => setDeleteTarget(row),
  };

  return (
    <Container className="py-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <PageHero
        eyebrow="Careers Management"
        title="Career Applications"
        subtitle="Job applications submitted through the careers page."
        breadcrumbLabel="Careers & Applications"
      />

      <PageHeader
        title="All Applications"
        subtitle="View, filter, and manage job applications."
        actions={
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="Search by name, email, or position..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors focus:border-brand-600 focus:outline-none sm:w-72"
              aria-label="Search applications"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Application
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
        emptyTitle="No career applications found"
        emptySubtitle="No job applications have been submitted yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={rowActions}
        rowActionLabels={{
          view: 'View application',
          edit: 'Update status',
          delete: 'Delete application',
        }}
        rowActionIcons={{ view: Eye }}
      />

      {viewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Application details"
        >
          <style>{`
            @keyframes appModalFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes appModalScaleIn { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
            @media (prefers-reduced-motion: reduce) {
              .app-modal-backdrop, .app-modal-panel { animation: none !important; }
            }
          `}</style>
          <button
            type="button"
            className="app-modal-backdrop absolute inset-0"
            aria-label="Close application details"
            onClick={closeView}
            style={{ backgroundColor: 'rgba(0,0,0,0.45)', animation: 'appModalFadeIn 200ms ease-out' }}
          />
          <div
            ref={viewDialogRef}
            tabIndex={-1}
            className="app-modal-panel relative z-10 flex w-full flex-col bg-white outline-none"
            style={{
              width: '680px',
              maxWidth: '92vw',
              maxHeight: '85vh',
              borderRadius: '16px',
              boxShadow: '0 20px 45px rgba(0,0,0,0.18)',
              animation: 'appModalScaleIn 200ms ease-out',
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-charcoal-200 px-6 py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-500">Application Details</p>
                <h3 className="mt-1 text-xl font-semibold text-charcoal-950 break-words">
                  {viewItem.applicantName?.trim() || 'Not provided'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeView}
                className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-100 hover:text-charcoal-900"
                aria-label="Close application details"
                title="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5">
              {viewLoading ? (
                <div className="flex min-h-[160px] items-center justify-center">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" aria-hidden="true"></span>
                </div>
              ) : (
                <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Applicant Name</dt>
                    <dd className="mt-1 text-charcoal-900 break-words">
                      {viewItem.applicantName?.trim() || <span className="text-charcoal-400">Not provided</span>}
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
                    <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Position</dt>
                    <dd className="mt-1 text-charcoal-900 break-words">{viewItem.position || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Status</dt>
                    <dd className="mt-2">
                      <Badge variant={STATUS_VARIANTS[viewItem.status || 'new'] || 'neutral'}>
                        {STATUS_LABELS[viewItem.status || 'new'] || 'New'}
                      </Badge>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Applied</dt>
                    <dd className="mt-1 text-charcoal-900">{formatDateTime(viewItem.createdAt)}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Resume</dt>
                    <dd className="mt-2">
                      {viewItem.resumePath ? (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDownloadResume(viewItem)}
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Download Resume
                        </Button>
                      ) : (
                        <p className="text-sm text-charcoal-400">No resume uploaded</p>
                      )}
                    </dd>
                  </div>
                </dl>
              )}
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
        title="Update application status"
        loading={editLoading}
        className="!max-w-[min(480px,92vw)]"
      >
        {editError && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            {editError}
          </div>
        )}
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label htmlFor="application-status" className="mb-1 block text-xs font-medium text-charcoal-600">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              id="application-status"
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
              disabled={editLoading || editStatus === (editItem?.status || 'new')}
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
          title="Add Application"
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Applicant Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="applicantName"
                  value={formData.applicantName}
                  onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Position <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-semibold text-charcoal-900">
                  Resume <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="block w-full text-sm text-charcoal-700 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
                />
                {resumeFile && (
                  <p className="text-xs text-charcoal-500">
                    {resumeFile.name} ({Math.round(resumeFile.size / 1024)} KB)
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={closeForm} disabled={formLoading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={formLoading} disabled={formLoading}>
                Create Application
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget?._id)}
        title="Delete Application"
        message="Delete this application? This cannot be undone."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default CareersApplications;
