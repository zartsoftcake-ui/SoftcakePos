import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Package, ReceiptText, Store } from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_PRODUCTS,
  calculateCartTotals,
  createInitialReceipts,
  formatBaht,
} from './data/defaultData';
import { CheckoutModal } from './components/CheckoutModal';
import { HistoryView } from './components/HistoryView';
import { InventoryView } from './components/InventoryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReceiptModal } from './components/ReceiptModal';
import { RegisterView } from './components/RegisterView';
import { ReportsView } from './components/ReportsView';
import { ShiftModal } from './components/ShiftModal';
import {
  ActiveTab,
  CartItem,
  HeldOrder,
  PaymentMethod,
  Product,
  Receipt,
  StoreSettings,
} from './types/pos';

const STORAGE_KEYS = {
  products: 'pos_products_v7',
  receipts: 'pos_receipts_v2',
  heldOrders: 'pos_held_orders_v2',
  store: 'pos_store_settings_v2',
};

const CATEGORY_PRICE_MAP: Record<string, number> = {
  'เค้กชิ้น': 49,
  'เครปเค้ก': 49,
  'บานอฟฟี่': 39,
  'โรลเครป': 39,
};

function loadFromStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function loadInitialProducts(): Product[] {
  return loadFromStorage(STORAGE_KEYS.products, () => {
    try {
      const prevRaw =
        localStorage.getItem('pos_products_v6') ||
        localStorage.getItem('pos_products_v5') ||
        localStorage.getItem('pos_products_v4') ||
        localStorage.getItem('pos_products_v3') ||
        localStorage.getItem('pos_products_v2');
      if (prevRaw) {
        const prevProducts = JSON.parse(prevRaw) as Product[];
        const cakeSlices = prevProducts.some((p) => p.category === 'เค้กชิ้น' && p.id === 'prd-ck-11')
          ? prevProducts.filter((p) => p.category === 'เค้กชิ้น')
          : INITIAL_PRODUCTS.filter((p) => p.category === 'เค้กชิ้น');
        const banoffees = prevProducts.some((p) => p.category === 'บานอฟฟี่' && p.id === 'prd-bn-07')
          ? prevProducts.filter((p) => p.category === 'บานอฟฟี่')
          : INITIAL_PRODUCTS.filter((p) => p.category === 'บานอฟฟี่');
        const crepeRolls = prevProducts.some((p) => p.category === 'โรลเครป' && p.id === 'prd-rl-05')
          ? prevProducts.filter((p) => p.category === 'โรลเครป')
          : INITIAL_PRODUCTS.filter((p) => p.category === 'โรลเครป');
        const crepeCakes = prevProducts.some((p) => p.category === 'เครปเค้ก' && p.id === 'prd-cr-04')
          ? prevProducts.filter((p) => p.category === 'เครปเค้ก')
          : INITIAL_PRODUCTS.filter((p) => p.category === 'เครปเค้ก');
        const otherProducts = prevProducts.filter(
          (p) =>
            p.category !== 'เค้กชิ้น' &&
            p.category !== 'บานอฟฟี่' &&
            p.category !== 'โรลเครป' &&
            p.category !== 'เครปเค้ก'
        );
        return [...cakeSlices, ...banoffees, ...crepeRolls, ...crepeCakes, ...otherProducts].map(
          (p) => {
            const fixedPrice = CATEGORY_PRICE_MAP[p.category];
            return fixedPrice !== undefined ? { ...p, price: fixedPrice } : p;
          }
        );
      }
    } catch {
      // ignore malformed previous storage
    }
    return INITIAL_PRODUCTS;
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('register');

  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [receipts, setReceipts] = useState<Receipt[]>(() =>
    loadFromStorage(STORAGE_KEYS.receipts, createInitialReceipts)
  );
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>(() =>
    loadFromStorage(STORAGE_KEYS.heldOrders, () => [])
  );
  const [store, setStore] = useState<StoreSettings>(() =>
    loadFromStorage(STORAGE_KEYS.store, () => DEFAULT_STORE_SETTINGS)
  );

  // Active Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountType, setDiscountType] = useState<'baht' | 'percent'>('baht');
  const [discountValue, setDiscountValue] = useState(0);
  const [includeVat, setIncludeVat] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  // Modals & Non-blocking Toast
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Receipt | null>(null);
  const [lastCompletedReceipt, setLastCompletedReceipt] = useState<Receipt | null>(null);
  const [showShiftModal, setShowShiftModal] = useState(false);

  useEffect(() => {
    if (!lastCompletedReceipt) return;
    const timer = window.setTimeout(() => {
      setLastCompletedReceipt(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [lastCompletedReceipt]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.receipts, JSON.stringify(receipts));
  }, [receipts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.heldOrders, JSON.stringify(heldOrders));
  }, [heldOrders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(store));
  }, [store]);

  const promo3For100Enabled = store.promo3For100Enabled ?? true;

  // Cart Calculations
  const totals = useMemo(
    () =>
      calculateCartTotals(
        cart,
        discountType,
        discountValue,
        includeVat,
        promo3For100Enabled
      ),
    [cart, discountType, discountValue, includeVat, promo3For100Enabled]
  );

  const handleAddProduct = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          price: product.price,
          cost: product.cost,
          unit: product.unit,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddCustomItem = (name: string, price: number) => {
    const customId = `custom-${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        productId: customId,
        sku: 'CUSTOM',
        name,
        price,
        cost: 0,
        unit: 'รายการ',
        quantity: 1,
        isCustom: true,
      },
    ]);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (!item.isCustom) {
            const stock = products.find((p) => p.id === productId)?.stock;
            if (stock !== undefined && nextQty > stock) return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscountValue(0);
    setOrderNote('');
  };

  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    const label =
      orderNote.trim() ||
      `บิลพัก #${heldOrders.length + 1} (${cart[0].name})`;
    const held: HeldOrder = {
      id: `held-${Date.now()}`,
      label,
      createdAt: new Date().toISOString(),
      items: cart,
      discountType,
      discountValue,
      includeVat,
      note: orderNote,
    };
    setHeldOrders((prev) => [held, ...prev]);
    handleClearCart();
  };

  const handleResumeHeldOrder = (heldId: string) => {
    const target = heldOrders.find((h) => h.id === heldId);
    if (!target) return;
    setCart(target.items);
    setDiscountType(target.discountType);
    setDiscountValue(target.discountValue);
    setIncludeVat(target.includeVat);
    setOrderNote(target.note);
    setHeldOrders((prev) => prev.filter((h) => h.id !== heldId));
  };

  const handleDeleteHeldOrder = (heldId: string) => {
    setHeldOrders((prev) => prev.filter((h) => h.id !== heldId));
  };

  const handleConfirmPayment = (payload: {
    paymentMethod: PaymentMethod;
    amountReceived: number;
    changeAmount: number;
    cardLastFour?: string;
  }) => {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const seq = String(receipts.length + 1).padStart(4, '0');
    const newReceipt: Receipt = {
      id: `rec-${Date.now()}`,
      receiptNumber: `INV-${datePart}-${seq}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal: totals.subtotal,
      promoDiscount: totals.promoDiscount > 0 ? totals.promoDiscount : undefined,
      promoSets: totals.promoSets > 0 ? totals.promoSets : undefined,
      discountAmount: totals.discountAmount,
      vatAmount: totals.vatAmount,
      includeVat,
      netTotal: totals.netTotal,
      paymentMethod: payload.paymentMethod,
      amountReceived: payload.amountReceived,
      changeAmount: payload.changeAmount,
      cardLastFour: payload.cardLastFour,
      note: orderNote.trim() || undefined,
      status: 'completed',
    };

    // Deduct stock for catalog items
    setProducts((prev) =>
      prev.map((prod) => {
        const sold = cart.find((c) => !c.isCustom && c.productId === prod.id);
        if (!sold) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - sold.quantity) };
      })
    );

    setReceipts((prev) => [newReceipt, ...prev]);
    setShowCheckoutModal(false);
    setLastCompletedReceipt(newReceipt);
    handleClearCart();
  };

  const handleVoidReceipt = (receiptId: string, reason: string) => {
    const target = receipts.find((r) => r.id === receiptId);
    if (!target || target.status === 'voided') return;

    // Restore stock
    setProducts((prev) =>
      prev.map((prod) => {
        const sold = target.items.find((i) => !i.isCustom && i.productId === prod.id);
        if (!sold) return prod;
        return { ...prod, stock: prod.stock + sold.quantity };
      })
    );

    setReceipts((prev) =>
      prev.map((r) =>
        r.id === receiptId ? { ...r, status: 'voided', voidReason: reason } : r
      )
    );
    setActiveReceipt((prev) =>
      prev && prev.id === receiptId
        ? { ...prev, status: 'voided', voidReason: reason }
        : prev
    );
  };

  const handleSaveProduct = (data: Omit<Product, 'id'>, existingId?: string) => {
    if (existingId) {
      setProducts((prev) =>
        prev.map((p) => (p.id === existingId ? { ...data, id: existingId } : p))
      );
    } else {
      setProducts((prev) => [{ ...data, id: `prd-${Date.now()}` }, ...prev]);
    }
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleStartNewShift = (newOpeningCash: number) => {
    setReceipts([]);
    setStore((prev) => ({
      ...prev,
      openingCash: newOpeningCash,
      shiftStartedAt: new Date().toISOString(),
    }));
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: typeof Store;
  }[] = [
    { id: 'register', label: 'หน้าขาย', icon: Store },
    { id: 'history', label: 'รายการบิล', icon: ReceiptText },
    { id: 'inventory', label: 'จัดการสินค้า', icon: Package },
    { id: 'reports', label: 'สรุปยอดขาย', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#FBF8F7] text-stone-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract (non-sticky on mobile to save viewport space) */}
      <header className="relative md:sticky md:top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 text-base sm:text-lg font-bold tracking-tight text-rose-900 whitespace-nowrap shrink-0 text-center md:text-left min-h-[44px] flex items-center justify-center"
          >
            Softcake
          </button>

          {/* Zone 2: Clean Single-line Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="เมนูหลัก">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`h-14 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-rose-700 text-rose-800 font-semibold'
                      : 'border-transparent text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0 ml-auto md:ml-0">
            <button
              type="button"
              onClick={() => setShowShiftModal(true)}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              ลิ้นชักเงิน / ปิดกะ
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {lastCompletedReceipt && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md bg-stone-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="truncate tabular-nums">
              บันทึกบิล {formatBaht(lastCompletedReceipt.netTotal)} เรียบร้อย
              {lastCompletedReceipt.paymentMethod === 'cash' &&
              lastCompletedReceipt.changeAmount > 0
                ? ` · เงินทอน ${formatBaht(lastCompletedReceipt.changeAmount)}`
                : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveReceipt(lastCompletedReceipt);
              setLastCompletedReceipt(null);
            }}
            className="text-rose-300 hover:text-rose-200 font-semibold whitespace-nowrap shrink-0"
          >
            ดูใบเสร็จ
          </button>
        </div>
      )}

      {/* Main Viewport with bottom clearance for mobile bottom nav */}
      <main className="flex-1 pb-20 md:pb-6">
        <PWAInstallButton variant="inline" />
        {activeTab === 'register' && (
          <RegisterView
            products={products}
            cart={cart}
            heldOrders={heldOrders}
            discountType={discountType}
            discountValue={discountValue}
            includeVat={includeVat}
            orderNote={orderNote}
            onAddProduct={handleAddProduct}
            onAddCustomItem={handleAddCustomItem}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onDiscountTypeChange={setDiscountType}
            onDiscountValueChange={setDiscountValue}
            onIncludeVatChange={setIncludeVat}
            onOrderNoteChange={setOrderNote}
            onHoldOrder={handleHoldOrder}
            onResumeHeldOrder={handleResumeHeldOrder}
            onDeleteHeldOrder={handleDeleteHeldOrder}
            onOpenCheckout={() => setShowCheckoutModal(true)}
            promo3For100Enabled={promo3For100Enabled}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            receipts={receipts}
            onViewReceipt={(rec) => setActiveReceipt(rec)}
            onVoidReceipt={handleVoidReceipt}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            products={products}
            onSaveProduct={handleSaveProduct}
            onAdjustStock={handleAdjustStock}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            receipts={receipts}
            products={products}
            store={store}
            onGoToInventory={() => setActiveTab('inventory')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-[env(safe-area-inset-bottom)]"
        aria-label="เมนูหลักมือถือ"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-rose-700' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <CheckoutModal
          subtotal={totals.subtotal}
          promoSets={totals.promoSets}
          promoDiscount={totals.promoDiscount}
          manualDiscount={totals.manualDiscount}
          vatAmount={totals.vatAmount}
          netTotal={totals.netTotal}
          storeName={store.storeName}
          onCancel={() => setShowCheckoutModal(false)}
          onCancelOrder={() => {
            setShowCheckoutModal(false);
            handleClearCart();
          }}
          onConfirmPayment={handleConfirmPayment}
        />
      )}

      {/* Receipt Preview & Print Modal */}
      {activeReceipt && (
        <ReceiptModal
          receipt={activeReceipt}
          store={store}
          onClose={() => setActiveReceipt(null)}
          onVoidReceipt={handleVoidReceipt}
        />
      )}

      {/* Shift & Cash Drawer Modal */}
      {showShiftModal && (
        <ShiftModal
          store={store}
          receipts={receipts}
          onClose={() => setShowShiftModal(false)}
          onUpdateStore={setStore}
          onStartNewShift={handleStartNewShift}
        />
      )}
    </div>
  );
}
