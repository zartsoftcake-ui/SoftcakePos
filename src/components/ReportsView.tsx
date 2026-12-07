import { useMemo } from 'react';
import { formatBaht, formatDateTimeTH } from '../data/defaultData';
import { Product, Receipt, StoreSettings } from '../types/pos';

interface ReportsViewProps {
  receipts: Receipt[];
  products: Product[];
  store: StoreSettings;
  onGoToInventory: () => void;
}

export function ReportsView({
  receipts,
  products,
  store,
  onGoToInventory,
}: ReportsViewProps) {
  const completedReceipts = useMemo(
    () => receipts.filter((r) => r.status === 'completed'),
    [receipts]
  );

  const voidedCount = useMemo(
    () => receipts.filter((r) => r.status === 'voided').length,
    [receipts]
  );

  const stats = useMemo(() => {
    let totalRevenue = 0;
    let totalCost = 0;
    let totalDiscount = 0;
    let totalItemsSold = 0;

    const byMethod: Record<
      Receipt['paymentMethod'],
      { label: string; count: number; amount: number }
    > = {
      cash: { label: 'เงินสด', count: 0, amount: 0 },
      transfer: { label: 'QR PAY', count: 0, amount: 0 },
      half_plus: { label: 'คนละครึ่งพลัส', count: 0, amount: 0 },
      card: { label: 'บัตรเครดิต / เดบิต', count: 0, amount: 0 },
    };

    const productSales = new Map<
      string,
      { name: string; qty: number; revenue: number }
    >();

    for (const r of completedReceipts) {
      totalRevenue += r.netTotal;
      totalDiscount += r.discountAmount;
      byMethod[r.paymentMethod].count += 1;
      byMethod[r.paymentMethod].amount += r.netTotal;

      for (const item of r.items) {
        totalCost += item.cost * item.quantity;
        totalItemsSold += item.quantity;
        const existing = productSales.get(item.productId);
        if (existing) {
          existing.qty += item.quantity;
          existing.revenue += item.price * item.quantity;
        } else {
          productSales.set(item.productId, {
            name: item.name,
            qty: item.quantity,
            revenue: item.price * item.quantity,
          });
        }
      }
    }

    const avgBill =
      completedReceipts.length > 0 ? totalRevenue / completedReceipts.length : 0;
    const grossProfit = Math.max(0, totalRevenue - totalCost);

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    return {
      totalRevenue,
      totalCost,
      grossProfit,
      totalDiscount,
      totalItemsSold,
      avgBill,
      byMethod,
      topProducts,
    };
  }, [completedReceipts]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 8).sort((a, b) => a.stock - b.stock),
    [products]
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">สรุปยอดขายประจำกะ</h1>
          <p className="text-sm text-stone-500 mt-0.5 tabular-nums">
            {store.storeName} · เริ่มกะตั้งแต่ {formatDateTimeTH(store.shiftStartedAt)}
          </p>
        </div>
        <p className="text-xs text-stone-500 tabular-nums">
          บิลสำเร็จ {completedReceipts.length} บิล · ยกเลิก {voidedCount} บิล
        </p>
      </div>

      {/* 4 Primary KPI Metric Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">ยอดขายสุทธิรวม</p>
          <p className="text-2xl font-bold text-stone-900 tabular-nums font-mono mt-1.5">
            {formatBaht(stats.totalRevenue)}
          </p>
          <p className="text-xs text-stone-500 mt-1 tabular-nums">
            หักส่วนลดรวม {formatBaht(stats.totalDiscount)}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">จำนวนบิล / ชิ้นที่ขาย</p>
          <p className="text-2xl font-bold text-stone-900 tabular-nums font-mono mt-1.5">
            {completedReceipts.length} บิล
          </p>
          <p className="text-xs text-stone-500 mt-1 tabular-nums">
            จำหน่ายออกทั้งหมด {stats.totalItemsSold} ชิ้น
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">ยอดเฉลี่ยต่อบิล</p>
          <p className="text-2xl font-bold text-stone-900 tabular-nums font-mono mt-1.5">
            {formatBaht(stats.avgBill)}
          </p>
          <p className="text-xs text-stone-500 mt-1">คำนวณจากบิลที่ชำระสำเร็จ</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">กำไรขั้นต้นโดยประมาณ</p>
          <p className="text-2xl font-bold text-rose-800 tabular-nums font-mono mt-1.5">
            {formatBaht(stats.grossProfit)}
          </p>
          <p className="text-xs text-stone-500 mt-1 tabular-nums">
            ต้นทุนสินค้ารวม {formatBaht(stats.totalCost)}
          </p>
        </div>
      </div>

      {/* Breakdown & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Payment Method Breakdown */}
        <section className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-stone-900">แยกตามช่องทางชำระเงิน</h2>
          <div className="space-y-4">
            {(['cash', 'transfer', 'half_plus'] as const).map((key) => {
              const row = stats.byMethod[key];
              const pct =
                stats.totalRevenue > 0
                  ? Math.round((row.amount / stats.totalRevenue) * 100)
                  : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-stone-800">{row.label}</span>
                    <span className="font-mono font-semibold text-stone-900 tabular-nums">
                      {formatBaht(row.amount)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-700 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums">
                    <span>{row.count} บิล</span>
                    <span>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top Selling Products */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200">
            <h2 className="text-base font-semibold text-stone-900">สินค้าขายดีประจำกะ</h2>
          </div>
          {stats.topProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">
              ยังไม่มียอดขายในกะนี้
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-xs font-semibold text-stone-600">
                  <th className="py-2.5 px-5">ลำดับ / ชื่อสินค้า</th>
                  <th className="py-2.5 px-4 text-right">จำนวนที่ขาย</th>
                  <th className="py-2.5 px-5 text-right">ยอดขายรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {stats.topProducts.map((item, idx) => (
                  <tr key={item.name} className="hover:bg-stone-50/80">
                    <td className="py-2.5 px-5 font-medium text-stone-900">
                      <span className="font-mono text-xs text-stone-400 mr-2 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {item.name}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-stone-700 tabular-nums">
                      {item.qty}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono font-semibold text-stone-900 tabular-nums">
                      {formatBaht(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {/* Low Stock Watchlist */}
      <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              สินค้าใกล้หมดและหมดสต็อก
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              แสดงสินค้าที่คงเหลือน้อยกว่าหรือเท่ากับ 8 หน่วย
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToInventory}
            className="text-xs font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap"
          >
            ไปหน้าจัดการสินค้า →
          </button>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="p-6 text-sm text-stone-500">
            สินค้าทุกรายการมีสต็อกเพียงพอ
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-stone-900">{p.name}</p>
                  <p className="text-xs text-stone-500 font-mono tabular-nums">
                    {p.sku} · {p.category}
                  </p>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    p.stock <= 0 ? 'text-red-600' : 'text-amber-700'
                  }`}
                >
                  {p.stock <= 0 ? 'หมดสต็อก (0)' : `คงเหลือ ${p.stock} ${p.unit}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
