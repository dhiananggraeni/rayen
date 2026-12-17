import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, Lock, Smartphone } from 'lucide-react';
import { PWA_INSTALL_STEPS } from '../data/educationContent';
import type { ThemeMode } from '../types/diacare';
import { AccessibilityBar } from './AccessibilityBar';

interface LandingViewProps {
  initialName: string;
  onStartApp: (patientName: string) => Promise<void>;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onIncreaseFont: () => void;
}

export function LandingView({
  initialName,
  onStartApp,
  theme,
  onChangeTheme,
  canDecreaseFont,
  canIncreaseFont,
  onDecreaseFont,
  onResetFont,
  onIncreaseFont,
}: LandingViewProps) {
  const [nameInput, setNameInput] = useState(
    initialName && initialName !== 'Sahabat DiaCare' ? initialName : '',
  );
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const chosen = nameInput.trim() || 'Sahabat DiaCare';
    if (chosen.length < 2) {
      setError('Masukkan nama sapaan minimal 2 huruf.');
      return;
    }
    setLoading(true);
    try {
      await onStartApp(chosen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuka aplikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AccessibilityBar
        theme={theme}
        onChangeTheme={onChangeTheme}
        canDecreaseFont={canDecreaseFont}
        canIncreaseFont={canIncreaseFont}
        onDecreaseFont={onDecreaseFont}
        onResetFont={onResetFont}
        onIncreaseFont={onIncreaseFont}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <section className="surface-card rounded-3xl p-6 sm:p-10 lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span
                  className="font-display text-lg font-bold tracking-tight"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  DiaCare AI
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Pendamping Pengelolaan DM Mandiri
                </span>
              </div>

              <h1 className="mt-6 text-2xl sm:text-4xl font-bold tracking-tight">
                Selamat Datang di DiaCare AI
              </h1>
              <p className="mt-3 text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                Media Edukasi, Senam Kaki Diabetik, dan Pendamping Pengelolaan Diabetes Melitus.
              </p>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Dirancang ramah pasien berdasarkan Lima Pilar Pengelolaan Diabetes Melitus untuk
                membantu memahami penyakit gula, melakukan skrining risiko, mempraktikkan senam kaki
                DM, mencatat gula darah, serta mengamati visual foto perawatan luka kaki secara aman
                dan terarah.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                <div>
                  <label
                    htmlFor="landing-patient-name"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Nama Sapaan Anda (Opsional)
                  </label>
                  <input
                    id="landing-patient-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Contoh: Ibu Rahma atau Bapak Ahmad"
                    className="focus-ring w-full max-w-md rounded-xl px-4 py-3 text-sm min-h-[46px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--danger-bg)',
                      border: '1px solid var(--danger-border)',
                      color: 'var(--danger-text)',
                    }}
                  >
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    <span>{loading ? 'Menyiapkan...' : 'Masuk ke DiaCare AI'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGuideModal(true)}
                    className="focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Panduan Pasang di HP</span>
                  </button>
                </div>
              </form>
            </div>

            <div
              className="mt-8 pt-6 border-t grid gap-4 sm:grid-cols-2 text-xs"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <div>
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Edukasi, Skrining Risiko &amp; Senam Kaki DM
                </p>
                <p className="mt-1">
                  Materi Diabetes Melitus lengkap, diet 3J, latihan fisik &amp; senam kaki DM sesuai
                  jurnal, skrining risiko, catatan gula darah, IMT, obat, dan kuis.
                </p>
              </div>
              <div>
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Perawatan Kaki &amp; Pengamatan Foto Luka AI
                </p>
                <p className="mt-1">
                  Panduan perawatan kaki harian serta pengamatan visual foto luka berbasis AI
                  non-diagnostik sebagai pelengkap konsultasi tenaga kesehatan.
                </p>
              </div>
            </div>
          </section>

          <aside className="flex flex-col gap-6 lg:col-span-5">
            <div className="surface-card overflow-hidden rounded-3xl flex-1 flex flex-col">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/src/assets/images/hero_diacare_care_1797403814165.jpg"
                  alt="Suasana edukasi kesehatan pasien diabetes bersama tenaga kesehatan"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div
                    className="inline-flex items-center gap-1.5 text-xs font-semibold"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Aplikasi Web Progresif (PWA)</span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold">Cara Memasang DiaCare AI di HP Android</h2>
                  <ol className="mt-3 space-y-2 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {PWA_INSTALL_STEPS.map((step, idx) => (
                      <li key={step} className="flex gap-2">
                        <span
                          className="font-mono-num font-semibold shrink-0"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          {idx + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            <div
              className="surface-subtle rounded-2xl p-5 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <p>
                  DiaCare AI adalah media edukasi dan pemantauan mandiri pelengkap tatap muka
                  dengan perawat, ahli gizi, dan dokter. Data kesehatan Anda disimpan hanya setelah
                  persetujuan Anda.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-modal-title"
        >
          <div className="surface-card w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl">
            <h2 id="pwa-modal-title" className="text-lg font-bold">
              Cara Memasang DiaCare AI di Ponsel
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              Anda dapat mengakses DiaCare AI langsung dari layar utama HP Android maupun iPhone:
            </p>
            <ol className="space-y-2 text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
              {PWA_INSTALL_STEPS.map((step, idx) => (
                <li key={step} className="flex gap-2">
                  <span className="font-mono-num font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Untuk pengguna iPhone (Safari): tekan ikon Bagikan (kotak dengan panah ke atas), lalu
              pilih &ldquo;Add to Home Screen&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="btn-primary focus-ring w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              Tutup Panduan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
