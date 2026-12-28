import { auth } from '../firebase';

export type PaymentGatewayId = 'chargily' | 'satim' | 'slickpay';
export type ChargilyCardMethod = 'edahabia' | 'cib' | 'chargily_app';
export type ChargilyOrderType = 'course' | 'offer' | 'plan' | 'store';

export const CHARGILY_METHOD_ID = 'chargily';

export const CHARGILY_PAYMENT_METHOD_ITEM = {
  id: CHARGILY_METHOD_ID,
  name: 'Online Payment (Chargily / CIB / EDAHABIA)',
  active: true,
  instructions:
    'Pay securely through the payment layer (Chargily Pay active; SATIM and SlickPay ready for merchant credentials). You will be redirected back to the success or cancel page automatically.',
};

export interface PaymentGatewayInfo {
  id: PaymentGatewayId;
  name: string;
  description: string;
  configured: boolean;
  mode: 'live' | 'test' | 'unconfigured';
}

export interface PaymentNotificationItem {
  id: string;
  checkoutId: string;
  gateway: PaymentGatewayId;
  userId: string;
  orderType: string;
  itemId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'failed' | 'pending';
  title: string;
  message: string;
  source: 'webhook' | 'verify';
  receivedAt: string;
  read: boolean;
}

export interface PendingChargilyOrder {
  checkoutId: string;
  gateway?: PaymentGatewayId;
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
  gateway?: PaymentGatewayId;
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
  gateway?: PaymentGatewayId;
  checkoutId: string;
  checkoutUrl: string;
  mode: 'test' | 'live';
  amount: number;
  currency: string;
}

export interface VerifyChargilyCheckoutResponse {
  verified: boolean;
  gateway?: PaymentGatewayId;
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

export const DEFAULT_PAYMENT_GATEWAYS: PaymentGatewayInfo[] = [
  {
    id: 'chargily',
    name: 'Chargily Pay',
    description: 'EDAHABIA, CIB & Chargily App',
    configured: true,
    mode: 'live',
  },
  {
    id: 'satim',
    name: 'SATIM',
    description: 'Direct CIB / EDAHABIA interbank gateway',
    configured: false,
    mode: 'unconfigured',
  },
  {
    id: 'slickpay',
    name: 'SlickPay',
    description: 'Algerian online card payment gateway',
    configured: false,
    mode: 'unconfigured',
  },
];

export function isValidGatewayCheckoutUrl(gateway: PaymentGatewayId, url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (gateway === 'chargily') {
      return host === 'pay.chargily.net' || host.endsWith('.chargily.net');
    }
    if (gateway === 'satim') {
      return host === 'satim.dz' || host.endsWith('.satim.dz');
    }
    if (gateway === 'slickpay') {
      return host === 'slick-pay.com' || host.endsWith('.slick-pay.com');
    }
    return false;
  } catch {
    return false;
  }
}

export function isValidChargilyCheckoutUrl(url: string): boolean {
  return isValidGatewayCheckoutUrl('chargily', url);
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
    throw new Error('Please sign in before continuing with online payment.');
  }
  return currentUser.getIdToken();
}

async function parseApiResponse(res: Response): Promise<{ data: any; isHtml: boolean }> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const rawText = await res.text();
  const trimmed = rawText.trim();
  const isHtml = contentType.includes('text/html') || trimmed.startsWith('<!') || trimmed.startsWith('<html');

  if (!trimmed) {
    return { data: {}, isHtml };
  }

  try {
    return { data: JSON.parse(trimmed), isHtml: false };
  } catch {
    return { data: {}, isHtml };
  }
}

function formatChargilyHttpError(res: Response, isHtml: boolean, data: any, fallback: string): string {
  const serverError = typeof data?.error === 'string' && data.error.trim()
    ? data.error.trim()
    : typeof data?.message === 'string' && data.message.trim()
      ? data.message.trim()
      : '';

  if (serverError) return serverError;

  if (res.status === 404 || res.status === 405 || isHtml) {
    return `Payment endpoint is unavailable (HTTP ${res.status}). Make sure the backend server is running and not deployed as a static-only site.`;
  }

  return `${fallback} (HTTP ${res.status})`;
}

export async function fetchAvailableGateways(): Promise<PaymentGatewayInfo[]> {
  try {
    const res = await fetch('/api/payments/gateways');
    const { data } = await parseApiResponse(res);
    if (!res.ok || !Array.isArray(data?.gateways)) {
      return DEFAULT_PAYMENT_GATEWAYS;
    }
    return data.gateways as PaymentGatewayInfo[];
  } catch {
    return DEFAULT_PAYMENT_GATEWAYS;
  }
}

export async function startGatewayCheckout(
  input: CreateChargilyCheckoutInput
): Promise<CreateChargilyCheckoutResponse> {
  const idToken = await getIdTokenOrThrow();
  const gateway: PaymentGatewayId = input.gateway || 'chargily';

  const res = await fetch('/api/payments/create-checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      gateway,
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

  const { data, isHtml } = await parseApiResponse(res);
  if (!res.ok) {
    throw new Error(
      formatChargilyHttpError(
        res,
        isHtml,
        data,
        'Could not initiate checkout session. Please try again.'
      )
    );
  }

  const resolvedGateway: PaymentGatewayId = data?.gateway || gateway;
  if (!data?.checkoutUrl || !isValidGatewayCheckoutUrl(resolvedGateway, data.checkoutUrl)) {
    throw new Error('Received an invalid checkout redirect URL from the payment server.');
  }

  savePendingChargilyOrder({
    checkoutId: data.checkoutId,
    gateway: resolvedGateway,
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

  return { ...(data as CreateChargilyCheckoutResponse), gateway: resolvedGateway };
}

export async function startChargilyCheckout(
  input: CreateChargilyCheckoutInput
): Promise<CreateChargilyCheckoutResponse> {
  return startGatewayCheckout({ ...input, gateway: input.gateway || 'chargily' });
}

export async function verifyGatewayCheckout(
  checkoutId: string,
  gateway: PaymentGatewayId = 'chargily'
): Promise<VerifyChargilyCheckoutResponse> {
  const idToken = await getIdTokenOrThrow();

  const res = await fetch('/api/payments/verify-checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ checkoutId, gateway }),
  });

  const { data, isHtml } = await parseApiResponse(res);
  if (!res.ok) {
    throw new Error(
      formatChargilyHttpError(
        res,
        isHtml,
        data,
        'Could not verify your payment transaction.'
      )
    );
  }

  return data as VerifyChargilyCheckoutResponse;
}

export async function verifyChargilyCheckout(
  checkoutId: string
): Promise<VerifyChargilyCheckoutResponse> {
  return verifyGatewayCheckout(checkoutId, 'chargily');
}

export async function fetchPaymentNotifications(
  checkoutId?: string
): Promise<PaymentNotificationItem[]> {
  try {
    const idToken = await getIdTokenOrThrow();
    const qs = checkoutId ? `?checkoutId=${encodeURIComponent(checkoutId)}` : '';
    const res = await fetch(`/api/payments/notifications${qs}`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const { data } = await parseApiResponse(res);
    if (!res.ok || !Array.isArray(data?.notifications)) return [];
    return data.notifications as PaymentNotificationItem[];
  } catch {
    return [];
  }
}

export async function markPaymentNotificationsRead(checkoutId?: string): Promise<void> {
  try {
    const idToken = await getIdTokenOrThrow();
    await fetch('/api/payments/notifications/read', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(checkoutId ? { checkoutId } : {}),
    });
  } catch {
    // Non-blocking notification read acknowledgement
  }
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
