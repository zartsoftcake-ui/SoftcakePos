import { CartItem, Product, Receipt, StoreSettings } from '../types/pos';

export const PRODUCT_CATEGORIES = [
  'ทั้งหมด',
  'เค้กชิ้น',
  'บานอฟฟี่',
  'โรลเครป',
  'เครปเค้ก',
] as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'ร้านเค้กโฮมเมด',
  branchName: 'สาขาหลัก · เคาน์เตอร์ 1',
  taxId: '0105564012891',
  phone: '02-412-8890',
  address: '128 ถ.สุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110',
  openingCash: 2000,
  shiftStartedAt: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
  promo3For100Enabled: true,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prd-01',
    sku: 'CK-001',
    name: 'สรอเบอรี่',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
    imageUrl: '/src/assets/images/cake_slice_strawberry_1796645848895.jpg',
  },
  {
    id: 'prd-02',
    sku: 'CK-002',
    name: 'บลูเบอรี่',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-03',
    sku: 'CK-003',
    name: 'ส้ม',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-04',
    sku: 'CK-004',
    name: 'ฝอยทอง',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-05',
    sku: 'CK-005',
    name: 'มะพร้าว',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-06',
    sku: 'CK-006',
    name: 'มิกซ์',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-07',
    sku: 'CK-007',
    name: 'คิทแคท',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-08',
    sku: 'CK-008',
    name: 'แบล็คฟรอ',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-09',
    sku: 'CK-009',
    name: 'ดาร์ก',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-10',
    sku: 'CK-010',
    name: 'โอริโอ้',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-ck-11',
    sku: 'CK-011',
    name: 'ไวท์ชอค',
    category: 'เค้กชิ้น',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-04',
    sku: 'BN-001',
    name: 'บานอฟฟี่พาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
    imageUrl: '/src/assets/images/banoffee_pie_cup_1796645849850.jpg',
  },
  {
    id: 'prd-05',
    sku: 'BN-002',
    name: 'สตรอเบอรี่พาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-06',
    sku: 'BN-003',
    name: 'บลูเบอรี่พาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-bn-04',
    sku: 'BN-004',
    name: 'ชอคโกแลตพาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-bn-05',
    sku: 'BN-005',
    name: 'ฝอยทองพาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-bn-06',
    sku: 'BN-006',
    name: 'มะพร้าวพาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-bn-07',
    sku: 'BN-007',
    name: 'มัชฉะพาย',
    category: 'บานอฟฟี่',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ถ้วย',
  },
  {
    id: 'prd-07',
    sku: 'RL-001',
    name: 'สตรอเบอรี่โรล',
    category: 'โรลเครป',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ชิ้น',
    imageUrl: '/src/assets/images/crepe_roll_cake_1796645850539.jpg',
  },
  {
    id: 'prd-08',
    sku: 'RL-002',
    name: 'บลูเบอรี่โรล',
    category: 'โรลเครป',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-09',
    sku: 'RL-003',
    name: 'ชอคโกแลตโรล',
    category: 'โรลเครป',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-rl-04',
    sku: 'RL-004',
    name: 'ฝอยทองโรล',
    category: 'โรลเครป',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-rl-05',
    sku: 'RL-005',
    name: 'มะพร้าวโรล',
    category: 'โรลเครป',
    price: 39,
    cost: 19,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-10',
    sku: 'CR-001',
    name: 'เรนโบว์เครป',
    category: 'เครปเค้ก',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
    imageUrl: '/src/assets/images/mille_crepe_cake_1796645850990.jpg',
  },
  {
    id: 'prd-11',
    sku: 'CR-002',
    name: 'วนิลาเครป',
    category: 'เครปเค้ก',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-12',
    sku: 'CR-003',
    name: 'ใบเตยเครป',
    category: 'เครปเค้ก',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
  {
    id: 'prd-cr-04',
    sku: 'CR-004',
    name: 'ชอคโกแลตเครป',
    category: 'เครปเค้ก',
    price: 49,
    cost: 24,
    stock: 20,
    unit: 'ชิ้น',
  },
];

function hoursAgoIso(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
}

