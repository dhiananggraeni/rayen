import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  HelpCircle,
} from 'lucide-react';
import { EDUCATION_MODULES, QUIZ_QUESTIONS } from '../data/educationContent';
import type {
  EdukasiSubTab,
  FootExerciseSession,
  QuizAttempt,
  RiskScreeningResult,
} from '../types/diacare';
import { RiskScreeningView } from './RiskScreeningView';
import { SenamKakiPlayer } from './SenamKakiPlayer';

interface EdukasiViewProps {
  initialSubTab?: EdukasiSubTab;
  initialModuleId?: string;
  completedIds: string[];
  onModuleMarkedRead: (moduleId: string) => void;
  footExerciseSessions: FootExerciseSession[];
  onFootExerciseSaved: (session: FootExerciseSession) => void;
  screeningHistory: RiskScreeningResult[];
  onScreeningSaved: (result: RiskScreeningResult) => void;
  quizAttempts: QuizAttempt[];
  onQuizSubmitted: (attempt: QuizAttempt) => void;
}

export function EdukasiView({
  initialSubTab = 'materi',
  initialModuleId,
  completedIds,
  onModuleMarkedRead,
  footExerciseSessions,
  onFootExerciseSaved,
  screeningHistory,
  onScreeningSaved,
  quizAttempts,
  onQuizSubmitted,
}: EdukasiViewProps) {
  const [subTab, setSubTab] = useState<EdukasiSubTab>(initialSubTab);
  const [selectedModuleId, setSelectedModuleId] = useState(
    initialModuleId || EDUCATION_MODULES[0].id,
  );
  const [markingRead, setMarkingRead] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizAttempt | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialModuleId) {
      setSelectedModuleId(initialModuleId);
    }
  }, [initialModuleId]);

  const activeModule =
    EDUCATION_MODULES.find((m) => m.id === selectedModuleId) ?? EDUCATION_MODULES[0];
  const isRead = completedIds.includes(activeModule.id);

  const handleMarkRead = async () => {
    setMarkingRead(true);
    try {
      const res = await fetch('/api/education/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId: activeModule.id }),
      });
      if (res.ok) {
        onModuleMarkedRead(activeModule.id);
      }
    } finally {
      setMarkingRead(false);
    }
  };

  const handleQuizSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setQuizError(null);
    if (Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length) {
      setQuizError(
        `Silakan jawab seluruh ${QUIZ_QUESTIONS.length} pertanyaan sebelum melihat hasil skor.`,
      );
      return;
    }
    setQuizSubmitting(true);
    try {
      let score = 0;
      for (const q of QUIZ_QUESTIONS) {
        if (quizAnswers[q.id] === q.correctIndex) score += 1;
      }
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score,
          totalQuestions: QUIZ_QUESTIONS.length,
          answers: quizAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan hasil kuis.');
      setQuizResult(data.result);
      onQuizSubmitted(data.result);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Gagal menilai kuis.');
    } finally {
      setQuizSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
            Pilar Edukasi, Latihan Fisik &amp; Skrining Risiko
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold">
            Pusat Edukasi Diabetes
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Edukasi inti DM (termasuk senam kaki DM), skrining risiko, dan kuis edukasi sebagai
            pelengkap edukasi tatap muka oleh perawat.
          </p>
        </div>

        <div className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
          Selesai dibaca: {completedIds.length} / {EDUCATION_MODULES.length} bacaan
        </div>
      </div>

      <div
        className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 rounded-2xl p-1.5"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          border: '1px solid var(--border-hairline)',
        }}
        role="tablist"
        aria-label="Submenu Edukasi"
      >
        {[
          { id: 'materi' as const, label: 'Materi Inti DM', icon: BookOpen },
          { id: 'skrining' as const, label: 'Skrining Risiko', icon: ClipboardCheck },
          { id: 'kuis' as const, label: 'Kuis Edukasi', icon: HelpCircle },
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

      {subTab === 'materi' && (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <aside
            className="lg:col-span-4 space-y-2 lg:sticky lg:top-24"
            aria-label="Daftar materi edukasi"
          >
            {EDUCATION_MODULES.map((mod) => {
              const active = mod.id === activeModule.id;
              const read = completedIds.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModuleId(mod.id)}
                  className="focus-ring w-full flex items-center justify-between gap-3 rounded-2xl p-4 text-left transition-colors min-h-[56px]"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          border: '1px solid var(--accent-primary)',
                          color: 'var(--text-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span className="font-mono-num font-semibold" style={{ color: 'var(--accent-primary)' }}>
                        {mod.code}
                      </span>
                      {read && (
                        <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-primary)' }}>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Sudah dibaca
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm font-semibold truncate">{mod.title}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
                </button>
              );
            })}
          </aside>

          <article className="surface-card rounded-3xl p-6 sm:p-8 lg:col-span-8 space-y-6">
            <header className="border-b pb-5" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  Bagian {activeModule.code} · {activeModule.pillarLabel}
                </span>

                <button
                  type="button"
                  onClick={handleMarkRead}
                  disabled={markingRead || isRead}
                  className="focus-ring inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  style={
                    isRead
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-soft-text)',
                        }
                      : {
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-ink)',
                        }
                  }
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isRead ? 'Sudah Dibaca' : markingRead ? 'Menyimpan...' : 'Tandai Sudah Dibaca'}
                  </span>
                </button>
              </div>

              <h2 className="mt-2 text-xl sm:text-2xl font-bold">{activeModule.title}</h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeModule.subtitle}
              </p>
              {activeModule.limitationNote && (
                <p className="mt-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Batasan: {activeModule.limitationNote}
                </p>
              )}
            </header>

            {activeModule.image && (
              <div
                className="overflow-hidden rounded-2xl border"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <img
                  src={activeModule.image}
                  alt={activeModule.imageAlt || activeModule.title}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <p className="text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {activeModule.intro}
            </p>

            <div className="space-y-6">
              {activeModule.sections.map((sec) => (
                <section key={sec.heading} className="space-y-2.5">
                  <h3 className="text-base sm:text-lg font-bold">{sec.heading}</h3>
                  {sec.body.map((para, i) => (
                    <p
                      key={i}
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {para}
                    </p>
                  ))}
                  {sec.bullets && (
                    <ul
                      className="mt-2 space-y-2 pl-5 list-disc text-sm sm:text-base"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {sec.bullets.map((b) => (
                        <li key={b} className="leading-relaxed">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {activeModule.id === 'senam-kaki-dm' && (
              <SenamKakiPlayer
                sessions={footExerciseSessions}
                onSessionSaved={onFootExerciseSaved}
              />
            )}

            <div className="surface-subtle rounded-2xl p-5 space-y-2">
              <h3 className="text-sm font-bold">Poin Penting untuk Diingat</h3>
              <ul className="space-y-1.5 pl-5 list-disc text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeModule.keyPoints.map((kp) => (
                  <li key={kp}>{kp}</li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-2xl p-5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <h3 className="text-sm font-bold" style={{ color: 'var(--accent-soft-text)' }}>
                Ringkasan Materi
              </h3>
              <p className="mt-1.5 text-sm" style={{ color: 'var(--text-primary)' }}>
                {activeModule.summary}
              </p>
            </div>

            <footer
              className="pt-4 border-t text-xs"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
            >
              <p className="font-semibold">Referensi Sumber &amp; Jurnal:</p>
              <ul className="mt-1 space-y-1 list-disc pl-4">
                {activeModule.references.map((ref) => (
                  <li key={ref}>{ref}</li>
                ))}
              </ul>
            </footer>
          </article>
        </div>
      )}

      {subTab === 'skrining' && (
        <RiskScreeningView
          history={screeningHistory}
          onSaved={onScreeningSaved}
          onGoToSenamKaki={() => {
            setSelectedModuleId('senam-kaki-dm');
            setSubTab('materi');
          }}
        />
      )}

      {subTab === 'kuis' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card rounded-3xl p-6 sm:p-8 lg:col-span-8 space-y-6">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                Pilar 1 · Kuis Edukasi DM &amp; Senam Kaki
              </p>
              <h2 className="mt-1 text-xl font-bold">Uji Pemahaman Pengelolaan Diabetes</h2>
              <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                Jawab seluruh {QUIZ_QUESTIONS.length} pertanyaan berikut untuk melihat skor dan
                penjelasan singkatnya.
              </p>
            </div>

            <form onSubmit={handleQuizSubmit} className="space-y-6">
              {QUIZ_QUESTIONS.map((q, idx) => (
                <fieldset
                  key={q.id}
                  className="surface-subtle rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <legend className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    Soal {idx + 1} · {q.topic}
                  </legend>
                  <p className="text-sm sm:text-base font-bold">{q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const checked = quizAnswers[q.id] === optIdx;
                      const showFeedback = quizResult !== null;
                      const isCorrect = optIdx === q.correctIndex;
                      return (
                        <label
                          key={opt}
                          className="flex items-start gap-2.5 rounded-xl p-3 text-xs sm:text-sm cursor-pointer"
                          style={{
                            backgroundColor: showFeedback
                              ? isCorrect
                                ? 'var(--accent-soft)'
                                : checked
                                  ? 'var(--danger-bg)'
                                  : 'var(--bg-surface)'
                              : checked
                                ? 'var(--accent-soft)'
                                : 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={checked}
                            onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: optIdx })}
                            className="mt-0.5 h-4 w-4 shrink-0"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {quizResult && (
                    <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--text-secondary)' }}>
                      <strong>Penjelasan:</strong> {q.explanation}
                    </p>
                  )}
                </fieldset>
              ))}

              {quizError && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    border: '1px solid var(--danger-border)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {quizError}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={quizSubmitting}
                  className="btn-primary focus-ring min-h-[46px] rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {quizSubmitting ? 'Menilai...' : 'Periksa Skor Kuis'}
                </button>
                {quizResult && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizResult(null);
                    }}
                    className="focus-ring min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    Ulangi Kuis
                  </button>
                )}
              </div>
            </form>
          </section>

          <aside className="lg:col-span-4 space-y-5">
            {quizResult && (
              <div className="surface-card rounded-3xl p-6 space-y-2">
                <div className="flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
                  <Award className="w-5 h-5" aria-hidden="true" />
                  <h3 className="text-base font-bold">Skor Kuis Anda</h3>
                </div>
                <p className="font-mono-num text-3xl font-bold">
                  {quizResult.score} / {quizResult.totalQuestions}
                </p>
                <p className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                  Persentase benar: {quizResult.percentage}%
                </p>
              </div>
            )}

            <div className="surface-card rounded-3xl p-6 space-y-3">
              <h3 className="text-base font-bold">Riwayat Kuis ({quizAttempts.length})</h3>
              {quizAttempts.length === 0 ? (
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                  Belum ada hasil kuis tersimpan.
                </p>
              ) : (
                <ul className="divide-y text-xs" style={{ borderColor: 'var(--border-hairline)' }}>
                  {quizAttempts.slice(0, 6).map((a) => (
                    <li key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono-num font-bold">
                        {a.score}/{a.totalQuestions} ({a.percentage}%)
                      </span>
                      <span className="font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        {new Date(a.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
