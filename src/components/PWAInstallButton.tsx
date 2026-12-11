import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onDownloadAndroidProject: () => void;
}

export function PWAInstallButton({
  onDownloadAndroidProject,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallModal, setShowInstallModal] = useState(false);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowInstallModal(true);
  };

  return (
    <>
      {!isInstalled && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/60 bg-[#18080A] px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-950/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
          <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
        </button>
      )}

      {showInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Termux Ultimate App"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-red-600/70 bg-[#0D0506] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-red-950 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-red-500" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[#F4F4F6]">
                  Install Termux Ultimate
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="rounded p-1 text-[#A1A1AA] hover:text-white cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2 text-xs text-[#D4D4D8] leading-relaxed">
                <p className="font-semibold text-red-300">
                  Install Web App on iPhone / iPad:
                </p>
                <p>
                  1. Open this app directly in <strong>Safari</strong> (outside the iframe preview).
                </p>
                <p>
                  2. Tap the <strong>Share</strong> icon in the toolbar, then tap{' '}
                  <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-[#D4D4D8] leading-relaxed">
                <p className="font-semibold text-red-300">
                  1. Instant Install on Android / Desktop (PWA):
                </p>
                <p>
                  Open the <strong>Shared App URL</strong> directly in Chrome (not inside the editor iframe) and tap{' '}
                  <strong>Install app</strong> or Chrome menu <strong>⋮ → Add to Home screen</strong>.
                </p>
              </div>
            )}

            <div className="rounded-lg border border-red-900/60 bg-black/70 p-3 space-y-2 text-xs text-[#D4D4D8]">
              <p className="font-semibold text-red-300">
                2. Real Android APK (.apk):
              </p>
              <p className="text-[11px] text-[#A1A1AA]">
                This browser runtime cannot compile binary Android APKs directly. Export the full Kotlin project script below and build your signed{' '}
                <code className="font-mono text-red-300">Termux-Ultimate-Signed.apk</code> with Android Studio or the included GitHub Actions workflow.
              </p>
              <button
                type="button"
                onClick={() => {
                  onDownloadAndroidProject();
                  setShowInstallModal(false);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Kotlin Project Script (.sh)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