export function createInitialReceipts(): Receipt[] {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return [
    {
      id: 'rec-init-1',
      receiptNumber: `INV-${datePart}-0001`,
      createdAt: hoursAgoIso(3.2),
      items: [
        { productId: 'prd-01', sku: 'CK-001', name: 'สรอเบอรี่', price: 49, cost: 24, unit: 'ชิ้น', quantity: 2 },
        { productId: 'prd-04', sku: 'BN-001', name: 'บานอฟฟี่พาย', price: 39, cost: 19, unit: 'ถ้วย', quantity: 1 },
      ],
      subtotal: 137,
      promoDiscount: 37,
      promoSets: 1,
      discountAmount: 37,
      vatAmount: 0,
      includeVat: false,
      netTotal: 100,
      paymentMethod: 'cash',
      amountReceived: 100,
      changeAmount: 0,
      status: 'completed',
    },
    {
      id: 'rec-init-2',
      receiptNumber: `INV-${datePart}-0002`,
      createdAt: hoursAgoIso(1.8),
      items: [
        { productId: 'prd-07', sku: 'RL-001', name: 'สตรอเบอรี่โรล', price: 39, cost: 19, unit: 'ชิ้น', quantity: 2 },
        { productId: 'prd-10', sku: 'CR-001', name: 'เรนโบว์เครป', price: 49, cost: 24, unit: 'ชิ้น', quantity: 1 },
      ],
      subtotal: 127,
      promoDiscount: 27,
      promoSets: 1,
      discountAmount: 27,
      vatAmount: 0,
      includeVat: false,
      netTotal: 100,
      paymentMethod: 'transfer',
      amountReceived: 100,
      changeAmount: 0,
      status: 'completed',
    },
  ];
}

export interface CartTotals {
  subtotal: number;
  eligibleCount: number;
  promoSets: number;
  promoDiscount: number;
  itemsToNextPromo: number;
  manualDiscount: number;
  discountAmount: number;
  vatAmount: number;
  netTotal: number;
}

export function calculateCartTotals(
  cart: CartItem[],
  discountType: 'baht' | 'percent',
  discountValue: number,
  includeVat: boolean,
  promo3For100Enabled = true
): CartTotals {
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );

  const eligibleUnitPrices: number[] = [];
  for (const item of cart) {
    if (item.isCustom) continue;
    for (let i = 0; i < item.quantity; i += 1) {
      eligibleUnitPrices.push(item.price);
    }
  }
  eligibleUnitPrices.sort((a, b) => b - a);

  const eligibleCount = eligibleUnitPrices.length;
  const promoSets = promo3For100Enabled ? Math.floor(eligibleCount / 3) : 0;
  let rawPromoDiscount = 0;
  for (let s = 0; s < promoSets; s += 1) {
    const trioSum =
      eligibleUnitPrices[s * 3] +
      eligibleUnitPrices[s * 3 + 1] +
      eligibleUnitPrices[s * 3 + 2];
    rawPromoDiscount += Math.max(0, trioSum - 100);
  }
  const promoDiscount = Number(rawPromoDiscount.toFixed(2));
  const itemsToNextPromo =
    promo3For100Enabled && eligibleCount > 0 && eligibleCount % 3 !== 0
      ? 3 - (eligibleCount % 3)
      : 0;

  const afterPromo = Math.max(0, subtotal - promoDiscount);
  const rawManual =
    discountValue <= 0 || afterPromo <= 0
      ? 0
      : discountType === 'percent'
      ? (afterPromo * Math.min(discountValue, 100)) / 100
      : discountValue;
  const manualDiscount = Number(Math.min(rawManual, afterPromo).toFixed(2));
  const discountAmount = Number((promoDiscount + manualDiscount).toFixed(2));
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const vatAmount = includeVat ? Number((afterDiscount * 0.07).toFixed(2)) : 0;
  const netTotal = Number((afterDiscount + vatAmount).toFixed(2));

  return {
    subtotal,
    eligibleCount,
    promoSets,
    promoDiscount,
    itemsToNextPromo,
    manualDiscount,
    discountAmount,
    vatAmount,
    netTotal,
  };
}

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatTimeTH(iso: string): string {
  return new Date(iso).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTimeTH(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
