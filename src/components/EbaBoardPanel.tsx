import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Monitor,
  Terminal,
  X,
} from 'lucide-react';
import {
  buildPardusEtapAutostartScript,
  buildWindowsAutostartScript,
} from '../utils/scheduleUtils';

interface EbaBoardPanelProps {
  isWeekday: boolean;
  dayLabel: string;
  autoOpenEnabled: boolean;
  onToggleAutoOpen: () => void;
  ebaKeyword?: string;
}

export const EbaBoardPanel: React.FC<EbaBoardPanelProps> = ({
  isWeekday,
  dayLabel,
  autoOpenEnabled,
  onToggleAutoOpen,
  ebaKeyword,
}) => {
  const [showIframe, setShowIframe] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [osTab, setOsTab] = useState<'windows' | 'pardus'>('windows');
  const [copied, setCopied] = useState(false);

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://bilisim-tahta.okul';
  const ebaUrl = 'https://www.eba.gov.tr';

  const scriptText =
    osTab === 'windows'
      ? buildWindowsAutostartScript(currentUrl, ebaUrl)
      : buildPardusEtapAutostartScript(currentUrl, ebaUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownloadScript = () => {
    const filename =
      osTab === 'windows' ? 'bilisim-tahta-eba-acilis.bat' : 'bilisim-tahta-eba-acilis.sh';
    const blob = new Blob([scriptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="eba-panel-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Etkileşimli Tahta Portalı</span>
            <span aria-hidden="true">·</span>
            <span>{dayLabel}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                isWeekday
                  ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                  : 'font-semibold text-amber-700 dark:text-amber-400'
              }
            >
              {isWeekday
                ? 'Hafta İçi Otomatik Açılış Etkin'
                : 'Hafta Sonu (Pazartesi Bekleniyor)'}
            </span>
          </div>
          <h2
            id="eba-panel-heading"
            className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            EBA — Eğitim Bilişim Ağı (eba.gov.tr)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleAutoOpen}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              autoOpenEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {autoOpenEnabled ? 'Hafta İçi EBA Kuralı: Açık' : 'Hafta İçi EBA Kuralı: Kapalı'}
          </button>

          <button
            type="button"
            onClick={() => setShowIframe((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showIframe ? 'Çerçeveyi Kapat' : 'Tahtada Önizle'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowScriptModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tahta Başlangıç Betiği</span>
          </button>

          <a
            href="https://www.eba.gov.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>eba.gov.tr Sitesini Aç</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {showIframe ? (
        <div className="space-y-3 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span>
              Not: eba.gov.tr güvenlik politikası (X-Frame-Options) tarayıcı içinde gömülü açılışı engellerse sağdaki düğme ile tam sekmede başlatabilirsiniz.
            </span>
            <a
              href="https://www.eba.gov.tr"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-700 hover:underline dark:text-sky-400 whitespace-nowrap"
            >
              Yeni Sekmede Aç →
            </a>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
            <iframe
              title="EBA Eğitim Bilişim Ağı"
              src="https://www.eba.gov.tr"
              className="h-[460px] w-full bg-white"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800">
          <a
            href="https://www.eba.gov.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Resmî Portal · Pazartesi–Cuma
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                eba.gov.tr Ana Sayfa
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Ders içerikleri, etkileşimli etkinlikler ve EBA duyuruları.
              </p>
            </div>
            <ExternalLink
              className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600"
              aria-hidden="true"
            />
          </a>

          <a
            href="https://giris.eba.gov.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Öğretmen ve Öğrenci Oturumu
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                EBA Güvenli Giriş
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                MEBBİS / e-Devlet veya EBA öğrenci şifresi ile doğrudan tahta oturumu.
              </p>
            </div>
            <ExternalLink
              className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600"
              aria-hidden="true"
            />
          </a>

          <a
            href={`https://www.eba.gov.tr/arama?q=${encodeURIComponent(
              ebaKeyword || 'bilişim teknolojileri'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Aktif Konuya Göre Hızlı Arama
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                EBA Konu İçeriği Ara
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Arama terimi: <span className="font-medium text-slate-800 dark:text-slate-200">{ebaKeyword || 'bilişim teknolojileri'}</span>
              </p>
            </div>
            <ExternalLink
              className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600"
              aria-hidden="true"
            />
          </a>
        </div>
      )}

      {showScriptModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="script-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3
                  id="script-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  Etkileşimli Tahta Hafta İçi Otomatik EBA Açılış Betiği
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tahta hafta içi her sabah açıldığında eba.gov.tr ve Bilişim Tahta otomatik başlar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                aria-label="Kapat"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setOsTab('windows')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    osTab === 'windows'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Windows Tahta (.bat)
                </button>
                <button
                  type="button"
                  onClick={() => setOsTab('pardus')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    osTab === 'pardus'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Pardus ETAP (.sh)
                </button>
              </div>

              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800">
                <code>{scriptText}</code>
              </pre>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {osTab === 'windows'
                  ? 'Kurulum: İndirdiğiniz .bat dosyasını Windows Görev Zamanlayıcı (Task Scheduler) üzerinden "Haftalık · Pazartesi-Cuma" oturum açılışında çalışacak şekilde ekleyin.'
                  : 'Kurulum: İndirdiğiniz .sh dosyasına chmod +x verip Pardus ETAP Başlangıç Uygulamaları (~/.config/autostart) içerisine ekleyin.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Kopyalandı' : 'Betiği Kopyala'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadScript}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Dosya Olarak İndir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
