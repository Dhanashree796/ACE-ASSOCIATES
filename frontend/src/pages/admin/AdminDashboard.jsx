import { useCallback, useEffect, useState } from 'react';
import {
  Inbox,
  Mail,
  Briefcase,
  Package,
  Image,
  Users,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  SectionHeading,
} from '../../components/common';
import { StatCard } from '../../components/admin';
import {
  fetchEnquiries,
  fetchContactMessages,
  fetchCareerApplications,
  fetchProducts,
  fetchServices,
  fetchGallery,
  fetchClients,
} from '../../services/adminApi';
import { useAuth } from '../../hooks/useAuth';

const safeCount = async (fetcher) => {
  try {
    const response = await fetcher({ page: 1, pageSize: 1 });
    const data = response && response.data;
    return Array.isArray(data) ? data.length : 0;
  } catch {
    return null;
  }
};

const STAT_CARDS = [
  {
    key: 'enquiries',
    title: 'Total Enquiries',
    note: 'New business enquiries received',
    icon: Inbox,
    variant: 'brand',
    fetcher: fetchEnquiries,
  },
  {
    key: 'contact',
    title: 'Contact Messages',
    note: 'Messages from website contact form',
    icon: Mail,
    variant: 'default',
    fetcher: fetchContactMessages,
  },
  {
    key: 'contactUnread',
    title: 'Unread Contacts',
    note: 'Unread contact messages',
    icon: Inbox,
    variant: 'warning',
    fetcher: (params) => fetchContactMessages({ ...params, isRead: 'false' }),
  },
  {
    key: 'careers',
    title: 'Job Applications',
    note: 'Career applications submitted',
    icon: Briefcase,
    variant: 'success',
    fetcher: fetchCareerApplications,
  },
  {
    key: 'products',
    title: 'Active Products',
    note: 'Products listed in catalogue',
    icon: Package,
    variant: 'warning',
    fetcher: fetchProducts,
  },
  {
    key: 'services',
    title: 'Services Offered',
    note: 'Automation services configured',
    icon: Package,
    variant: 'default',
    fetcher: fetchServices,
  },
  {
    key: 'gallery',
    title: 'Gallery Images',
    note: 'Equipment and workshop photographs',
    icon: Image,
    variant: 'brand',
    fetcher: fetchGallery,
  },
  {
    key: 'clients',
    title: 'Active Clients',
    note: 'Client organizations listed',
    icon: Users,
    variant: 'default',
    fetcher: fetchClients,
  },
];

export function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(
    STAT_CARDS.map((card) => ({ key: card.key, value: null, loading: true }))
  );
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const fetchStats = useCallback(async () => {
    const results = await Promise.all(
      STAT_CARDS.map(async (card) => {
        const value = await safeCount(card.fetcher);
        return { key: card.key, value, loading: false };
      })
    );
    setStats(results);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const renderStatCard = (card, stat) => {
    const displayValue = stat.value === null ? '—' : String(stat.value);
    const isPending = stat.value === null && !stat.loading;
    const apiNote = isPending
      ? 'Backend API not yet implemented'
      : card.note;

    return (
      <StatCard
        key={card.key}
        title={card.title}
        value={displayValue}
        note={apiNote}
        icon={card.icon}
        variant={card.variant}
      />
    );
  };

  return (
    <Container className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal-950">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Welcome back, <span className="font-semibold">{user?.name}</span>.
          </p>
        </div>
        {apiError && (
          <Badge variant="danger">API Connection Issue</Badge>
        )}
      </div>

      <SectionHeading
        eyebrow="Summary"
        title="Business Overview"
        subtitle="Real-time counts from connected modules. Values show '—' where the backend API module is not yet implemented."
      />

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 xl:grid-cols-6">
        {STAT_CARDS.map((card) => {
          const stat = stats.find((s) => s.key === card.key);
          return renderStatCard(card, stat || { value: null, loading: true });
        })}
      </div>

      <section className="mt-10">
        <SectionHeading
          eyebrow="Recent Activity"
          title="Recent Enquiries"
          subtitle="Latest business enquiries received through the website."
        />

        <div className="mt-4">
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-charcoal-200 bg-charcoal-50">
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Email
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Subject
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500 text-right">
                      Received
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentEnquiries.length > 0 ? (
                    recentEnquiries.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-charcoal-200 hover:bg-charcoal-50 transition-colors"
                      >
                        <td className="px-4 py-4 text-charcoal-900">
                          {item.name || '—'}
                        </td>
                        <td className="px-4 py-4 text-charcoal-900">
                          {item.email || '—'}
                        </td>
                        <td className="px-4 py-4 text-charcoal-900">
                          {item.subject || '—'}
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="neutral">
                            {item.status || 'New'}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right text-charcoal-500">
                          {item.createdAt || '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center">
                        <p className="text-charcoal-500">
                          {apiError || 'No enquiries found.'}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </section>
    </Container>
  );
}

export default AdminDashboard;
