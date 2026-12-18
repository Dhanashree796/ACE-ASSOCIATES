import {
  Briefcase,
  Inbox,
  Mail,
  Package,
} from 'lucide-react';
import { Badge, Card } from '../../components/common';
import { useAuth } from '../../hooks/useAuth';

const PLACEHOLDER_CARDS = [
  {
    title: 'Business Enquiries',
    value: '—',
    note: 'Phase 6+ module placeholder',
    icon: Inbox,
  },
  {
    title: 'Contact Messages',
    value: '—',
    note: 'Phase 6+ module placeholder',
    icon: Mail,
  },
  {
    title: 'Career Applications',
    value: '—',
    note: 'Phase 6+ module placeholder',
    icon: Briefcase,
  },
  {
    title: 'Products & Services',
    value: '—',
    note: 'Phase 6+ module placeholder',
    icon: Package,
  },
];

export function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal-950">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Welcome back, <span className="font-semibold">{user?.name}</span>.
            Authentication and admin foundation are active.
          </p>
        </div>
        <Badge variant="success">Session Authenticated</Badge>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {PLACEHOLDER_CARDS.map(({ title, value, note, icon: Icon }) => (
          <Card key={title} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                {title}
              </p>
              <p className="mt-2 text-3xl font-bold text-charcoal-950">
                {value}
              </p>
              <p className="mt-2 text-xs text-charcoal-500">{note}</p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
