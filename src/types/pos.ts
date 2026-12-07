export type ProductCategory =
  | 'ทั้งหมด'
  | 'เค้กชิ้น'
  | 'บานอฟฟี่'
  | 'โรลเครป'
  | 'เครปเค้ก';

export type PaymentMethod = 'cash' | 'transfer' | 'half_plus' | 'card';

export type ReceiptStatus = 'completed' | 'voided';

export type ActiveTab = 'register' | 'history' | 'inventory' | 'reports';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'ทั้งหมด'>;
  price: number;
  cost: number;
  stock: number;
  unit: string;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  cost: number;
  unit: string;
  quantity: number;
  isCustom?: boolean;
}

export interface HeldOrder {
  id: string;
  label: string;
  createdAt: string;
  items: CartItem[];
  discountType: 'baht' | 'percent';
  discountValue: number;
  includeVat: boolean;
  note: string;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  promoDiscount?: number;
  promoSets?: number;
  discountAmount: number;
  vatAmount: number;
  includeVat: boolean;
  netTotal: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  changeAmount: number;
  cardLastFour?: string;
  note?: string;
  status: ReceiptStatus;
  voidReason?: string;
}

export interface StoreSettings {
  storeName: string;
  branchName: string;
  taxId: string;
  phone: string;
  address: string;
  openingCash: number;
  shiftStartedAt: string;
  promo3For100Enabled?: boolean;
}
