import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { XCircle, RotateCcw, ArrowRight, ShieldAlert } from 'lucide-react';
import { getPendingChargilyOrder, PendingChargilyOrder } from '../utils/chargily';

function getRetryRoute(order: PendingChargilyOrder | null): string {
  if (!order) return '/courses';
  if (order.orderType === 'course' && order.itemId) {
    return `/payment?courseId=${encodeURIComponent(order.itemId)}`;
  }
  if (order.orderType === 'offer' && order.itemId) {
    return `/complete-order?offerId=${encodeURIComponent(order.itemId)}`;
  }
  if (order.orderType === 'plan') return '/plans';
  if (order.orderType === 'store') return '/store';
  return '/courses';
}

function getGatewayLabel(provider: string): string {
  if (provider === 'satim') return 'SATIM';
  if (provider === 'slickpay') return 'SlickPay';
  return 'Chargily Pay';
}

export default function PaymentCancel() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const pendingOrder = getPendingChargilyOrder();
  const provider = (params.get('provider') || pendingOrder?.gateway || 'chargily').toLowerCase();
  const checkoutId = params.get('checkout_id') || params.get('checkoutId') || pendingOrder?.checkoutId || '';
  const retryRoute = getRetryRoute(pendingOrder);
  const gatewayLabel = getGatewayLabel(provider);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-28 pb-20 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg surface-card p-8 sm:p-10 text-center space-y-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto">
          <XCircle className="w-8 h-8 text-red-500" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Payment Canceled
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your {gatewayLabel} checkout was canceled or did not complete. No order was activated and you were not enrolled.
          </p>
        </div>

        {(pendingOrder?.itemTitle || checkoutId) && (
          <div className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl p-4 text-start text-xs space-y-2.5 font-mono">
            {pendingOrder?.itemTitle && (
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)]">Order</span>
                <span className="text-[var(--text-primary)] font-bold truncate max-w-[220px]">
                  {pendingOrder.itemTitle}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Gateway</span>
              <span className="text-[var(--text-primary)] font-bold">{gatewayLabel}</span>
            </div>
            {pendingOrder?.amount ? (
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)]">Amount</span>
                <span className="text-[var(--text-primary)] font-bold tabular-nums">
                  {pendingOrder.amount.toLocaleString()} DZD
                </span>
              </div>
            ) : null}
            {checkoutId && (
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)]">Reference</span>
                <span className="text-[var(--text-secondary)] truncate max-w-[180px] tabular-nums">
                  {checkoutId}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-start gap-2.5 text-start p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
          <span>
            If your bank card was debited despite this screen, check the payment status below before paying again.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            to={retryRoute}
            className="btn-primary flex-1 py-3.5 px-5 text-sm flex items-center justify-center gap-2 keep-white"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Return to Checkout</span>
          </Link>
          {checkoutId ? (
            <Link
              to={`/payment/status?provider=${encodeURIComponent(provider)}&checkout_id=${encodeURIComponent(checkoutId)}`}
              className="btn-secondary py-3.5 px-5 text-sm flex items-center justify-center gap-2"
            >
              <span>Check Status</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              to="/support"
              className="btn-secondary py-3.5 px-5 text-sm flex items-center justify-center"
            >
              Support
            </Link>
          )}
        </div>
      </motion.div>
    </div>
  );
}
