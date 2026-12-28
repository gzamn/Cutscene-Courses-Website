import express from "express";
import path from "path";
import fs from "fs";
import axios from "axios";
import crypto from "crypto";
import "dotenv/config";
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

let cachedSeoConfig: any = null;
let lastSeoCacheTime = 0;

async function getFirestoreSeoConfig() {
  const now = Date.now();
  if (cachedSeoConfig && (now - lastSeoCacheTime < 30000)) {
    return cachedSeoConfig;
  }
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsedConfig = JSON.parse(raw);
    const projectId = parsedConfig.projectId;
    const databaseId = parsedConfig.firestoreDatabaseId || "(default)";

    if (!projectId) return null;

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents/config/seo`;
    const res = await axios.get(firestoreUrl, { timeout: 2500 });

    if (res.data && res.data.fields) {
      const fields = res.data.fields;
      const parsed: any = {};
      if (fields.globalTitle?.stringValue) parsed.globalTitle = fields.globalTitle.stringValue;
      if (fields.globalDescription?.stringValue) parsed.globalDescription = fields.globalDescription.stringValue;
      if (fields.globalImage?.stringValue) parsed.globalImage = fields.globalImage.stringValue;

      if (fields.routes?.arrayValue?.values) {
        parsed.routes = fields.routes.arrayValue.values.map((item: any) => {
          const map = item.mapValue?.fields || {};
          return {
            path: map.path?.stringValue || '',
            title: map.title?.stringValue || '',
            description: map.description?.stringValue || '',
            image: map.image?.stringValue || ''
          };
        });
      }

      cachedSeoConfig = parsed;
      lastSeoCacheTime = now;
      return parsed;
    }
  } catch (err) {
    // Non-blocking fallback
  }
  return cachedSeoConfig;
}

function getOgMetadataForPath(urlPath: string, host: string, protocol: string, config?: any) {
  const cleanHost = host.split(":")[0];
  const baseUrl = `${protocol}://${cleanHost}`;
  const fullUrl = `${baseUrl}${urlPath}`;

  let title = config?.globalTitle || "Cutscene - Video Editing Course";
  let description = config?.globalDescription || "Learn video editing from scratch with our complete course.";
  let image = config?.globalImage || "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop";

  const p = urlPath.toLowerCase();

  // If Firestore dynamic config exists, match routes
  if (config?.routes && Array.isArray(config.routes) && config.routes.length > 0) {
    const exactMatch = config.routes.find((r: any) => r.path && r.path.toLowerCase() === p);
    if (exactMatch) {
      return {
        title: exactMatch.title || title,
        description: exactMatch.description || description,
        image: exactMatch.image || image,
        url: fullUrl
      };
    }

    const sortedRoutes = [...config.routes].sort((a: any, b: any) => (b.path?.length || 0) - (a.path?.length || 0));
    const prefixMatch = sortedRoutes.find((r: any) => r.path && r.path !== '/' && p.startsWith(r.path.toLowerCase()));
    if (prefixMatch) {
      return {
        title: prefixMatch.title || title,
        description: prefixMatch.description || description,
        image: prefixMatch.image || image,
        url: fullUrl
      };
    }
  }

  // Fallbacks
  if (p.includes('/courses/') && (p.includes('/video/') || p.includes('/quiz/') || p.includes('/exercise/'))) {
    title = "Cutscene - Video Editing Course Session";
    description = "Learn video editing from scratch with our complete course.";
    image = "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop";
  } else if (p.includes('/courses/1')) {
    title = "Cutscene - Video Editing 101";
    description = "Master professional video editing from scratch with Premiere Pro, DaVinci Resolve and After Effects.";
    image = "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop";
  } else if (p.includes('/courses/2')) {
    title = "Cutscene - Web Development Bootcamp";
    description = "Build modern web applications from scratch with React, TypeScript, and Tailwind CSS.";
    image = "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop";
  } else if (p.includes('/courses/3')) {
    title = "Cutscene - Advanced Frontend Engineering";
    description = "Master full-stack web architecture, interactive UIs, and state management.";
    image = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop";
  } else if (p.includes('/courses/4')) {
    title = "Cutscene - VFX & Motion Graphics Masterclass";
    description = "Create stunning visual effects, 3D motion graphics, and compositing like a pro.";
    image = "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/courses')) {
    title = "Cutscene - Video Editing & Tech Courses";
    description = "Explore our complete masterclass curricula in video editing, motion graphics, and web development.";
    image = "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/store')) {
    title = "Cutscene Store - Video Assets, Plugins & LUTs";
    description = "Download high-quality video editing templates, LUTs, light leaks, sound effects, and motion graphic presets.";
    image = "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/resources')) {
    title = "Cutscene Resources - Free Editing Packs";
    description = "Access free editing assets, project files, keyboard shortcut cheat sheets, and creative tools.";
    image = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/student-work')) {
    title = "Cutscene Showcase - Student Edits & Projects";
    description = "Discover amazing video edits, visual effects, and web apps created by Cutscene Academy students.";
    image = "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/support')) {
    title = "Cutscene Support & Help Desk";
    description = "Get instant assistance, reach technical support via WhatsApp or Email, and find FAQs.";
    image = "https://images.unsplash.com/photo-1534536281715-e28d76689b4d?q=80&w=1200&auto=format&fit=crop";
  } else if (p.startsWith('/complete-order') || p.startsWith('/payment')) {
    title = "Cutscene Checkout - Course Enrollment";
    description = "Securely complete your enrollment in Cutscene Academy masterclasses.";
    image = "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop";
  }

  return { title, description, image, url: fullUrl };
}

