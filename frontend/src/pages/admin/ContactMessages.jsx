import { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  Modal,
  PageHero,
  SectionHeading,
} from '../../components/common';
import { DataTable, EmptyState, PageHeader, ConfirmDialog } from '../../components/admin';
import {
  fetchContactMessages,
  getContactMessage,
  createContactMessage,
  deleteContactMessage,
  markContactRead,
  addContactNote,
} from '../../services/adminApi';

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'subject', label: 'Subject' },
  {
    key: 'isRead',
    label: 'Read',
    render: (row) => (
      <Badge variant={row.isRead ? 'success' : 'neutral'}>
        {row.isRead ? 'Read' : 'Unread'}
      </Badge>
    ),
  },
  { key: 'createdAt', label: 'Received' },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

export function ContactMessages() {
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

  const [formMode, setFormMode] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchContactMessages({
        page,
        pageSize,
        search,
      });
      setData(response.data?.data || []);
      setTotal(response.data?.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load contact messages');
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
      await deleteContactMessage(id);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete message');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markContactRead(id);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to mark as read');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !noteId) return;
    setNoteLoading(true);
    try {
      await addContactNote(noteId, noteText.trim());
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
    formDataObj.append('name', formData.name);
    formDataObj.append('email', formData.email);
    formDataObj.append('phone', formData.phone);
    formDataObj.append('subject', formData.subject);
    formDataObj.append('message', formData.message);

    setFormLoading(true);
    try {
      await createContactMessage(formDataObj);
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
        setFormError('Failed to create contact message. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const rowActions = {
    view: (row) => handleMarkRead(row._id),
    edit: (row) => {
      setNoteId(row._id);
    },
    delete: (row) => setDeleteId(row._id),
  };

  return (
    <Container className="py-6">
      <PageHero
        eyebrow="Contact Management"
        title="Contact Messages"
        subtitle="Messages submitted through the website contact form."
        breadcrumbLabel="Contact Messages"
      />

      <PageHeader
        title="All Contact Messages"
        subtitle="View and manage customer contact messages."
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
              New Message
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
        emptyTitle="No contact messages found"
        emptySubtitle="No contact messages have been received yet."
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onRowAction={rowActions}
      />

      {noteId && (
        <Card padding="md" className="mt-4 max-w-md">
          <PageHeader
            title="Add Internal Note"
            subtitle="Add an internal note to this contact message record."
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
          title="Create Contact Message"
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
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Phone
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
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Inquiry about services"
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-charcoal-600 mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Describe your message..."
                className="w-full rounded-md border border-charcoal-300 bg-white px-3.5 py-2.5 text-base text-charcoal-900 focus:border-brand-600 focus:outline-none transition-colors resize-y"
                required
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
                Create Message
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete Message"
        message="This contact message will be permanently removed and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </Container>
  );
}

export default ContactMessages;
