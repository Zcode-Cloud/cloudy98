import type { Category, Product } from '@/lib/types';

/** Seed catalog shown when no Supabase database is configured yet. */

export const seedCategories: Category[] = [
  { id: 'cat-electronics', slug: 'electronics', name: { ku: 'ئەلیکترۆنیات', ar: 'إلكترونيات', en: 'Electronics' } },
  { id: 'cat-fashion', slug: 'fashion', name: { ku: 'جلوبار', ar: 'أزياء', en: 'Fashion' } },
  { id: 'cat-home', slug: 'home', name: { ku: 'ماڵ و کڕێ', ar: 'المنزل', en: 'Home & Living' } },
  { id: 'cat-beauty', slug: 'beauty', name: { ku: 'کەمالی', ar: 'الجمال', en: 'Beauty' } },
  { id: 'cat-sports', slug: 'sports', name: { ku: 'وەرزش', ar: 'الرياضة', en: 'Sports' } },
  { id: 'cat-books', slug: 'books', name: { ku: 'کتێب', ar: 'كتب', en: 'Books' } }
];

const localImages: Record<string, string> = {
  earbuds1: '/images/products/earbuds.jpg',
  watch1: '/images/products/watch.jpg',
  tshirt1: '/images/products/tshirt.jpg',
  sneakers1: '/images/products/sneakers.jpg',
  coffee1: '/images/products/coffee.jpg',
  cream1: '/images/products/cream.jpg',
  yoga1: '/images/products/yoga.jpg',
  book1: '/images/products/book.jpg'
};

const img = (seed: string) =>
  localImages[seed] || `https://picsum.photos/seed/${seed}/600/600`;

