import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Inbox,
  Mail,
  Briefcase,
  Package,
  Image,
  Users,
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

const safeCount = async (fetcher) => {
  try {
    const response = await fetcher({ page: 1, pageSize: 1 });
    return response?.data?.total ?? 0;
  } catch {
    return null;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const SkeletonStatCard = ({ card }) => {
  const VARIANT_CLASSES = {
    default: { border: 'border-charcoal-200', accent: 'border-l-4 border-charcoal-600', iconBg: 'bg-charcoal-50', iconText: 'text-charcoal-600' },
    brand: { border: 'border-brand-200', accent: 'border-l-4 border-brand-600', iconBg: 'bg-brand-50', iconText: 'text-brand-600' },
    success: { border: 'border-emerald-200', accent: 'border-l-4 border-emerald-600', iconBg: 'bg-emerald-50', iconText: 'text-emerald-600' },
    warning: { border: 'border-amber-200', accent: 'border-l-4 border-amber-600', iconBg: 'bg-amber-50', iconText: 'text-amber-600' },
    danger: { border: 'border-red-200', accent: 'border-l-4 border-red-600', iconBg: 'bg-red-50', iconText: 'text-red-600' },
  };
  const cls = VARIANT_CLASSES[card.variant] || VARIANT_CLASSES.default;
  const Icon = card.icon;

  return (
    <Card
      className={`flex items-start justify-between gap-4 ${cls.border} ${cls.accent} shadow-sm`}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 animate-pulse">
          {card.title}
        </p>
        <p className="mt-1.5 h-8 w-16 bg-charcoal-200 rounded animate-pulse" />
        {card.note && <p className="mt-1 h-3 w-3/4 bg-charcoal-200 rounded animate-pulse" />}
      </div>
      {Icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cls.iconBg} ${cls.iconText}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </Card>
  );
};

export function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(
    STAT_CARDS.map((card) => ({ key: card.key, value: null, loading: true, error: null }))
  );
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [recentError, setRecentError] = useState(null);

  const fetchStats = useCallback(async () => {
    const results = await Promise.all(
      STAT_CARDS.map(async (card) => {
        try {
          const value = await safeCount(card.fetcher);
          return { key: card.key, value, loading: false, error: null };
        } catch {
          return { key: card.key, value: null, loading: false, error: 'Failed to load' };
        }
      })
    );
    setStats(results);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const fetchRecentEnquiries = useCallback(async () => {
    setRecentLoading(true);
    setRecentError(null);
    try {
      const response = await fetchEnquiries({
        page: 1,
        pageSize: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      const items = response?.data?.data || [];
      setRecentEnquiries(items);
    } catch (err) {
      setRecentError(err.message || 'Failed to load recent enquiries');
      setRecentEnquiries([]);
    } finally {
      setRecentLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentEnquiries();
  }, [fetchRecentEnquiries]);

  const hasErrors = stats.some((s) => s.error);
  const isLoading = stats.some((s) => s.loading);

  const renderStatCard = (card, stat) => {
    if (stat.loading) {
      return <SkeletonStatCard key={card.key} card={card} />;
    }
    if (stat.error) {
      return (
        <Card
          key={card.key}
          className="flex items-start justify-between gap-4 border-red-200 border-l-4 border-red-600 bg-red-50 shadow-sm"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
              {card.title}
            </p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-red-900">—</p>
            <p className="mt-1 text-xs text-red-700">{stat.error}</p>
          </div>
        </Card>
      );
    }
    const displayValue = stat.value ?? 0;
    return (
      <StatCard
        key={card.key}
        title={card.title}
        value={String(displayValue)}
        note={card.note}
        icon={card.icon}
        variant={card.variant}
      />
    );
  };

  return (
    <Container className="py-6">
      {/* Welcome Section */}
      <div className="mb-8 rounded-lg border border-charcoal-200 bg-brand-25 shadow-sm p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal-950">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Welcome back,{' '}
            <span className="font-semibold">{user?.name}</span>.
          </p>
        </div>
        {hasErrors && (
          <Badge variant="danger">API Connection Issue</Badge>
        )}
      </div>

      {/* KPI Cards Grid */}
      <SectionHeading
        eyebrow="Summary"
        title="Business Overview"
        subtitle="Real-time counts from connected modules."
      />

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {STAT_CARDS.map((card) => {
          const stat = stats.find((s) => s.key === card.key);
          return renderStatCard(card, stat || { value: null, loading: true, error: null });
        })}
      </div>

      {/* Recent Enquiries Section */}
      <section className="mt-10">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div>
            <SectionHeading
              eyebrow="Recent Activity"
              title="Recent Enquiries"
              subtitle="Latest business enquiries received through the website."
            />
          </div>
          {recentEnquiries.length > 10 && (
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
            >
              View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="mt-4">
          {recentLoading ? (
            <Card padding="none" className="overflow-hidden shadow-sm">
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
                    {[...Array(5)].map((_, i) => (
                      <tr key={`skel-${i}`} className="border-b border-charcoal-100">
                        <td className="px-4 py-4">
                          <div className="h-4 w-24 bg-charcoal-200 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-4">
                          <div className="h-4 w-32 bg-charcoal-200 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-4">
                          <div className="h-4 w-40 bg-charcoal-200 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-4">
                          <div className="h-4 w-16 bg-charcoal-200 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="h-4 w-20 bg-charcoal-200 rounded animate-pulse" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : recentError ? (
            <Card padding="md" className="border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{recentError}</p>
            </Card>
          ) : recentEnquiries.length > 0 ? (
            <Card padding="none" className="overflow-hidden shadow-sm">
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
                    {recentEnquiries.map((item) => (
                      <tr
                        key={item._id}
                        className="border-b border-charcoal-100 hover:bg-charcoal-50 transition-colors"
                      >
                        <td className="px-4 py-4 text-charcoal-900">
                          {item.fullName || '—'}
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
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card padding="lg" className="mt-10 text-center border-charcoal-200 bg-charcoal-50 text-charcoal-900">
              <Inbox className="mx-auto h-10 w-10 text-charcoal-400 mb-3" aria-hidden="true" />
              <h2 className="text-lg font-bold text-charcoal-950">No enquiries found</h2>
              <p className="mt-1 text-sm text-charcoal-600">
                No business enquiries have been received yet.
              </p>
            </Card>
          )}
        </div>
      </section>
    </Container>
  );
}

export default AdminDashboard;
