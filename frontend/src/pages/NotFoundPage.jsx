import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-forest-50 text-forest">
        <Sprout className="h-10 w-10" />
      </div>
      <h1 className="mt-6 text-5xl font-bold text-forest-800">404</h1>
      <p className="mt-2 text-lg font-semibold text-stone-800">Looks like this branch got pruned</p>
      <p className="mt-2 text-sm text-stone-500">
        The page you’re looking for doesn’t exist or may have moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Return Home
      </Link>
    </div>
  );
}
