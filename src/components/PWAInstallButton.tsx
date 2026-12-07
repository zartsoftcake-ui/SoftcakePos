import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'settings';
}

export function PWAInstallButton({ variant = 'settings' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  if (variant === 'inline' && dismissed) {
    return null;
  }

  const iosModal = showIOSGuide && (
    <div
      className="fixed inset-0 z-50 bg-stone-950/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
    >
      <div className="bg-white border border-stone-200 rounded-t-2xl sm:rounded-xl w-full max-w-sm p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 id="ios-install-title" className="text-base font-semibold text-stone-900">
            ติดตั้งแอปบน iPhone / iPad
          </h3>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="ปิดหน้าต่าง"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <ol className="text-sm text-stone-700 space-y-2 list-decimal list-inside leading-relaxed">
          <li>
            แตะปุ่ม <strong className="font-semibold text-stone-900">แชร์ (Share)</strong>{' '}
            ที่แถบเมนูของ Safari
          </li>
          <li>
            เลื่อนลงแล้วเลือก{' '}
            <strong className="font-semibold text-stone-900">
              เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)
            </strong>
          </li>
          <li>
            แตะ <strong className="font-semibold text-stone-900">เพิ่ม (Add)</strong>{' '}
            เพื่อใช้งานแบบออฟไลน์ได้ทันที
          </li>
        </ol>
        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="w-full min-h-[44px] bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-medium rounded-lg"
        >
          เข้าใจแล้ว
        </button>
      </div>
    </div>
  );

  if (variant === 'inline') {
    return (
      <>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-3">
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
            <p className="text-xs text-stone-700 font-medium truncate">
              ติดตั้งแอปลงหน้าจอโฮม เพื่อเปิดใช้งานหน้าร้านได้แม้ออฟไลน์
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ติดตั้งแอป</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(true)}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>วิธีติดตั้ง (iOS)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="ซ่อนแถบติดตั้งแอป"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        {iosModal}
      </>
    );
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ติดตั้งแอปลงเครื่อง (ใช้ออฟไลน์)</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>วิธีติดตั้งลงหน้าจอโฮม (iOS)</span>
        </button>
      )}
      {iosModal}
    </>
  );
}
