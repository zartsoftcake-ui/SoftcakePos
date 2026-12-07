import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Download,
  FileText,
  Search,
  XCircle,
} from 'lucide-react';
import { formatBaht, formatDateTimeTH } from '../data/defaultData';
import { PaymentMethod, Receipt, ReceiptStatus } from '../types/pos';

interface HistoryViewProps {
  receipts: Receipt[];
  onViewReceipt: (receipt: Receipt) => void;
  onVoidReceipt: (receiptId: string, reason: string) => void;
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: 'เงินสด',
  transfer: 'QR PAY',
  half_plus: 'คนละครึ่งพลัส',
  card: 'บัตรเครดิต',
};

export function HistoryView({
  receipts,
  onViewReceipt,
  onVoidReceipt,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentMethod>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReceiptStatus>('all');
  const [voidTarget, setVoidTarget] = useState<Receipt | null>(null);
  const [voidReason, setVoidReason] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receipts.filter((rec) => {
      const matchMethod = paymentFilter === 'all' || rec.paymentMethod === paymentFilter;
      const matchStatus = statusFilter === 'all' || rec.status === statusFilter;
      const matchQuery =
        !q ||
        rec.receiptNumber.toLowerCase().includes(q) ||
        rec.items.some((i) => i.name.toLowerCase().includes(q));
      return matchMethod && matchStatus && matchQuery;
    });
  }, [receipts, query, paymentFilter, statusFilter]);

  const completedTotal = useMemo(
    () =>
      filtered
        .filter((r) => r.status === 'completed')
        .reduce((sum, r) => sum + r.netTotal, 0),
    [filtered]
  );

  const handleExportCsv = () => {
    const headers = [
      'เลขที่ใบเสร็จ',
      'วันเวลา',
      'จำนวนรายการ',
      'วิธีชำระเงิน',
      'ยอดรวม',
      'ส่วนลด',
      'VAT',
      'ยอดสุทธิ',
      'สถานะ',
    ];
    const rows = filtered.map((r) => [
      r.receiptNumber,
      formatDateTimeTH(r.createdAt),
      String(r.items.reduce((s, i) => s + i.quantity, 0)),
      PAYMENT_LABEL[r.paymentMethod],
      r.subtotal.toFixed(2),
      r.discountAmount.toFixed(2),
      r.vatAmount.toFixed(2),
      r.netTotal.toFixed(2),
      r.status === 'completed' ? 'สำเร็จ' : 'ยกเลิกบิล',
    ]);
    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sales-history-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const confirmVoid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voidTarget) return;
    onVoidReceipt(voidTarget.id, voidReason.trim() || 'ยกเลิกโดยแคชเชียร์');
    setVoidTarget(null);
    setVoidReason('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">รายการบิลและประวัติการขาย</h1>
          <p className="text-sm text-stone-500 mt-0.5 tabular-nums">
            แสดง {filtered.length} บิล · ยอดขายสำเร็จรวม{' '}
            <span className="font-semibold text-stone-800 font-mono">
              {formatBaht(completedTotal)}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="h-10 px-4 bg-white border border-stone-200 hover:bg-stone-50 text-stone-800 text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors self-start md:self-auto disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-stone-600" aria-hidden="true" />
          <span>ส่งออก CSV</span>
        </button>
      </div>

      {/* Filters Bar */}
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
            placeholder="ค้นหาเลขที่ใบเสร็จ หรือชื่อสินค้า..."
            className="w-full h-11 sm:h-10 pl-10 pr-3 border border-stone-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-rose-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Payment Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto max-w-full">
            {(
              [
                ['all', 'ทุกช่องทาง'],
                ['cash', 'เงินสด'],
                ['transfer', 'QR PAY'],
                ['half_plus', 'คนละครึ่งพลัส'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPaymentFilter(key)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  paymentFilter === key
                    ? 'bg-white text-rose-800 font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto max-w-full">
            {(
              [
                ['all', 'ทุกสถานะ'],
                ['completed', 'สำเร็จ'],
                ['voided', 'ยกเลิกแล้ว'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === key
                    ? 'bg-white text-rose-800 font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List / Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-sm font-medium text-stone-700">ยังไม่มีรายการบิลที่ตรงกับตัวกรอง</p>
            <p className="text-xs text-stone-500 mt-1">
              เมื่อชำระเงินที่หน้าขาย บิลจะถูกบันทึกและแสดงที่นี่โดยอัตโนมัติ
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-stone-100">
              {filtered.map((rec) => {
                const totalQty = rec.items.reduce((s, i) => s + i.quantity, 0);
                const previewItems = rec.items
                  .slice(0, 2)
                  .map((i) => `${i.name} x${i.quantity}`)
                  .join(', ');
                const extraCount = rec.items.length - 2;

                return (
                  <div key={rec.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                          {rec.receiptNumber}
                        </p>
                        <p className="text-xs text-stone-500 tabular-nums mt-0.5">
                          {formatDateTimeTH(rec.createdAt)} · {PAYMENT_LABEL[rec.paymentMethod]}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-base font-bold text-stone-900 tabular-nums">
                          {formatBaht(rec.netTotal)}
                        </p>
                        {rec.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>สำเร็จ</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600">
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                            <span>ยกเลิกบิล</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-stone-700 line-clamp-2">
                      {previewItems}
                      {extraCount > 0 ? ` และอีก ${extraCount} รายการ` : ''} ({totalQty} ชิ้น)
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onViewReceipt(rec)}
                        className="flex-1 min-h-[44px] px-3 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg inline-flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        <span>ดูใบเสร็จ</span>
                      </button>
                      {rec.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => setVoidTarget(rec)}
                          className="min-h-[44px] px-3.5 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-lg inline-flex items-center justify-center gap-1"
                        >
                          <Ban className="w-4 h-4" aria-hidden="true" />
                          <span>ยกเลิกบิล</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop High-Density Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/80 text-xs font-semibold text-stone-600">
                    <th className="py-3 px-4">เลขที่ใบเสร็จ</th>
                    <th className="py-3 px-4">วันเวลา</th>
                    <th className="py-3 px-4">รายการสินค้า</th>
                    <th className="py-3 px-4">ช่องทางชำระ</th>
                    <th className="py-3 px-4 text-right">ยอดสุทธิ</th>
                    <th className="py-3 px-4">สถานะ</th>
                    <th className="py-3 px-4 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filtered.map((rec) => {
                    const totalQty = rec.items.reduce((s, i) => s + i.quantity, 0);
                    const previewItems = rec.items
                      .slice(0, 2)
                      .map((i) => `${i.name} x${i.quantity}`)
                      .join(', ');
                    const extraCount = rec.items.length - 2;

                    return (
                      <tr
                        key={rec.id}
                        className="hover:bg-stone-50/80 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                          {rec.receiptNumber}
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-600 tabular-nums whitespace-nowrap">
                          {formatDateTimeTH(rec.createdAt)}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="text-stone-900 truncate">
                            {previewItems}
                            {extraCount > 0 ? ` และอีก ${extraCount} รายการ` : ''}
                          </p>
                          <p className="text-xs text-stone-500 tabular-nums">
                            รวม {totalQty} ชิ้น
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-700 whitespace-nowrap">
                          {PAYMENT_LABEL[rec.paymentMethod]}
                          {rec.cardLastFour ? ` (*${rec.cardLastFour})` : ''}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                          {formatBaht(rec.netTotal)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {rec.status === 'completed' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>สำเร็จ</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600">
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ยกเลิกบิล</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewReceipt(rec)}
                              className="h-8 px-2.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-md inline-flex items-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ใบเสร็จ</span>
                            </button>
                            {rec.status === 'completed' && (
                              <button
                                type="button"
                                onClick={() => setVoidTarget(rec)}
                                className="h-8 px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-md inline-flex items-center gap-1"
                              >
                                <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>ยกเลิกบิล</span>
                              </button>
                            )}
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

      {/* Void Confirmation Modal */}
      {voidTarget && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-stone-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">
              ยืนยันการยกเลิกบิล {voidTarget.receiptNumber}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              การยกเลิกบิลจะคืนจำนวนสินค้ากลับเข้าคลังสินค้าโดยอัตโนมัติ และไม่นับรวมยอด{' '}
              <span className="font-mono font-semibold">{formatBaht(voidTarget.netTotal)}</span>{' '}
              ในสรุปยอดขาย
            </p>
            <form onSubmit={confirmVoid} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  เหตุผลในการยกเลิก
                </label>
                <input
                  type="text"
                  autoFocus
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  placeholder="เช่น คิดรายการผิด, ลูกค้าเปลี่ยนสินค้า"
                  className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-rose-700"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setVoidTarget(null);
                    setVoidReason('');
                  }}
                  className="h-10 px-4 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg"
                >
                  ไม่ใช่ตอนนี้
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                >
                  ยืนยันยกเลิกบิล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
