import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Footprints,
  History,
  Info,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DANGER_SYMPTOMS,
  FOOT_CARE_GUIDE,
  PHOTO_GUIDE_STEPS,
} from '../data/educationContent';
import type { LukaSubTab, WoundRecord } from '../types/diacare';
import {
  WOUND_COLOR_META,
  buildWoundGuidance,
  extractDetectedWoundColors,
} from '../utils/healthRules';

interface LukaAiViewProps {
  initialSubTab?: LukaSubTab;
  onGoToSenamKaki: () => void;
}

const QUALITY_LABELS = {
  sharpness: { jelas: 'Jelas / fokus', agak_buram: 'Agak buram', buram: 'Buram' },
  lighting: { cukup: 'Cukup terang', terlalu_gelap: 'Terlalu gelap', silau: 'Terlalu silau' },
  visibility: { jelas: 'Terlihat jelas', terhalang: 'Tertutup / kurang terlihat' },
};

const URGENCY_STYLES = {
  segera: {
    bg: 'var(--danger-bg)',
    border: 'var(--danger-border)',
    text: 'var(--danger-text)',
  },
  periksa: {
    bg: 'var(--warn-bg)',
    border: 'var(--warn-border)',
    text: 'var(--warn-text)',
  },
  pantau: {
    bg: 'var(--accent-soft)',
    border: 'var(--border-hairline)',
    text: 'var(--accent-soft-text)',
  },
  foto_ulang: {
    bg: 'var(--warn-bg)',
    border: 'var(--warn-border)',
    text: 'var(--warn-text)',
  },
};

