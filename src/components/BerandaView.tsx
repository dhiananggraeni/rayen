import { Activity, ArrowRight, BookOpen, Camera } from 'lucide-react';
import { FIVE_PILLARS_MATRIX } from '../data/educationContent';
import type {
  FootExerciseSession,
  GlucoseLog,
  MainTab,
  RiskScreeningResult,
  UserProfile,
} from '../types/diacare';

interface BerandaViewProps {
  user: UserProfile;
  completedModuleCount: number;
  totalModules: number;
  latestGlucose: GlucoseLog | null;
  latestScreening: RiskScreeningResult | null;
  footExerciseCount: number;
  onNavigate: (tab: MainTab, subTab?: string) => void;
}

export function BerandaView({
  user,
  completedModuleCount,
  totalModules,
  latestGlucose,
  latestScreening,
  footExerciseCount,
  onNavigate,
}: BerandaViewProps) {
  return (
    <div className="space-y-8">
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="grid lg:grid-cols-12 lg:items-stretch">
          <div className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  DiaCare AI
                </span>
                <span aria-hidden="true">·</span>
                <span>Pendamping Pengelolaan DM</span>
              </div>

              <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                Selamat datang, {user.name}
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                DiaCare AI membantu Anda dan keluarga memahami diabetes, melakukan skrining risiko,
                mempraktikkan senam kaki luka DM, mencatat angka gula darah &amp; obat, serta
                mengamati kondisi foto luka kaki secara aman.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('edukasi', 'materi:mengenal-dm')}
                className="btn-primary focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Edukasi DM / Penyakit Gula</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('pemantauan', 'glucose')}
                className="focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <Activity className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Catat Gula Darah</span>
              </button>
            </div>
          </div>

          <div className="aspect-[16/10] lg:aspect-auto lg:col-span-5 overflow-hidden">
            <img
              src="/src/assets/images/hero_diacare_care_1797403814165.jpg"
              alt="Pendampingan pasien diabetes dan keluarga dalam pengelolaan mandiri"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section aria-label="Ringkasan Kemajuan" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Materi Terbaca
          </p>
          <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold">
            {completedModuleCount} / {totalModules}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Bacaan edukasi inti
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Senam Kaki DM
          </p>
          <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold">
            {footExerciseCount} sesi
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Target 3× per minggu
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Gula Darah Terakhir
          </p>
          <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold">
            {latestGlucose ? `${latestGlucose.valueMgDl} mg/dL` : '—'}
          </p>
          <p className="mt-1 text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
            {latestGlucose ? `${latestGlucose.timingType} · ${latestGlucose.date}` : 'Belum ada catatan'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Skrining Risiko
          </p>
          <p className="mt-1.5 text-base sm:text-lg font-bold truncate">
            {latestScreening ? latestScreening.dmCategory : 'Belum Diisi'}
          </p>
          <p className="mt-1 text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
            {latestScreening ? latestScreening.footRiskLevel : 'Cek faktor risiko & kaki'}
          </p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('edukasi', 'materi')}
          className="surface-card focus-ring group flex flex-col justify-between rounded-2xl p-6 text-left transition-transform hover:-translate-y-0.5"
        >
          <div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-text)' }}
            >
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold">Edukasi Inti, Skrining &amp; Kuis</h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Pelajari penyakit gula, diet 3J, serta senam kaki DM di edukasi inti, cek skrining
              risiko, dan kerjakan kuis edukasi.
            </p>
          </div>
          <div
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            <span>Buka menu edukasi</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pemantauan', 'glucose')}
          className="surface-card focus-ring group flex flex-col justify-between rounded-2xl p-6 text-left transition-transform hover:-translate-y-0.5"
        >
          <div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-text)' }}
            >
              <Activity className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold">Gula Darah, Nutrisi 3J &amp; Obat</h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {latestGlucose
                ? `Catatan terakhir: ${latestGlucose.valueMgDl} mg/dL (${latestGlucose.timingType}, ${latestGlucose.date}).`
                : 'Simpan angka gula darah, cek berat badan ideal (IMT), lihat panduan diet 3J, dan atur pengingat obat.'}
            </p>
          </div>
          <div
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            <span>Buka catatan kesehatan</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('luka-ai', 'foot')}
          className="surface-card focus-ring group flex flex-col justify-between rounded-2xl p-6 text-left transition-transform hover:-translate-y-0.5"
        >
          <div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-text)' }}
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold">Merawat Kaki &amp; Cek Foto Luka</h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Panduan memeriksa kaki setiap hari, cara aman menjaga kebersihan luka, serta bantu
              amati foto luka dengan AI non-diagnostik.
            </p>
          </div>
          <div
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            <span>Buka panduan kaki &amp; luka</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </button>
      </div>

      <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold">
            Lima Pilar Pengelolaan DM &amp; Keterkaitannya dengan DiaCare AI
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Setiap fitur di DiaCare AI dirancang mengikuti pilar pengelolaan Diabetes Melitus beserta
            batasan pendampingannya.
          </p>
        </div>

        <div className="space-y-3 md:hidden">
          {FIVE_PILLARS_MATRIX.map((row) => (
            <div key={row.pilar} className="surface-subtle rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">{row.pilar}</p>
                <button
                  type="button"
                  onClick={() => onNavigate(row.targetTab, row.targetSubTab)}
                  className="focus-ring inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-soft-text)',
                  }}
                >
                  <span>Buka</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <p style={{ color: 'var(--text-secondary)' }}>{row.prinsipUtama}</p>
              <p className="font-medium">Komponen: {row.komponenDiaCare}</p>
              <p style={{ color: 'var(--text-muted)' }}>Batasan: {row.batasan}</p>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
              >
                <th className="py-3 pr-4 font-semibold">Pilar</th>
                <th className="py-3 pr-4 font-semibold">Prinsip Utama</th>
                <th className="py-3 pr-4 font-semibold">Komponen DiaCare AI</th>
                <th className="py-3 pr-4 font-semibold">Batasan</th>
                <th className="py-3 font-semibold text-right">Akses</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {FIVE_PILLARS_MATRIX.map((row) => (
                <tr key={row.pilar} className="align-top">
                  <td className="py-3.5 pr-4 font-bold whitespace-nowrap">{row.pilar}</td>
                  <td className="py-3.5 pr-4" style={{ color: 'var(--text-secondary)' }}>
                    {row.prinsipUtama}
                  </td>
                  <td className="py-3.5 pr-4 font-medium">{row.komponenDiaCare}</td>
                  <td className="py-3.5 pr-4" style={{ color: 'var(--text-muted)' }}>
                    {row.batasan}
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onNavigate(row.targetTab, row.targetSubTab)}
                      className="focus-ring inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-soft-text)',
                      }}
                    >
                      <span>Buka</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-subtle rounded-2xl p-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Ingat aturan makan <strong>3J (Jumlah, Jenis, Jadwal)</strong> yang bersifat individual dan
          pilih bahan sehat seperti ikan kembung, tempe, tahu, serta sayuran hijau seperti daun kelor
          atau kangkung.
        </div>
        <div className="surface-subtle rounded-2xl p-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Tetap kontrol rutin ke <strong>fasilitas kesehatan terdekat</strong> sesuai jadwal dokter,
          perawat, atau ahli gizi. Bawa catatan gula darah dan daftar obat Anda saat berobat agar
          tenaga kesehatan lebih mudah membantu.
        </div>
      </section>
    </div>
  );
}
