export type MainCategory = 'shirts' | 'pants';

export type ShirtSubcategory =
  | 'Polo Shirts'
  | 'Plain T-Shirts'
  | 'Printed T-Shirts'
  | 'Casual Button-Down Shirts'
  | 'Oversized Shirts';

export type PantSubcategory =
  | 'Cargo Pants'
  | 'Chinos'
  | 'Jeans'
  | 'Trousers'
  | 'Jogger Pants';

export type Subcategory = ShirtSubcategory | PantSubcategory;

export type SizeOption = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: MainCategory;
  subcategory: Subcategory;
  pricePkr: number;
  originalPricePkr?: number;
  description: string;
  fabricSpec: string;
  fit: string;
  sizes: SizeOption[];
  colors: ProductColor[];
  image: string;
  imageTintClass?: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isOnSale: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
}

export interface CartItem {
  productId: string;
  size: SizeOption;
  color: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  image: string;
  size: SizeOption;
  color: string;
  quantity: number;
  unitPricePkr: number;
  lineTotalPkr: number;
}

export type PaymentMethod = 'cod' | 'online';

export type OrderStatus =
  | 'Confirmed'
  | 'Quality Check'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered';

export interface Order {
  orderNumber: string;
  userId?: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  paymentLabel: string;
  paymentLast4?: string;
  couponCode?: string;
  subtotalPkr: number;
  discountPkr: number;
  shippingPkr: number;
  totalPkr: number;
  status: OrderStatus;
  courier: string;
  trackingNote: string;
  createdAt: string;
  estimatedDelivery: string;
  items: OrderItemSnapshot[];
}

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  purchasedItem: string;
  rating: number;
  comment: string;
  date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  createdAt: string;
}

export const SHIRT_SUBCATEGORIES: ShirtSubcategory[] = [
  'Polo Shirts',
  'Plain T-Shirts',
  'Printed T-Shirts',
  'Casual Button-Down Shirts',
  'Oversized Shirts',
];

export const PANT_SUBCATEGORIES: PantSubcategory[] = [
  'Cargo Pants',
  'Chinos',
  'Jeans',
  'Trousers',
  'Jogger Pants',
];

