import { useCallback, useEffect, useState } from 'react';
import { BerandaView } from './components/BerandaView';
import { ConsentModal } from './components/ConsentModal';
import { EdukasiView } from './components/EdukasiView';
import { LandingView } from './components/LandingView';
import { LukaAiView } from './components/LukaAiView';
import { Navbar } from './components/Navbar';
import { PemantauanView } from './components/PemantauanView';
import { ProfilView } from './components/ProfilView';
import { EDUCATION_MODULES } from './data/educationContent';
import type {
  EdukasiSubTab,
  FootExerciseSession,
  GlucoseLog,
  LukaSubTab,
  MainTab,
  PemantauanSubTab,
  QuizAttempt,
  RiskScreeningResult,
  ThemeMode,
  UserProfile,
} from './types/diacare';

const FONT_LEVELS = [14, 16, 18, 20];
const THEME_STORAGE_KEY = 'diacare_theme_mode';
const FONT_STORAGE_KEY = 'diacare_font_level';
const ENTERED_STORAGE_KEY = 'diacare_session_entered';

function useAccessibilityPreferences() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'soft-green' || saved === 'soft-blue') {
        return saved;
      }
    } catch {
      // ignore storage failures
    }
    return 'soft-green';
  });

  const [fontLevel, setFontLevel] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_STORAGE_KEY));
      if (Number.isInteger(saved) && saved >= 0 && saved < FONT_LEVELS.length) {
        return saved;
      }
    } catch {
      // ignore storage failures
    }
    return 1;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const px = FONT_LEVELS[fontLevel] ?? 16;
    document.documentElement.style.setProperty('--app-font-size', `${px}px`);
    try {
      localStorage.setItem(FONT_STORAGE_KEY, String(fontLevel));
    } catch {
      // ignore
    }
  }, [fontLevel]);

  return {
    theme,
    setTheme,
    fontPx: FONT_LEVELS[fontLevel] ?? 16,
    canDecreaseFont: fontLevel > 0,
    canIncreaseFont: fontLevel < FONT_LEVELS.length - 1,
    decreaseFont: () => setFontLevel((prev) => Math.max(0, prev - 1)),
    resetFont: () => setFontLevel(1),
    increaseFont: () => setFontLevel((prev) => Math.min(FONT_LEVELS.length - 1, prev + 1)),
  };
}

