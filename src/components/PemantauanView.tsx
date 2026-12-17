import { useEffect, useState, type FormEvent } from 'react';
import { Activity, Check, Pill, Plus, Scale, Trash2, Utensils } from 'lucide-react';
import type {
  BmiLog,
  GlucoseLog,
  MedicationReminder,
  PemantauanSubTab,
} from '../types/diacare';
import {
  evaluateBmiAsiaPacific,
  summarizeGlucoseLogs,
  type BmiEvaluation,
} from '../utils/healthRules';

interface PemantauanViewProps {
  initialSubTab?: PemantauanSubTab;
  glucoseLogs: GlucoseLog[];
  onGlucoseChanged: () => void;
}

export function PemantauanView({
  initialSubTab = 'glucose',
  glucoseLogs,
  onGlucoseChanged,
}: PemantauanViewProps) {
  const [subTab, setSubTab] = useState<PemantauanSubTab>(initialSubTab);

  // Glucose form state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [gDate, setGDate] = useState(todayStr);
  const [gTime, setGTime] = useState('07:30');
  const [gTiming, setGTiming] = useState<GlucoseLog['timingType']>('Puasa');
  const [gValue, setGValue] = useState('');
  const [gNotes, setGNotes] = useState('');
  const [gSaving, setGSaving] = useState(false);
  const [gError, setGError] = useState<string | null>(null);

  // BMI state
  const [bmiWeight, setBmiWeight] = useState('');
  const [bmiHeight, setBmiHeight] = useState('');
  const [bmiResult, setBmiResult] = useState<BmiEvaluation | null>(null);
  const [bmiLogs, setBmiLogs] = useState<BmiLog[]>([]);
  const [bmiError, setBmiError] = useState<string | null>(null);

  // Medication state
  const [meds, setMeds] = useState<MedicationReminder[]>([]);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medTime, setMedTime] = useState('07:00');
  const [medMeal, setMedMeal] = useState<MedicationReminder['mealTiming']>('Sesudah makan');
  const [medError, setMedError] = useState<string | null>(null);

  // Interactive 3J Diet Plate helper
  const [selectedMealSlot, setSelectedMealSlot] = useState<'pagi' | 'siang' | 'malam'>('siang');

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const loadAuxData = () => {
    fetch('/api/bmi')
      .then((r) => r.json())
      .then((d) => setBmiLogs(d.logs ?? []))
      .catch(() => {});
    fetch('/api/medications')
      .then((r) => r.json())
      .then((d) => setMeds(d.medications ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAuxData();
  }, []);

  const handleAddGlucose = async (e: FormEvent) => {
    e.preventDefault();
    setGError(null);
    const val = Number(gValue);
    if (!Number.isFinite(val) || val < 20 || val > 900) {
      setGError('Masukkan angka gula darah yang valid (20 – 900 mg/dL).');
      return;
    }
    setGSaving(true);
    try {
      const res = await fetch('/api/glucose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: gDate,
          time: gTime,
          timingType: gTiming,
          valueMgDl: val,
          notes: gNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan catatan gula darah.');
      setGValue('');
      setGNotes('');
      onGlucoseChanged();
    } catch (err) {
      setGError(err instanceof Error ? err.message : 'Gagal menyimpan catatan gula darah.');
    } finally {
      setGSaving(false);
    }
  };

  const handleDeleteGlucose = async (id: string) => {
    await fetch(`/api/glucose/${id}`, { method: 'DELETE' });
    onGlucoseChanged();
  };

  const handleCalcBmi = async (e: FormEvent) => {
    e.preventDefault();
    setBmiError(null);
    const w = Number(bmiWeight);
    const h = Number(bmiHeight);
    try {
      const evaluated = evaluateBmiAsiaPacific(w, h);
      setBmiResult(evaluated);
      const res = await fetch('/api/bmi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weightKg: w,
          heightCm: h,
          bmi: evaluated.bmi,
          category: evaluated.category,
          statusKey: evaluated.statusKey,
        }),
      });
      if (res.ok) loadAuxData();
    } catch (err) {
      setBmiError(err instanceof Error ? err.message : 'Gagal menghitung IMT.');
    }
  };

  const handleAddMedication = async (e: FormEvent) => {
    e.preventDefault();
    setMedError(null);
    if (medName.trim().length < 2) {
      setMedError('Masukkan nama obat atau insulin sesuai resep dokter.');
      return;
    }
    const res = await fetch('/api/medications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: medName.trim(),
        dosageNote: medDosage.trim(),
        scheduleTime: medTime,
        mealTiming: medMeal,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMedError(data.error || 'Gagal menambah pengingat obat.');
      return;
    }
    setMedName('');
    setMedDosage('');
    loadAuxData();
  };

  const handleToggleMed = async (id: string) => {
    await fetch(`/api/medications/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: todayStr }),
    });
    loadAuxData();
  };

  const handleDeleteMed = async (id: string) => {
    await fetch(`/api/medications/${id}`, { method: 'DELETE' });
    loadAuxData();
  };

  const summary = summarizeGlucoseLogs(glucoseLogs);
  const chartPoints = [...glucoseLogs]
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(-10);

  const renderSvgChart = () => {
    if (chartPoints.length < 2) return null;
    const width = 560;
    const height = 160;
    const padX = 28;
    const padY = 20;
    const values = chartPoints.map((p) => p.valueMgDl);
    const minVal = Math.min(...values, 70);
    const maxVal = Math.max(...values, 200);
    const span = Math.max(20, maxVal - minVal);

    const coords = chartPoints.map((pt, i) => {
      const x = padX + (i * (width - padX * 2)) / (chartPoints.length - 1);
      const y = height - padY - ((pt.valueMgDl - minVal) / span) * (height - padY * 2);
      return { x, y, pt };
    });

    const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');

    return (
      <div className="mt-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[320px] h-40"
          role="img"
          aria-label="Grafik tren gula darah"
        >
          <path
            d={d}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {coords.map(({ x, y, pt }) => (
            <g key={pt.id}>
              <circle cx={x} cy={y} r="4.5" fill="var(--accent-primary)" />
              <text
                x={x}
                y={Math.max(12, y - 9)}
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-secondary)"
              >
                {pt.valueMgDl}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  const MEAL_3J_EXAMPLES = {
    pagi: {
      jam: '07.00 · Sarapan + Selingan 10.00',
      karbo: '1 centong kecil nasi merah atau nasi putih (100 g)',
      protein: '1 butir telur dadar sayuran atau 2 potong tahu kukus',
      sayur: '1 mangkuk tumis kangkung sedikit minyak + irisan tomat',
      selingan: '10.00: 1 potong sedang pepaya atau apel',
    },
    siang: {
      jam: '12.30 · Makan Siang + Selingan 16.00',
      karbo: '1 centong nasi atau jagung rebus secukupnya (¼ piring)',
      protein: '1 ekor ikan kembung bakar/kuah bening + 1 potong tempe kukus (¼ piring)',
      sayur: 'Sayur bening daun kelor & bayam / lalapan timun (½ piring)',
      selingan: '16.00: Kacang hijau rebus tanpa santan kental & tanpa gula berlebih',
    },
    malam: {
      jam: '19.00 · Makan Malam Ringan',
      karbo: '¾ centong nasi atau ubi rebus porsi lebih kecil',
      protein: 'Pepes ikan cakalang atau tahu panggang',
      sayur: 'Sayur rebus / tumis buncis dan labu siam (½ piring)',
      selingan: 'Air putih atau teh tawar hangat tanpa gula',
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
          Catatan Kesehatan Harian di Rumah
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold">
          Pemantauan Gula Darah, Nutrisi &amp; Obat
        </h1>
      </div>

      <div
        className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 rounded-2xl p-1.5"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          border: '1px solid var(--border-hairline)',
        }}
        role="tablist"
        aria-label="Submenu Pemantauan"
      >
        {[
          { id: 'glucose' as const, label: 'Catatan Gula Darah', icon: Activity },
          { id: 'bmi' as const, label: 'Cek Berat Badan (IMT)', icon: Scale },
          { id: 'diet' as const, label: 'Terapi Nutrisi 3J', icon: Utensils },
          { id: 'medication' as const, label: 'Pengingat Obat', icon: Pill },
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

      {subTab === 'glucose' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card rounded-3xl p-6 lg:col-span-5">
            <h2 className="text-lg font-bold">Tambah Catatan Gula Darah</h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {summary.educationalNote}
            </p>

            <form onSubmit={handleAddGlucose} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="g-date" className="block text-xs font-semibold mb-1">
                    Tanggal
                  </label>
                  <input
                    id="g-date"
                    type="date"
                    required
                    value={gDate}
                    onChange={(e) => setGDate(e.target.value)}
                    className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="g-time" className="block text-xs font-semibold mb-1">
                    Jam
                  </label>
                  <input
                    id="g-time"
                    type="time"
                    required
                    value={gTime}
                    onChange={(e) => setGTime(e.target.value)}
                    className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="g-timing" className="block text-xs font-semibold mb-1">
                  Waktu Pemeriksaan
                </label>
                <select
                  id="g-timing"
                  value={gTiming}
                  onChange={(e) => setGTiming(e.target.value as GlucoseLog['timingType'])}
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <option value="Puasa">Gula Darah Puasa</option>
                  <option value="1 Jam Setelah Makan">1 Jam Setelah Makan</option>
                  <option value="2 Jam Setelah Makan">2 Jam Setelah Makan</option>
                  <option value="Sewaktu">Gula Darah Sewaktu</option>
                </select>
              </div>

              <div>
                <label htmlFor="g-val" className="block text-xs font-semibold mb-1">
                  Angka Gula Darah (mg/dL)
                </label>
                <input
                  id="g-val"
                  type="number"
                  required
                  min={20}
                  max={900}
                  value={gValue}
                  onChange={(e) => setGValue(e.target.value)}
                  placeholder="Contoh: 128"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="g-notes" className="block text-xs font-semibold mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  id="g-notes"
                  type="text"
                  value={gNotes}
                  onChange={(e) => setGNotes(e.target.value)}
                  placeholder="Contoh: Sebelum sarapan, badan terasa segar"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              {gError && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    border: '1px solid var(--danger-border)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {gError}
                </div>
              )}

              <button
                type="submit"
                disabled={gSaving}
                className="btn-primary focus-ring w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                {gSaving ? 'Menyimpan...' : 'Simpan Catatan Gula Darah'}
              </button>
            </form>
          </section>

          <section className="space-y-5 lg:col-span-7">
            <div className="surface-card rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">Ringkasan &amp; Tren Harian</h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Target gula darah mengikuti arahan dokter Anda di fasilitas kesehatan
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono-num">
                  <span>
                    Rata-rata: <strong>{summary.average ?? '—'} mg/dL</strong>
                  </span>
                  <span>
                    Rentang: <strong>{summary.min ?? '—'}–{summary.max ?? '—'}</strong>
                  </span>
                </div>
              </div>

              {chartPoints.length >= 2 ? (
                renderSvgChart()
              ) : (
                <div className="surface-subtle mt-4 rounded-2xl p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Tambahkan minimal 2 catatan gula darah untuk menampilkan grafik tren perkembangan.
                </div>
              )}
            </div>

            <div className="surface-card rounded-3xl p-6">
              <h3 className="text-base font-bold">Riwayat Pemeriksaan ({glucoseLogs.length})</h3>
              {glucoseLogs.length === 0 ? (
                <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                  Belum ada catatan gula darah tersimpan.
                </p>
              ) : (
                <ul className="mt-4 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                  {glucoseLogs.map((log) => (
                    <li key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-base font-bold">
                            {log.valueMgDl} mg/dL
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-sm font-medium">{log.timingType}</span>
                        </div>
                        <p className="mt-0.5 text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                          {log.date} · {log.time}
                        </p>
                        {log.notes && (
                          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {log.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteGlucose(log.id)}
                        aria-label={`Hapus catatan gula darah ${log.valueMgDl} mg/dL tanggal ${log.date}`}
                        className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl shrink-0 hover:opacity-80"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {subTab === 'bmi' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card rounded-3xl p-6 lg:col-span-5">
            <h2 className="text-lg font-bold">Cek Berat Badan Ideal (IMT)</h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Memakai patokan berat badan ideal Kemenkes RI untuk wilayah Asia-Pasifik.
            </p>

            <form onSubmit={handleCalcBmi} className="mt-5 space-y-4">
              <div>
                <label htmlFor="bmi-weight" className="block text-xs font-semibold mb-1">
                  Berat Badan (kg)
                </label>
                <input
                  id="bmi-weight"
                  type="number"
                  step="0.1"
                  required
                  value={bmiWeight}
                  onChange={(e) => setBmiWeight(e.target.value)}
                  placeholder="Contoh: 64"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="bmi-height" className="block text-xs font-semibold mb-1">
                  Tinggi Badan (cm)
                </label>
                <input
                  id="bmi-height"
                  type="number"
                  step="0.5"
                  required
                  value={bmiHeight}
                  onChange={(e) => setBmiHeight(e.target.value)}
                  placeholder="Contoh: 162"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              {bmiError && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    border: '1px solid var(--danger-border)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {bmiError}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary focus-ring w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Hitung &amp; Simpan IMT
              </button>
            </form>
          </section>

          <section className="space-y-5 lg:col-span-7">
            <div className="surface-card rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold">Hasil Perhitungan IMT</h3>
              {bmiResult ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-mono-num text-3xl font-bold">{bmiResult.bmi} kg/m²</span>
                    <span className="text-base font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {bmiResult.category}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {bmiResult.explanation}
                  </p>
                  <div className="surface-subtle rounded-2xl p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <strong>Catatan Penting:</strong> {bmiResult.limitationNote}
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                  Isi berat badan dan tinggi badan Anda untuk melihat kategori berat badan ideal.
                </p>
              )}
            </div>

            {bmiLogs.length > 0 && (
              <div className="surface-card rounded-3xl p-6">
                <h3 className="text-base font-bold">Riwayat IMT Tersimpan</h3>
                <ul className="mt-3 divide-y text-sm" style={{ borderColor: 'var(--border-hairline)' }}>
                  {bmiLogs.slice(0, 6).map((item) => (
                    <li key={item.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono-num font-bold">{item.bmi} kg/m²</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{item.category}</span>
                      </div>
                      <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>
                        {item.weightKg} kg / {item.heightCm} cm
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'diet' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card rounded-3xl p-6 sm:p-8 lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                Pilar 2 · Terapi Nutrisi (Diet 3J)
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Pengaturan Jenis, Jumlah, dan Jadwal Makan Individual
              </h2>
              <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                Pilih jadwal makan di bawah untuk melihat contoh pembagian porsi piring sehat 3J.
                <strong> Batasan:</strong> Materi diet ini tidak menggantikan konsultasi ahli gizi.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'pagi', label: 'Sarapan (07.00)' },
                  { id: 'siang', label: 'Makan Siang (12.30)' },
                  { id: 'malam', label: 'Makan Malam (19.00)' },
                ] as const
              ).map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedMealSlot(slot.id)}
                  className="focus-ring min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold"
                  style={
                    selectedMealSlot === slot.id
                      ? { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }
                      : {
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {slot.label}
                </button>
              ))}
            </div>

            <div className="surface-subtle rounded-2xl p-5 space-y-3 text-sm">
              <p className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                {MEAL_3J_EXAMPLES[selectedMealSlot].jam}
              </p>
              <ul className="space-y-2" style={{ color: 'var(--text-secondary)' }}>
                <li>
                  <strong>Karbohidrat (¼ piring):</strong> {MEAL_3J_EXAMPLES[selectedMealSlot].karbo}
                </li>
                <li>
                  <strong>Protein / Lauk (¼ piring):</strong>{' '}
                  {MEAL_3J_EXAMPLES[selectedMealSlot].protein}
                </li>
                <li>
                  <strong>Sayuran Serat (½ piring):</strong> {MEAL_3J_EXAMPLES[selectedMealSlot].sayur}
                </li>
                <li>
                  <strong>Selingan / Minum:</strong> {MEAL_3J_EXAMPLES[selectedMealSlot].selingan}
                </li>
              </ul>
            </div>

            <div
              className="rounded-2xl p-4 text-xs sm:text-sm"
              style={{
                backgroundColor: 'var(--warn-bg)',
                border: '1px solid var(--warn-border)',
                color: 'var(--warn-text)',
              }}
            >
              <strong>Penting:</strong> Kebutuhan kalori dan pantangan makanan (misalnya bila ada
              gangguan ginjal atau tekanan darah tinggi) bersifat individual. Konsultasikan rencana
              makan Anda secara langsung dengan <strong>ahli gizi</strong> atau dokter.
            </div>
          </section>

          <aside className="lg:col-span-5 space-y-5">
            <div className="surface-card overflow-hidden rounded-3xl">
              <img
                src="/src/assets/images/edu_diet_3j_1797403813596.jpg"
                alt="Contoh pembagian piring sehat 3J untuk pasien diabetes"
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-6 space-y-2">
                <h3 className="text-base font-bold">Ringkasan Prinsip 3J</h3>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <li>
                    <strong>Tepat Jumlah:</strong> Sesuaikan porsi nasi/karbohidrat dengan kebutuhan
                    energi harian.
                  </li>
                  <li>
                    <strong>Tepat Jenis:</strong> Utamakan makanan kaya serat, rendah gula sederhana,
                    dan dimasak kukus/rebus/bakar.
                  </li>
                  <li>
                    <strong>Tepat Jadwal:</strong> Makan teratur 3 kali utama + 2–3 selingan sehat
                    agar gula darah tidak melonjak atau turun drastis.
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      )}

      {subTab === 'medication' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card rounded-3xl p-6 lg:col-span-5">
            <h2 className="text-lg font-bold">Tambah Pengingat Obat</h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Catat nama dan jadwal obat sesuai resep dokter Anda. Fitur ini tidak menentukan dosis
              atau mengubah resep dokter.
            </p>

            <form onSubmit={handleAddMedication} className="mt-5 space-y-4">
              <div>
                <label htmlFor="med-name" className="block text-xs font-semibold mb-1">
                  Nama Obat / Insulin
                </label>
                <input
                  id="med-name"
                  type="text"
                  required
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="Contoh: Metformin 500 mg"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="med-time" className="block text-xs font-semibold mb-1">
                    Jam Minum
                  </label>
                  <input
                    id="med-time"
                    type="time"
                    required
                    value={medTime}
                    onChange={(e) => setMedTime(e.target.value)}
                    className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="med-meal" className="block text-xs font-semibold mb-1">
                    Aturan Makan
                  </label>
                  <select
                    id="med-meal"
                    value={medMeal}
                    onChange={(e) =>
                      setMedMeal(e.target.value as MedicationReminder['mealTiming'])
                    }
                    className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <option value="Sebelum makan">Sebelum makan</option>
                    <option value="Saat makan">Saat makan</option>
                    <option value="Sesudah makan">Sesudah makan</option>
                    <option value="Sebelum tidur">Sebelum tidur</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="med-dose" className="block text-xs font-semibold mb-1">
                  Catatan Resep (Opsional)
                </label>
                <input
                  id="med-dose"
                  type="text"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="Contoh: 1 tablet pagi hari"
                  className="focus-ring w-full rounded-xl px-3 py-2 text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              {medError && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    border: '1px solid var(--danger-border)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {medError}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary focus-ring inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Simpan Pengingat Obat</span>
              </button>
            </form>
          </section>

          <section className="surface-card rounded-3xl p-6 lg:col-span-7">
            <h3 className="text-base font-bold">Daftar Jadwal Obat Hari Ini ({todayStr})</h3>
            {meds.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                Belum ada pengingat obat. Tambahkan jadwal obat Anda sesuai resep tenaga kesehatan.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {meds.map((med) => {
                  const taken = med.takenDates.includes(todayStr);
                  return (
                    <li
                      key={med.id}
                      className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-num text-sm font-bold"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            {med.scheduleTime}
                          </span>
                          <span className="text-sm font-bold">{med.name}</span>
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {med.mealTiming}
                          {med.dosageNote ? ` · ${med.dosageNote}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleMed(med.id)}
                          className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                          style={
                            taken
                              ? {
                                  backgroundColor: 'var(--accent-primary)',
                                  color: 'var(--accent-ink)',
                                }
                              : {
                                  backgroundColor: 'var(--bg-surface)',
                                  border: '1px solid var(--border-hairline)',
                                  color: 'var(--text-primary)',
                                }
                          }
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{taken ? 'Sudah Diminum' : 'Tandai Diminum'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMed(med.id)}
                          aria-label={`Hapus pengingat ${med.name}`}
                          className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
