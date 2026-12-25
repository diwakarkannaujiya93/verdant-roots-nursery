import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmptyState({ title, description, actionLabel, actionTo, icon: Icon = Sprout }) {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center p-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-forest-50 text-forest">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-semibold text-stone-900">{title}</h3>
      <p className="mt-2 text-sm text-stone-500">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
