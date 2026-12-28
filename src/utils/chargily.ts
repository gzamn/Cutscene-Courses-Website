import { auth } from '../firebase';

export type ChargilyCardMethod = 'edahabia' | 'cib' | 'chargily_app';
export type ChargilyOrderType = 'course' | 'offer' | 'plan' | 'store';

export const CHARGILY_METHOD_ID = 'chargily';

export const CHARGILY_PAYMENT_METHOD_ITEM = {
  id: CHARGILY_METHOD_ID,
  name: 'Chargily Pay (EDAHABIA / CIB)',
  active: true,
  instructions:
    'Pay instantly and securely using your Algerian EDAHABIA or CIB bank card via Chargily Pay. You will be redirected back automatically after payment verification.',
};

export interface PendingChargilyOrder {
  checkoutId: string;
  orderType: ChargilyOrderType;
  itemId: string;
  itemTitle?: string;
  duration?: string;
  softwareId?: string;
  enrollmentDocId?: string;
  fullName: string;
  email: string;
  phone: string;
  amount: number;
  cardMethod: ChargilyCardMethod;
  createdAt: string;
}

export interface CreateChargilyCheckoutInput {
  orderType: ChargilyOrderType;
  itemId: string;
  itemTitle?: string;
  duration?: string;
  softwareId?: string;
  enrollmentDocId?: string;
  paymentMethod: ChargilyCardMethod;
  locale?: 'en' | 'fr' | 'ar';
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
}

export interface CreateChargilyCheckoutResponse {
  checkoutId: string;
  checkoutUrl: string;
  mode: 'test' | 'live';
  amount: number;
  currency: string;
}

export interface VerifyChargilyCheckoutResponse {
  verified: boolean;
  paid: boolean;
  status: string;
  checkoutId: string;
  amount: number;
  currency: string;
  paymentMethod: string | null;
  metadata: Record<string, string>;
  webhookConfirmed: boolean;
}

const STORAGE_KEY = 'cutscene_pending_chargily_order';

export function isValidChargilyCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return parsed.hostname === 'pay.chargily.net' || parsed.hostname.endsWith('.chargily.net');
  } catch {
    return false;
  }
}

export function savePendingChargilyOrder(order: PendingChargilyOrder) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingChargilyOrder(): PendingChargilyOrder | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingChargilyOrder;
  } catch {
    return null;
  }
}

export function clearPendingChargilyOrder() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function getIdTokenOrThrow(): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in before continuing with Chargily Pay.');
  }
  return currentUser.getIdToken();
}

export async function startChargilyCheckout(
  input: CreateChargilyCheckoutInput
): Promise<CreateChargilyCheckoutResponse> {
  const idToken = await getIdTokenOrThrow();

  const res = await fetch('/api/chargily/create-checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      orderType: input.orderType,
      itemId: input.itemId,
      duration: input.duration,
      softwareId: input.softwareId,
      enrollmentDocId: input.enrollmentDocId,
      paymentMethod: input.paymentMethod,
      locale: input.locale || 'en',
      customer: input.customer,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Could not initiate Chargily Pay checkout. Please try again.');
  }

  if (!data?.checkoutUrl || !isValidChargilyCheckoutUrl(data.checkoutUrl)) {
    throw new Error('Received an invalid checkout redirect URL from the payment server.');
  }

  savePendingChargilyOrder({
    checkoutId: data.checkoutId,
    orderType: input.orderType,
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    duration: input.duration,
    softwareId: input.softwareId,
    enrollmentDocId: input.enrollmentDocId,
    fullName: input.customer.fullName,
    email: input.customer.email,
    phone: input.customer.phone,
    amount: data.amount,
    cardMethod: input.paymentMethod,
    createdAt: new Date().toISOString(),
  });

  return data as CreateChargilyCheckoutResponse;
}

export async function verifyChargilyCheckout(
  checkoutId: string
): Promise<VerifyChargilyCheckoutResponse> {
  const idToken = await getIdTokenOrThrow();

  const res = await fetch('/api/chargily/verify-checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ checkoutId }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Could not verify your Chargily Pay transaction.');
  }

  return data as VerifyChargilyCheckoutResponse;
}

export function ensureChargilyMethod(
  methods: Array<{ id: string; name: string; instructions?: string; active?: boolean }> | undefined,
  regionId?: string
) {
  const active = (methods || []).filter((m) => m.active !== false);
  const hasChargily = active.some((m) => m.id === CHARGILY_METHOD_ID);
  if (hasChargily) return active;

  if (regionId === 'DZ') {
    return [CHARGILY_PAYMENT_METHOD_ITEM, ...active];
  }
  return [...active, CHARGILY_PAYMENT_METHOD_ITEM];
}