function renderHtmlWithMeta(htmlTemplate: string, meta: { title: string; description: string; image: string; url: string }) {
  const ogTags = `
    <title>${meta.title}</title>
    <meta name="title" content="${meta.title}" />
    <meta name="description" content="${meta.description}" />

    <!-- Open Graph / Facebook / WhatsApp / Instagram -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${meta.url}" />
    <meta property="og:title" content="${meta.title}" />
    <meta property="og:description" content="${meta.description}" />
    <meta property="og:image" content="${meta.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${meta.url}" />
    <meta name="twitter:title" content="${meta.title}" />
    <meta name="twitter:description" content="${meta.description}" />
    <meta name="twitter:image" content="${meta.image}" />
  `;

  let cleaned = htmlTemplate
    .replace(/<title>.*?<\/title>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["']\s+content=["'][^"']*["']\s*\/?>/gi, '')
    .replace(/<meta\s+content=["'][^"']*["']\s+property=["']og:[^"']+["']\s*\/?>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["']\s+content=["'][^"']*["']\s*\/?>/gi, '')
    .replace(/<meta\s+content=["'][^"']*["']\s+name=["']twitter:[^"']+["']\s*\/?>/gi, '')
    .replace(/<meta\s+name=["'](title|description)["']\s+content=["'][^"']*["']\s*\/?>/gi, '');

  return cleaned.replace('</head>', `${ogTags}\n  </head>`);
}

// --- Payment Layer Helpers (Chargily Pay, SATIM, SlickPay) ---
type PaymentGatewayId = "chargily" | "satim" | "slickpay";

interface ChargilyWebhookRecord {
  checkoutId: string;
  gateway: PaymentGatewayId;
  eventType: string;
  status: string;
  receivedAt: string;
}

interface PaymentNotificationRecord {
  id: string;
  checkoutId: string;
  gateway: PaymentGatewayId;
  userId: string;
  orderType: string;
  itemId: string;
  amount: number;
  currency: string;
  status: "paid" | "failed" | "pending";
  title: string;
  message: string;
  source: "webhook" | "verify";
  receivedAt: string;
  read: boolean;
}

const ADMIN_EMAIL = "aminerouabhia14@gmail.com";
const CHARGILY_WEBHOOK_CACHE_MAX = 500;
const chargilyWebhookEvents = new Map<string, ChargilyWebhookRecord>();
const paymentNotifications = new Map<string, PaymentNotificationRecord>();

function recordChargilyWebhookEvent(record: ChargilyWebhookRecord) {
  if (chargilyWebhookEvents.has(record.checkoutId)) {
    chargilyWebhookEvents.delete(record.checkoutId);
  }
  chargilyWebhookEvents.set(record.checkoutId, record);
  if (chargilyWebhookEvents.size > CHARGILY_WEBHOOK_CACHE_MAX) {
    const oldestKey = chargilyWebhookEvents.keys().next().value;
    if (oldestKey) chargilyWebhookEvents.delete(oldestKey);
  }
}

function recordPaymentNotification(record: PaymentNotificationRecord) {
  const existing = paymentNotifications.get(record.checkoutId);
  const merged: PaymentNotificationRecord = existing
    ? {
        ...existing,
        ...record,
        source: existing.source === "webhook" ? "webhook" : record.source,
        read: existing.read && record.read,
      }
    : record;

  if (paymentNotifications.has(merged.checkoutId)) {
    paymentNotifications.delete(merged.checkoutId);
  }
  paymentNotifications.set(merged.checkoutId, merged);
  if (paymentNotifications.size > CHARGILY_WEBHOOK_CACHE_MAX) {
    const oldestKey = paymentNotifications.keys().next().value;
    if (oldestKey) paymentNotifications.delete(oldestKey);
  }
}

function getFirebaseAppletConfig(): { projectId: string; firestoreDatabaseId: string } | null {
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    if (!parsed?.projectId) return null;
    return {
      projectId: String(parsed.projectId),
      firestoreDatabaseId: String(parsed.firestoreDatabaseId || "(default)"),
    };
  } catch {
    return null;
  }
}

function getFirebaseAdminAuth() {
  const cfg = getFirebaseAppletConfig();
  if (!cfg) {
    throw new Error("Firebase configuration file is missing on the server.");
  }
  const adminApp = getApps().length > 0 ? getApp() : initializeApp({ projectId: cfg.projectId });
  return getAuth(adminApp);
}

async function verifyFirebaseBearer(
  req: express.Request
): Promise<{ uid: string; email?: string; idToken: string } | null> {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) return null;
  try {
    const decoded = await getFirebaseAdminAuth().verifyIdToken(idToken);
    return { uid: decoded.uid, email: decoded.email, idToken };
  } catch {
    return null;
  }
}

function getChargilyConfig() {
  const secretKey = (process.env.CHARGILY_SECRET_KEY || "").trim();
  const isTest = secretKey.startsWith("test_sk_");
  const apiBase = isTest
    ? "https://pay.chargily.net/test/api/v2"
    : "https://pay.chargily.net/api/v2";
  return { secretKey, isTest, apiBase };
}

function getSatimConfig() {
  const userName = (process.env.SATIM_USER_NAME || "").trim();
  const password = (process.env.SATIM_PASSWORD || "").trim();
  const terminalId = (process.env.SATIM_TERMINAL_ID || "").trim();
  const apiBase = (process.env.SATIM_API_BASE || "https://test.satim.dz/payment/rest").trim().replace(/\/+$/, "");
  const configured = Boolean(userName && password && terminalId);
  const isTest = apiBase.includes("test");
  return { userName, password, terminalId, apiBase, configured, isTest };
}

function getSlickPayConfig() {
  const publicKey = (process.env.SLICKPAY_PUBLIC_KEY || "").trim();
  const apiBase = (process.env.SLICKPAY_API_BASE || "https://prodapi.slick-pay.com/api/v2").trim().replace(/\/+$/, "");
  const configured = Boolean(publicKey);
  const isTest = apiBase.includes("devapi") || apiBase.includes("sandbox");
  return { publicKey, apiBase, configured, isTest };
}

function getPublicPaymentGateways() {
  const chargily = getChargilyConfig();
  const satim = getSatimConfig();
  const slickpay = getSlickPayConfig();

  return [
    {
      id: "chargily" as PaymentGatewayId,
      name: "Chargily Pay",
      description: "EDAHABIA, CIB & Chargily App",
      configured: Boolean(chargily.secretKey),
      mode: chargily.secretKey ? (chargily.isTest ? "test" : "live") : "unconfigured",
    },
    {
      id: "satim" as PaymentGatewayId,
      name: "SATIM",
      description: "Direct CIB / EDAHABIA interbank gateway",
      configured: satim.configured,
      mode: satim.configured ? (satim.isTest ? "test" : "live") : "unconfigured",
    },
    {
      id: "slickpay" as PaymentGatewayId,
      name: "SlickPay",
      description: "Algerian online card payment gateway",
      configured: slickpay.configured,
      mode: slickpay.configured ? (slickpay.isTest ? "test" : "live") : "unconfigured",
    },
  ];
}

function parseFirestoreValue(value: any): any {
  if (!value || typeof value !== "object") return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("booleanValue" in value) return Boolean(value.booleanValue);
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    const vals = value.arrayValue?.values || [];
    return vals.map(parseFirestoreValue);
  }
  if ("mapValue" in value) {
    const out: Record<string, any> = {};
    const fields = value.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = parseFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function parseNumericPrice(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string") return NaN;
  const cleaned = value.trim().replace(/\s+/g, "");
  if (!cleaned) return NaN;
  if (/^\d+(\.\d+)?$/.test(cleaned)) return Number(cleaned);
  const withoutThousands = cleaned.replace(/,/g, "");
  const match = withoutThousands.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : NaN;
}

async function fetchFirestoreDocument(
  collectionName: string,
  docId: string,
  idToken?: string
): Promise<Record<string, any> | null> {
  const cfg = getFirebaseAppletConfig();
  if (!cfg) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents/${encodeURIComponent(collectionName)}/${encodeURIComponent(docId)}`;
  try {
    const res = await axios.get(url, {
      timeout: 5000,
      headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
    });
    const fields = res.data?.fields;
    if (!fields || typeof fields !== "object") return null;
    const out: Record<string, any> = { id: docId };
    for (const [k, v] of Object.entries(fields)) {
      out[k] = parseFirestoreValue(v);
    }
    return out;
  } catch (err: any) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
}

async function resolveAuthoritativeOrder(
  orderType: "course" | "offer" | "plan" | "store",
  itemId: string,
  duration?: string,
  idToken?: string
): Promise<{ amount: number; title: string; courseIds?: string[] } | null> {
  if (orderType === "course") {
    const docData = await fetchFirestoreDocument("courses", itemId, idToken);
    if (!docData) return null;
    const rawPrice = parseNumericPrice(docData.regionalPrices?.DZ ?? docData.price);
    if (!Number.isFinite(rawPrice)) return null;
    return {
      amount: Math.round(rawPrice),
      title: String(docData.title || `Course ${itemId}`),
    };
  }

  if (orderType === "offer") {
    const docData = await fetchFirestoreDocument("special_offers", itemId, idToken);
    if (!docData) return null;
    const rawPrice = parseNumericPrice(docData.regionalPrices?.DZ ?? docData.price);
    if (!Number.isFinite(rawPrice)) return null;
    return {
      amount: Math.round(rawPrice),
      title: String(docData.titleEn || docData.title || `Bundle Offer ${itemId}`),
      courseIds: Array.isArray(docData.courseIds) ? docData.courseIds.map(String) : undefined,
    };
  }

  if (orderType === "plan") {
    const docData = await fetchFirestoreDocument("plans", itemId, idToken);
    if (!docData) return null;
    let rawPrice = parseNumericPrice(docData.regionalPrices?.DZ ?? docData.rawPrice);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      rawPrice = parseNumericPrice(docData.price);
    }
    if (!Number.isFinite(rawPrice)) return null;
    return {
      amount: Math.round(rawPrice),
      title: String(docData.name || `Plan ${itemId}`),
    };
  }

  if (orderType === "store") {
    const docData = await fetchFirestoreDocument("store_products", itemId, idToken);
    if (!docData || !docData.durations || typeof docData.durations !== "object") return null;
    if (!duration || !Object.prototype.hasOwnProperty.call(docData.durations, duration)) return null;
    const rawPrice = parseNumericPrice(docData.durations[duration]);
    if (!Number.isFinite(rawPrice)) return null;
    return {
      amount: Math.round(rawPrice),
      title: `${String(docData.name || "Store Subscription")} (${duration})`,
    };
  }

  return null;
}

function getTrustedBaseUrl(req: express.Request): string | null {
  const rawProto = req.headers["x-forwarded-proto"]
    ? String(req.headers["x-forwarded-proto"]).split(",")[0].trim().toLowerCase()
    : req.protocol.toLowerCase();
  const proto = rawProto === "https" || rawProto === "http" ? rawProto : "https";

  const rawHost = req.headers["x-forwarded-host"]
    ? String(req.headers["x-forwarded-host"]).split(",")[0].trim()
    : String(req.get("host") || "").trim();

  if (!rawHost || !/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    return null;
  }
  return `${proto}://${rawHost}`;
}

function isPublicHttpsUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isValidGatewayCheckoutUrl(gateway: PaymentGatewayId, urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (gateway === "chargily") {
      return host === "pay.chargily.net" || host.endsWith(".chargily.net");
    }
    if (gateway === "satim") {
      return host === "satim.dz" || host.endsWith(".satim.dz");
    }
    if (gateway === "slickpay") {
      return host === "slick-pay.com" || host.endsWith(".slick-pay.com");
    }
    return false;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Webhook handler (HMAC-SHA256 verified) — MUST read raw JSON before express.json()
  const handleChargilyWebhook = (req: express.Request, res: express.Response) => {
    try {
      const { secretKey } = getChargilyConfig();
      if (!secretKey) {
        return res.status(503).json({ error: "Chargily webhook secret is not configured." });
      }

      const signatureHeader = String(req.headers["signature"] || "").trim();
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");
      if (!signatureHeader || rawBody.length === 0) {
        return res.status(400).json({ error: "Missing webhook signature or body." });
      }

      const computedSignature = crypto
        .createHmac("sha256", secretKey)
        .update(rawBody)
        .digest("hex");

      const sigBuf = Buffer.from(signatureHeader, "utf8");
      const expectedBuf = Buffer.from(computedSignature, "utf8");
      if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return res.status(403).json({ error: "Invalid webhook signature." });
      }

      const event = JSON.parse(rawBody.toString("utf8"));
      const eventType = String(event?.type || "unknown");
      const checkoutObj = event?.data || {};
      const checkoutId = String(checkoutObj?.id || "");
      const status = String(checkoutObj?.status || eventType).toLowerCase();
      const receivedAt = new Date().toISOString();

      if (checkoutId && /^[a-zA-Z0-9_-]{6,100}$/.test(checkoutId)) {
        const isPaid = status === "paid" || eventType === "checkout.paid";
        recordChargilyWebhookEvent({
          checkoutId,
          gateway: "chargily",
          eventType,
          status: isPaid ? "paid" : status,
          receivedAt,
        });

        const meta = checkoutObj?.metadata && typeof checkoutObj.metadata === "object"
          ? checkoutObj.metadata
          : {};
        const amount = Number(checkoutObj?.amount || meta?.expectedAmount || 0);
        const currency = String(checkoutObj?.currency || "dzd").toUpperCase();

        recordPaymentNotification({
          id: `notif_${checkoutId}`,
          checkoutId,
          gateway: "chargily",
          userId: String(meta?.userId || ""),
          orderType: String(meta?.orderType || "course"),
          itemId: String(meta?.itemId || ""),
          amount,
          currency,
          status: isPaid ? "paid" : status === "failed" || status === "canceled" ? "failed" : "pending",
          title: isPaid ? "Client has paid" : "Payment update",
          message: isPaid
            ? `Chargily Pay confirmed ${amount.toLocaleString()} ${currency} via webhook.`
            : `Chargily Pay webhook status: ${status}.`,
          source: "webhook",
          receivedAt,
          read: false,
        });
      }

      return res.status(200).json({ received: true });
    } catch (err: any) {
      console.error("Chargily webhook error:", err?.message || err);
      return res.status(400).json({ error: "Invalid webhook payload." });
    }
  };

  app.post("/api/chargily/webhook", express.raw({ type: "application/json", limit: "1mb" }), handleChargilyWebhook);
  app.post("/api/payments/webhook/chargily", express.raw({ type: "application/json", limit: "1mb" }), handleChargilyWebhook);

  app.use(express.json());
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && req.path.startsWith("/api/") && (err instanceof SyntaxError || err.type === "entity.parse.failed")) {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
    return next(err);
  });

  // Public payment layer status (never exposes secrets)
  app.get("/api/payments/gateways", (_req, res) => {
    return res.json({ gateways: getPublicPaymentGateways() });
  });

  // Webhook placeholder endpoints for SATIM / SlickPay adapters
  app.post("/api/payments/webhook/:gateway", (req, res) => {
    const gateway = String(req.params.gateway || "").toLowerCase();
    if (gateway === "satim") {
      const cfg = getSatimConfig();
      if (!cfg.configured) {
        return res.status(503).json({ error: "SATIM gateway credentials are not configured yet." });
      }
      return res.status(501).json({ error: "SATIM uses return-URL confirmation via /api/payments/verify-checkout." });
    }
    if (gateway === "slickpay") {
      const cfg = getSlickPayConfig();
      if (!cfg.configured) {
        return res.status(503).json({ error: "SlickPay gateway credentials are not configured yet." });
      }
      return res.status(501).json({ error: "SlickPay webhook signature verification awaits merchant webhook configuration." });
    }
    return res.status(404).json({ error: "Unknown payment gateway." });
  });

  // Payment Layer: Code to generate gateway checkout session (Chargily / SATIM / SlickPay)
  const handleCreateCheckout = async (req: express.Request, res: express.Response) => {
    try {
      const decodedUser = await verifyFirebaseBearer(req);
      if (!decodedUser) {
        return res.status(401).json({ error: "Authentication required to start payment." });
      }

      const {
        gateway: rawGateway,
        orderType,
        itemId,
        duration,
        softwareId,
        enrollmentDocId,
        paymentMethod,
        locale,
        customer,
      } = req.body || {};

      const allowedGateways: PaymentGatewayId[] = ["chargily", "satim", "slickpay"];
      const gateway: PaymentGatewayId = allowedGateways.includes(rawGateway) ? rawGateway : "chargily";

      const allowedOrderTypes = ["course", "offer", "plan", "store"];
      if (!allowedOrderTypes.includes(orderType)) {
        return res.status(400).json({ error: "Invalid order type." });
      }

      const cleanItemId = String(itemId || "").trim();
      if (!cleanItemId || !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanItemId)) {
        return res.status(400).json({ error: "Invalid item identifier." });
      }

      const cleanDuration = duration ? String(duration).trim().slice(0, 64) : undefined;
      const cleanSoftwareId = softwareId ? String(softwareId).trim().slice(0, 48) : "";
      const cleanEnrollmentDocId = enrollmentDocId && /^[a-zA-Z0-9_-]{1,128}$/.test(String(enrollmentDocId).trim())
        ? String(enrollmentDocId).trim()
        : "";

      const allowedMethods = ["edahabia", "cib", "chargily_app"];
      const chosenMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : "edahabia";

      const allowedLocales = ["en", "fr", "ar"];
      const chosenLocale = allowedLocales.includes(locale) ? locale : "en";

      const fullName = String(customer?.fullName || "").trim().slice(0, 120);
      const email = String(customer?.email || decodedUser.email || "").trim().slice(0, 160);
      const phone = String(customer?.phone || "").trim().slice(0, 32);

      if (!fullName || !email || !phone) {
        return res.status(400).json({ error: "Full name, email, and phone number are required." });
      }

      const resolved = await resolveAuthoritativeOrder(
        orderType,
        cleanItemId,
        cleanDuration,
        decodedUser.idToken
      );
      if (!resolved) {
        return res.status(404).json({ error: "Order item could not be verified on the server." });
      }

      if (!Number.isInteger(resolved.amount) || resolved.amount < 50) {
        return res.status(400).json({ error: "Minimum payment amount is 50 DZD." });
      }

      const baseUrl = getTrustedBaseUrl(req);
      if (!baseUrl) {
        return res.status(400).json({ error: "Could not determine a valid return URL host." });
      }

      // Dedicated React Router success and cancel pages
      const successUrl = `${baseUrl}/payment/success?provider=${gateway}`;
      const cancelUrl = `${baseUrl}/payment/cancel?provider=${gateway}`;
      const webhookUrl = `${baseUrl}/api/payments/webhook/${gateway}`;

      const metadata: Record<string, string> = {
        gateway,
        orderType,
        itemId: cleanItemId,
        userId: decodedUser.uid,
        fullName,
        email,
        phone,
        expectedAmount: String(resolved.amount),
      };
      if (cleanDuration) metadata.duration = cleanDuration;
      if (cleanSoftwareId) metadata.softwareId = cleanSoftwareId;
      if (cleanEnrollmentDocId) metadata.enrollmentDocId = cleanEnrollmentDocId;
      if (resolved.courseIds?.length) metadata.courseIds = resolved.courseIds.join(",");

      if (gateway === "satim") {
        const satim = getSatimConfig();
        if (!satim.configured) {
          return res.status(503).json({
            error: "SATIM is not configured yet. Add SATIM_USER_NAME, SATIM_PASSWORD, and SATIM_TERMINAL_ID in server secrets, or use Chargily Pay.",
          });
        }
        const orderNumber = `CS${Date.now()}`.slice(0, 20);
        const params = new URLSearchParams({
          userName: satim.userName,
          password: satim.password,
          orderNumber,
          amount: String(resolved.amount * 100),
          currency: "012",
          returnUrl: successUrl,
          failUrl: cancelUrl,
          language: chosenLocale,
          jsonParams: JSON.stringify({
            force_terminal_id: satim.terminalId,
            udf1: cleanItemId,
            udf2: orderType,
          }),
        });
        const satimRes = await axios.get(`${satim.apiBase}/register.do?${params.toString()}`, {
          timeout: 15000,
        });
        const checkoutId = String(satimRes.data?.orderId || "");
        const checkoutUrl = String(satimRes.data?.formUrl || "");
        if (!checkoutId || !checkoutUrl || !isValidGatewayCheckoutUrl("satim", checkoutUrl)) {
          return res.status(502).json({
            error: String(satimRes.data?.errorMessage || "Unexpected response received from SATIM."),
          });
        }
        return res.json({
          gateway: "satim",
          checkoutId,
          checkoutUrl,
          mode: satim.isTest ? "test" : "live",
          amount: resolved.amount,
          currency: "dzd",
        });
      }

      if (gateway === "slickpay") {
        const slickpay = getSlickPayConfig();
        if (!slickpay.configured) {
          return res.status(503).json({
            error: "SlickPay is not configured yet. Add SLICKPAY_PUBLIC_KEY in server secrets, or use Chargily Pay.",
          });
        }
        const slickRes = await axios.post(
          `${slickpay.apiBase}/users/invoices`,
          {
            amount: resolved.amount,
            url: successUrl,
            name: fullName,
            email,
            phone,
            items: [
              {
                name: resolved.title.slice(0, 120),
                price: resolved.amount,
                quantity: 1,
              },
            ],
          },
          {
            headers: {
              Authorization: `Bearer ${slickpay.publicKey}`,
              "Content-Type": "application/json",
            },
            timeout: 15000,
          }
        );
        const checkoutId = String(slickRes.data?.id || "");
        const checkoutUrl = String(slickRes.data?.url || "");
        if (!checkoutId || !checkoutUrl || !isValidGatewayCheckoutUrl("slickpay", checkoutUrl)) {
          return res.status(502).json({ error: "Unexpected response received from SlickPay." });
        }
        return res.json({
          gateway: "slickpay",
          checkoutId,
          checkoutUrl,
          mode: slickpay.isTest ? "test" : "live",
          amount: resolved.amount,
          currency: "dzd",
        });
      }

      // Default / primary gateway: Chargily Pay V2
      const { secretKey, isTest, apiBase } = getChargilyConfig();
      if (!secretKey) {
        return res.status(503).json({
          error: "Chargily Pay is not configured yet. Please add CHARGILY_SECRET_KEY in server secrets.",
        });
      }

      const payload: Record<string, any> = {
        amount: resolved.amount,
        currency: "dzd",
        payment_method: chosenMethod,
        success_url: successUrl,
        failure_url: cancelUrl,
        description: `Cutscene Academy - ${resolved.title}`.slice(0, 200),
        locale: chosenLocale,
        metadata,
      };

      if (isPublicHttpsUrl(webhookUrl)) {
        payload.webhook_endpoint = webhookUrl;
      }

      const chargilyRes = await axios.post(`${apiBase}/checkouts`, payload, {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      });

      const checkoutId = String(chargilyRes.data?.id || "");
      const checkoutUrl = String(chargilyRes.data?.checkout_url || "");
      if (!checkoutId || !checkoutUrl || !isValidGatewayCheckoutUrl("chargily", checkoutUrl)) {
        return res.status(502).json({ error: "Unexpected response received from Chargily Pay." });
      }

      return res.json({
        gateway: "chargily",
        checkoutId,
        checkoutUrl,
        mode: isTest ? "test" : "live",
        amount: resolved.amount,
        currency: "dzd",
      });
    } catch (err: any) {
      const apiStatus = err?.response?.status;
      const responseData = err?.response?.data;
      const isFirestoreError =
        typeof err?.config?.url === "string" &&
        err.config.url.includes("firestore.googleapis.com");

      if (isFirestoreError) {
        console.error(
          "Payment order lookup error:",
          apiStatus || "",
          responseData?.error?.message || err?.message
        );
        return res.status(apiStatus === 403 ? 403 : 502).json({
          error:
            apiStatus === 403
              ? "Unable to verify order pricing due to database permissions."
              : "Unable to verify order pricing right now. Please try again.",
        });
      }

      const validationErrors = responseData?.errors;
      const firstValidationMsg =
        validationErrors && typeof validationErrors === "object"
          ? Object.values(validationErrors)
              .flat()
              .find((v) => typeof v === "string" && v.trim())
          : undefined;

      const rawApiMessage =
        typeof responseData?.message === "string" && responseData.message.trim()
          ? responseData.message.trim()
          : typeof firstValidationMsg === "string"
            ? firstValidationMsg.trim()
            : "";

      console.error("Payment create-checkout error:", apiStatus || "", rawApiMessage || err?.message);

      if (apiStatus === 401 || apiStatus === 403) {
        return res.status(502).json({
          error: "The payment gateway rejected the server API credentials. Please verify your server secrets.",
        });
      }

      return res.status(apiStatus === 400 || apiStatus === 422 ? apiStatus : 502).json({
        error: rawApiMessage || "Failed to create payment checkout session. Please try again.",
      });
    }
  };

  app.post("/api/chargily/create-checkout", handleCreateCheckout);
  app.post("/api/payments/create-checkout", handleCreateCheckout);

  // Payment Layer: Verify checkout status directly from the payment gateway API for the signed-in owner
  const handleVerifyCheckout = async (req: express.Request, res: express.Response) => {
    try {
      const decodedUser = await verifyFirebaseBearer(req);
      if (!decodedUser) {
        return res.status(401).json({ error: "Authentication required to verify payment." });
      }

      const rawGateway = String(req.body?.gateway || "chargily").toLowerCase();
      const checkoutId = String(req.body?.checkoutId || "").trim();
      if (!checkoutId || !/^[a-zA-Z0-9_-]{6,100}$/.test(checkoutId)) {
        return res.status(400).json({ error: "Invalid checkout ID." });
      }

      if (rawGateway === "satim") {
        const satim = getSatimConfig();
        if (!satim.configured) {
          return res.status(503).json({ error: "SATIM is not configured on the server yet." });
        }
        const params = new URLSearchParams({
          userName: satim.userName,
          password: satim.password,
          orderId: checkoutId,
          language: "en",
        });
        const satimRes = await axios.get(`${satim.apiBase}/confirmOrder.do?${params.toString()}`, {
          timeout: 15000,
        });
        const orderStatus = Number(satimRes.data?.orderStatus);
        const paid = orderStatus === 2;
        const status = paid ? "paid" : orderStatus === 6 ? "failed" : "pending";
        const amount = Math.round(Number(satimRes.data?.amount || 0) / 100);
        return res.json({
          verified: true,
          gateway: "satim",
          paid,
          status,
          checkoutId,
          amount,
          currency: "dzd",
          paymentMethod: "cib",
          metadata: {},
          webhookConfirmed: false,
        });
      }

      if (rawGateway === "slickpay") {
        const slickpay = getSlickPayConfig();
        if (!slickpay.configured) {
          return res.status(503).json({ error: "SlickPay is not configured on the server yet." });
        }
        const slickRes = await axios.get(
          `${slickpay.apiBase}/users/invoices/${encodeURIComponent(checkoutId)}`,
          {
            headers: { Authorization: `Bearer ${slickpay.publicKey}` },
            timeout: 15000,
          }
        );
        const data = slickRes.data?.data || slickRes.data || {};
        const completed = Boolean(data?.completed);
        return res.json({
          verified: true,
          gateway: "slickpay",
          paid: completed,
          status: completed ? "paid" : "pending",
          checkoutId,
          amount: Number(data?.amount || 0),
          currency: "dzd",
          paymentMethod: "slickpay",
          metadata: {},
          webhookConfirmed: false,
        });
      }

      const { secretKey, apiBase } = getChargilyConfig();
      if (!secretKey) {
        return res.status(503).json({
          error: "Chargily Pay is not configured yet. Please add CHARGILY_SECRET_KEY in server secrets.",
        });
      }

      const chargilyRes = await axios.get(`${apiBase}/checkouts/${encodeURIComponent(checkoutId)}`, {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        timeout: 15000,
      });

      const checkout = chargilyRes.data || {};
      const metadata: Record<string, string> = {};
      if (checkout.metadata && typeof checkout.metadata === "object") {
        for (const [k, v] of Object.entries(checkout.metadata)) {
          metadata[k] = String(v ?? "");
        }
      }

      if (metadata.userId && metadata.userId !== decodedUser.uid) {
        return res.status(403).json({ error: "You are not authorized to verify this checkout." });
      }

      const status = String(checkout.status || "pending").toLowerCase();
      const paid = status === "paid";
      const webhookRecord = chargilyWebhookEvents.get(checkoutId);
      const amount = Number(checkout.amount || 0);
      const currency = String(checkout.currency || "dzd");

      if (paid) {
        recordPaymentNotification({
          id: `notif_${checkoutId}`,
          checkoutId,
          gateway: "chargily",
          userId: metadata.userId || decodedUser.uid,
          orderType: metadata.orderType || "course",
          itemId: metadata.itemId || "",
          amount,
          currency: currency.toUpperCase(),
          status: "paid",
          title: "Client has paid",
          message: `Payment of ${amount.toLocaleString()} ${currency.toUpperCase()} verified via Chargily Pay.`,
          source: webhookRecord?.status === "paid" ? "webhook" : "verify",
          receivedAt: webhookRecord?.receivedAt || new Date().toISOString(),
          read: false,
        });
      }

      return res.json({
        verified: true,
        gateway: "chargily",
        paid,
        status,
        checkoutId,
        amount,
        currency,
        paymentMethod: checkout.payment_method ? String(checkout.payment_method) : null,
        metadata,
        webhookConfirmed: Boolean(webhookRecord && webhookRecord.status === "paid"),
      });
    } catch (err: any) {
      const apiStatus = err?.response?.status;
      console.error("Payment verify-checkout error:", apiStatus || "", err?.response?.data || err?.message);
      return res.status(apiStatus === 404 ? 404 : 502).json({
        error: "Could not verify payment status with the payment gateway.",
      });
    }
  };

  app.post("/api/chargily/verify-checkout", handleVerifyCheckout);
  app.post("/api/payments/verify-checkout", handleVerifyCheckout);

  // Payment Notifications ("client has paid" events triggered by webhook/verification)
  app.get("/api/payments/notifications", async (req, res) => {
    const decodedUser = await verifyFirebaseBearer(req);
    if (!decodedUser) {
      return res.status(401).json({ error: "Authentication required." });
    }
    const isAdminUser = decodedUser.email?.toLowerCase() === ADMIN_EMAIL;
    const checkoutFilter = String(req.query.checkoutId || "").trim();

    const items = Array.from(paymentNotifications.values())
      .filter((n) => (isAdminUser ? true : n.userId === decodedUser.uid))
      .filter((n) => (checkoutFilter ? n.checkoutId === checkoutFilter : true))
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
      .slice(0, 50);

    return res.json({ notifications: items });
  });

  app.post("/api/payments/notifications/read", async (req, res) => {
    const decodedUser = await verifyFirebaseBearer(req);
    if (!decodedUser) {
      return res.status(401).json({ error: "Authentication required." });
    }
    const isAdminUser = decodedUser.email?.toLowerCase() === ADMIN_EMAIL;
    const checkoutId = String(req.body?.checkoutId || "").trim();

    let updated = 0;
    for (const [key, item] of paymentNotifications.entries()) {
      if (!isAdminUser && item.userId !== decodedUser.uid) continue;
      if (checkoutId && item.checkoutId !== checkoutId) continue;
      paymentNotifications.set(key, { ...item, read: true });
      updated += 1;
    }

    return res.json({ updated });
  });

  // Gemini Share Progress Image Generation
  app.post("/api/share-progress", async (req, res) => {
    try {
      const { courseName, progressPercent, studentName } = req.body;
      if (!courseName || progressPercent === undefined) {
        return res.status(400).json({ error: "courseName and progressPercent are required." });
      }

      const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
      if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API key is not configured." });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const studentString = studentName ? `for student ${studentName}` : "";
      const promptText = `Create a beautiful, professional, high-end 16:9 social media sharing card ${studentString} celebrating completing ${progressPercent}% of the course "${courseName}" at Cutscene Academy. The design must be extremely modern, clean, with a sleek dark slate background, elegant purple neon glows and light accents. It should display "CUTSCENE ACADEMY", the course title "${courseName}", and "${progressPercent}% COMPLETED" in bold, elegant, high-contrast futuristic typography. Minimalist, high quality, flat design UI dashboard style, photorealistic graphic design.`;

      console.log(`Generating progress share image for "${courseName}" (${progressPercent}%) using gemini-2.5-flash-image...`);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              text: promptText,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          },
        },
      });

      let base64Image = null;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (base64Image) {
        res.json({ success: true, image: `data:image/png;base64,${base64Image}` });
      } else {
        console.error("No inlineData image found in response parts.");
        res.status(500).json({ error: "Failed to generate image bytes from Gemini." });
      }
    } catch (error: any) {
      console.error("Gemini Image Gen Error:", error.message || error);
      res.status(500).json({ error: "Failed to generate image via Gemini API." });
    }
  });

  const SIGNING_SECRET = "bunny-custom-signing-secret-123456";

  // Endpoint to issue a secure, signed upload URL/parameters
  app.post("/api/bunny-upload-signed-url", async (req, res) => {
    try {
      let { filename } = req.body || {};
      if (!filename || typeof filename !== "string" || !filename.trim()) {
        filename = `upload_${Date.now()}.jpg`;
      }

      // Generate sanitized unique filename
      const timestamp = Date.now();
      const extension = path.extname(filename) || ".jpg";
      const baseName = path.basename(filename, extension);
      const sanitizedBase = baseName.replace(/[^a-zA-Z0-9.\-_]/g, "_") || "file";
      const uniqueFilename = `${timestamp}-${sanitizedBase}${extension}`;
      
      const expires = Math.floor(Date.now() / 1000) + 1200; // valid for 20 minutes
      
      // Sign the filename and expiration to prevent URL tampering
      const signature = crypto
        .createHmac("sha256", SIGNING_SECRET)
        .update(`${uniqueFilename}:${expires}`)
        .digest("hex");

      const uploadUrl = `/api/bunny-upload?filename=${encodeURIComponent(uniqueFilename)}&expires=${expires}&signature=${signature}`;

      res.json({
        uploadUrl,
        uniqueFilename,
        expires
      });
    } catch (error: any) {
      console.error("Error generating signed upload parameters:", error);
      res.status(500).json({ error: "Failed to generate upload signature." });
    }
  });

  // Proxy endpoint carrying out the actual secure upload stream
  app.put("/api/bunny-upload", express.raw({ type: "*/*", limit: "250mb" }), async (req, res) => {
    try {
      const { filename, expires, signature } = req.query;

      if (!filename || !expires || !signature) {
        return res.status(400).json({ error: "Missing required parameters." });
      }

      // 1. Verify expiration
      if (Math.floor(Date.now() / 1000) > parseInt(expires as string, 10)) {
        return res.status(403).json({ error: "Temporary upload URL has expired." });
      }

      // 2. Cryptographically verify signature
      const expectedSignature = crypto
        .createHmac("sha256", SIGNING_SECRET)
        .update(`${filename}:${expires}`)
        .digest("hex");

      if (signature !== expectedSignature) {
        return res.status(403).json({ error: "Invalid signature authorization." });
      }

      // 3. Securely proxy the payload to BunnyCDN Storage API
      const fileBuffer = req.body;
      if (!fileBuffer || fileBuffer.length === 0) {
        return res.status(400).json({ error: "No payload stream provided." });
      }

      const bunnyStorageZone = process.env.BUNNY_STORAGE_ZONE || "cutscene-storage";
      const bunnyAccessKey = process.env.BUNNY_ACCESS_KEY || "de0028e8-d60e-41f8-aa8d9c23763b-0610-4dd6";
      const rawRegion = (process.env.BUNNY_STORAGE_REGION || "").trim().toLowerCase();
      // Default Falkenstein/DE region has no subdomain prefix on the storage endpoint
      const isDefaultRegion = !rawRegion || rawRegion === "de" || rawRegion === "default";
      const bunnyRegion = isDefaultRegion ? "" : rawRegion;
      const bunnyPullZone = process.env.BUNNY_PULL_ZONE || "cutscenedz.b-cdn.net";

      const host = bunnyRegion ? `${bunnyRegion}.storage.bunnycdn.com` : "storage.bunnycdn.com";
      const targetUrl = `https://${host}/${bunnyStorageZone}/${filename}`;

      console.log(`Secured signed upload incoming: Proxying ${filename} to BunnyCDN Storage on ${host}...`);

      const response = await axios.put(targetUrl, fileBuffer, {
        headers: {
          AccessKey: bunnyAccessKey,
          "Content-Type": "application/octet-stream"
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });

      console.log(`BunnyCDN response code: ${response.status}`);

      const publicUrl = `https://${bunnyPullZone}/${filename}`;

      res.json({
        success: true,
        filename,
        publicUrl
      });
    } catch (error: any) {
      console.error("BunnyCDN Edge Upload error:", error.response?.data || error.message);
      res.status(500).json({ error: "Failed to deliver file to BunnyCDN Storage API." });
    }
  });

  // Google Search Console verification
  app.get("/google6a12a3d2ac0ead47.html", (_req, res) => {
    res.type("html").send("google-site-verification: google6a12a3d2ac0ead47.html");
  });

  // XML Sitemap for search engines & Google Search Console
  app.get("/sitemap.xml", (_req, res) => {
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Core Main Pages -->
  <url>
    <loc>https://cutscene-academy.com/</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/courses</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/store</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/resources</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/student-work</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/support</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Individual Courses -->
  <url>
    <loc>https://cutscene-academy.com/courses/1</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/courses/2</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/courses/3</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/courses/4</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>

  <!-- Legal & Account Pages -->
  <url>
    <loc>https://cutscene-academy.com/login</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/terms-and-conditions</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://cutscene-academy.com/privacy-policy</loc>
    <lastmod>2026-08-03</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>`;
    res.type("application/xml").send(sitemapXml);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { index: false }));

    app.get("*all", async (req, res) => {
      try {
        const indexPath = path.join(distPath, "index.html");
        if (fs.existsSync(indexPath)) {
          const template = fs.readFileSync(indexPath, "utf-8");
          const protocol = req.headers["x-forwarded-proto"] ? String(req.headers["x-forwarded-proto"]) : req.protocol;
          const host = req.headers["x-forwarded-host"] ? String(req.headers["x-forwarded-host"]) : req.get("host") || "cutscene-academy.com";

          const seoConfig = await getFirestoreSeoConfig();
          const meta = getOgMetadataForPath(req.path, host, protocol, seoConfig);
          const html = renderHtmlWithMeta(template, meta);
          return res.status(200).set({ "Content-Type": "text/html" }).end(html);
        }
      } catch (err) {
        console.error("Error rendering index.html with OG meta tags:", err);
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
