import { Card } from '../common/Card';

export function PageHeader({ title, subtitle, actions, breadcrumb }) {
  return (
    <Card
      padding="none"
      className="mb-6 rounded-lg border border-charcoal-200 bg-brand-25 shadow-sm"
    >
      <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          {breadcrumb && (
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-1">
              {breadcrumb}
            </p>
          )}
          <h1 className="text-xl font-bold tracking-tight text-charcoal-950">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-charcoal-600">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap gap-2">{actions}</div>
        )}
      </div>
    </Card>
  );
}

export default PageHeader;
