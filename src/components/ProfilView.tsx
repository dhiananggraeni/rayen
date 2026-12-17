import { useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut, ShieldCheck, Smartphone } from 'lucide-react';
import { FIVE_PILLARS_MATRIX, PWA_INSTALL_STEPS } from '../data/educationContent';
import type { ThemeMode, UserProfile } from '../types/diacare';

interface ProfilViewProps {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  fontPx: number;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onIncreaseFont: () => void;
}

export function ProfilView({
  user,
  onUserUpdated,
  onLogout,
  theme,
  onChangeTheme,
  fontPx,
  onDecreaseFont,
  onResetFont,
  onIncreaseFont,
}: ProfilViewProps) {
  const [nameInput, setNameInput] = useState(user.name);
  const [nameSaved, setNameSaved] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [privacySaved, setPrivacySaved] = useState(false);

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    setNameError(null);
    setNameSaved(false);
    const res = await fetch('/api/me/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNameError(data.error || 'Gagal menyimpan nama.');
      return;
    }
    onUserUpdated(data.user);
    setNameSaved(true);
  };

  const handleToggleConsent = async () => {
    setSavingPrivacy(true);
    setPrivacySaved(false);
    try {
      const res = await fetch('/api/me/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentGiven: user.consentGiven,
          consentWoundPhotoAdmin: !user.consentWoundPhotoAdmin,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onUserUpdated(data.user);
        setPrivacySaved(true);
      }
    } finally {
      setSavingPrivacy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
          Pengaturan Pasien &amp; Tampilan
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold">Profil &amp; Pengaturan</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="surface-card rounded-3xl p-6 lg:col-span-6 space-y-5">
          <form onSubmit={handleSaveName} className="space-y-3">
            <label htmlFor="profile-name" className="block text-xs font-semibold">
              Ubah Nama Sapaan
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Contoh: Ibu Rahma"
                className="focus-ring flex-1 min-w-[180px] rounded-xl px-3.5 py-2 text-sm min-h-[44px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="btn-primary focus-ring min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold"
              >
                Simpan
              </button>
            </div>
            {nameError && (
              <p className="text-xs font-medium" style={{ color: 'var(--danger-text)' }}>
                {nameError}
              </p>
            )}
            {nameSaved && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nama sapaan berhasil diperbarui.</span>
              </p>
            )}
          </form>

          <div className="border-t pt-4 space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h2>Keamanan Catatan Kesehatan Anda</h2>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              Catatan gula darah, cek berat badan, skrining risiko, latihan senam kaki, jadwal obat,
              dan foto luka Anda disimpan secara pribadi dan tidak dibuka untuk umum.
            </p>
            <label
              className="flex items-start gap-3 rounded-2xl p-4 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <input
                type="checkbox"
                disabled={savingPrivacy}
                checked={user.consentWoundPhotoAdmin}
                onChange={handleToggleConsent}
                className="mt-1 h-4 w-4 accent-emerald-700 shrink-0"
              />
              <span className="text-xs sm:text-sm">
                Izinkan foto luka dilihat oleh tenaga kesehatan/peneliti bila nanti fitur
                pemeriksaan bersama diaktifkan.
              </span>
            </label>
            {privacySaved && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pengaturan privasi berhasil diperbarui.</span>
              </p>
            )}
          </div>
        </section>

        <section className="surface-card rounded-3xl p-6 lg:col-span-6 space-y-6">
          <div>
            <h2 className="text-base font-bold">Tampilan &amp; Kenyamanan Membaca</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Pilihan warna dan besar tulisan akan langsung tersimpan di perangkat Anda.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold mb-2">Pilih Warna Layar</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'light' as const, label: 'Terang (Light)' },
                    { id: 'dark' as const, label: 'Gelap (Dark)' },
                    { id: 'soft-green' as const, label: 'Hijau Lembut' },
                    { id: 'soft-blue' as const, label: 'Biru Lembut' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeTheme(item.id)}
                      className="focus-ring min-h-[42px] rounded-xl px-3 py-2 text-xs font-semibold"
                      style={
                        theme === item.id
                          ? { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }
                          : {
                              backgroundColor: 'var(--bg-subtle)',
                              border: '1px solid var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold mb-2">
                  Besar Tulisan Seluruh Halaman (Saat ini:{' '}
                  <span className="font-mono-num">{fontPx}px</span>)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onDecreaseFont}
                    className="focus-ring min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    A− Perkecil
                  </button>
                  <button
                    type="button"
                    onClick={onResetFont}
                    className="focus-ring min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    Normal
                  </button>
                  <button
                    type="button"
                    onClick={onIncreaseFont}
                    className="focus-ring min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    A+ Perbesar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-5 space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h3>Cara Memasang di Layar Utama HP</h3>
            </div>
            <ol className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {PWA_INSTALL_STEPS.map((step, i) => (
                <li key={step}>
                  <span className="font-mono-num font-bold mr-1.5">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <section className="surface-card rounded-3xl p-6 space-y-4">
        <h2 className="text-base font-bold">Ruang Lingkup &amp; Batasan Lima Pilar DiaCare AI</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-xs sm:text-sm">
          {FIVE_PILLARS_MATRIX.map((row) => (
            <div key={row.pilar} className="surface-subtle rounded-2xl p-4 space-y-1">
              <p className="font-bold">{row.pilar}</p>
              <p style={{ color: 'var(--text-secondary)' }}>{row.komponenDiaCare}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Batasan: {row.batasan}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Sesi Pengguna</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            Masuk sebagai {user.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Keluar ke Halaman Awal</span>
        </button>
      </section>
    </div>
  );
}
