import { useMemo, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { formatBaht, formatDateTimeTH } from '../data/defaultData';
import { Receipt, StoreSettings } from '../types/pos';
import { PWAInstallButton } from './PWAInstallButton';

interface ShiftModalProps {
  store: StoreSettings;
  receipts: Receipt[];
  onClose: () => void;
  onUpdateStore: (updated: StoreSettings) => void;
  onStartNewShift: (newOpeningCash: number) => void;
}

export function ShiftModal({
  store,
  receipts,
  onClose,
  onUpdateStore,
  onStartNewShift,
}: ShiftModalProps) {
  const [storeName, setStoreName] = useState(store.storeName);
  const [branchName, setBranchName] = useState(store.branchName);
  const [openingCash, setOpeningCash] = useState(String(store.openingCash));
  const [promo3For100Enabled, setPromo3For100Enabled] = useState(
    store.promo3For100Enabled ?? true
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const shiftStats = useMemo(() => {
    const completed = receipts.filter((r) => r.status === 'completed');
    const cashSales = completed
      .filter((r) => r.paymentMethod === 'cash')
      .reduce((sum, r) => sum + r.netTotal, 0);
    const nonCashSales = completed
      .filter((r) => r.paymentMethod !== 'cash')
      .reduce((sum, r) => sum + r.netTotal, 0);
    const totalSales = cashSales + nonCashSales;
    const expectedDrawerCash = store.openingCash + cashSales;
    return {
      billCount: completed.length,
      cashSales,
      nonCashSales,
      totalSales,
      expectedDrawerCash,
    };
  }, [receipts, store.openingCash]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCash = parseFloat(openingCash);
    onUpdateStore({
      ...store,
      storeName: storeName.trim() || store.storeName,
      branchName: branchName.trim() || store.branchName,
      openingCash: isNaN(parsedCash) || parsedCash < 0 ? store.openingCash : parsedCash,
      promo3For100Enabled,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shift-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-t-2xl sm:rounded-xl w-full max-w-lg max-h-[92dvh] overflow-y-auto shadow-xl">
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 id="shift-modal-title" className="text-base font-semibold text-stone-900">
              ลิ้นชักเก็บเงินและปิดกะ
            </h2>
            <p className="text-xs text-stone-500 tabular-nums">
              เปิดกะเมื่อ {formatDateTimeTH(store.shiftStartedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Cash Drawer Summary */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>เงินทอนตั้งต้นเปิดกะ</span>
              <span className="font-mono tabular-nums">{formatBaht(store.openingCash)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>ยอดรับชำระเงินสด ({shiftStats.billCount} บิลรวมทุกช่องทาง)</span>
              <span className="font-mono tabular-nums">{formatBaht(shiftStats.cashSales)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>ยอด QR PAY / คนละครึ่งพลัส</span>
              <span className="font-mono tabular-nums">{formatBaht(shiftStats.nonCashSales)}</span>
            </div>
            <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
              <span className="font-semibold text-stone-900">เงินสดในลิ้นชักที่ควรมี</span>
              <span className="text-xl font-bold text-rose-800 font-mono tabular-nums">
                {formatBaht(shiftStats.expectedDrawerCash)}
              </span>
            </div>
          </div>

          {/* Editable Store & Drawer Settings */}
          <form onSubmit={handleSaveSettings} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  ชื่อร้าน (แสดงบนใบเสร็จ)
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-rose-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  สาขา / จุดขาย
                </label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-rose-700"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                เงินทอนตั้งต้นในลิ้นชัก (บาท)
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={openingCash}
                onChange={(e) => setOpeningCash(e.target.value)}
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-rose-700"
              />
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-stone-200 bg-rose-50/40 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  โปรโมชั่น: ซื้อครบทุก 3 ชิ้น ลดเหลือ ฿100
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  คำนวณส่วนลดอัตโนมัติเมื่อหยิบสินค้าครบชุดละ 3 ชิ้น
                </p>
              </div>
              <input
                type="checkbox"
                checked={promo3For100Enabled}
                onChange={(e) => setPromo3For100Enabled(e.target.checked)}
                className="w-5 h-5 accent-rose-700 rounded cursor-pointer shrink-0"
              />
            </label>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-200">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="h-10 px-3.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ปิดกะและล้างบิลเริ่มกะใหม่</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = parseFloat(openingCash);
                      onStartNewShift(isNaN(parsed) || parsed < 0 ? 2000 : parsed);
                      onClose();
                    }}
                    className="h-10 px-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    ยืนยันปิดกะ
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-10 px-3 text-xs font-medium text-stone-600 hover:text-stone-900"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg"
                >
                  ปิด
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </div>
            <PWAInstallButton variant="settings" />
          </form>
        </div>
      </div>
    </div>
  );
}
