import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  PRODUCTS,
  Order,
  OrderItemSnapshot,
  PaymentMethod,
  SizeOption,
  UserProfile,
} from './src/data/catalog.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

interface StoredUser extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface StoreData {
  users: StoredUser[];
  orders: Order[];
  contacts: ContactMessage[];
  newsletterEmails: string[];
}

const SEED_ORDERS: Order[] = [
  {
    orderNumber: 'WL-2026-1042',
    customerName: 'Hamza Tariq',
    email: 'hamza.tariq@example.pk',
    phone: '+92 300 4128901',
    address: 'House 42, Street 7, DHA Phase 5',
    city: 'Lahore',
    postalCode: '54792',
    paymentMethod: 'cod',
    paymentLabel: 'Cash on Delivery',
    couponCode: 'LEOPARD15',
    subtotalPkr: 11700,
    discountPkr: 1755,
    shippingPkr: 0,
    totalPkr: 9945,
    status: 'Dispatched',
    courier: 'TCS Priority Express · Track #77829104',
    trackingNote: 'Package cleared Lahore Hub and is en route to destination hub.',
    createdAt: '2026-11-28T14:20:00.000Z',
    estimatedDelivery: '1–2 Business Days',
    items: [
      {
        productId: 'wl-cargo-01',
        sku: 'WL-PT-101',
        name: 'Vanguard Tapered Utility Cargo',
        image: '/src/assets/images/pants_cargo_utility_1796103402280.jpg',
        size: 'L',
        color: 'Jet Black',
        quantity: 1,
        unitPricePkr: 6850,
        lineTotalPkr: 6850,
      },
      {
        productId: 'wl-polo-01',
        sku: 'WL-SH-101',
        name: 'Obsidian Knit Pique Polo',
        image: '/src/assets/images/shirt_polo_knit_1796103400894.jpg',
        size: 'L',
        color: 'Obsidian Black',
        quantity: 1,
        unitPricePkr: 4850,
        lineTotalPkr: 4850,
      },
    ],
  },
  {
    orderNumber: 'WL-2026-1039',
    customerName: 'Saad Mahmood',
    email: 'saad.m@example.pk',
    phone: '+92 321 9981204',
    address: 'Plot 14-B, F-7/2',
    city: 'Islamabad',
    postalCode: '44000',
    paymentMethod: 'online',
    paymentLabel: 'Online Card Payment',
    paymentLast4: '4821',
    subtotalPkr: 12850,
    discountPkr: 0,
    shippingPkr: 0,
    totalPkr: 12850,
    status: 'Delivered',
    courier: 'Leopards Overnight · Track #99104512',
    trackingNote: 'Signed and delivered at reception.',
    createdAt: '2026-11-22T10:15:00.000Z',
    estimatedDelivery: 'Delivered Nov 24',
    items: [
      {
        productId: 'wl-button-01',
        sku: 'WL-SH-401',
        name: 'Alabaster Tailored Linen Shirt',
        image: '/src/assets/images/shirt_button_linen_1796103402025.jpg',
        size: 'M',
        color: 'Pure White',
        quantity: 1,
        unitPricePkr: 6250,
        lineTotalPkr: 6250,
      },
      {
        productId: 'wl-trouser-01',
        sku: 'WL-PT-401',
        name: 'Monolith Pleated Tailored Trouser',
        image: '/src/assets/images/pants_trouser_chino_1796103402851.jpg',
        size: 'M',
        color: 'Charcoal',
        quantity: 1,
        unitPricePkr: 6600,
        lineTotalPkr: 6600,
      },
    ],
  },
];

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        orders:
          Array.isArray(parsed.orders) && parsed.orders.length > 0
            ? parsed.orders
            : [...SEED_ORDERS],
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
        newsletterEmails: Array.isArray(parsed.newsletterEmails)
          ? parsed.newsletterEmails
          : [],
      };
    }
  } catch {
    // Fall back to fresh store
  }
  const initial: StoreData = {
    users: [],
    orders: [...SEED_ORDERS],
    contacts: [],
    newsletterEmails: [],
  };
  saveStore(initial);
  return initial;
}

function saveStore(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = path.resolve(DATA_DIR, 'store.json.tmp');
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Continue safely in-memory if filesystem write is restricted
  }
}

