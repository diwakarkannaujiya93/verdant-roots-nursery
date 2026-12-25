export const ORDER_STATUS_STEPS = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [...ORDER_STATUS_STEPS, 'Cancelled'];

export const STATUS_BADGE_MAP = {
  'Order Placed': 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  'Out for Delivery': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_CHARGE = 79;
