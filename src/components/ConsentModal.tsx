import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../types/diacare';

interface ConsentModalProps {
  user: UserProfile;
  onSaveConsent: (consentGiven: boolean, consentWoundPhotoAdmin: boolean) => Promise<void>;
}

export function ConsentModal({ user, onSaveConsent }: ConsentModalProps) {
  const [agreeRequired, setAgreeRequired] = useState(true);
  const [agreePhotoEval, setAgreePhotoEval] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user.consentGiven) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreeRequired) {
      setError('Centang persetujuan pengumpulan data kesehatan untuk mulai menyimpan catatan Anda.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSaveConsent(true, agreePhotoEval);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan persetujuan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
    >
      <div className="surface-card w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-text)' }}
          >
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2 id="consent-title" className="text-lg font-bold">
              Persetujuan Pengumpulan Data Kesehatan
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              DiaCare AI · Pendamping Pengelolaan Diabetes Melitus
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Sebelum Anda menyimpan catatan gula darah, skrining risiko, latihan senam kaki, atau
          dokumentasi foto luka di DiaCare AI, mohon baca dan setujui ketentuan berikut:
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label
            className="flex items-start gap-3 rounded-2xl p-4 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <input
              type="checkbox"
              checked={agreeRequired}
              onChange={(e) => setAgreeRequired(e.target.checked)}
              className="mt-1 h-5 w-5 rounded accent-emerald-700 shrink-0"
            />
            <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
              <strong>Wajib:</strong> Saya menyetujui penyimpanan catatan kesehatan pribadi saya
              (gula darah, IMT, skrining risiko, pengingat obat, riwayat edukasi/kuis, senam kaki,
              dan dokumentasi luka) secara aman untuk keperluan pendampingan pengelolaan Diabetes
              Melitus di DiaCare AI.
            </span>
          </label>

          <label
            className="flex items-start gap-3 rounded-2xl p-4 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <input
              type="checkbox"
              checked={agreePhotoEval}
              onChange={(e) => setAgreePhotoEval(e.target.checked)}
              className="mt-1 h-5 w-5 rounded accent-emerald-700 shrink-0"
            />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              <strong>Opsional:</strong> Saya mengizinkan tenaga kesehatan atau peneliti DiaCare AI
              meninjau dokumentasi foto luka saya bila fitur pendampingan bersama digunakan.
            </span>
          </label>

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
            className="btn-primary focus-ring w-full min-h-[48px] rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Setujui dan Masuk ke Beranda'}
          </button>
        </form>
      </div>
    </div>
  );
}
