import { Truck } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-forest text-cream text-xs py-2 px-4 text-center">
      <p className="inline-flex items-center justify-center gap-2 font-medium tracking-wide">
        <Truck className="h-3.5 w-3.5 text-sage" />
        Free express plant delivery on orders above ₹999 · Use code{' '}
        <span className="rounded bg-white/15 px-1.5 py-0.5 font-semibold text-sage">GREEN15</span>{' '}
        for 15% off!
      </p>
    </div>
  );
}
