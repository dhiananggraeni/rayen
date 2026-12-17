import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, ClipboardCheck } from 'lucide-react';
import type {
  RiskScreeningAnswers,
  RiskScreeningResult,
  ScreeningSymptomKey,
} from '../types/diacare';
import { evaluateRiskScreening } from '../utils/healthRules';

interface RiskScreeningViewProps {
  history: RiskScreeningResult[];
  onSaved: (result: RiskScreeningResult) => void;
  onGoToSenamKaki: () => void;
}

const SYMPTOM_OPTIONS: { key: ScreeningSymptomKey; label: string }[] = [
  { key: 'poliuria', label: 'Sering buang air kecil' },
  { key: 'polidipsia', label: 'Sering haus' },
  { key: 'polifagia', label: 'Sering lapar' },
  { key: 'penurunan_bb', label: 'Berat badan turun tanpa sebab' },
  { key: 'mudah_lelah', label: 'Mudah lelah' },
  { key: 'penglihatan_kabur', label: 'Penglihatan kabur' },
  { key: 'luka_sulit_sembuh', label: 'Luka sulit sembuh' },
  { key: 'kesemutan', label: 'Kesemutan atau mati rasa' },
];

export function RiskScreeningView({
  history,
  onSaved,
  onGoToSenamKaki,
}: RiskScreeningViewProps) {
  const [alreadyDiagnosed, setAlreadyDiagnosed] = useState(false);
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [ageYears, setAgeYears] = useState<string>('48');
  const [heightCm, setHeightCm] = useState<string>('160');
  const [weightKg, setWeightKg] = useState<string>('62');
  const [waistCm, setWaistCm] = useState<string>('82');
  const [physicalActivity, setPhysicalActivity] = useState<'yes' | 'no'>('yes');
  const [dailyVeggies, setDailyVeggies] = useState<'daily' | 'notDaily'>('daily');
  const [bpMedication, setBpMedication] = useState<'no' | 'yes'>('no');
  const [highGlucoseHistory, setHighGlucoseHistory] = useState<'no' | 'yes'>('no');
  const [familyHistory, setFamilyHistory] =
    useState<RiskScreeningAnswers['familyHistory']>('none');
  const [symptoms, setSymptoms] = useState<ScreeningSymptomKey[]>([]);

  const [latestResult, setLatestResult] = useState<RiskScreeningResult | null>(
    history[0] ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSymptom = (key: ScreeningSymptomKey) => {
    setSymptoms((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const answers: RiskScreeningAnswers = {
        alreadyDiagnosed,
        gender,
        ageYears: Number(ageYears),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        waistCm: Number(waistCm),
        physicalActivity,
        dailyVeggies,
        bpMedication,
        highGlucoseHistory,
        familyHistory,
        symptoms,
      };
      const evaluated = evaluateRiskScreening(answers);
      const res = await fetch('/api/screening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result: evaluated }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan hasil skrining risiko.');
      setLatestResult(data.result);
      onSaved(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses skrining.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7 space-y-5">
        <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              Pilar 1 · Edukasi &amp; Skrining Risiko
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold">
              Skrining risiko diabetes tipe 2
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Berdasarkan Finnish Diabetes Risk Score (FINDRISC), 8 pertanyaan, sekitar 2 menit.
              Tanpa suntik jarum.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div
              className="rounded-2xl p-4 space-y-1.5"
              style={{
                backgroundColor: alreadyDiagnosed ? 'var(--warn-bg)' : 'var(--bg-subtle)',
                border: `1px solid ${
                  alreadyDiagnosed ? 'var(--warn-border)' : 'var(--border-hairline)'
                }`,
              }}
            >
              <label className="flex items-start gap-2.5 cursor-pointer text-sm font-bold">
                <input
                  type="checkbox"
                  checked={alreadyDiagnosed}
                  onChange={(e) => setAlreadyDiagnosed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span>Saya sudah pernah didiagnosis diabetes</span>
              </label>
              <p className="pl-6 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Skrining ini hanya untuk orang yang belum didiagnosis.
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">Jenis kelamin</legend>
              <div className="space-y-2">
                {[
                  { value: 'male' as const, label: 'Laki-laki' },
                  { value: 'female' as const, label: 'Perempuan' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor: gender === opt.value ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        gender === opt.value ? 'var(--accent-primary)' : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={opt.value}
                      checked={gender === opt.value}
                      onChange={() => setGender(opt.value)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="scr-age-years" className="block text-sm font-bold mb-1.5">
                  Usia (tahun)
                </label>
                <input
                  id="scr-age-years"
                  type="number"
                  min={10}
                  max={120}
                  required
                  value={ageYears}
                  onChange={(e) => setAgeYears(e.target.value)}
                  placeholder="Contoh: 48"
                  className="focus-ring w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="scr-height-cm" className="block text-sm font-bold mb-1.5">
                  Tinggi badan (cm)
                </label>
                <input
                  id="scr-height-cm"
                  type="number"
                  min={80}
                  max={250}
                  step="0.1"
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="Contoh: 160"
                  className="focus-ring w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="scr-weight-kg" className="block text-sm font-bold mb-1.5">
                  Berat badan (kg)
                </label>
                <input
                  id="scr-weight-kg"
                  type="number"
                  min={20}
                  max={300}
                  step="0.1"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="Contoh: 62"
                  className="focus-ring w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="scr-waist-cm" className="block text-sm font-bold mb-1">
                  Lingkar perut (cm)
                </label>
                <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Diukur di bawah tulang rusuk, kira-kira setinggi pusar.
                </p>
                <input
                  id="scr-waist-cm"
                  type="number"
                  min={40}
                  max={200}
                  step="0.1"
                  required
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  placeholder="Contoh: 82"
                  className="focus-ring w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Apakah Anda beraktivitas fisik minimal 30 menit setiap hari?
              </legend>
              <div className="space-y-2">
                {[
                  { value: 'yes' as const, label: 'Ya' },
                  { value: 'no' as const, label: 'Tidak' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor:
                        physicalActivity === opt.value ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        physicalActivity === opt.value
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="physicalActivity"
                      value={opt.value}
                      checked={physicalActivity === opt.value}
                      onChange={() => setPhysicalActivity(opt.value)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Seberapa sering Anda makan sayur, buah, atau beri?
              </legend>
              <div className="space-y-2">
                {[
                  { value: 'daily' as const, label: 'Setiap hari' },
                  { value: 'notDaily' as const, label: 'Tidak setiap hari' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor:
                        dailyVeggies === opt.value ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        dailyVeggies === opt.value
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="dailyVeggies"
                      value={opt.value}
                      checked={dailyVeggies === opt.value}
                      onChange={() => setDailyVeggies(opt.value)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Pernahkah Anda rutin minum obat tekanan darah tinggi?
              </legend>
              <div className="space-y-2">
                {[
                  { value: 'no' as const, label: 'Tidak' },
                  { value: 'yes' as const, label: 'Ya' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor:
                        bpMedication === opt.value ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        bpMedication === opt.value
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="bpMedication"
                      value={opt.value}
                      checked={bpMedication === opt.value}
                      onChange={() => setBpMedication(opt.value)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Pernahkah hasil gula darah Anda tinggi (saat sakit, hamil, atau pemeriksaan
                kesehatan)?
              </legend>
              <div className="space-y-2">
                {[
                  { value: 'no' as const, label: 'Tidak' },
                  { value: 'yes' as const, label: 'Ya' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor:
                        highGlucoseHistory === opt.value
                          ? 'var(--accent-soft)'
                          : 'var(--bg-subtle)',
                      border: `1px solid ${
                        highGlucoseHistory === opt.value
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="highGlucoseHistory"
                      value={opt.value}
                      checked={highGlucoseHistory === opt.value}
                      onChange={() => setHighGlucoseHistory(opt.value)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Adakah anggota keluarga yang menderita diabetes?
              </legend>
              <div className="space-y-2">
                {[
                  { value: 'none' as const, label: 'Tidak' },
                  {
                    value: 'secondDegree' as const,
                    label: 'Ya: kakek/nenek, paman/bibi, atau sepupu',
                  },
                  {
                    value: 'firstDegree' as const,
                    label: 'Ya: orang tua, saudara kandung, atau anak',
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                    style={{
                      backgroundColor:
                        familyHistory === opt.value ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        familyHistory === opt.value
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="familyHistory"
                      value={opt.value}
                      checked={familyHistory === opt.value}
                      onChange={() => setFamilyHistory(opt.value)}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold">
                Gejala yang Anda alami (boleh pilih lebih dari satu)
              </legend>
              <div className="grid gap-2 sm:grid-cols-2 text-sm">
                {SYMPTOM_OPTIONS.map((sym) => {
                  const checked = symptoms.includes(sym.key);
                  return (
                    <label
                      key={sym.key}
                      className="flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer"
                      style={{
                        backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        border: `1px solid ${
                          checked ? 'var(--accent-primary)' : 'var(--border-hairline)'
                        }`,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSymptom(sym.key)}
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                      <span>{sym.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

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
              disabled={saving}
              className="btn-primary focus-ring inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{saving ? 'Menghitung skor...' : 'Hitung skor'}</span>
            </button>
          </form>
        </section>

        <section className="surface-card rounded-3xl p-6 space-y-2.5 text-xs sm:text-sm leading-relaxed">
          <p style={{ color: 'var(--text-secondary)' }}>
            <strong>Dasar ilmiah.</strong> Skor dan kategori risiko mengikuti FINDRISC (Lindström
            &amp; Tuomilehto, 2003, <em>Diabetes Care</em> 26:725–731). Pada versi Bahasa Indonesia,
            skor ≥9 adalah titik potong optimal untuk mendeteksi diabetes yang belum terdiagnosis
            (sensitivitas 63,0%, spesifisitas 67,3%; Rokhman et al., 2022,{' '}
            <em>PLOS ONE</em> 17(7):e0269853), sehingga aplikasi menyarankan pemeriksaan gula darah
            pada skor ≥9. Skrining bukan diagnosis; diagnosis memerlukan pemeriksaan laboratorium
            (HbA1c ≥6,5%, glukosa puasa ≥126 mg/dL, glukosa 2 jam TTGO ≥200 mg/dL, atau glukosa
            sewaktu ≥200 mg/dL disertai gejala; ADA, 2026).
          </p>
        </section>

        <div
          className="rounded-2xl p-4 text-xs sm:text-sm leading-relaxed"
          style={{
            backgroundColor: 'var(--warn-bg)',
            border: '1px solid var(--warn-border)',
            color: 'var(--warn-text)',
          }}
        >
          <strong>Penting:</strong> DiaCare AI adalah media edukasi pendamping, bukan alat diagnosis
          dan tidak menggantikan pemeriksaan dokter, perawat, atau ahli gizi.
        </div>
      </div>

      <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-bold">Hasil Skrining Terakhir</h3>
          {latestResult ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="surface-subtle rounded-2xl p-3.5">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Skor FINDRISC
                  </p>
                  <p className="mt-1 font-mono-num text-2xl font-bold">
                    {latestResult.dmScore} / 26
                  </p>
                  <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    {latestResult.dmCategory}
                  </p>
                </div>

                <div className="surface-subtle rounded-2xl p-3.5">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    IMT &amp; Status Kaki
                  </p>
                  <p className="mt-1 font-mono-num text-lg font-bold">
                    {latestResult.bmi ? `${latestResult.bmi} kg/m²` : '—'}
                  </p>
                  <p className="text-xs font-medium leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {latestResult.footRiskLevel}
                  </p>
                </div>
              </div>

              {latestResult.meetsIndonesianCutoff && (
                <div
                  className="rounded-2xl p-4 text-xs sm:text-sm space-y-1"
                  style={{
                    backgroundColor: 'var(--warn-bg)',
                    border: '1px solid var(--warn-border)',
                    color: 'var(--warn-text)',
                  }}
                >
                  <p className="font-bold">
                    {latestResult.alreadyDiagnosed
                      ? 'Status: Sudah Terdiagnosis DM'
                      : 'Skor ≥ 9 (Titik Potong Optimal Indonesia)'}
                  </p>
                  <p>
                    {latestResult.alreadyDiagnosed
                      ? 'Lanjutkan pemantauan gula darah berkala dan kontrol sesuai jadwal tenaga kesehatan.'
                      : 'Disarankan menjalani pemeriksaan gula darah laboratorium (HbA1c, glukosa puasa, atau TTGO) di fasilitas kesehatan.'}
                  </p>
                </div>
              )}

              <div
                className="rounded-2xl p-4 text-xs sm:text-sm space-y-1.5"
                style={{
                  backgroundColor: latestResult.canDoFootExercise
                    ? 'var(--accent-soft)'
                    : 'var(--warn-bg)',
                  border: `1px solid ${
                    latestResult.canDoFootExercise ? 'var(--border-hairline)' : 'var(--warn-border)'
                  }`,
                  color: latestResult.canDoFootExercise
                    ? 'var(--accent-soft-text)'
                    : 'var(--warn-text)',
                }}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {latestResult.canDoFootExercise ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Kesiapan Senam Kaki DM</span>
                </div>
                <p>{latestResult.footExerciseNote}</p>
                {latestResult.canDoFootExercise && (
                  <button
                    type="button"
                    onClick={onGoToSenamKaki}
                    className="mt-2 inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    Buka Materi Senam Kaki DM
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold">Saran Tindak Lanjut:</p>
                <ul
                  className="list-disc pl-5 space-y-1 text-xs sm:text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {latestResult.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>

              <p
                className="text-xs pt-2 border-t"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
              >
                Pelengkap edukasi tatap muka oleh perawat · Disimpan{' '}
                {new Date(latestResult.createdAt).toLocaleString('id-ID')}
              </p>
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Lengkapi formulir FINDRISC di samping lalu tekan <strong>Hitung skor</strong> untuk
              melihat hasil skrining dan anjuran pemeriksaan gula darah.
            </p>
          )}
        </div>

        {history.length > 1 && (
          <div className="surface-card rounded-3xl p-6 space-y-3">
            <h3 className="text-sm font-bold">Riwayat Skrining ({history.length})</h3>
            <ul className="divide-y text-xs" style={{ borderColor: 'var(--border-hairline)' }}>
              {history.slice(0, 5).map((item) => (
                <li key={item.id} className="py-2 flex items-center justify-between gap-2">
                  <span>
                    <strong>{item.dmCategory}</strong> (skor {item.dmScore}) ·{' '}
                    {item.footRiskLevel}
                  </span>
                  <span className="font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    {new Date(item.createdAt).toLocaleDateString('id-ID')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
