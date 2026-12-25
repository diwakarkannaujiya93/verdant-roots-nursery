import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/format';
import OrderStatusStepper from '../components/OrderStatusStepper';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);

  useEffect(() => {
    if (!order && id) {
      api
        .get(`/orders/${id}`)
        .then((res) => setOrder(res.data.order))
        .catch(() => {});
    }
  }, [id, order]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="card p-8 text-center md:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-3xl font-bold text-forest-800">Thank You for Your Order!</h1>
        <p className="mt-2 text-sm text-stone-600">
          Your plants are being prepared with love at our greenhouse.
        </p>

        {order && (
          <div className="mt-8 space-y-6 text-left">
            <div className="grid gap-4 rounded-2xl bg-cream p-5 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-stone-500">Order Number</p>
                <p className="font-bold text-forest">{order.orderNumber}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Payment</p>
                <p className="font-semibold capitalize text-stone-900">
                  {order.paymentMethod} ({order.paymentInfo?.status})
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Total Amount</p>
                <p className="font-bold text-stone-900">{formatINR(order.totalAmount)}</p>
              </div>
            </div>

            <OrderStatusStepper currentStatus={order.orderStatus} />
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/account" className="btn-primary">
            Track Order
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/shop" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
