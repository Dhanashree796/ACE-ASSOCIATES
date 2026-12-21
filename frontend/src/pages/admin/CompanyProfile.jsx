import { useCallback, useEffect, useState } from 'react';
import { Edit2, FileText, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  Modal,
  PageHero,
  SectionHeading,
} from '../../components/common';
import { PageHeader } from '../../components/admin';
import {
  fetchCompanyProfile,
  updateCompanyProfile,
  uploadCompanyProfilePdf,
  downloadCompanyProfilePdf,
} from '../../services/adminApi';

export function CompanyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfToDelete, setPdfToDelete] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [formError, setFormError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchCompanyProfile();
      setProfile(response.data?.profile || null);
    } catch (err) {
      setError(err.message || 'Failed to load company profile');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const openEdit = () => {
    if (!profile) return;
    setFormData({
      name: profile.name || '',
      tagline: profile.tagline || '',
      established: profile.established || '',
      proprietor: profile.proprietor || '',
      address: profile.address || '',
      email: profile.email || '',
      phones: profile.phones ? profile.phones.join(', ') : '',
      overview: profile.overview || '',
      history: profile.history || '',
      mission: profile.mission || '',
      vision: profile.vision || '',
      values: profile.values ? profile.values.join('\n') : '',
      servicesOverview: profile.servicesOverview || '',
    });
    setFormError(null);
    setIsEditOpen(true);
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    setFormData({});
    setFormError(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setFormError(null);
    try {
      const formDataObj = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formDataObj.append(key, value);
        }
      });
      if (pdfToDelete) {
        formDataObj.append('pdfToDelete', 'true');
      }
      await updateCompanyProfile(formDataObj);
      setSaveMessage('Company profile updated successfully.');
      await fetchProfile();
      closeEdit();
    } catch (err) {
      setFormError(err.message || 'Failed to update company profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setSaveMessage('Only PDF files are allowed.');
      return;
    }
    setUploadingPdf(true);
    try {
      const formDataObj = new FormData();
      formDataObj.append('profilePdf', file);
      await uploadCompanyProfilePdf(formDataObj);
      setSaveMessage('Company profile PDF uploaded successfully.');
      await fetchProfile();
    } catch (err) {
      setSaveMessage(err.message || 'Failed to upload PDF');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleDeletePdf = async () => {
    setUploadingPdf(true);
    try {
      await updateCompanyProfile({ pdfToDelete: true });
      setSaveMessage('Company profile PDF removed.');
      setPdfToDelete(false);
      await fetchProfile();
    } catch (err) {
      setSaveMessage(err.message || 'Failed to remove PDF');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!profile?.profilePdf) return;
    window.location.href = `${profile.profilePdf.url}`;
  };

  if (loading) {
    return (
      <Container className="py-6">
        <PageHero
          eyebrow="Company Profile"
          title="Company Profile"
          subtitle="Manage company information displayed on the public website."
          breadcrumbLabel="Company Profile"
        />
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center justify-center gap-3 text-charcoal-600">
            <span className="animate-spin h-6 w-6 border-2 border-brand-600 border-t-transparent rounded-full" aria-hidden="true"></span>
            <span className="text-sm font-medium">Loading company profile...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Company Profile"
        title="Company Profile"
        subtitle="Manage company information displayed on the public website."
        breadcrumbLabel="Company Profile"
      />

      {error && (
        <Card padding="md" className="mt-4 border-red-200 bg-red-50 text-red-900">
          <p className="text-sm">{error}</p>
        </Card>
      )}

      {!profile ? (
        <Card padding="md" className="mt-4 border-charcoal-200 bg-charcoal-50 text-charcoal-900">
          <p className="text-sm">No company profile found.</p>
        </Card>
      ) : (
        <>
          <div className="mt-4 flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <PageHeader
                title="Company Details"
                subtitle="View and manage company information displayed on the public website."
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={openEdit}
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Profile
              </Button>
            </div>
          </div>

          <Card padding="lg" className="mt-4 max-w-2xl">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Company Name
                </label>
                <p className="text-base text-charcoal-900">{profile.name || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Tagline
                </label>
                <p className="text-base text-charcoal-900">{profile.tagline || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Established
                </label>
                <p className="text-base text-charcoal-900">{profile.established || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Proprietor
                </label>
                <p className="text-base text-charcoal-900">{profile.proprietor || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Address
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.address || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Email
                </label>
                <p className="text-base text-charcoal-900">{profile.email || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Phone
                </label>
                <p className="text-base text-charcoal-900">
                  {profile.phones ? profile.phones.join(', ') : '—'}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Overview
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.overview || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  History
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.history || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Mission
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.mission || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Vision
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.vision || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Values
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">
                  {profile.values ? profile.values.join('\n') : '—'}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Services Overview
                </label>
                <p className="text-base text-charcoal-900 whitespace-pre-wrap">{profile.servicesOverview || '—'}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-charcoal-200 mt-6">
              <h3 className="text-xs font-medium text-charcoal-500 uppercase tracking-wider mb-3">
                Company Profile PDF
              </h3>
              {profile.profilePdf ? (
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-charcoal-900">
                      {profile.profilePdf.originalName || 'company-profile.pdf'}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      Click to download
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex items-center gap-2 text-xs text-brand-600 hover:text-brand-700 hover:underline"
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfToDelete(true)}
                    disabled={uploadingPdf}
                    className="flex items-center gap-2 text-xs text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-xs text-charcoal-500 mb-3">
                  No PDF uploaded yet.
                </p>
              )}
              <input
                type="file"
                accept=".pdf"
                onChange={handlePdfUpload}
                disabled={uploadingPdf}
                className="block w-full text-sm text-charcoal-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer disabled:opacity-50"
              />
              {pdfToDelete && (
                <div className="mt-2 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
                  PDF will be removed on save.
                </div>
              )}
            </div>

            {saveMessage && (
              <div
                className={`rounded-lg border p-4 text-sm mt-4 ${
                  saveMessage.startsWith('Failed')
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                {saveMessage}
              </div>
            )}
          </Card>

          {isEditOpen && (
            <Modal
              isOpen={isEditOpen}
              onClose={closeEdit}
              title="Edit Company Profile"
              loading={saving}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold text-charcoal-950">Edit Company Profile</h2>
                <Button variant="ghost" size="sm" onClick={closeEdit}>
                  Cancel
                </Button>
              </div>

              {formError && (
                <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Tagline
                  </label>
                  <input
                    type="text"
                    name="tagline"
                    value={formData.tagline || ''}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Established
                  </label>
                  <input
                    type="text"
                    name="established"
                    value={formData.established || ''}
                    onChange={(e) => setFormData({ ...formData, established: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Proprietor
                  </label>
                  <input
                    type="text"
                    name="proprietor"
                    value={formData.proprietor || ''}
                    onChange={(e) => setFormData({ ...formData, proprietor: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Phone (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="phones"
                    value={formData.phones || ''}
                    onChange={(e) => setFormData({ ...formData, phones: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Overview
                  </label>
                  <textarea
                    name="overview"
                    value={formData.overview || ''}
                    onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    History
                  </label>
                  <textarea
                    name="history"
                    value={formData.history || ''}
                    onChange={(e) => setFormData({ ...formData, history: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Mission
                  </label>
                  <textarea
                    name="mission"
                    value={formData.mission || ''}
                    onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Vision
                  </label>
                  <textarea
                    name="vision"
                    value={formData.vision || ''}
                    onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Values (one per line)
                  </label>
                  <textarea
                    name="values"
                    value={formData.values || ''}
                    onChange={(e) => setFormData({ ...formData, values: e.target.value })}
                    rows={4}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Services Overview
                  </label>
                  <textarea
                    name="servicesOverview"
                    value={formData.servicesOverview || ''}
                    onChange={(e) => setFormData({ ...formData, servicesOverview: e.target.value })}
                    rows={3}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none resize-y"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-3 pt-6">
                  <Button type="button" variant="outline" onClick={closeEdit} disabled={saving}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" loading={saving}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </Modal>
          )}
        </>
      )}
    </Container>
  );
}

export default CompanyProfile;
