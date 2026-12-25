import { Check, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../utils/constants';

export default function OrderStatusStepper({ currentStatus }) {
  if (currentStatus === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
        <XCircle className="h-5 w-5" />
        This order has been cancelled.
      </div>
    );
  }

  const activeIdx = ORDER_STATUS_STEPS.indexOf(currentStatus);

  return (
    <div className="overflow-x-auto py-2">
      <div className="flex min-w-[540px] items-center justify-between">
        {ORDER_STATUS_STEPS.map((step, idx) => {
          const done = idx <= activeIdx;
          const isLast = idx === ORDER_STATUS_STEPS.length - 1;
          return (
            <div key={step} className="relative flex flex-1 flex-col items-center">
              {!isLast && (
                <div
                  className={`absolute left-1/2 top-4 h-0.5 w-full ${
                    idx < activeIdx ? 'bg-forest' : 'bg-stone-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                  done
                    ? 'border-forest bg-forest text-white'
                    : 'border-stone-300 bg-white text-stone-400'
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : idx + 1}
              </div>
              <span
                className={`mt-2 text-center text-[11px] font-medium ${
                  done ? 'text-forest' : 'text-stone-400'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