const store = loadStore();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface TokenPayload {
  userId: string;
  email: string;
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    createdAt: user.createdAt,
  };
}

function computeDiscount(codeRaw: string | undefined, subtotalPkr: number): {
  valid: boolean;
  code: string;
  discountPkr: number;
  message: string;
} {
  const code = (codeRaw || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discountPkr: 0, message: 'Enter a coupon code.' };
  }
  if (code === 'LEOPARD15') {
    const discountPkr = Math.round(subtotalPkr * 0.15);
    return {
      valid: true,
      code,
      discountPkr,
      message: 'LEOPARD15 applied — 15% off your order.',
    };
  }
  if (code === 'WELCOME10') {
    const discountPkr = Math.round(subtotalPkr * 0.1);
    return {
      valid: true,
      code,
      discountPkr,
      message: 'WELCOME10 applied — 10% off your order.',
    };
  }
  if (code === 'PKR1000') {
    if (subtotalPkr < 6000) {
      return {
        valid: false,
        code,
        discountPkr: 0,
        message: 'PKR1000 requires a minimum subtotal of PKR 6,000.',
      };
    }
    return {
      valid: true,
      code,
      discountPkr: 1000,
      message: 'PKR1000 applied — PKR 1,000 discount unlocked.',
    };
  }
  return {
    valid: false,
    code,
    discountPkr: 0,
    message: 'Invalid coupon code. Try LEOPARD15, WELCOME10, or PKR1000.',
  };
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      const user = store.users.find((u) => u.id === payload.userId);
      if (user) {
        req.authUser = user;
      }
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  optionalAuth(req, res, () => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    next();
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Catalog endpoint
  app.get('/api/products', (_req: Request, res: Response) => {
    res.json({ products: PRODUCTS });
  });

  // Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, phone, city } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanCity = typeof city === 'string' ? city.trim() : 'Lahore';

    if (cleanName.length < 2 || cleanName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (cleanPassword.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (store.users.some((u) => u.email === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || '+92 300 0000000',
      city: cleanCity || 'Lahore',
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hashPassword(cleanPassword, salt),
    };

    store.users.push(newUser);
    saveStore(store);

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  });

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !cleanPassword) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = store.users.find((u) => u.email === cleanEmail);
    if (!user || !verifyPassword(cleanPassword, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  });

  // Auth: Current user
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: sanitizeUser(req.authUser!) });
  });

  // Validate Coupon
  app.post('/api/coupons/validate', (req: Request, res: Response) => {
    const { code, subtotalPkr } = req.body ?? {};
    const numericSubtotal = typeof subtotalPkr === 'number' && subtotalPkr >= 0 ? subtotalPkr : 0;
    const result = computeDiscount(typeof code === 'string' ? code : '', numericSubtotal);
    if (!result.valid) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  // Create Order (COD or Online Payment)
  app.post('/api/orders', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
    const {
      customerName,
      email,
      phone,
      address,
      city,
      postalCode,
      paymentMethod,
      onlineProvider,
      cardLast4,
      couponCode,
      items,
    } = req.body ?? {};

    const cleanName = typeof customerName === 'string' ? customerName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanAddress = typeof address === 'string' ? address.trim() : '';
    const cleanCity = typeof city === 'string' ? city.trim() : '';
    const cleanPostal = typeof postalCode === 'string' ? postalCode.trim() : '';
    const cleanPayment: PaymentMethod = paymentMethod === 'online' ? 'online' : 'cod';

    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Valid full name and email are required.' });
      return;
    }
    if (cleanPhone.length < 7 || cleanAddress.length < 5 || cleanCity.length < 2) {
      res.status(400).json({ error: 'Complete shipping address, city, and phone are required.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const snapshots: OrderItemSnapshot[] = [];
    let subtotalPkr = 0;

    for (const rawItem of items) {
      const product = PRODUCTS.find((p) => p.id === rawItem?.productId);
      if (!product) {
        res.status(400).json({ error: 'One or more selected products could not be found.' });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(rawItem?.quantity) || 1)));
      const size: SizeOption = product.sizes.includes(rawItem?.size) ? rawItem.size : 'M';
      const color =
        typeof rawItem?.color === 'string' && rawItem.color.trim()
          ? rawItem.color.trim()
          : product.colors[0].name;

      const lineTotal = product.pricePkr * qty;
      subtotalPkr += lineTotal;
      snapshots.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        image: product.image,
        size,
        color,
        quantity: qty,
        unitPricePkr: product.pricePkr,
        lineTotalPkr: lineTotal,
      });
    }

    let appliedCoupon: string | undefined;
    let discountPkr = 0;
    if (typeof couponCode === 'string' && couponCode.trim()) {
      const couponResult = computeDiscount(couponCode, subtotalPkr);
      if (couponResult.valid) {
        appliedCoupon = couponResult.code;
        discountPkr = couponResult.discountPkr;
      }
    }

    const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
    const shippingPkr = afterDiscount >= 8000 ? 0 : 350;
    const totalPkr = afterDiscount + shippingPkr;

    const seq = 1043 + store.orders.length;
    const orderNumber = `WL-2026-${seq}`;

    const cleanLast4 =
      typeof cardLast4 === 'string' && /^\d{4}$/.test(cardLast4) ? cardLast4 : undefined;
    const providerLabel =
      typeof onlineProvider === 'string' && onlineProvider.trim()
        ? onlineProvider.trim()
        : 'Online Payment';

    const newOrder: Order = {
      orderNumber,
      userId: req.authUser?.id,
      customerName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      address: cleanAddress,
      city: cleanCity,
      postalCode: cleanPostal || '00000',
      paymentMethod: cleanPayment,
      paymentLabel:
        cleanPayment === 'cod'
          ? 'Cash on Delivery (COD)'
          : `${providerLabel}${cleanLast4 ? ` ···· ${cleanLast4}` : ''}`,
      paymentLast4: cleanLast4,
      couponCode: appliedCoupon,
      subtotalPkr,
      discountPkr,
      shippingPkr,
      totalPkr,
      status: 'Confirmed',
      courier: `White Leopard Express · Pending Dispatch`,
      trackingNote:
        cleanPayment === 'cod'
          ? 'Order confirmed. Please keep exact cash ready upon doorstep arrival.'
          : 'Online payment verified. Preparing garments for quality inspection.',
      createdAt: new Date().toISOString(),
      estimatedDelivery: '2–4 Business Days',
      items: snapshots,
    };

    store.orders.unshift(newOrder);
    saveStore(store);

    res.status(201).json({ order: newOrder });
  });

  // Get Authenticated Customer Orders
  app.get('/api/orders/mine', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const userOrders = store.orders.filter(
      (o) => o.userId === user.id || o.email.toLowerCase() === user.email.toLowerCase(),
    );
    res.json({ orders: userOrders });
  });

  // Track Order by Order Number
  app.get('/api/orders/track/:orderNumber', (req: Request, res: Response) => {
    const rawNum = String(req.params.orderNumber || '').trim().toUpperCase();
    if (!rawNum) {
      res.status(400).json({ error: 'Order number is required.' });
      return;
    }
    const order = store.orders.find((o) => o.orderNumber.toUpperCase() === rawNum);
    if (!order) {
      res.status(404).json({ error: `No order found matching ${rawNum}.` });
      return;
    }
    res.json({ order });
  });

  // Contact Inquiry
  app.post('/api/contact', (req: Request, res: Response) => {
    const { name, email, phone, subject, message } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanMessage.length < 5) {
      res.status(400).json({ error: 'Please complete your name, valid email, and message.' });
      return;
    }

    const entry: ContactMessage = {
      id: `msg_${crypto.randomUUID()}`,
      name: cleanName,
      email: cleanEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      subject: typeof subject === 'string' ? subject.trim() : 'General Inquiry',
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    };
    store.contacts.push(entry);
    saveStore(store);

    res.status(201).json({
      ok: true,
      message: 'Message received. Our Lahore flagship concierge will respond within 24 hours.',
    });
  });

  // Newsletter Subscription
  app.post('/api/newsletter', (req: Request, res: Response) => {
    const { email } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!store.newsletterEmails.includes(cleanEmail)) {
      store.newsletterEmails.push(cleanEmail);
      saveStore(store);
    }
    res.status(201).json({
      ok: true,
      message: 'Subscribed. Use code WELCOME10 for 10% off your first order.',
    });
  });

  // Vite integration in development / static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`White Leopard server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