export function LukaAiView({ initialSubTab = 'foot', onGoToSenamKaki }: LukaAiViewProps) {
  const [subTab, setSubTab] = useState<LukaSubTab>(initialSubTab);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [patientNotes, setPatientNotes] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<WoundRecord | null>(null);
  const [records, setRecords] = useState<WoundRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const loadHistory = () => {
    setLoadingHistory(true);
    fetch('/api/wounds')
      .then((r) => r.json())
      .then((d) => setRecords(d.records ?? []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setActiveResult(null);
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar yang valid (JPG, PNG, atau WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setPreviewUrl(canvas.toDataURL('image/jpeg', 0.88));
        } else {
          setPreviewUrl(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setError('Silakan ambil atau unggah foto terlebih dahulu.');
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch('/api/wound/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: previewUrl,
          patientNotes,
          dangerSymptoms: selectedSymptoms,
          capturedAt: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menjalankan analisis visual foto.');
      setActiveResult(data.record);
      loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menjalankan analisis visual foto.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    await fetch(`/api/wounds/${id}`, { method: 'DELETE' });
    if (activeResult?.id === id) setActiveResult(null);
    loadHistory();
  };

  const renderAnalysisResult = (rec: WoundRecord) => {
    const colors = extractDetectedWoundColors(rec.aiResult);
    const guidance = buildWoundGuidance(rec.aiResult, rec.hasDangerAlert);
    const urgStyle = URGENCY_STYLES[guidance.urgency];

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div>
              <h2 className="text-lg font-bold">Hasil Analisis Foto</h2>
              <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                {new Date(rec.capturedAt).toLocaleString('id-ID')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveResult(null);
                setPreviewUrl(null);
                setSelectedSymptoms([]);
                setPatientNotes('');
              }}
              className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Periksa Foto Lain</span>
            </button>
          </div>

          <div
            className="relative mx-auto w-fit max-w-full overflow-hidden rounded-2xl border bg-black/5"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <img
              src={rec.photoDataUrl}
              alt="Foto luka yang dianalisis"
              className="block max-h-72 w-auto max-w-full object-contain"
            />
          </div>

          {rec.aiResult.qualityCheck.isAcceptable ? (
            <div className="space-y-3">
              <h3 className="text-base font-bold">1. Pengamatan Warna Permukaan (Non-Diagnostik)</h3>
              {colors.length > 0 ? (
                <ul className="space-y-2.5">
                  {colors.map((c) => {
                    const meta = WOUND_COLOR_META[c];
                    return (
                      <li
                        key={c}
                        className="flex items-start gap-3 rounded-2xl p-3.5"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 h-5 w-5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: meta.swatch,
                            border: '2px solid var(--border-hairline)',
                          }}
                        />
                        <div>
                          <p className="text-sm font-bold">{meta.label}</p>
                          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                            {meta.observation}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p
                  className="rounded-2xl p-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Tidak ada warna kemerahan, kuning, hitam, atau putih yang menonjol pada foto ini.
                </p>
              )}
            </div>
          ) : (
            <div
              className="rounded-2xl p-4 text-sm space-y-1.5"
              style={{
                backgroundColor: 'var(--warn-bg)',
                border: '1px solid var(--warn-border)',
                color: 'var(--warn-text)',
              }}
            >
              <p className="font-bold">Foto belum cukup jelas</p>
              <p>{rec.aiResult.qualityCheck.reason}</p>
              <p className="text-xs">
                Fokus: {QUALITY_LABELS.sharpness[rec.aiResult.qualityCheck.sharpness]} ·
                Pencahayaan: {QUALITY_LABELS.lighting[rec.aiResult.qualityCheck.lighting]}
              </p>
            </div>
          )}

          {guidance.selfCareSteps.length > 0 && (
            <section className="space-y-3 border-t pt-5" style={{ borderColor: 'var(--border-hairline)' }}>
              <h3 className="text-base font-bold">2. Perawatan Luka Mandiri</h3>
              <ol className="space-y-2.5">
                {guidance.selfCareSteps.map((step, idx) => (
                  <li key={step.title} className="flex gap-2.5">
                    <span className="font-mono-num font-bold shrink-0" style={{ color: 'var(--accent-primary)' }}>
                      {idx + 1}.
                    </span>
                    <div>
                      <p className="text-sm font-bold">{step.title}</p>
                      <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div
                className="rounded-2xl p-4 text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--warn-bg)',
                  border: '1px solid var(--warn-border)',
                  color: 'var(--warn-text)',
                }}
              >
                <p className="font-bold">Jangan dilakukan sendiri di rumah:</p>
                <ul className="mt-1.5 list-disc pl-5 space-y-1">
                  {guidance.doNot.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section className="space-y-3 border-t pt-5" style={{ borderColor: 'var(--border-hairline)' }}>
            <h3 className="text-base font-bold">
              {guidance.selfCareSteps.length > 0 ? '3. Anjuran Tindak Lanjut' : '2. Anjuran Tindak Lanjut'}
            </h3>
            <div
              role={guidance.urgency === 'segera' ? 'alert' : undefined}
              className="rounded-2xl p-4 space-y-2"
              style={{
                backgroundColor: urgStyle.bg,
                border: `1px solid ${urgStyle.border}`,
                color: urgStyle.text,
              }}
            >
              <p className="flex items-center gap-2 text-base sm:text-lg font-bold">
                {guidance.urgency === 'segera' || guidance.urgency === 'periksa' ? (
                  <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
                <span>{guidance.headline}</span>
              </p>
              <p className="text-xs sm:text-sm">{guidance.message}</p>
            </div>
          </section>

          <p className="text-xs pt-2 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}>
            <strong>Batasan:</strong> Hasil pengamatan foto AI hanya sebagai informasi pendamping dan
            BUKAN diagnosis dokter maupun pengganti pemeriksaan langsung oleh perawat/dokter.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
          Panduan Menjaga Kaki &amp; Bantu Amati Foto Luka dengan AI
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold">Perawatan Kaki &amp; Luka AI</h1>
      </div>

      <div
        className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 rounded-2xl p-1.5"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          border: '1px solid var(--border-hairline)',
        }}
        role="tablist"
        aria-label="Submenu Luka dan AI"
      >
        {[
          { id: 'foot' as const, label: 'Cara Merawat Kaki', icon: Footprints },
          { id: 'ai-analysis' as const, label: 'Cek Foto Luka (AI)', icon: Camera },
          { id: 'history' as const, label: 'Catatan Foto Luka', icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const selected = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSubTab(item.id)}
              className="focus-ring inline-flex min-h-[42px] min-w-0 items-center justify-center sm:justify-start gap-2 rounded-xl px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              style={
                selected
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--accent-primary)',
                      border: '1px solid var(--accent-primary)',
                    }
                  : {
                      color: 'var(--text-secondary)',
                      border: '1px solid transparent',
                    }
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'foot' && (
        <article className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold">{FOOT_CARE_GUIDE.title}</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {FOOT_CARE_GUIDE.subtitle}
              </p>
              <button
                type="button"
                onClick={onGoToSenamKaki}
                className="btn-primary focus-ring inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold"
              >
                <Footprints className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Lanjut ke Senam Kaki DM</span>
              </button>
            </div>
            <div
              className="lg:col-span-5 overflow-hidden rounded-2xl border"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <img
                src={FOOT_CARE_GUIDE.image}
                alt={FOOT_CARE_GUIDE.imageAlt}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {FOOT_CARE_GUIDE.steps.map((step) => (
              <div key={step.title} className="surface-subtle rounded-2xl p-4 space-y-1">
                <h3 className="text-sm font-bold">{step.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </article>
      )}

      {subTab === 'ai-analysis' && (
        <div className="space-y-6">
          {activeResult ? (
            renderAnalysisResult(activeResult)
          ) : (
            <>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Ambil atau unggah foto luka. AI akan membantu mengamati kondisi luar yang terlihat,
                lalu Anda mendapat panduan perawatan luka mandiri dan anjuran ke fasilitas kesehatan
                bila diperlukan. Hasil ini bukan diagnosis dokter.
              </p>

              <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                  <div
                    className="lg:col-span-5 overflow-hidden rounded-2xl border"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <img
                      src="/src/assets/images/edu_panduan_foto_luka_1797403815557.jpg"
                      alt="Ilustrasi cara memegang kamera tegak lurus di atas area dokumentasi"
                      referrerPolicy="no-referrer"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7 space-y-3">
                    <h2 className="text-base font-bold">Panduan Mengambil Foto yang Jelas</h2>
                    <ol className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {PHOTO_GUIDE_STEPS.map((step, i) => (
                        <li key={step} className="flex gap-2">
                          <span className="font-mono-num font-bold" style={{ color: 'var(--accent-primary)' }}>
                            {i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <input
                  ref={cameraRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Ambil foto menggunakan kamera"
                />
                <input
                  ref={galleryRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Unggah foto dari galeri"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => cameraRef.current?.click()}
                    className="btn-primary focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
                  >
                    <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ambil Foto Kamera</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Unggah Foto dari Galeri</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubTab('foot')}
                    className="focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                </div>

                {previewUrl && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold">Pratinjau Foto Terpilih:</p>
                    <div
                      className="overflow-hidden rounded-2xl border"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <img
                        src={previewUrl}
                        alt="Pratinjau foto yang akan diamati"
                        className="w-full h-60 object-contain bg-black/5"
                      />
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleAnalyze}
                  className="space-y-4 border-t pt-5"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div>
                    <h3 className="text-sm font-bold">Pemeriksaan Keluhan &amp; Tanda Bahaya</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      Centang jika Anda mengalami salah satu keluhan berikut saat ini:
                    </p>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {DANGER_SYMPTOMS.map((sym) => {
                      const checked = selectedSymptoms.includes(sym.id);
                      return (
                        <label
                          key={sym.id}
                          className="flex items-start gap-2.5 rounded-xl p-2.5 text-xs cursor-pointer"
                          style={{
                            backgroundColor: checked ? 'var(--danger-bg)' : 'var(--bg-subtle)',
                            border: checked
                              ? '1px solid var(--danger-border)'
                              : '1px solid var(--border-hairline)',
                            color: checked ? 'var(--danger-text)' : 'var(--text-primary)',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSymptom(sym.id)}
                            className="mt-0.5 h-4 w-4 shrink-0"
                          />
                          <span>{sym.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div>
                    <label htmlFor="wound-notes" className="block text-xs font-semibold mb-1.5">
                      Catatan Pasien (Opsional)
                    </label>
                    <textarea
                      id="wound-notes"
                      rows={2}
                      value={patientNotes}
                      onChange={(e) => setPatientNotes(e.target.value)}
                      placeholder="Contoh: Lokasi di telapak kaki kiri, terasa sedikit nyeri sejak kemarin"
                      className="focus-ring w-full rounded-xl px-3 py-2 text-sm"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-hairline)',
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

                  <button
                    type="submit"
                    disabled={analyzing || !previewUrl}
                    className="btn-primary focus-ring w-full min-h-[48px] rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    {analyzing
                      ? 'Sedang Memeriksa Kejelasan & Mengamati Foto...'
                      : 'Periksa Foto Luka dengan AI'}
                  </button>
                </form>
              </section>
            </>
          )}
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-4">
          <div className="surface-subtle rounded-2xl p-4 flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <p>
              Daftar foto luka tersusun berurutan sesuai tanggal agar mudah ditunjukkan kepada dokter
              atau perawat. Jangan menyimpulkan luka sudah sembuh atau bertambah parah hanya dari
              melihat foto tanpa pemeriksaan tenaga kesehatan.
            </p>
          </div>

          {loadingHistory ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Sedang membuka catatan foto luka...
            </p>
          ) : records.length === 0 ? (
            <div className="surface-card rounded-3xl p-8 text-center space-y-3">
              <p className="text-base font-bold">Belum Ada Foto Luka yang Disimpan</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Foto dan catatan dari menu Cek Foto Luka (AI) akan tersimpan rapi di sini sesuai
                waktunya.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('ai-analysis')}
                className="btn-primary focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Cek Foto Luka Sekarang</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {records.map((rec) => (
                <article key={rec.id} className="surface-card rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {new Date(rec.capturedAt).toLocaleString('id-ID')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(rec.id)}
                      aria-label={`Hapus dokumentasi tanggal ${rec.capturedAt}`}
                      className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border-hairline)' }}>
                    <img
                      src={rec.photoDataUrl}
                      alt="Dokumentasi luka kaki"
                      className="w-full h-44 object-contain bg-black/5"
                    />
                  </div>

                  <p className="text-sm font-bold">
                    {rec.aiResult.qualityCheck.isAcceptable
                      ? rec.aiResult.woundAreaDetection
                      : 'Foto belum cukup jelas untuk diamati'}
                  </p>

                  {rec.hasDangerAlert && (
                    <p className="text-xs font-semibold" style={{ color: 'var(--danger-text)' }}>
                      Ada tanda bahaya yang dicentang — segera periksa ke dokter atau perawat.
                    </p>
                  )}

                  {rec.patientNotes && (
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Catatan Anda: {rec.patientNotes}
                    </p>
                  )}

                  <div
                    className="pt-2 border-t text-[11px] flex items-center gap-1.5"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Catatan foto untuk informasi saja (bukan pemeriksaan dokter)</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
