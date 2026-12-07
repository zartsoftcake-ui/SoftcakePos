import { useState } from 'react';
import { ArrowLeft, Banknote, QrCode, ReceiptText } from 'lucide-react';
import { formatBaht } from '../data/defaultData';
import { PaymentMethod } from '../types/pos';

interface CheckoutModalProps {
  subtotal: number;
  promoSets: number;
  promoDiscount: number;
  manualDiscount: number;
  vatAmount: number;
  netTotal: number;
  storeName: string;
  onCancel: () => void;
  onCancelOrder?: () => void;
  onConfirmPayment: (payload: {
    paymentMethod: PaymentMethod;
    amountReceived: number;
    changeAmount: number;
    cardLastFour?: string;
  }) => void;
}

export function CheckoutModal({
  subtotal,
  promoSets,
  promoDiscount,
  manualDiscount,
  vatAmount,
  netTotal,
  onCancel,
  onCancelOrder,
  onConfirmPayment,
}: CheckoutModalProps) {
  const [cashInput, setCashInput] = useState<string>(netTotal.toFixed(2));
  const [showQrStep, setShowQrStep] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);

  const numericCash = parseFloat(cashInput) || 0;
  const changeAmount = Math.max(0, Number((numericCash - netTotal).toFixed(2)));
  const isCashSufficient = numericCash >= netTotal;
  const isQr100Available = Math.abs(netTotal - 100) < 0.01;
  const hasDiscountOrVat = promoDiscount > 0 || manualDiscount > 0 || vatAmount > 0;

  const handlePayCash = () => {
    if (!isCashSufficient) return;
    onConfirmPayment({
      paymentMethod: 'cash',
      amountReceived: numericCash,
      changeAmount,
    });
  };

  const handleOpenQrPay = () => {
    if (!isQr100Available) return;
    setShowQrStep(true);
  };

  const handleConfirmQrPay = () => {
    if (!isQr100Available) return;
    onConfirmPayment({
      paymentMethod: 'transfer',
      amountReceived: netTotal,
      changeAmount: 0,
    });
  };

  const handlePayHalfPlus = () => {
    onConfirmPayment({
      paymentMethod: 'half_plus',
      amountReceived: netTotal,
      changeAmount: 0,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-stretch sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="bg-[#262626] text-white w-full sm:max-w-md sm:rounded-2xl sm:border sm:border-neutral-700 min-h-dvh sm:min-h-0 sm:max-h-[92dvh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Top Bar (Back Arrow + Right Action) */}
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-neutral-800 shrink-0">
          <button
            type="button"
            onClick={showQrStep ? () => setShowQrStep(false) : onCancel}
            aria-label={showQrStep ? 'ย้อนกลับไปเลือกช่องทางชำระ' : 'ย้อนกลับ'}
            className="min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          {onCancelOrder && !showQrStep ? (
            <button
              type="button"
              onClick={onCancelOrder}
              className="min-h-[44px] px-3 text-sm font-medium text-neutral-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              ยกเลิกบิล
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>

        {!showQrStep ? (
          <div className="flex-1 px-6 pt-6 pb-8 flex flex-col justify-between gap-8">
            <div className="space-y-8">
              {/* Centered Amount Display */}
              <div className="text-center space-y-1.5">
                {hasDiscountOrVat && (
                  <div className="text-xs text-neutral-300 space-y-0.5 pb-1 tabular-nums">
                    <p>
                      ยอดรวมก่อนลด <span className="font-mono">{formatBaht(subtotal)}</span>
                      {promoDiscount > 0 && (
                        <span className="text-emerald-400 font-medium">
                          {' '}· ลดโปร 3 ชิ้น ฿100 (-{formatBaht(promoDiscount)})
                        </span>
                      )}
                      {manualDiscount > 0 && (
                        <span className="text-rose-300">
                          {' '}· ส่วนลด (-{formatBaht(manualDiscount)})
                        </span>
                      )}
                    </p>
                    {vatAmount > 0 && (
                      <p className="text-neutral-400">
                        รวมภาษีมูลค่าเพิ่ม 7% (+{formatBaht(vatAmount)})
                      </p>
                    )}
                  </div>
                )}

                <h2
                  id="checkout-modal-title"
                  className="text-4xl sm:text-[42px] font-semibold tracking-tight text-white tabular-nums font-mono"
                >
                  {formatBaht(netTotal)}
                </h2>
                <p className="text-sm text-neutral-300">จำนวนเงินที่ต้องชำระ</p>
              </div>

              {/* Cash Received Underline Field */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="cash-received-input"
                    className="block text-xs font-medium text-[#65C466]"
                  >
                    เงินสดรับ
                  </label>
                  <span
                    className={`text-xs font-medium tabular-nums font-mono ${
                      isCashSufficient ? 'text-neutral-300' : 'text-red-400'
                    }`}
                  >
                    {isCashSufficient
                      ? changeAmount > 0
                        ? `เงินทอน ${formatBaht(changeAmount)}`
                        : 'รับพอดี'
                      : `ขาดอีก ${formatBaht(netTotal - numericCash)}`}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 border-b border-neutral-500 focus-within:border-[#65C466] pb-2 transition-colors">
                  <span className="text-xl font-medium text-white font-mono">฿</span>
                  <input
                    id="cash-received-input"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={cashInput}
                    onChange={(e) => setCashInput(e.target.value)}
                    className="w-full bg-transparent text-xl font-medium text-white tabular-nums font-mono focus:outline-none placeholder:text-neutral-500"
                    placeholder="0.00"
                  />
                </div>

              </div>

              {/* 3 Stacked Full-Width Payment Method Buttons */}
              <div className="space-y-3.5 pt-1">
                <button
                  type="button"
                  disabled={!isCashSufficient}
                  onClick={handlePayCash}
                  className={`w-full h-14 rounded-md border flex items-center justify-center gap-3 text-base font-medium transition-colors ${
                    isCashSufficient
                      ? 'bg-[#363636] hover:bg-[#444444] active:bg-[#4E4E4E] border-neutral-600 text-white'
                      : 'bg-[#2E2E2E] border-neutral-700 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  <Banknote className="w-5 h-5" aria-hidden="true" />
                  <span>เงินสด</span>
                </button>

                <button
                  type="button"
                  disabled={!isQr100Available}
                  onClick={handleOpenQrPay}
                  title={
                    isQr100Available
                      ? 'สแกนจ่าย QR PAY 100 บาท'
                      : 'ใช้ได้เฉพาะยอดที่ต้องชำระ ฿100.00 เท่านั้น'
                  }
                  className={`w-full h-14 rounded-md border flex items-center justify-center gap-3 text-base font-medium transition-colors ${
                    isQr100Available
                      ? 'bg-[#363636] hover:bg-[#444444] active:bg-[#4E4E4E] border-neutral-600 text-white'
                      : 'bg-[#2E2E2E] border-neutral-700 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  <QrCode className="w-5 h-5" aria-hidden="true" />
                  <span>QR PAY</span>
                </button>

                <button
                  type="button"
                  onClick={handlePayHalfPlus}
                  className="w-full h-14 rounded-md border bg-[#363636] hover:bg-[#444444] active:bg-[#4E4E4E] border-neutral-600 text-white flex items-center justify-center gap-3 text-base font-medium transition-colors"
                >
                  <ReceiptText className="w-5 h-5" aria-hidden="true" />
                  <span>คนละครึ่งพลัส</span>
                </button>

                {!isQr100Available && (
                  <p className="text-xs text-neutral-400 text-center pt-1 tabular-nums">
                    QR PAY ใช้ได้เฉพาะยอดที่ต้องชำระ ฿100.00 เท่านั้น
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* QR PAY 100 THB Screen */
          <div className="flex-1 px-6 pt-4 pb-8 flex flex-col items-center justify-between gap-6">
            <div className="text-center space-y-1">
              <p className="text-3xl font-semibold text-white tabular-nums font-mono">
                ฿100.00
              </p>
              <p className="text-sm text-neutral-300">สแกน QR PAY เพื่อชำระเงิน</p>
            </div>

            <button
              type="button"
              onClick={() => setQrZoomed((prev) => !prev)}
              className="group flex flex-col items-center focus:outline-none"
              title={qrZoomed ? 'ย่อขนาด QR Code' : 'แตะเพื่อขยาย QR Code'}
            >
              <div
                className={`p-3.5 bg-white rounded-xl shadow-lg transition-all ${
                  qrZoomed ? 'w-72 sm:w-80' : 'w-56 sm:w-64'
                }`}
              >
                <img
                  src="/assets/aistudio/24342_4cea78e9.jpg"
                  alt="Thai QR Payment ซอฟท์เค้ก_พรีเมี่ยม 100 บาท"
                  className="w-full aspect-square object-contain"
                />
              </div>
              <span className="mt-2 text-xs text-neutral-300 group-hover:text-white">
                {qrZoomed ? 'แตะเพื่อย่อขนาด' : 'แตะที่รูปเพื่อขยาย QR'}
              </span>
            </button>

            <div className="w-full space-y-3">
              <div className="text-center space-y-0.5">
                <p className="text-sm font-semibold text-white">ซอฟท์เค้ก_พรีเมี่ยม</p>
                <p className="text-xs text-neutral-400">
                  บัญชี: นาย ภูวดล วิเชียรกร · ตรวจสอบสลิปก่อนกดยืนยัน
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirmQrPay}
                className="w-full h-14 rounded-md bg-[#4CAF50] hover:bg-[#43A047] active:bg-[#388E3C] text-white text-base font-semibold transition-colors"
              >
                ยืนยันรับเงิน QR PAY ฿100.00
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
