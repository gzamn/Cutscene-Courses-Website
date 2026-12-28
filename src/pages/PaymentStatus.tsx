import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BellRing, CheckCircle2, Clock, Loader2, XCircle, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db, collection, addDoc, doc, setDoc, query, where, getDocs } from '../firebase';
import {
  clearPendingChargilyOrder,
  fetchPaymentNotifications,
  getPendingChargilyOrder,
  markPaymentNotificationsRead,
  verifyGatewayCheckout,
  PaymentGatewayId,
  VerifyChargilyCheckoutResponse,
  PendingChargilyOrder,
} from '../utils/chargily';

type StatusView = 'verifying' | 'paid' | 'pending' | 'failed' | 'auth_required';

function resolveGatewayLabel(gateway?: string | null): string {
  if (gateway === 'satim') return 'SATIM';
  if (gateway === 'slickpay') return 'SlickPay';
  return 'Chargily Pay';
}

export default function PaymentStatus({ mode = 'auto' }: { mode?: 'auto' | 'success' | 'cancel' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [view, setView] = useState<StatusView>('verifying');
  const [message, setMessage] = useState('Verifying your payment transaction securely...');
  const [errorDetail, setErrorDetail] = useState('');
  const [verifiedData, setVerifiedData] = useState<VerifyChargilyCheckoutResponse | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PendingChargilyOrder | null>(null);
  const [webhookConfirmed, setWebhookConfirmed] = useState(false);

  const finalizedRef = useRef(false);

  const searchParams = new URLSearchParams(location.search);
  const urlStatus = (searchParams.get('status') || (mode === 'cancel' ? 'failed' : '')).toLowerCase();
  const urlProvider = (searchParams.get('provider') || '').toLowerCase();
  const urlCheckoutId =
    searchParams.get('checkout_id') ||
    searchParams.get('checkoutId') ||
    searchParams.get('orderId') ||
    '';

  const getRetryRoute = (order: PendingChargilyOrder | null, meta?: Record<string, string>) => {
    const orderType = order?.orderType || meta?.orderType;
    const itemId = order?.itemId || meta?.itemId;
    if (orderType === 'course' && itemId) {
      return `/payment?courseId=${encodeURIComponent(itemId)}`;
    }
    if (orderType === 'offer' && itemId) {
      return `/complete-order?offerId=${encodeURIComponent(itemId)}`;
    }
    if (orderType === 'plan') return '/plans';
    if (orderType === 'store') return '/store';
    return '/courses';
  };

  useEffect(() => {
    if (authLoading) return;

    const stored = getPendingChargilyOrder();
    setPendingOrder(stored);

    const checkoutId = urlCheckoutId || stored?.checkoutId || '';
    const gateway: PaymentGatewayId =
      urlProvider === 'satim' || urlProvider === 'slickpay' || urlProvider === 'chargily'
        ? urlProvider
        : stored?.gateway || 'chargily';

    if (!user) {
      setView('auth_required');
      setMessage('Please sign in to verify and activate your payment.');
      return;
    }

    if (!checkoutId) {
      setView('failed');
      setMessage('No payment reference was found.');
      setErrorDetail('If you completed a payment, check your dashboard or contact support.');
      return;
    }

    if (finalizedRef.current) return;
    finalizedRef.current = true;

    const verifyAndActivate = async () => {
      try {
        setView('verifying');
        const result = await verifyGatewayCheckout(checkoutId, gateway);
        setVerifiedData(result);
        setWebhookConfirmed(Boolean(result.webhookConfirmed));

        if (!result.paid) {
          if (result.status === 'pending' || result.status === 'processing') {
            setView('pending');
            setMessage(`Your payment is still being processed by ${resolveGatewayLabel(result.gateway || gateway)}.`);
          } else {
            setView('failed');
            setMessage(
              urlStatus === 'failed'
                ? 'Your payment was canceled or did not complete.'
                : `Payment status: ${result.status}.`
            );
            setErrorDetail('No charges were activated. You can return to checkout and try again.');
          }
          return;
        }

        const meta = result.metadata || {};
        const orderType = (meta.orderType || stored?.orderType || 'course') as
          | 'course'
          | 'offer'
          | 'plan'
          | 'store';
        const itemId = meta.itemId || stored?.itemId || '';
        const duration = meta.duration || stored?.duration || '';
        const softwareId = meta.softwareId || stored?.softwareId || 'premiere';
        const fullName = meta.fullName || stored?.fullName || user.displayName || '';
        const email = meta.email || stored?.email || user.email || '';
        const phone = meta.phone || stored?.phone || '';
        const enrollmentDocId = meta.enrollmentDocId || stored?.enrollmentDocId || '';
        const courseIds = meta.courseIds ? meta.courseIds.split(',').filter(Boolean) : [];
        const verifiedAmount = result.amount || stored?.amount || 0;
        const nowIso = new Date().toISOString();

        if (orderType === 'course') {
          const payload = {
            uid: user.uid,
            courseId: itemId,
            softwareId,
            enrolledAt: nowIso,
            verifiedAt: nowIso,
            submittedAt: nowIso,
            status: 'approved',
            paid: true,
            fullName,
            email,
            phone,
            format: 'recorded',
            totalPaid: `${verifiedAmount.toLocaleString()} DA`,
            currency: 'DZD',
            regionId: 'DZ',
            paymentMethod: 'chargily',
            chargilyCheckoutId: result.checkoutId,
            chargilyCardMethod: result.paymentMethod || stored?.cardMethod || 'edahabia',
          };

          if (enrollmentDocId) {
            await setDoc(doc(db, 'enrollments', enrollmentDocId), payload, { merge: true });
          } else {
            const q = query(
              collection(db, 'enrollments'),
              where('uid', '==', user.uid),
              where('courseId', '==', itemId)
            );
            const snap = await getDocs(q);
            if (!snap.empty) {
              await setDoc(doc(db, 'enrollments', snap.docs[0].id), payload, { merge: true });
            } else {
              await addDoc(collection(db, 'enrollments'), payload);
            }
          }
        } else if (orderType === 'offer') {
          const payload = {
            uid: user.uid,
            offerId: itemId,
            isBundle: true,
            courseIds,
            enrolledAt: nowIso,
            verifiedAt: nowIso,
            submittedAt: nowIso,
            status: 'approved',
            paid: true,
            fullName,
            email,
            phone,
            totalPaid: `${verifiedAmount.toLocaleString()} DA`,
            currency: 'DZD',
            regionId: 'DZ',
            paymentMethod: 'chargily',
            chargilyCheckoutId: result.checkoutId,
            chargilyCardMethod: result.paymentMethod || stored?.cardMethod || 'edahabia',
          };

          if (enrollmentDocId) {
            await setDoc(doc(db, 'enrollments', enrollmentDocId), payload, { merge: true });
          } else {
            const q = query(
              collection(db, 'enrollments'),
              where('uid', '==', user.uid),
              where('chargilyCheckoutId', '==', result.checkoutId)
            );
            const snap = await getDocs(q);
            if (!snap.empty) {
              await setDoc(doc(db, 'enrollments', snap.docs[0].id), payload, { merge: true });
            } else {
              await addDoc(collection(db, 'enrollments'), payload);
            }
          }
        } else if (orderType === 'store') {
          const q = query(
            collection(db, 'store_purchases'),
            where('uid', '==', user.uid),
            where('chargilyCheckoutId', '==', result.checkoutId)
          );
          const snap = await getDocs(q);
          if (snap.empty) {
            await addDoc(collection(db, 'store_purchases'), {
              uid: user.uid,
              email,
              displayName: fullName,
              phone,
              productId: itemId,
              productName: stored?.itemTitle || itemId,
              duration: duration || 'Standard',
              price: verifiedAmount,
              currency: 'DZD',
              paymentMethod: 'chargily',
              chargilyCheckoutId: result.checkoutId,
              chargilyCardMethod: result.paymentMethod || stored?.cardMethod || 'edahabia',
              paid: true,
              status: 'approved',
              submittedAt: nowIso,
              verifiedAt: nowIso,
            });
          }
        } else if (orderType === 'plan') {
          try {
            const q = query(
              collection(db, 'plan_purchases'),
              where('uid', '==', user.uid),
              where('chargilyCheckoutId', '==', result.checkoutId)
            );
            const snap = await getDocs(q);
            if (snap.empty) {
              const docRef = await addDoc(collection(db, 'plan_purchases'), {
                uid: user.uid,
                planId: itemId,
                planName: stored?.itemTitle || itemId,
                planPrice: `${verifiedAmount.toLocaleString()} DA`,
                status: 'approved',
                paid: true,
                fullName,
                email,
                phone,
                paymentMethod: 'chargily',
                chargilyCheckoutId: result.checkoutId,
                chargilyCardMethod: result.paymentMethod || stored?.cardMethod || 'edahabia',
                currency: 'DZD',
                regionId: 'DZ',
                submittedAt: nowIso,
                verifiedAt: nowIso,
                createdAt: nowIso,
              });
              await setDoc(docRef, { id: docRef.id }, { merge: true });
            }
          } catch (planErr) {
            console.warn('Could not write plan_purchases record (check Firestore rules):', planErr);
          }

          await setDoc(
            doc(db, 'users', user.uid),
            {
              displayName: fullName || user.displayName || '',
              phone,
              activePlanId: itemId,
              activePlanName: stored?.itemTitle || itemId,
              updatedAt: nowIso,
            },
            { merge: true }
          );
        }

        if (orderType === 'course' || orderType === 'offer') {
          await setDoc(
            doc(db, 'users', user.uid),
            {
              uid: user.uid,
              email,
              displayName: fullName || user.displayName || '',
              phone,
              isUser: true,
              updatedAt: nowIso,
            },
            { merge: true }
          );
        }

        clearPendingChargilyOrder();
        setView('paid');
        setMessage('Your payment has been confirmed and your access is now active!');

        const notifications = await fetchPaymentNotifications(result.checkoutId);
        const webhookMatch = notifications.find((n) => n.source === 'webhook' && n.status === 'paid');
        if (webhookMatch) {
          setWebhookConfirmed(true);
        }
        await markPaymentNotificationsRead(result.checkoutId);

        toast.success(
          `${resolveGatewayLabel(result.gateway || gateway)} confirmed your payment of ${verifiedAmount.toLocaleString()} ${result.currency.toUpperCase()}.`,
          5500
        );
      } catch (err: any) {
        console.error('Payment verification failed:', err);
        setView('failed');
        setMessage('We could not confirm your payment status right now.');
        setErrorDetail(err?.message || 'Please refresh this page or contact support with your checkout ID.');
      }
    };

    verifyAndActivate();
  }, [authLoading, user, urlCheckoutId, urlStatus, urlProvider, toast]);

  const handleRetryVerify = () => {
    finalizedRef.current = false;
    setView('verifying');
    window.location.reload();
  };

  const retryRoute = getRetryRoute(pendingOrder, verifiedData?.metadata);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-28 pb-20 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg surface-card p-8 sm:p-10 text-center space-y-6"
      >
        {view === 'verifying' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-[var(--accent-text)] animate-spin" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Verifying Payment
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">{message}</p>
            </div>
          </>
        )}

        {view === 'paid' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Payment Confirmed
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{message}</p>
            </div>

            {verifiedData && (
              <div className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl p-4 text-start text-xs space-y-2.5 font-mono">
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Gateway</span>
                  <span className="text-[var(--text-primary)] font-bold">
                    {resolveGatewayLabel(verifiedData.gateway)}
                  </span>
                </div>
                {verifiedData.paymentMethod && (
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--text-muted)]">Card Method</span>
                    <span className="text-emerald-500 font-bold uppercase">
                      {verifiedData.paymentMethod}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Amount Paid</span>
                  <span className="text-[var(--text-primary)] font-bold tabular-nums">
                    {verifiedData.amount.toLocaleString()} {verifiedData.currency.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Notification</span>
                  <span className={`font-bold flex items-center gap-1 ${webhookConfirmed ? 'text-emerald-500' : 'text-[var(--text-secondary)]'}`}>
                    <BellRing className="w-3 h-3" />
                    <span>{webhookConfirmed ? 'Webhook Confirmed' : 'API Verified'}</span>
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Reference</span>
                  <span className="text-[var(--text-secondary)] truncate max-w-[180px] tabular-nums">
                    {verifiedData.checkoutId}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-primary flex-1 py-3.5 px-5 text-sm flex items-center justify-center gap-2 keep-white"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/courses"
                className="btn-secondary py-3.5 px-5 text-sm flex items-center justify-center"
              >
                Browse Courses
              </Link>
            </div>
          </>
        )}

        {view === 'pending' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8 text-amber-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Payment Pending
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">{message}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleRetryVerify}
                className="btn-primary flex-1 py-3.5 px-5 text-sm flex items-center justify-center gap-2 keep-white"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Check Again</span>
              </button>
              <Link
                to="/dashboard"
                className="btn-secondary py-3.5 px-5 text-sm flex items-center justify-center"
              >
                Dashboard
              </Link>
            </div>
          </>
        )}

        {view === 'failed' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Payment Not Completed
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">{message}</p>
              {errorDetail && <p className="text-xs text-[var(--text-muted)]">{errorDetail}</p>}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to={retryRoute}
                className="btn-primary flex-1 py-3.5 px-5 text-sm flex items-center justify-center gap-2 keep-white"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Return to Checkout</span>
              </Link>
              <Link
                to="/support"
                className="btn-secondary py-3.5 px-5 text-sm flex items-center justify-center"
              >
                Support
              </Link>
            </div>
          </>
        )}

        {view === 'auth_required' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8 text-[var(--accent-text)]" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Sign In Required
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">{message}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn-primary w-full py-3.5 text-sm keep-white"
            >
              Sign In to Verify Payment
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
