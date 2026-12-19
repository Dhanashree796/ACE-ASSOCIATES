import { useCallback, useEffect, useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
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

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchCompanyProfile();
      setProfile(response.data || null);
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const formData = new FormData(e.target);
      const updates = Object.fromEntries(formData.entries());
      if (pdfToDelete) {
        updates.pdfToDelete = true;
      }
      await updateCompanyProfile(updates);
      setSaveMessage('Company profile updated successfully.');
      await fetchProfile();
      setPdfToDelete(false);
    } catch (err) {
      setSaveMessage(err.message || 'Failed to update company profile');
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
      const formData = new FormData();
      formData.append('profilePdf', file);
      await uploadCompanyProfilePdf(formData);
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

      <Card padding="lg" className="mt-4">
        <PageHeader
          title="Edit Company Details"
          subtitle="Update the company name, address, contact details, and other public information."
        />

        <form onSubmit={handleSave} className="mt-6 max-w-2xl space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-charcoal-900">
                Company Name
              </label>
              <input
                name="name"
                defaultValue={profile?.name || ''}
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-charcoal-900">
                Tagline
              </label>
              <input
                name="tagline"
                defaultValue={profile?.tagline || ''}
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Established
            </label>
            <input
              name="established"
              defaultValue={profile?.established || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Proprietor
            </label>
            <input
              name="proprietor"
              defaultValue={profile?.proprietor || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Address
            </label>
            <textarea
              name="address"
              rows={3}
              defaultValue={profile?.address || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-charcoal-900">
                Email
              </label>
              <input
                name="email"
                type="email"
                defaultValue={profile?.email || ''}
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-charcoal-900">
                Phone (comma-separated)
              </label>
              <input
                name="phones"
                defaultValue={profile?.phones ? profile.phones.join(', ') : ''}
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Overview
            </label>
            <textarea
              name="overview"
              rows={4}
              defaultValue={profile?.overview || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              History
            </label>
            <textarea
              name="history"
              rows={4}
              defaultValue={profile?.history || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Mission
            </label>
            <textarea
              name="mission"
              rows={3}
              defaultValue={profile?.mission || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Vision
            </label>
            <textarea
              name="vision"
              rows={3}
              defaultValue={profile?.vision || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Values (one per line)
            </label>
            <textarea
              name="values"
              rows={4}
              defaultValue={profile?.values ? profile.values.join('\n') : ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Services Overview
            </label>
            <textarea
              name="servicesOverview"
              rows={4}
              defaultValue={profile?.servicesOverview || ''}
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
            />
          </div>

          {/* PDF Upload Section */}
          <div className="pt-6 border-t border-charcoal-200">
            <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
              Company Profile PDF
            </h3>
            {profile?.profilePdf ? (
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
              className={`rounded-lg border p-4 text-sm ${
                saveMessage.startsWith('Failed')
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {saveMessage}
            </div>
          )}

          <Button type="submit" variant="primary" loading={saving || uploadingPdf}>
            Save Changes
          </Button>
        </form>
      </Card>
    </Container>
  );
}

export default CompanyProfile;
