import { useState } from 'react';
import { Ban, Printer, X } from 'lucide-react';
import { formatBaht, formatDateTimeTH } from '../data/defaultData';
import { Receipt, StoreSettings } from '../types/pos';

interface ReceiptModalProps {
  receipt: Receipt;
  store: StoreSettings;
  onClose: () => void;
  onVoidReceipt?: (receiptId: string, reason: string) => void;
}

const PAYMENT_LABELS: Record<Receipt['paymentMethod'], string> = {
  cash: 'เงินสด',
  transfer: 'QR PAY',
  half_plus: 'คนละครึ่งพลัส',
  card: 'บัตรเครดิต / เดบิต',
};

export function ReceiptModal({
  receipt,
  store,
  onClose,
  onVoidReceipt,
}: ReceiptModalProps) {
  const [confirmingVoid, setConfirmingVoid] = useState(false);
  const [voidReason, setVoidReason] = useState('');

  const handleConfirmVoid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onVoidReceipt) return;
    onVoidReceipt(receipt.id, voidReason.trim() || 'ยกเลิกโดยแคชเชียร์');
    setConfirmingVoid(false);
    setVoidReason('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-t-2xl sm:rounded-xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-xl">
        {/* Top Modal Controls */}
        <div className="px-5 py-3 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <h2 id="receipt-modal-title" className="text-sm font-semibold text-stone-900">
            ใบเสร็จรับเงินอย่างย่อ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดใบเสร็จ"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Thermal Receipt Surface */}
        <div className="p-4 sm:p-6 bg-stone-100/70 flex-1 overflow-y-auto flex justify-center">
          <div
            id="printable-receipt"
            className="w-full max-w-[320px] bg-white border border-stone-200 p-5 text-stone-900 font-mono text-xs space-y-3"
          >
            {/* Store Header */}
            <div className="text-center space-y-1 border-b border-dashed border-stone-300 pb-3">
              <p className="text-sm font-bold text-stone-900 font-sans">
                {store.storeName}
              </p>
              <p className="text-[11px] text-stone-600 font-sans">{store.branchName}</p>
              <p className="text-[11px] text-stone-500 font-sans">{store.address}</p>
              <p className="text-[11px] text-stone-500 tabular-nums">
                โทร. {store.phone} · เลขผู้เสียภาษี {store.taxId}
              </p>
            </div>

            {/* Receipt Meta */}
            <div className="space-y-1 text-[11px] border-b border-dashed border-stone-300 pb-3">
              <div className="flex justify-between">
                <span className="text-stone-500 font-sans">เลขที่ใบเสร็จ</span>
                <span className="font-semibold tabular-nums">{receipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500 font-sans">วันเวลา</span>
                <span className="tabular-nums font-sans">
                  {formatDateTimeTH(receipt.createdAt)}
                </span>
              </div>
              {receipt.status === 'voided' && (
                <div className="text-center py-1 bg-red-50 text-red-700 font-bold font-sans border border-red-200 rounded mt-1">
                  บิลนี้ถูกยกเลิกแล้ว (VOID)
                </div>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2 border-b border-dashed border-stone-300 pb-3">
              {receipt.items.map((item) => (
                <div key={item.productId} className="space-y-0.5">
                  <div className="font-sans font-medium text-stone-900">{item.name}</div>
                  <div className="flex justify-between text-stone-600 tabular-nums">
                    <span>
                      {item.quantity} x {formatBaht(item.price)}
                    </span>
                    <span className="font-semibold text-stone-900">
                      {formatBaht(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 border-b border-dashed border-stone-300 pb-3 tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-stone-600">ยอดรวม</span>
                <span>{formatBaht(receipt.subtotal)}</span>
              </div>
              {receipt.promoDiscount && receipt.promoDiscount > 0 ? (
                <>
                  <div className="flex justify-between text-rose-700">
                    <span className="font-sans">
                      โปร 3 ชิ้น ฿100 ({receipt.promoSets ?? 1} ชุด)
                    </span>
                    <span>-{formatBaht(receipt.promoDiscount)}</span>
                  </div>
                  {receipt.discountAmount - receipt.promoDiscount > 0.009 && (
                    <div className="flex justify-between text-red-600">
                      <span className="font-sans">ส่วนลดเพิ่มเติม</span>
                      <span>
                        -{formatBaht(receipt.discountAmount - receipt.promoDiscount)}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                receipt.discountAmount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span className="font-sans">ส่วนลด</span>
                    <span>-{formatBaht(receipt.discountAmount)}</span>
                  </div>
                )
              )}
              {receipt.includeVat && (
                <div className="flex justify-between">
                  <span className="font-sans text-stone-600">ภาษีมูลค่าเพิ่ม 7%</span>
                  <span>{formatBaht(receipt.vatAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1 text-stone-900">
                <span className="font-sans">ยอดสุทธิ</span>
                <span>{formatBaht(receipt.netTotal)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <div className="space-y-1 border-b border-dashed border-stone-300 pb-3 tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-stone-600">ชำระโดย</span>
                <span className="font-sans">
                  {PAYMENT_LABELS[receipt.paymentMethod]}
                  {receipt.cardLastFour ? ` (*${receipt.cardLastFour})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-stone-600">รับเงิน</span>
                <span>{formatBaht(receipt.amountReceived)}</span>
              </div>
              {receipt.paymentMethod === 'cash' && (
                <div className="flex justify-between font-semibold">
                  <span className="font-sans text-stone-700">เงินทอน</span>
                  <span>{formatBaht(receipt.changeAmount)}</span>
                </div>
              )}
            </div>

            {receipt.note && (
              <p className="text-[11px] text-stone-600 font-sans">
                หมายเหตุ: {receipt.note}
              </p>
            )}

            <div className="text-center text-[11px] text-stone-500 font-sans pt-1">
              ขอบคุณที่ใช้บริการ
            </div>
          </div>
        </div>

        {/* Inline Void Confirmation */}
        {confirmingVoid && receipt.status === 'completed' && onVoidReceipt && (
          <form
            onSubmit={handleConfirmVoid}
            className="px-5 py-3.5 border-t border-red-200 bg-red-50/70 space-y-2.5 shrink-0"
          >
            <p className="text-xs font-semibold text-red-800">
              ยืนยันการยกเลิกบิลและคืนสินค้าเข้าคลัง?
            </p>
            <input
              type="text"
              autoFocus
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="เหตุผลในการยกเลิก (ไม่บังคับ)"
              className="w-full h-10 px-3 bg-white border border-red-200 rounded-lg text-base sm:text-xs focus:outline-none focus:border-red-600"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmingVoid(false);
                  setVoidReason('');
                }}
                className="h-9 px-3 text-xs font-medium text-stone-700 bg-white border border-stone-200 hover:bg-stone-100 rounded-lg"
              >
                ไม่ใช่ตอนนี้
              </button>
              <button
                type="submit"
                className="h-9 px-3.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                ยืนยันยกเลิกบิล
              </button>
            </div>
          </form>
        )}

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-stone-200 flex items-center justify-between gap-2 bg-white shrink-0">
          <div>
            {receipt.status === 'completed' && onVoidReceipt && !confirmingVoid && (
              <button
                type="button"
                onClick={() => setConfirmingVoid(true)}
                className="h-10 px-3.5 text-sm font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Ban className="w-4 h-4" aria-hidden="true" />
                <span>ยกเลิกบิล</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-10 px-3.5 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>พิมพ์ใบเสร็จ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg whitespace-nowrap"
            >
              ปิด / บิลถัดไป
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
