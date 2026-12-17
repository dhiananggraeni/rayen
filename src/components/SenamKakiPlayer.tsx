import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Footprints,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { SENAM_KAKI_STEPS } from '../data/educationContent';
import type { FootExerciseSession } from '../types/diacare';

interface SenamKakiPlayerProps {
  sessions: FootExerciseSession[];
  onSessionSaved: (session: FootExerciseSession) => void;
}

export function SenamKakiPlayer({ sessions, onSessionSaved }: SenamKakiPlayerProps) {
  const [hasActiveWound, setHasActiveWound] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SENAM_KAKI_STEPS[0].durationSec);
  const [running, setRunning] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [hadDiscomfort, setHadDiscomfort] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentStep = SENAM_KAKI_STEPS[stepIdx];

  useEffect(() => {
    setSecondsLeft(currentStep.durationSec);
    setRunning(false);
  }, [stepIdx, currentStep.durationSec]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTotalElapsed((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleSaveSession = async () => {
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/foot-exercise/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completedSteps: stepIdx + 1,
          totalSteps: SENAM_KAKI_STEPS.length,
          durationSeconds: Math.max(totalElapsed, 15),
          hadFootDiscomfort: hadDiscomfort,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan catatan senam kaki.');
      onSessionSaved(data.session);
      setSavedNotice('Sesi Senam Kaki DM berhasil disimpan ke riwayat latihan Anda.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan latihan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 border-t pt-6" style={{ borderColor: 'var(--border-hairline)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
            Panduan Praktik Interaktif (10 Langkah Gerakan)
          </p>
          <h3 className="text-base sm:text-lg font-bold">
            Praktik Senam Kaki DM dengan Hitungan Waktu
          </h3>
        </div>
        <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
          Tercatat: {sessions.length} sesi
        </span>
      </div>

      <div
        className="rounded-2xl p-4 space-y-2.5"
        style={{
          backgroundColor: hasActiveWound ? 'var(--danger-bg)' : 'var(--warn-bg)',
          border: `1px solid ${hasActiveWound ? 'var(--danger-border)' : 'var(--warn-border)'}`,
          color: hasActiveWound ? 'var(--danger-text)' : 'var(--warn-text)',
        }}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-bold">Cek Keamanan Kaki Sebelum Praktik</p>
            <p>
              Pastikan tidak ada luka terbuka aktif, nanah, nyeri dada, atau pusing berat. Jika ada
              luka terbuka di telapak/jari kaki, hindari menumpu atau menggesekkan koran pada bagian
              luka.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium cursor-pointer pl-7">
          <input
            type="checkbox"
            checked={hasActiveWound}
            onChange={(e) => setHasActiveWound(e.target.checked)}
            className="h-4 w-4 shrink-0"
          />
          <span>Saat ini saya memiliki luka terbuka aktif / nyeri hebat pada kaki</span>
        </label>
        {hasActiveWound && (
          <p className="text-xs font-semibold pl-7">
            Anjuran keamanan: Tunda gerakan bertumpu pada kaki dan latihan koran. Konsultasikan
            intensitas gerak yang aman dengan perawat atau dokter Anda.
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-12 md:items-stretch">
        <aside
          className="md:col-span-5 space-y-1.5 md:max-h-[470px] md:overflow-y-auto md:pr-1"
          aria-label="Daftar langkah senam kaki DM"
        >
          {SENAM_KAKI_STEPS.map((step, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => setStepIdx(idx)}
                className="focus-ring w-full flex items-center justify-between gap-2 rounded-xl p-2.5 text-left min-h-[44px]"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        border: '1px solid var(--accent-primary)',
                        color: 'var(--text-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }
                }
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono-num font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    Gerakan {step.stepNumber} · {step.repetitions}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold truncate">{step.title}</p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
              </button>
            );
          })}
        </aside>

        <section className="surface-subtle rounded-2xl p-5 sm:p-6 md:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
              <div>
                <span className="text-xs font-mono-num font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  Langkah {currentStep.stepNumber} / {SENAM_KAKI_STEPS.length} · {currentStep.repetitions}
                </span>
                <h3 className="mt-1 text-lg sm:text-xl font-bold">{currentStep.title}</h3>
              </div>

              <div
                className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono-num text-base font-bold"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <span>{secondsLeft} dtk</span>
              </div>
            </div>

            <p className="text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {currentStep.instruction}
            </p>

            {currentStep.usesNewspaper && (
              <div
                className="rounded-2xl p-4 text-xs sm:text-sm space-y-1.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--accent-soft-text)',
                }}
              >
                <p className="font-bold">Rincian Latihan Kertas Koran:</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Letakkan 2 lembar koran di lantai, remas satu lembar menjadi bola dengan kedua kaki.</li>
                  <li>Buka kembali bola koran tersebut hingga menjadi lembaran rata menggunakan kedua kaki.</li>
                  <li>Robek menjadi 2 bagian, lalu robek satu bagian menjadi potongan kecil dengan jari-jari kaki.</li>
                  <li>Pindahkan potongan kecil ke atas lembar koran utuh, lalu bungkus menjadi satu bola besar dengan kedua kaki.</li>
                </ol>
              </div>
            )}

            <div
              className="rounded-xl p-3.5 text-xs sm:text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Perhatian Keamanan Kaki:</strong> {currentStep.safetyTip}
            </div>
          </div>

          <div className="space-y-4 border-t pt-5" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={hasActiveWound}
                onClick={() => setRunning((r) => !r)}
                className="btn-primary focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                {running ? (
                  <>
                    <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Jeda Hitungan</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Mulai Hitungan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(currentStep.durationSec);
                }}
                className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ulangi</span>
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="focus-ring inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  disabled={stepIdx === SENAM_KAKI_STEPS.length - 1}
                  onClick={() => setStepIdx((i) => Math.min(SENAM_KAKI_STEPS.length - 1, i + 1))}
                  className="focus-ring inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={hadDiscomfort}
                  onChange={(e) => setHadDiscomfort(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Tandai jika ada rasa pegal/kesemutan berlebih saat latihan</span>
              </label>

              <button
                type="button"
                disabled={saving || hasActiveWound}
                onClick={handleSaveSession}
                className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-soft-text)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Catat Sesi Senam Selesai'}</span>
              </button>
            </div>

            {savedNotice && (
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {savedNotice}
              </p>
            )}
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
          </div>
        </section>
      </div>

      <section className="surface-subtle rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Footprints className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h4 className="text-sm sm:text-base font-bold">Riwayat Latihan Senam Kaki DM ({sessions.length})</h4>
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Anjuran jurnal: 3× seminggu (15–30 menit)
          </span>
        </div>

        {sessions.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Belum ada sesi senam kaki tercatat. Ikuti langkah 1 hingga 10 lalu tekan &ldquo;Catat
            Sesi Senam Selesai&rdquo;.
          </p>
        ) : (
          <ul className="divide-y text-xs sm:text-sm" style={{ borderColor: 'var(--border-hairline)' }}>
            {sessions.slice(0, 6).map((s) => (
              <li key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">
                    {s.completedSteps} / {s.totalSteps} gerakan
                  </span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                    Durasi {Math.max(1, Math.round(s.durationSeconds / 60))} menit
                  </span>
                  {s.hadFootDiscomfort && (
                    <span className="ml-2 text-xs font-semibold" style={{ color: 'var(--warn-text)' }}>
                      (Ada keluhan pegal/kesemutan)
                    </span>
                  )}
                </div>
                <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>
                  {new Date(s.createdAt).toLocaleString('id-ID')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
