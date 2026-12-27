import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Package } from 'lucide-react';
import SEO from '../components/SEO';
import { Button } from '../components/Button';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface OrderSummary {
  id: string;
  order_number: string;
  total_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
}

const Orders: React.FC = () => {
  const { t } = useLanguage();
  const { customer } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase && customer?.id));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase || !customer?.id) {
      return;
    }

    let active = true;
    const fetchOrders = async () => {
      setError('');
      try {
        const { data, error: queryError } = await supabase!
          .from('orders')
          .select('id, order_number, total_amount, payment_status, order_status, created_at')
          .eq('customer_id', customer.id)
          .order('created_at', { ascending: false });

        if (queryError) throw queryError;
        if (active) setOrders((data || []) as OrderSummary[]);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load your orders right now.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, [customer?.id]);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#FAF9F7] py-12 md:py-16">
      <SEO title={`${t('account.ordersTitle', 'My orders')} — RivoCity`} canonical="/account/orders" robots="noindex,nofollow" />

      <div className="container-custom max-w-4xl">
        <Link
          to="/account"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C5C66] hover:text-[#0D0D0D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t('account.backToAccount', 'Back to account')}
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0D0D0D] sm:text-4xl">
          {t('account.ordersTitle', 'My orders')}
        </h1>
        <p className="mt-2 text-sm text-[#5C5C66]">
          {t('account.ordersSubtitle', 'Orders placed using your RivoCity customer account.')}
        </p>

        <div className="mt-8">
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-[#E6E6E1] bg-white p-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF9F7] text-[#5C5C66]">
                <Package className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-[#0D0D0D]">
                {t('account.noOrdersTitle', 'No orders yet')}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5C5C66]">
                {t(
                  'account.noOrdersBody',
                  'When you place an order through the RivoCity Customer app, it will appear here automatically.',
                )}
              </p>
              <div className="mt-6">
                <Link to="/explore">
                  <Button variant="primary">{t('account.exploreStores', 'Explore your city')}</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E6E1] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0D0D0D]">
                      {t('account.orderNumber', 'Order')} #{order.order_number}
                    </p>
                    <p className="mt-1 text-xs text-[#5C5C66]">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="rounded-full bg-[#FAF9F7] px-3 py-1 font-bold uppercase tracking-wider text-[#0D0D0D]">
                      {order.order_status.replace(/_/g, ' ')}
                    </span>
                    <span className="rounded-full border border-[#E6E6E1] px-3 py-1 font-semibold uppercase tracking-wider text-[#5C5C66]">
                      {order.payment_status}
                    </span>
                    <span className="text-base font-extrabold text-[#0D0D0D]">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
