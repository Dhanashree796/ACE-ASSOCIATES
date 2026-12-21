import { useCallback, useEffect, useState } from 'react';
import { Edit2, Key } from 'lucide-react';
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
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '../../services/adminApi';

export function AdminSettings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveMessage, setProfileSaveMessage] = useState(null);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [profileFormData, setProfileFormData] = useState({});
  const [profileFormError, setProfileFormError] = useState(null);

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordFormData, setPasswordFormData] = useState({});
  const [passwordFormError, setPasswordFormError] = useState(null);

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

  const openProfileEdit = () => {
    if (!profile) return;
    setProfileFormData({
      name: profile.name || '',
      email: profile.email || '',
    });
    setProfileFormError(null);
    setIsProfileEditOpen(true);
  };

  const closeProfileEdit = () => {
    setIsProfileEditOpen(false);
    setProfileFormData({});
    setProfileFormError(null);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSaveMessage(null);
    setProfileFormError(null);
    try {
      const formData = new FormData(e.target);
      const updates = Object.fromEntries(formData.entries());
      await updateAdminProfile(updates);
      setProfileSaveMessage('Admin profile updated successfully.');
      await fetchProfile();
      closeProfileEdit();
    } catch (err) {
      setProfileFormError(err.message || 'Failed to update admin profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordFormData({});
    setPasswordFormError(null);
    setPasswordMessage(null);
    setIsPasswordModalOpen(true);
  };

  const closePasswordModal = () => {
    setIsPasswordModalOpen(false);
    setPasswordFormData({});
    setPasswordFormError(null);
    setPasswordMessage(null);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordMessage(null);
    setPasswordFormError(null);
    try {
      const formData = new FormData(e.target);
      await changeAdminPassword({
        currentPassword: formData.get('currentPassword'),
        newPassword: formData.get('newPassword'),
      });
      setPasswordMessage('Password changed successfully.');
      e.target.reset();
    } catch (err) {
      setPasswordFormError(err.message || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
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

      {!profile ? (
        <Card padding="md" className="mt-4 border-charcoal-200 bg-charcoal-50 text-charcoal-900">
          <p className="text-sm">No admin profile found.</p>
        </Card>
      ) : (
        <>
          <div className="mt-4 flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <PageHeader
                title="Admin Settings"
                subtitle="Configure administrative settings for the ACE ASSOCIATES portal."
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={openProfileEdit}
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Profile
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openPasswordModal}
              >
                <Key className="h-3.5 w-3.5" aria-hidden="true" />
                Change Password
              </Button>
            </div>
          </div>

          <Card padding="lg" className="mt-4 max-w-2xl">
            <PageHeader
              title="Admin Profile"
              subtitle="View your admin account name and email address."
            />
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Name
                </label>
                <p className="text-base text-charcoal-900">{profile.name || '—'}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">
                  Email
                </label>
                <p className="text-base text-charcoal-900">{profile.email || '—'}</p>
              </div>
            </div>

            {profileSaveMessage && (
              <div
                className={`rounded-lg border p-4 text-sm mt-4 ${
                  profileSaveMessage.startsWith('Failed')
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                {profileSaveMessage}
              </div>
            )}
          </Card>

          {isProfileEditOpen && (
            <Modal
              isOpen={isProfileEditOpen}
              onClose={closeProfileEdit}
              title="Edit Admin Profile"
              loading={profileSaving}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold text-charcoal-950">Edit Admin Profile</h2>
                <Button variant="ghost" size="sm" onClick={closeProfileEdit}>
                  Cancel
                </Button>
              </div>

              {profileFormError && (
                <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
                  {profileFormError}
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="name"
                    value={profileFormData.name || ''}
                    onChange={(e) => setProfileFormData({ ...profileFormData, name: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={profileFormData.email || ''}
                    onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                    required
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-3 pt-6">
                  <Button type="button" variant="outline" onClick={closeProfileEdit} disabled={profileSaving}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" loading={profileSaving}>
                    Save Profile
                  </Button>
                </div>
              </form>
            </Modal>
          )}

          <Card padding="lg" className="mt-6 max-w-2xl">
            <PageHeader
              title="Change Password"
              subtitle="Securely update your admin account password."
            />

            <div className="mt-6 space-y-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-charcoal-900">
                  Current Password <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <input
                  name="currentPassword"
                  type="password"
                  value={passwordFormData.currentPassword || ''}
                  onChange={(e) => setPasswordFormData({ ...passwordFormData, currentPassword: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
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
                  value={passwordFormData.newPassword || ''}
                  onChange={(e) => setPasswordFormData({ ...passwordFormData, newPassword: e.target.value })}
                  className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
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

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPasswordFormData({})}
                  disabled={passwordSaving}
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={openPasswordModal}
                  disabled={passwordSaving}
                >
                  Change Password
                </Button>
              </div>
            </div>
          </Card>

          {isPasswordModalOpen && (
            <Modal
              isOpen={isPasswordModalOpen}
              onClose={closePasswordModal}
              title="Change Password"
              loading={passwordSaving}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold text-charcoal-950">Change Password</h2>
                <Button variant="ghost" size="sm" onClick={closePasswordModal}>
                  Cancel
                </Button>
              </div>

              {passwordFormError && (
                <div className="mb-4 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-sm">
                  {passwordFormError}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="currentPassword"
                    type="password"
                    value={passwordFormData.currentPassword || ''}
                    onChange={(e) => setPasswordFormData({ ...passwordFormData, currentPassword: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-charcoal-900">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="newPassword"
                    type="password"
                    value={passwordFormData.newPassword || ''}
                    onChange={(e) => setPasswordFormData({ ...passwordFormData, newPassword: e.target.value })}
                    className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none"
                    required
                    minLength={8}
                  />
                </div>

                <p className="text-xs text-charcoal-500">
                  New password must be at least 8 characters.
                </p>

                {passwordMessage && !passwordSaving && (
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

                <div className="flex justify-end gap-3 pt-6">
                  <Button type="button" variant="outline" onClick={closePasswordModal} disabled={passwordSaving}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" loading={passwordSaving}>
                    Change Password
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

export default AdminSettings;
