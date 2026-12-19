import { useCallback, useEffect, useState } from 'react';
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
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '../../services/adminApi';

export function AdminSettings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAdminProfile();
      setProfile(response.data.profile || null);
    } catch (err) {
      setError(err.message || 'Failed to load admin profile');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const formData = new FormData(e.target);
      const updates = Object.fromEntries(formData.entries());
      await updateAdminProfile(updates);
      setSaveMessage('Admin profile updated successfully.');
      await fetchProfile();
    } catch (err) {
      setSaveMessage(err.message || 'Failed to update admin profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordMessage(null);
    try {
      const formData = new FormData(e.target);
      await changeAdminPassword({
        currentPassword: formData.get('currentPassword'),
        newPassword: formData.get('newPassword'),
      });
      setPasswordMessage('Password changed successfully.');
      e.target.reset();
    } catch (err) {
      setPasswordMessage(err.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-6">
        <PageHero
          eyebrow="Admin Settings"
          title="Admin Settings"
          subtitle="Configure administrative settings for the ACE ASSOCIATES portal."
          breadcrumbLabel="Admin Settings"
        />
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center justify-center gap-3 text-charcoal-600">
            <span className="animate-spin h-6 w-6 border-2 border-brand-600 border-t-transparent rounded-full" aria-hidden="true"></span>
            <span className="text-sm font-medium">Loading settings...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Admin Settings"
        title="Admin Settings"
        subtitle="Configure administrative settings for the ACE ASSOCIATES portal."
        breadcrumbLabel="Admin Settings"
      />

      {error && (
        <Card padding="md" className="mt-4 border-red-200 bg-red-50 text-red-900">
          <p className="text-sm">{error}</p>
        </Card>
      )}

      <Card padding="lg" className="mt-4 max-w-2xl">
        <PageHeader
          title="Admin Profile"
          subtitle="Update your admin account name and email address."
        />

        <form onSubmit={handleProfileSave} className="mt-6 space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-charcoal-900">
                Name
              </label>
              <input
                name="name"
                defaultValue={profile?.name || ''}
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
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

          <Button type="submit" variant="primary" loading={saving}>
            Save Profile
          </Button>
        </form>
      </Card>

      <Card padding="lg" className="mt-6 max-w-2xl">
        <PageHeader
          title="Change Password"
          subtitle="Securely update your admin account password."
        />

        <form onSubmit={handlePasswordChange} className="mt-6 space-y-5" noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              Current Password <span className="text-brand-600" aria-hidden="true">*</span>
            </label>
            <input
              name="currentPassword"
              type="password"
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-charcoal-900">
              New Password <span className="text-brand-600" aria-hidden="true">*</span>
            </label>
            <input
              name="newPassword"
              type="password"
              className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
              required
              minLength={8}
            />
          </div>

          <p className="text-xs text-charcoal-500">
            New password must be at least 8 characters.
          </p>

          {passwordMessage && (
            <div
              className={`rounded-lg border p-4 text-sm ${
                passwordMessage.startsWith('Failed')
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {passwordMessage}
            </div>
          )}

          <Button type="submit" variant="primary" loading={passwordLoading}>
            Change Password
          </Button>
        </form>
      </Card>
    </Container>
  );
}

export default AdminSettings;
