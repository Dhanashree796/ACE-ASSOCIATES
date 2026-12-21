import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Download, Eye, Edit2 } from 'lucide-react';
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
  fetchCareerApplications,
  getCareerApplication,
  updateApplicationStatus,
  addApplicationNote,
  createApplication,
  deleteCareerApplication,
} from '../../services/adminApi';

const STATUS_VARIANTS = {
  new: 'neutral',
  reviewing: 'navy',
  shortlisted: 'warning',
  rejected: 'danger',
  hired: 'success',
};

const COLUMNS = [
  { key: 'name', label: 'Applicant' },
  { key: 'email', label: 'Email' },
  { key: 'position', label: 'Position' },
  {
    key: 'status',
    label: 'Status',
    render: (row) => (
      <Badge variant={STATUS_VARIANTS[row.status] || 'neutral'}>
        {row.status || 'New'}
      </Badge>
    ),
  },
  { key: 'createdAt', label: 'Applied' },
];

export function CareersApplications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewId, setViewId] = useState(null);
  const [application, setApplication] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [formMode, setFormMode] = useState(null); // 'create' | null
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState({
    applicantName: '',
    email: '',
    phone: '',
    position: '',
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);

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

  const handleView = async (id) => {
    setViewId(id);
    setApplication(null);
    setViewLoading(true);
    try {
      const response = await getCareerApplication(id);
      setApplication(response.data.application);
    } catch (err) {
      setError(err.message || 'Failed to load application');
    } finally {
      setViewLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await deleteCareerApplication(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete application');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateApplicationStatus(id, status);
      fetchData();
      if (viewId === id) {
        const response = await getCareerApplication(id);
        setApplication(response.data.application);
      }
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const handleDownloadResume = () => {
    if (!application?.resumePath) return;
    window.location.href = `/api/v1/careers/${application._id}/resume`;
  };

  const openCreate = () => {
    setFormMode('create');
    setFormData({
      applicantName: '',
      email: '',
      phone: '',
      position: '',
      coverLetter: '',
    });
    setResumeFile(null);
    setResumePreview(null);
    setFormError(null);
  };

  const closeForm = () => {
    setFormMode(null);
    setFormData({
      applicantName: '',
      email: '',
      phone: '',
      position: '',
      coverLetter: '',
    });
    setResumeFile(null);
    setResumePreview(null);
    setFormError(null);
  };

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0] || null;
    setResumeFile(file);
    if (file) {
      setResumePreview(URL.createObjectURL(file));
    } else {
      setResumePreview(null);
    }
    event.target.value = '';
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formDataObj = new FormData();
    formDataObj.append('applicantName', formData.applicantName);
    formDataObj.append('email', formData.email);
    formDataObj.append('phone', formData.phone);
    formDataObj.append('position', formData.position);
    formDataObj.append('coverLetter', formData.coverLetter);

    if (resumeFile) {
      formDataObj.append('resume', resumeFile);
    }

    setFormLoading(true);
    try {
      await createApplication(formDataObj);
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
        setFormError('Failed to create application. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <Container className="py-6">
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
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              placeholder="Search by name, email, or position..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-72 rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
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
        columns={COLUMNS}
        data={data}
        loading={loading}
        emptyTitle="No career applications found"
        emptySubtitle="No job applications have been submitted yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={{
          view: (row) => handleView(row._id),
          edit: (row) => handleView(row._id),
          delete: (row) => setDeleteId(row._id),
        }}
      />

      {viewId && (
        <Card padding="lg" className="mt-8 max-w-2xl">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-charcoal-950">
              Application Details
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewId(null)}
            >
              Close
            </Button>
          </div>

          {viewLoading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <span className="animate-spin h-6 w-6 border-2 border-brand-600 border-t-transparent rounded-full" aria-hidden="true"></span>
            </div>
          ) : application ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Applicant Name
                  </label>
                  <p className="text-charcoal-900">{application.name || '—'}</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Email
                  </label>
                  <p className="text-charcoal-900">{application.email || '—'}</p>
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Position
                  </label>
                  <p className="text-charcoal-900">{application.position || '—'}</p>
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Phone
                  </label>
                  <p className="text-charcoal-900">{application.phone || '—'}</p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Cover Letter
                </label>
                <p className="text-charcoal-700 whitespace-pre-wrap">
                  {application.coverLetter || '—'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-charcoal-200">
                <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                  Resume
                </h3>
                {application.resumePath ? (
                  <div className="flex items-center gap-3">
                    <Download className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={handleDownloadResume}
                      className="text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
                    >
                      Download Resume
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-charcoal-500">No resume attached.</p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-charcoal-200">
                <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                  Update Status
                </h3>
                <div className="flex flex-wrap gap-3">
                  {['new', 'reviewing', 'shortlisted', 'rejected', 'hired'].map(
                    (status) => (
                      <Button
                        key={status}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusChange(application._id, status)}
                        disabled={application.status === status}
                        className={`${
                          application.status === status
                            ? 'bg-brand-600 text-white border-brand-600'
                            : ''
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Button>
                    )
                  )}
                </div>
              </div>
            </>
          ) : (
            <Card padding="lg" className="mt-10 text-center">
              <p className="text-charcoal-500">No application selected.</p>
            </Card>
          )}
        </Card>
      )}

      {formMode !== null && (
        <Modal
          isOpen={formMode !== null}
          onClose={closeForm}
          title="Add New Application"
          loading={formLoading}
        >
          {formError && (
            <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleCreateSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Applicant Name <span className="text-brand-600" aria-hidden="true">*</span>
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
                  Email <span className="text-brand-600" aria-hidden="true">*</span>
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
                  Phone <span className="text-brand-600" aria-hidden="true">*</span>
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
                  Position <span className="text-brand-600" aria-hidden="true">*</span>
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
                  Cover Letter
                </label>
                <textarea
                  name="coverLetter"
                  value={formData.coverLetter}
                  onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                  rows={4}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-charcoal-900">
                Resume <span className="text-brand-600" aria-hidden="true">*</span>
              </label>
              <div className="flex items-start gap-3">
                {resumePreview && (
                  <div className="relative">
                    <img
                      src={resumePreview}
                      alt="Resume preview"
                      className="h-24 w-32 object-contain rounded-lg border border-charcoal-300 bg-white p-2"
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  required
                  className="block w-full text-sm text-charcoal-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                />
              </div>
              {resumeFile && (
                <p className="text-xs text-charcoal-500">
                  {resumeFile.name} ({Math.round(resumeFile.size / 1024)} KB)
                </p>
              )}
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
                Create Application
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Application"
        message="This job application record will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default CareersApplications;
