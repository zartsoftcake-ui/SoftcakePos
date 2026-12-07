import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, formatBaht } from '../data/defaultData';
import { Product, ProductCategory } from '../types/pos';
import { ProductThumbnail } from './ProductThumbnail';

interface InventoryViewProps {
  products: Product[];
  onSaveProduct: (product: Omit<Product, 'id'>, existingId?: string) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onDeleteProduct: (productId: string) => void;
}

const EDITABLE_CATEGORIES = PRODUCT_CATEGORIES.filter(
  (c): c is Exclude<ProductCategory, 'ทั้งหมด'> => c !== 'ทั้งหมด'
);

export function InventoryView({
  products,
  onSaveProduct,
  onAdjustStock,
  onDeleteProduct,
}: InventoryViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory>('ทั้งหมด');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'ทั้งหมด'>>('เค้กชิ้น');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('');
  const [unit, setUnit] = useState('ชิ้น');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = categoryFilter === 'ทั้งหมด' || p.category === categoryFilter;
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, query, categoryFilter]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock > 0 && p.stock <= 8).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock <= 0).length,
    [products]
  );

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setSku(`CK-${String(Math.floor(100 + Math.random() * 900))}`);
    setCategory('เค้กชิ้น');
    setPrice('');
    setCost('');
    setStock('20');
    setUnit('ชิ้น');
    setShowFormModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setSku(product.sku);
    setCategory(product.category);
    setPrice(String(product.price));
    setCost(String(product.cost));
    setStock(String(product.stock));
    setUnit(product.unit);
    setShowFormModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(price);
    const parsedCost = parseFloat(cost) || 0;
    const parsedStock = parseInt(stock, 10);
    if (!name.trim() || !sku.trim() || isNaN(parsedPrice) || parsedPrice <= 0) return;

    onSaveProduct(
      {
        name: name.trim(),
        sku: sku.trim(),
        category,
        price: parsedPrice,
        cost: parsedCost,
        stock: isNaN(parsedStock) ? 0 : Math.max(0, parsedStock),
        unit: unit.trim() || 'ชิ้น',
        imageUrl: editingProduct?.imageUrl,
      },
      editingProduct?.id
    );
    setShowFormModal(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">จัดการสินค้าและคลังสต็อก</h1>
          <p className="text-sm text-stone-500 mt-0.5 tabular-nums">
            ทั้งหมด {products.length} รายการ · ใกล้หมด {lowStockCount} รายการ · หมดสต็อก{' '}
            {outOfStockCount} รายการ
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="h-10 px-4 bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>เพิ่มสินค้าใหม่</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-stone-200 rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อสินค้า หรือรหัส SKU..."
            className="w-full h-11 sm:h-10 pl-10 pr-3 border border-stone-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-rose-700"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto max-w-full">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-rose-800 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product List / Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-sm font-medium text-stone-700">ไม่พบรายการสินค้า</p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-3 min-h-[44px] px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg"
            >
              เพิ่มสินค้าใหม่
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Stock Card List */}
            <div className="md:hidden divide-y divide-stone-100">
              {filtered.map((product) => {
                const isOut = product.stock <= 0;
                const isLow = product.stock > 0 && product.stock <= 8;

                return (
                  <div key={product.id} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <ProductThumbnail product={product} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-stone-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-stone-500 font-mono tabular-nums mt-0.5">
                          {product.sku} · {product.category}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-base font-bold text-stone-900 tabular-nums">
                          {formatBaht(product.price)}
                        </p>
                        {isOut ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600">
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                            <span>หมดสต็อก</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                            <span>ใกล้หมด</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>พร้อมขาย</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => onAdjustStock(product.id, -1)}
                          aria-label={`ลดสต็อก ${product.name}`}
                          className="w-11 h-11 rounded-lg border border-stone-200 hover:bg-stone-100 disabled:opacity-40 inline-flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="min-w-[44px] text-center font-mono text-sm font-semibold text-stone-900 tabular-nums">
                          {product.stock} {product.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStock(product.id, 1)}
                          aria-label={`เพิ่มสต็อก ${product.name}`}
                          className="w-11 h-11 rounded-lg border border-stone-200 hover:bg-stone-100 inline-flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`แก้ไข ${product.name}`}
                          className="min-h-[44px] px-3 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg inline-flex items-center gap-1.5"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={`ลบ ${product.name}`}
                          className="min-w-[44px] min-h-[44px] text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/80 text-xs font-semibold text-stone-600">
                    <th className="py-3 px-4">สินค้า</th>
                    <th className="py-3 px-4">รหัสสินค้า</th>
                    <th className="py-3 px-4">หมวดหมู่</th>
                    <th className="py-3 px-4 text-right">ต้นทุน</th>
                    <th className="py-3 px-4 text-right">ราคาขาย</th>
                    <th className="py-3 px-4 text-center">ปรับสต็อก</th>
                    <th className="py-3 px-4">สถานะคลัง</th>
                    <th className="py-3 px-4 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filtered.map((product) => {
                    const isOut = product.stock <= 0;
                    const isLow = product.stock > 0 && product.stock <= 8;

                    return (
                      <tr key={product.id} className="hover:bg-stone-50/80 transition-colors">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <ProductThumbnail product={product} size="sm" />
                            <div>
                              <p className="font-medium text-stone-900">{product.name}</p>
                              <p className="text-xs text-stone-500">หน่วย: {product.unit}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
                          {product.sku}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-stone-600 whitespace-nowrap">
                          {product.category}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-stone-600 tabular-nums whitespace-nowrap">
                          {formatBaht(product.cost)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                          {formatBaht(product.price)}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              disabled={product.stock <= 0}
                              onClick={() => onAdjustStock(product.id, -1)}
                              aria-label={`ลดสต็อก ${product.name}`}
                              className="w-8 h-8 rounded-md border border-stone-200 hover:bg-stone-100 disabled:opacity-40 inline-flex items-center justify-center"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 text-center font-mono font-semibold text-stone-900 tabular-nums">
                              {product.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustStock(product.id, 1)}
                              aria-label={`เพิ่มสต็อก ${product.name}`}
                              className="w-8 h-8 rounded-md border border-stone-200 hover:bg-stone-100 inline-flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600">
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>หมดสต็อก</span>
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ใกล้หมด</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>พร้อมขาย</span>
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`แก้ไข ${product.name}`}
                              className="h-8 px-2.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-md inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>แก้ไข</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(product.id)}
                              aria-label={`ลบ ${product.name}`}
                              className="h-8 w-8 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md inline-flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-stone-200 rounded-t-2xl sm:rounded-xl w-full max-w-lg max-h-[92dvh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900">
                {editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                aria-label="ปิดหน้าต่าง"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    ชื่อสินค้า
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น สรอเบอรี่, บานอฟฟี่พาย"
                    className="w-full h-11 sm:h-10 px-3 border border-stone-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    รหัสสินค้า / บาร์โค้ด
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    หมวดหมู่
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<ProductCategory, 'ทั้งหมด'>)
                    }
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:border-rose-700"
                  >
                    {EDITABLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    ราคาขาย (บาท)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    ราคาทุน (บาท)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    จำนวนคงเหลือ
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    หน่วยนับ
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="ชิ้น, ถ้วย, กล่อง"
                    className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-rose-700"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="h-10 px-4 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                >
                  {editingProduct ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
