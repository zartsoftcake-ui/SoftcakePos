import { useMemo, useState } from 'react';
import {
  Ban,
  Banknote,
  Minus,
  PauseCircle,
  PlayCircle,
  Plus,
  PlusCircle,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  calculateCartTotals,
  formatBaht,
  formatTimeTH,
} from '../data/defaultData';
import { CartItem, HeldOrder, Product, ProductCategory } from '../types/pos';
import { ProductThumbnail } from './ProductThumbnail';

interface RegisterViewProps {
  products: Product[];
  cart: CartItem[];
  heldOrders: HeldOrder[];
  discountType: 'baht' | 'percent';
  discountValue: number;
  includeVat: boolean;
  orderNote: string;
  onAddProduct: (product: Product) => void;
  onAddCustomItem: (name: string, price: number) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onDiscountTypeChange: (type: 'baht' | 'percent') => void;
  onDiscountValueChange: (val: number) => void;
  onIncludeVatChange: (include: boolean) => void;
  onOrderNoteChange: (note: string) => void;
  onHoldOrder: () => void;
  onResumeHeldOrder: (heldId: string) => void;
  onDeleteHeldOrder: (heldId: string) => void;
  onOpenCheckout: () => void;
  promo3For100Enabled: boolean;
}

export function RegisterView({
  products,
  cart,
  heldOrders,
  discountType,
  discountValue,
  includeVat,
  orderNote,
  onAddProduct,
  onAddCustomItem,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onDiscountTypeChange,
  onDiscountValueChange,
  onIncludeVatChange,
  onOrderNoteChange,
  onHoldOrder,
  onResumeHeldOrder,
  onDeleteHeldOrder,
  onOpenCheckout,
  promo3For100Enabled,
}: RegisterViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('เค้กชิ้น');
  const [showHeldDrawer, setShowHeldDrawer] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) => selectedCategory === 'ทั้งหมด' || p.category === selectedCategory
    );
  }, [products, selectedCategory]);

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

  const {
    subtotal,
    promoSets,
    promoDiscount,
    itemsToNextPromo,
    manualDiscount,
    vatAmount,
    netTotal,
  } = totals;

  const totalItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(customPrice);
    if (!customName.trim() || isNaN(parsedPrice) || parsedPrice <= 0) return;
    onAddCustomItem(customName.trim(), parsedPrice);
    setCustomName('');
    setCustomPrice('');
    setShowCustomModal(false);
  };

  const renderCartContent = () => (
    <>
      {/* Bill Header */}
      <div className="px-4 py-3.5 border-b border-stone-200 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">บิลปัจจุบัน</h2>
          <p className="text-xs text-stone-500 tabular-nums">
            {cart.length} รายการ · {totalItemCount} ชิ้น
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            title="เพิ่มรายการด่วน"
            className="min-h-[40px] px-2.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
            <span>รายการด่วน</span>
          </button>
          {heldOrders.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHeldDrawer((prev) => !prev)}
              className="min-h-[40px] px-2.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>บิลพัก ({heldOrders.length})</span>
            </button>
          )}
          {cart.length > 0 && (
            <>
              <button
                type="button"
                onClick={onHoldOrder}
                title="พักบิลนี้ไว้ชั่วคราว"
                className="min-h-[40px] px-2.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>พักบิล</span>
              </button>
              <button
                type="button"
                onClick={onClearCart}
                title="ยกเลิกรายการทั้งหมดในบิล"
                aria-label="ยกเลิกรายการทั้งหมด"
                className="min-h-[40px] px-2.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ยกเลิกรายการ</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Held Bills Drawer (Collapsible) */}
      {showHeldDrawer && heldOrders.length > 0 && (
        <div className="px-4 py-3 bg-amber-50/60 border-b border-amber-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">
              บิลที่พักไว้ ({heldOrders.length})
            </span>
            <button
              type="button"
              onClick={() => setShowHeldDrawer(false)}
              className="text-xs text-amber-800 hover:underline min-h-[32px] px-2"
            >
              ซ่อน
            </button>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {heldOrders.map((held) => {
              const heldSum = calculateCartTotals(
                held.items,
                held.discountType,
                held.discountValue,
                held.includeVat,
                promo3For100Enabled
              ).netTotal;
              return (
                <div
                  key={held.id}
                  className="flex items-center justify-between gap-2 bg-white border border-amber-200/80 rounded-lg px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-stone-900 truncate">
                      {held.label}
                    </p>
                    <p className="text-[11px] text-stone-500 tabular-nums">
                      {held.items.length} รายการ · {formatBaht(heldSum)} ·{' '}
                      {formatTimeTH(held.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onResumeHeldOrder(held.id);
                        setShowHeldDrawer(false);
                      }}
                      className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-rose-700 text-white rounded-md hover:bg-rose-800 transition-colors"
                    >
                      ดึงบิล
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHeldOrder(held.id)}
                      aria-label="ลบบิลที่พักไว้"
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-stone-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cart Items List */}
      <div className="divide-y divide-stone-100 max-h-[380px] overflow-y-auto">
        {cart.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-3">
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-stone-700">ยังไม่มีสินค้าในบิล</p>
            <p className="text-xs text-stone-500 mt-1">
              แตะเลือกสินค้าเพื่อเริ่มคิดเงิน
            </p>
          </div>
        ) : (
          cart.map((item) => {
            const productStock = products.find((p) => p.id === item.productId)?.stock;
            const canIncrement =
              item.isCustom || productStock === undefined || item.quantity < productStock;

            return (
              <div
                key={item.productId}
                className="px-4 py-3 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-stone-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-stone-500 tabular-nums font-mono mt-0.5">
                    {formatBaht(item.price)} / {item.unit}
                  </p>
                </div>

                {/* Stepper Controls (44px tap targets on mobile) */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.productId, -1)}
                    aria-label={`ลดจำนวน ${item.name}`}
                    className="w-11 h-11 lg:w-9 lg:h-9 rounded-lg border border-stone-200 hover:bg-stone-100 active:bg-stone-200 text-stone-700 inline-flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold text-stone-900 tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!canIncrement}
                    onClick={() => onUpdateQuantity(item.productId, 1)}
                    aria-label={`เพิ่มจำนวน ${item.name}`}
                    className={`w-11 h-11 lg:w-9 lg:h-9 rounded-lg border border-stone-200 inline-flex items-center justify-center transition-colors ${
                      canIncrement
                        ? 'hover:bg-stone-100 active:bg-stone-200 text-stone-700'
                        : 'opacity-40 cursor-not-allowed text-stone-400'
                    }`}
                  >
                    <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                  </button>
                </div>

                {/* Line Total & Delete */}
                <div className="flex items-center gap-1 shrink-0 min-w-[88px] justify-end">
                  <span className="text-sm font-semibold text-stone-900 tabular-nums font-mono">
                    {formatBaht(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId)}
                    aria-label={`ลบ ${item.name}`}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-stone-400 hover:text-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3-for-100 Promo Hint */}
      {promo3For100Enabled && cart.length > 0 && (itemsToNextPromo > 0 || promoSets > 0) && (
        <div className="px-4 py-2 bg-rose-50/70 border-t border-rose-100 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-rose-900">
            {promoSets > 0
              ? `โปรโมชั่น 3 ชิ้น ฿100 (${promoSets} ชุด)`
              : 'โปรโมชั่น 3 ชิ้น ฿100'}
          </span>
          <span className="text-rose-700 font-medium tabular-nums">
            {itemsToNextPromo > 0
              ? `เพิ่มอีก ${itemsToNextPromo} ชิ้นครบชุด`
              : `ประหยัด ${formatBaht(promoDiscount)}`}
          </span>
        </div>
      )}

      {/* Discount, VAT & Note Controls */}
      <div className="px-4 py-3 border-t border-stone-200 bg-stone-50/70 space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              ส่วนลดท้ายบิล
            </label>
            <div className="flex items-center">
              <input
                type="number"
                min={0}
                step="any"
                value={discountValue === 0 ? '' : discountValue}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onDiscountValueChange(isNaN(val) || val < 0 ? 0 : val);
                }}
                placeholder="0"
                className="w-full h-10 lg:h-9 px-2.5 bg-white border border-stone-200 rounded-l-lg text-base sm:text-sm tabular-nums font-mono focus:outline-none focus:border-rose-700"
              />
              <button
                type="button"
                onClick={() =>
                  onDiscountTypeChange(discountType === 'baht' ? 'percent' : 'baht')
                }
                className="h-10 lg:h-9 px-3 bg-stone-100 border border-l-0 border-stone-200 rounded-r-lg text-xs font-semibold text-stone-700 hover:bg-stone-200 whitespace-nowrap shrink-0"
              >
                {discountType === 'baht' ? '฿' : '%'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              ภาษีมูลค่าเพิ่ม
            </label>
            <button
              type="button"
              onClick={() => onIncludeVatChange(!includeVat)}
              className={`w-full h-10 lg:h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                includeVat
                  ? 'bg-rose-50 border-rose-700 text-rose-800'
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {includeVat ? 'คิด VAT 7% (เปิด)' : 'ไม่คิด VAT 7%'}
            </button>
          </div>
        </div>

        <input
          type="text"
          value={orderNote}
          onChange={(e) => onOrderNoteChange(e.target.value)}
          placeholder="หมายเหตุบิล (ไม่บังคับ เช่น แยกถุง, เพิ่มเทียน)"
          className="w-full h-10 lg:h-9 px-3 bg-white border border-stone-200 rounded-lg text-base sm:text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-rose-700"
        />
      </div>

      {/* Totals & Primary Charge CTA */}
      <div className="p-4 border-t border-stone-200 space-y-3 bg-white">
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center justify-between text-stone-600">
            <span>ยอดรวมสินค้า</span>
            <span className="tabular-nums font-mono">{formatBaht(subtotal)}</span>
          </div>
          {promoDiscount > 0 && (
            <div className="flex items-center justify-between text-rose-700 font-medium">
              <span>โปร 3 ชิ้น ฿100 ({promoSets} ชุด)</span>
              <span className="tabular-nums font-mono">
                -{formatBaht(promoDiscount)}
              </span>
            </div>
          )}
          {manualDiscount > 0 && (
            <div className="flex items-center justify-between text-red-600">
              <span>ส่วนลดท้ายบิล</span>
              <span className="tabular-nums font-mono">
                -{formatBaht(manualDiscount)}
              </span>
            </div>
          )}
          {includeVat && (
            <div className="flex items-center justify-between text-stone-600">
              <span>ภาษีมูลค่าเพิ่ม 7%</span>
              <span className="tabular-nums font-mono">{formatBaht(vatAmount)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-stone-200 flex items-baseline justify-between">
            <span className="text-base font-semibold text-stone-900">ยอดสุทธิ</span>
            <span className="text-2xl font-bold text-stone-900 tabular-nums font-mono">
              {formatBaht(netTotal)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="h-12 px-4 rounded-xl text-sm font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 active:bg-red-200 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Ban className="w-4 h-4" aria-hidden="true" />
              <span>ยกเลิกบิล</span>
            </button>
          )}
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={onOpenCheckout}
            className={`flex-1 h-12 rounded-xl text-base font-semibold transition-colors flex items-center justify-center gap-2 ${
              cart.length === 0
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-rose-700 hover:bg-rose-800 active:bg-rose-900 text-white'
            }`}
          >
            <span>ชำระเงิน</span>
            {cart.length > 0 && (
              <span className="tabular-nums font-mono">{formatBaht(netTotal)}</span>
            )}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Product Catalog */}
      <section className="lg:col-span-7 xl:col-span-8 space-y-3.5">
        {/* Category Tabs & Checkout Button */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:flex-1">
            <div className="w-full flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg overflow-x-auto">
              {[...PRODUCT_CATEGORIES.filter((c) => c !== 'ทั้งหมด'), 'ทั้งหมด' as const].map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`flex-1 min-h-[38px] px-2 sm:px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap text-center ${
                      active
                        ? 'bg-white text-rose-800 font-semibold shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="h-[58px] px-4 text-sm font-semibold rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 active:bg-red-200 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Ban className="w-4 h-4" aria-hidden="true" />
                <span>ยกเลิกบิล</span>
              </button>
            )}
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onOpenCheckout}
              className={`flex-1 sm:flex-initial h-[58px] px-6 text-[19px] font-semibold rounded-xl inline-flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                cart.length === 0
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  : 'bg-rose-700 hover:bg-rose-800 active:bg-rose-900 text-white'
              }`}
            >
              <Banknote className="w-[22px] h-[22px]" aria-hidden="true" />
              <span>ชำระเงิน</span>
              {cart.length > 0 && (
                <span className="tabular-nums font-mono">{formatBaht(subtotal)}</span>
              )}
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
            <p className="text-sm font-medium text-stone-700">
              ไม่พบสินค้าในหมวดหมู่นี้
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('ทั้งหมด')}
              className="mt-4 min-h-[44px] px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
            >
              แสดงสินค้าทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5">
            {filteredProducts.map((product) => {
              const inCartQty =
                cart.find((item) => item.productId === product.id)?.quantity ?? 0;
              const isOutOfStock = product.stock <= 0;
              const reachedMaxStock = inCartQty >= product.stock;

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={isOutOfStock || reachedMaxStock}
                  onClick={() => onAddProduct(product)}
                  className={`relative group text-left bg-white border rounded-xl p-2.5 sm:p-3 transition-colors active:scale-[0.98] flex flex-col justify-between ${
                    isOutOfStock || reachedMaxStock
                      ? 'border-stone-200 opacity-60 cursor-not-allowed'
                      : inCartQty > 0
                      ? 'border-rose-700 ring-1 ring-rose-700/15 hover:bg-rose-50/20'
                      : 'border-stone-200 hover:border-rose-200 hover:bg-rose-50/20'
                  }`}
                >
                  {inCartQty > 0 && (
                    <span
                      aria-label={`ในบิล ${inCartQty} ชิ้น`}
                      className="absolute -top-2 -right-2 z-10 min-w-[26px] h-[26px] px-1.5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shadow-sm ring-2 ring-white tabular-nums"
                    >
                      {inCartQty}
                    </span>
                  )}

                  <div className="space-y-2 w-full">
                    <ProductThumbnail product={product} size="md" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-medium text-stone-900 line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between w-full">
                    <span className="text-base font-semibold text-stone-900 tabular-nums font-mono">
                      {formatBaht(product.price)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Bill / Cash Register Panel */}
      <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-stone-200 rounded-xl flex flex-col lg:sticky lg:top-20 overflow-hidden">
        {renderCartContent()}
      </aside>

      {/* Quick Custom Item Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-item-title"
        >
          <div className="bg-white border border-stone-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 id="custom-item-title" className="text-base font-semibold text-stone-900">
                เพิ่มรายการด่วน (ไม่มีในคลัง)
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                aria-label="ปิดหน้าต่าง"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  ชื่อรายการ
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="เช่น กล่องของขวัญ, เทียนวันเกิด"
                  className="w-full h-11 px-3 border border-stone-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-rose-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  ราคาต่อหน่วย (บาท)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-11 px-3 border border-stone-200 rounded-lg text-base sm:text-sm tabular-nums font-mono focus:outline-none focus:border-rose-700"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                >
                  เพิ่มลงบิล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