export default function App() {
  const prefs = useAccessibilityPreferences();

  const [entered, setEntered] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return true;
      return localStorage.getItem(ENTERED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [activeTab, setActiveTab] = useState<MainTab>('beranda');
  const [edukasiSubTab, setEdukasiSubTab] = useState<EdukasiSubTab>('materi');
  const [edukasiModuleId, setEdukasiModuleId] = useState<string>(EDUCATION_MODULES[0].id);
  const [pemantauanSubTab, setPemantauanSubTab] = useState<PemantauanSubTab>('glucose');
  const [lukaSubTab, setLukaSubTab] = useState<LukaSubTab>('foot');

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>([]);
  const [footSessions, setFootSessions] = useState<FootExerciseSession[]>([]);
  const [screenings, setScreenings] = useState<RiskScreeningResult[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [glucoseLogs, setGlucoseLogs] = useState<GlucoseLog[]>([]);

  const loadAllData = useCallback(() => {
    fetch('/api/education/progress')
      .then((r) => r.json())
      .then((d) => {
        setCompletedModuleIds((d.completedModules ?? []).map((m: { moduleId: string }) => m.moduleId));
        setFootSessions(d.footExerciseSessions ?? []);
      })
      .catch(() => {});

    fetch('/api/screening')
      .then((r) => r.json())
      .then((d) => setScreenings(d.screenings ?? []))
      .catch(() => {});

    fetch('/api/quiz')
      .then((r) => r.json())
      .then((d) => setQuizAttempts(d.attempts ?? []))
      .catch(() => {});

    fetch('/api/glucose')
      .then((r) => r.json())
      .then((d) => setGlucoseLogs(d.logs ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
      })
      .catch(() => {})
      .finally(() => setLoadingUser(false));
  }, []);

  useEffect(() => {
    if (entered && user) {
      loadAllData();
    }
  }, [entered, user, loadAllData]);

  const handleStartApp = async (patientName: string) => {
    const res = await fetch('/api/me/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: patientName }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan profil.');
    setUser(data.user);
    setEntered(true);
    try {
      localStorage.setItem(ENTERED_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleSaveConsent = async (consentGiven: boolean, consentWoundPhotoAdmin: boolean) => {
    const res = await fetch('/api/me/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consentGiven, consentWoundPhotoAdmin }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan persetujuan.');
    setUser(data.user);
  };

  const handleLogout = () => {
    setEntered(false);
    setActiveTab('beranda');
    try {
      localStorage.removeItem(ENTERED_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleNavigate = (tab: MainTab, subTab?: string) => {
    if (tab === 'edukasi' && subTab) {
      if (subTab.startsWith('materi:')) {
        setEdukasiSubTab('materi');
        setEdukasiModuleId(subTab.slice('materi:'.length));
      } else {
        setEdukasiSubTab(subTab as EdukasiSubTab);
      }
    } else if (tab === 'pemantauan' && subTab) {
      setPemantauanSubTab(subTab as PemantauanSubTab);
    } else if (tab === 'luka-ai' && subTab) {
      setLukaSubTab(subTab as LukaSubTab);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Menyiapkan DiaCare AI...
        </p>
      </div>
    );
  }

  if (!entered || !user) {
    return (
      <LandingView
        initialName={user?.name ?? ''}
        onStartApp={handleStartApp}
        theme={prefs.theme}
        onChangeTheme={prefs.setTheme}
        canDecreaseFont={prefs.canDecreaseFont}
        canIncreaseFont={prefs.canIncreaseFont}
        onDecreaseFont={prefs.decreaseFont}
        onResetFont={prefs.resetFont}
        onIncreaseFont={prefs.increaseFont}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-10">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        theme={prefs.theme}
        onChangeTheme={prefs.setTheme}
        canDecreaseFont={prefs.canDecreaseFont}
        canIncreaseFont={prefs.canIncreaseFont}
        onDecreaseFont={prefs.decreaseFont}
        onResetFont={prefs.resetFont}
        onIncreaseFont={prefs.increaseFont}
        onLogout={handleLogout}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'beranda' && (
          <BerandaView
            user={user}
            completedModuleCount={completedModuleIds.length}
            totalModules={EDUCATION_MODULES.length}
            latestGlucose={glucoseLogs[0] ?? null}
            latestScreening={screenings[0] ?? null}
            footExerciseCount={footSessions.length}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'edukasi' && (
          <EdukasiView
            initialSubTab={edukasiSubTab}
            initialModuleId={edukasiModuleId}
            completedIds={completedModuleIds}
            onModuleMarkedRead={(moduleId) =>
              setCompletedModuleIds((prev) =>
                prev.includes(moduleId) ? prev : [...prev, moduleId],
              )
            }
            footExerciseSessions={footSessions}
            onFootExerciseSaved={(session) =>
              setFootSessions((prev) => [session, ...prev])
            }
            screeningHistory={screenings}
            onScreeningSaved={(result) => setScreenings((prev) => [result, ...prev])}
            quizAttempts={quizAttempts}
            onQuizSubmitted={(attempt) => setQuizAttempts((prev) => [attempt, ...prev])}
          />
        )}

        {activeTab === 'pemantauan' && (
          <PemantauanView
            initialSubTab={pemantauanSubTab}
            glucoseLogs={glucoseLogs}
            onGlucoseChanged={loadAllData}
          />
        )}

        {activeTab === 'luka-ai' && (
          <LukaAiView
            initialSubTab={lukaSubTab}
            onGoToSenamKaki={() => handleNavigate('edukasi', 'materi:senam-kaki-dm')}
          />
        )}

        {activeTab === 'profil' && (
          <ProfilView
            user={user}
            onUserUpdated={setUser}
            onLogout={handleLogout}
            theme={prefs.theme}
            onChangeTheme={prefs.setTheme}
            fontPx={prefs.fontPx}
            onDecreaseFont={prefs.decreaseFont}
            onResetFont={prefs.resetFont}
            onIncreaseFont={prefs.increaseFont}
          />
        )}
      </main>

      <footer
        className="mx-auto w-full max-w-6xl border-t px-4 py-5 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
      >
        <span>DiaCare AI · Panduan Kesehatan Diabetes &amp; Perawatan Luka</span>
        <span>Untuk informasi kesehatan, bukan pengganti pemeriksaan dokter atau ahli gizi</span>
      </footer>

      <ConsentModal user={user} onSaveConsent={handleSaveConsent} />
    </div>
  );
}