export const seedProducts: Product[] = [
  {
    id: 'p-1',
    slug: 'wireless-earbuds-pro',
    name: { ku: 'هێدفۆنی بێ سیم', ar: 'سماعات لاسلكية', en: 'Wireless Earbuds Pro' },
    description: {
      ku: 'هێدفۆنی بێ سیمی کوالیتی بەرز بۆ موسیقی و پەیوەندی.',
      ar: 'سماعات لاسلكية عالية الجودة للمواعيد ومكالماتك.',
      en: 'High-quality wireless earbuds for music and calls.'
    },
    price: 45,
    discountPrice: 32,
    brand: 'SoundMax',
    images: [img('earbuds1'), img('earbuds2'), img('earbuds3')],
    stock: 42,
    sku: 'SKU-EB-100',
    rating: 4.6,
    categoryId: 'cat-electronics',
    variants: [
      { id: 'v-1', color: 'Black', stock: 20 },
      { id: 'v-2', color: 'White', stock: 22 }
    ],
    createdAt: '2026-12-20T10:00:00Z'
  },
  {
    id: 'p-2',
    slug: 'smart-watch-fitness',
    name: { ku: 'کاتژمێری زیرەک', ar: 'ساعة ذكية', en: 'Smart Watch Fitness' },
    description: {
      ku: 'کاتژمێری زیرەک بۆ پاراستنی تەندروستی، ضربان دڵ و ئاگادارکردنەوە.',
      ar: 'ساعة ذكية لمتابعة صحتك ونبضك وتنبيهاتك.',
      en: 'Smart watch to track your health, heart rate and notifications.'
    },
    price: 89,
    discountPrice: 69,
    brand: 'FitPulse',
    images: [img('watch1'), img('watch2')],
    stock: 18,
    sku: 'SKU-SW-200',
    rating: 4.3,
    categoryId: 'cat-electronics',
    variants: [
      { id: 'v-3', size: '41mm', stock: 8 },
      { id: 'v-4', size: '45mm', stock: 10 }
    ],
    createdAt: '2026-12-18T09:00:00Z'
  },
  {
    id: 'p-3',
    slug: 'cotton-tshirt-classic',
    name: { ku: 'شەوەری پیتکانی قەپی', ar: 'تيشيرت قطني كلاسيكي', en: 'Classic Cotton T-Shirt' },
    description: {
      ku: 'شەوەری پەتکانی 100٪ کۆتۆن بۆ بەرازی قووڵ و هەڵبژاردەی جۆراوجۆر.',
      ar: 'تيشيرت من القطن 100% بقص جيد ومقاسات متنوعة.',
      en: '100% cotton tee with a relaxed fit and multiple sizes.'
    },
    price: 18,
    discountPrice: undefined,
    brand: 'UrbanWear',
    images: [img('tshirt1'), img('tshirt2')],
    stock: 120,
    sku: 'SKU-TS-300',
    rating: 4.1,
    categoryId: 'cat-fashion',
    variants: [
      { id: 'v-5', color: 'Black', size: 'M', stock: 30 },
      { id: 'v-6', color: 'Black', size: 'L', stock: 30 },
      { id: 'v-7', color: 'Navy', size: 'M', stock: 30 },
      { id: 'v-8', color: 'Navy', size: 'L', stock: 30 }
    ],
    createdAt: '2026-12-15T12:00:00Z'
  },
  {
    id: 'p-4',
    slug: 'leather-sneakers',
    name: { ku: 'پێڵاو چەرمی', ar: 'حذاء رياضي جلدي', en: 'Leather Sneakers' },
    description: {
      ku: 'پێڵاوی چەرمی بۆ هەر ڕۆژێک و ئیشێک.',
      ar: 'حذاء جلدي أنيق للاستخدام اليومي.',
      en: 'Stylish leather sneakers for everyday wear.'
    },
    price: 55,
    discountPrice: 42,
    brand: 'Stride',
    images: [img('sneakers1'), img('sneakers2')],
    stock: 26,
    sku: 'SKU-SN-400',
    rating: 4.8,
    categoryId: 'cat-fashion',
    variants: [
      { id: 'v-9', color: 'Brown', size: '42', stock: 12 },
      { id: 'v-10', color: 'Brown', size: '43', stock: 8 },
      { id: 'v-11', color: 'Brown', size: '44', stock: 6 }
    ],
    createdAt: '2026-12-12T08:30:00Z'
  },
  {
    id: 'p-5',
    slug: 'arabic-coffee-set',
    name: { ku: 'دەستە قاوەی عەرەبی', ar: 'طقم قهوة عربية', en: 'Arabic Coffee Set' },
    description: {
      ku: 'دەستەی قاوەی عەرەبی بۆ پێشکەشکردنی ڕەزگە.',
      ar: 'طقم قهوة عربية أنيق لضيافة ضيوفك.',
      en: 'Elegant Arabic coffee set for welcoming guests.'
    },
    price: 35,
    discountPrice: undefined,
    brand: 'Heritage',
    images: [img('coffee1'), img('coffee2')],
    stock: 14,
    sku: 'SKU-CF-500',
    rating: 4.9,
    categoryId: 'cat-home',
    variants: [],
    createdAt: '2026-12-10T15:00:00Z'
  },
  {
    id: 'p-6',
    slug: 'moisturizing-face-cream',
    name: { ku: 'کەرم ڕووی پەنداری', ar: 'كريم مرطب للوجه', en: 'Moisturizing Face Cream' },
    description: {
      ku: 'کەرمی پەندارکەری ڕووی پەند بۆ هەموو جۆری پەست.',
      ar: 'كريم مرطب يعيد ترطيب بشرتك لجميع أنواع البشرة.',
      en: 'Moisturizing cream that hydrates all skin types.'
    },
    price: 15,
    discountPrice: 11,
    brand: 'GlowLab',
    images: [img('cream1')],
    stock: 5,
    sku: 'SKU-FC-600',
    rating: 4.2,
    categoryId: 'cat-beauty',
    variants: [],
    createdAt: '2026-12-08T11:00:00Z'
  },
  {
    id: 'p-7',
    slug: 'yoga-mat-premium',
    name: { ku: 'بارگەی یۆگا', ar: 'سجادة يوغا', en: 'Premium Yoga Mat' },
    description: {
      ku: 'بارگەی یۆگای نەرم بۆ ڕێشکردنی ئاسایی.',
      ar: 'سجادة يوغا مريحة ومتينة لتمارينك.',
      en: 'Comfortable, durable yoga mat for your practice.'
    },
    price: 28,
    discountPrice: 22,
    brand: 'ZenFit',
    images: [img('yoga1')],
    stock: 33,
    sku: 'SKU-YG-700',
    rating: 4.5,
    categoryId: 'cat-sports',
    variants: [
      { id: 'v-12', color: 'Purple', stock: 16 },
      { id: 'v-13', color: 'Teal', stock: 17 }
    ],
    createdAt: '2026-12-05T14:00:00Z'
  },
  {
    id: 'p-8',
    slug: 'kurdish-poetry-collection',
    name: { ku: 'کۆکاری شیعری کوردی', ar: 'مجموعة شعر كردي', en: 'Kurdish Poetry Collection' },
    description: {
      ku: 'هەڵبژێرێک لە شیعرەکانی شاعیرانی ناوداری کوردی.',
      ar: 'مجموعة من أشعار أبرز الشعراء الكرد.',
      en: 'A selection of poems from renowned Kurdish poets.'
    },
    price: 12,
    discountPrice: undefined,
    brand: 'Hawar Press',
    images: [img('book1')],
    stock: 60,
    sku: 'SKU-BK-800',
    rating: 4.7,
    categoryId: 'cat-books',
    variants: [],
    createdAt: '2026-12-03T10:00:00Z'
  }
];