export const ALL_SIZES: SizeOption[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const HERO_IMAGE = '/src/assets/images/hero_white_leopard_1796103400756.jpg';

export const IMG_POLO = '/src/assets/images/shirt_polo_knit_1796103400894.jpg';
export const IMG_BUTTON = '/src/assets/images/shirt_button_linen_1796103402025.jpg';
export const IMG_OVERSIZED = '/src/assets/images/shirt_oversized_street_1796103402233.jpg';
export const IMG_CARGO = '/src/assets/images/pants_cargo_utility_1796103402280.jpg';
export const IMG_TROUSER = '/src/assets/images/pants_trouser_chino_1796103402851.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'wl-polo-01',
    sku: 'WL-SH-101',
    name: 'Obsidian Knit Pique Polo',
    category: 'shirts',
    subcategory: 'Polo Shirts',
    pricePkr: 4850,
    description:
      'Engineered from 260 GSM combed Egyptian cotton pique with a structured rib collar and signature crimson interior placket tape. Built to hold its silhouette from studio meetings to evening city wear.',
    fabricSpec: '100% Combed Egyptian Cotton Pique · 260 GSM',
    fit: 'Tailored Athletic Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Crimson Red', hex: '#DC2626' },
      { name: 'Chalk White', hex: '#F4F4F5' },
    ],
    image: IMG_POLO,
    isNewArrival: false,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 148,
    stock: 34,
  },
  {
    id: 'wl-polo-02',
    sku: 'WL-SH-102',
    name: 'Crimson Edge Mercerized Polo',
    category: 'shirts',
    subcategory: 'Polo Shirts',
    pricePkr: 5200,
    originalPricePkr: 6400,
    description:
      'Double-mercerized cotton interlock polo finished with tonal White Leopard chest embroidery and matte horn buttons. Smooth luster meets breathable all-season comfort.',
    fabricSpec: '100% Mercerized Interlock Cotton · 240 GSM',
    fit: 'Modern Slim Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Jet Black', hex: '#09090B' },
      { name: 'Pure White', hex: '#FAFAFA' },
      { name: 'Charcoal', hex: '#3F3F46' },
    ],
    image: IMG_POLO,
    imageTintClass: 'brightness-95 contrast-110',
    isNewArrival: true,
    isBestSeller: false,
    isOnSale: true,
    rating: 4.8,
    reviewCount: 74,
    stock: 19,
  },
  {
    id: 'wl-plain-01',
    sku: 'WL-SH-201',
    name: 'Heavyweight Supima Crew Tee',
    category: 'shirts',
    subcategory: 'Plain T-Shirts',
    pricePkr: 2950,
    description:
      'An architectural wardrobe foundation spun from ultra-long staple Supima cotton. Features a high-density 1-inch collar rib that resists sagging and a clean split-hem finish.',
    fabricSpec: '100% Heavyweight Supima Jersey · 280 GSM',
    fit: 'Structured Regular Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Chalk White', hex: '#F4F4F5' },
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Crimson Red', hex: '#DC2626' },
    ],
    image: IMG_BUTTON,
    imageTintClass: 'contrast-105 brightness-95',
    isNewArrival: false,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 215,
    stock: 52,
  },
  {
    id: 'wl-printed-01',
    sku: 'WL-SH-301',
    name: 'Apex Geometric Graphic Tee',
    category: 'shirts',
    subcategory: 'Printed T-Shirts',
    pricePkr: 3450,
    description:
      'Drop-shoulder streetwear tee featuring a high-build crimson geometric crest screen-printed with soft-hand plastisol ink on enzyme-washed black cotton.',
    fabricSpec: '100% Enzyme-Washed Cotton · 270 GSM',
    fit: 'Relaxed Street Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Crimson Red', hex: '#DC2626' },
    ],
    image: IMG_OVERSIZED,
    isNewArrival: true,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.8,
    reviewCount: 92,
    stock: 28,
  },
  {
    id: 'wl-button-01',
    sku: 'WL-SH-401',
    name: 'Alabaster Tailored Linen Shirt',
    category: 'shirts',
    subcategory: 'Casual Button-Down Shirts',
    pricePkr: 6250,
    description:
      'Crisp cotton-linen weave tailored with matte obsidian buttons, mitered cuffs, and a sharp spread collar. Designed for effortless warm-weather elegance with zero sheerness.',
    fabricSpec: '55% French Linen / 45% Long-Staple Cotton',
    fit: 'Tailored Casual Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Pure White', hex: '#FAFAFA' },
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Slate Grey', hex: '#52525B' },
    ],
    image: IMG_BUTTON,
    isNewArrival: true,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 118,
    stock: 25,
  },
  {
    id: 'wl-oversized-01',
    sku: 'WL-SH-501',
    name: 'Stealth Drop-Shoulder Overshirt',
    category: 'shirts',
    subcategory: 'Oversized Shirts',
    pricePkr: 5900,
    originalPricePkr: 7200,
    description:
      'Boxy architectural silhouette cut from brushed heavyweight twill. Functions cleanly as an elevated shirt or light outer layer over our Supima Crew Tee.',
    fabricSpec: '100% Brushed Cotton Twill · 320 GSM',
    fit: 'Boxy Oversized Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Charcoal', hex: '#3F3F46' },
      { name: 'Crimson Red', hex: '#DC2626' },
    ],
    image: IMG_OVERSIZED,
    imageTintClass: 'brightness-90 contrast-115',
    isNewArrival: true,
    isBestSeller: false,
    isOnSale: true,
    rating: 4.7,
    reviewCount: 64,
    stock: 16,
  },
  {
    id: 'wl-cargo-01',
    sku: 'WL-PT-101',
    name: 'Vanguard Tapered Utility Cargo',
    category: 'pants',
    subcategory: 'Cargo Pants',
    pricePkr: 6850,
    description:
      'Our signature stealth cargo trouser featuring articulated knee darts, concealed magnetic bellows pockets, and an engineered 2% elastane stretch twill for unrestricted movement.',
    fabricSpec: '98% Cotton / 2% Elastane Compact Twill · 310 GSM',
    fit: 'Tapered Street Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Jet Black', hex: '#09090B' },
      { name: 'Charcoal', hex: '#3F3F46' },
    ],
    image: IMG_CARGO,
    isNewArrival: false,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 184,
    stock: 41,
  },
  {
    id: 'wl-cargo-02',
    sku: 'WL-PT-102',
    name: 'Noir Ripstop Field Cargo',
    category: 'pants',
    subcategory: 'Cargo Pants',
    pricePkr: 6100,
    originalPricePkr: 7500,
    description:
      'Technical water-repellent micro-ripstop cargo pants with adjustable ankle drawcords and reinforced seam stitching. Lightweight durability for urban transit.',
    fabricSpec: 'Cotton-Nylon Micro Ripstop · DWR Finish',
    fit: 'Relaxed Tapered Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Slate Grey', hex: '#52525B' },
    ],
    image: IMG_CARGO,
    imageTintClass: 'contrast-110 brightness-95',
    isNewArrival: false,
    isBestSeller: false,
    isOnSale: true,
    rating: 4.8,
    reviewCount: 53,
    stock: 22,
  },
  {
    id: 'wl-chino-01',
    sku: 'WL-PT-201',
    name: 'Savile Stretch Slim Chino',
    category: 'pants',
    subcategory: 'Chinos',
    pricePkr: 5450,
    description:
      'Clean-front minimalist chino crafted with four-way recovery stretch and hidden red interior waistband piping. Tailored precision that bridges smart-casual and evening wear.',
    fabricSpec: '96% Combed Twill / 4% Lycra',
    fit: 'Slim Tailored Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Charcoal', hex: '#3F3F46' },
      { name: 'Jet Black', hex: '#09090B' },
      { name: 'Chalk White', hex: '#F4F4F5' },
    ],
    image: IMG_TROUSER,
    isNewArrival: true,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.8,
    reviewCount: 109,
    stock: 30,
  },
  {
    id: 'wl-jeans-01',
    sku: 'WL-PT-301',
    name: 'Selvedge Dark Indigo Denim',
    category: 'pants',
    subcategory: 'Jeans',
    pricePkr: 7250,
    description:
      '13.5 oz Japanese-inspired raw-wash selvedge denim with red-line ticker cuff detail and custom matte black rivets. Cuts a clean, sharp leg profile.',
    fabricSpec: '99% Cotton / 1% Elastane · 13.5 oz Selvedge',
    fit: 'Slim Straight Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Dark Indigo', hex: '#1E293B' },
      { name: 'Jet Black', hex: '#09090B' },
    ],
    image: IMG_TROUSER,
    imageTintClass: 'contrast-105',
    isNewArrival: false,
    isBestSeller: true,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 136,
    stock: 27,
  },
  {
    id: 'wl-trouser-01',
    sku: 'WL-PT-401',
    name: 'Monolith Pleated Tailored Trouser',
    category: 'pants',
    subcategory: 'Trousers',
    pricePkr: 6600,
    description:
      'Single-pleat relaxed dress-casual trouser cut from fluid wrinkle-resistant wool-blend suiting. Features side tab waist adjusters for a belt-optional finish.',
    fabricSpec: 'Wool-Viscose Tailored Blend · 290 GSM',
    fit: 'Relaxed Cropped Tailored',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Charcoal', hex: '#3F3F46' },
      { name: 'Jet Black', hex: '#09090B' },
    ],
    image: IMG_TROUSER,
    isNewArrival: true,
    isBestSeller: false,
    isOnSale: false,
    rating: 4.9,
    reviewCount: 68,
    stock: 21,
  },
  {
    id: 'wl-jogger-01',
    sku: 'WL-PT-501',
    name: 'Apex Tech-Fleece Jogger',
    category: 'pants',
    subcategory: 'Jogger Pants',
    pricePkr: 4450,
    originalPricePkr: 5400,
    description:
      'Structured double-knit tech-fleece joggers with zip-secured side pockets, ribbed ankle cuffs, and tonal White Leopard crest embroidery. Elevated comfort without bulk.',
    fabricSpec: '82% Combed Cotton / 18% Technical Poly Fleece',
    fit: 'Athletic Tapered Fit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Jet Black', hex: '#09090B' },
      { name: 'Crimson Red', hex: '#DC2626' },
      { name: 'Slate Grey', hex: '#52525B' },
    ],
    image: IMG_CARGO,
    imageTintClass: 'brightness-90',
    isNewArrival: false,
    isBestSeller: false,
    isOnSale: true,
    rating: 4.7,
    reviewCount: 89,
    stock: 36,
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Hamza Tariq',
    city: 'Lahore',
    purchasedItem: 'Vanguard Tapered Utility Cargo',
    rating: 5,
    comment:
      'The fabric weight and concealed magnetic pockets feel genuinely international. Fits sharp around the ankles without looking baggy.',
    date: 'Nov 2026',
  },
  {
    id: 'rev-2',
    author: 'Zainab & Bilal Raza',
    city: 'Karachi',
    purchasedItem: 'Obsidian Knit Pique Polo',
    rating: 5,
    comment:
      'Bought the Obsidian Polo and Alabaster Linen Shirt for my husband. Even after four washes the collar stays crisp and the crimson placket pops subtly.',
    date: 'Nov 2026',
  },
  {
    id: 'rev-3',
    author: 'Saad Mahmood',
    city: 'Islamabad',
    purchasedItem: 'Monolith Pleated Tailored Trouser',
    rating: 5,
    comment:
      'Finally a local Pakistani menswear label doing proper pleated drape and clean minimalism. Cash on Delivery arrived in 48 hours.',
    date: 'Oct 2026',
  },
  {
    id: 'rev-4',
    author: 'Usman Farooq',
    city: 'Faisalabad',
    purchasedItem: 'Selvedge Dark Indigo Denim',
    rating: 5,
    comment:
      'Thick 13.5 oz denim with subtle stretch that actually breathes. Easily rivals global luxury streetwear brands at double the price.',
    date: 'Oct 2026',
  },
];

export const COUPONS_INFO = [
  { code: 'LEOPARD15', label: '15% off your entire order' },
  { code: 'WELCOME10', label: '10% off first-time orders' },
  { code: 'PKR1000', label: 'PKR 1,000 off orders above PKR 6,000' },
];

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}
