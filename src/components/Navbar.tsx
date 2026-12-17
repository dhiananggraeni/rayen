import { Activity, BookOpen, Camera, Home, LogOut, User } from 'lucide-react';
import type { MainTab, ThemeMode } from '../types/diacare';
import { AccessibilityBar } from './AccessibilityBar';

interface NavbarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onIncreaseFont: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: MainTab; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'edukasi', label: 'Edukasi', icon: BookOpen },
  { id: 'pemantauan', label: 'Pemantauan', icon: Activity },
  { id: 'luka-ai', label: 'Luka & AI', icon: Camera },
  { id: 'profil', label: 'Profil', icon: User },
];

export function Navbar({
  activeTab,
  onSelectTab,
  theme,
  onChangeTheme,
  canDecreaseFont,
  canIncreaseFont,
  onDecreaseFont,
  onResetFont,
  onIncreaseFont,
  onLogout,
}: NavbarProps) {
  return (
    <>
      <AccessibilityBar
        theme={theme}
        onChangeTheme={onChangeTheme}
        canDecreaseFont={canDecreaseFont}
        canIncreaseFont={canIncreaseFont}
        onDecreaseFont={onDecreaseFont}
        onResetFont={onResetFont}
        onIncreaseFont={onIncreaseFont}
      />

      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onSelectTab('beranda')}
            className="font-display focus-ring text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            DiaCare AI
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="focus-ring py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors"
                  style={
                    active
                      ? {
                          color: 'var(--accent-primary)',
                          borderColor: 'var(--accent-primary)',
                          fontWeight: 600,
                        }
                      : {
                          color: 'var(--text-secondary)',
                          borderColor: 'transparent',
                        }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
          borderColor: 'var(--border-hairline)',
        }}
        aria-label="Navigasi Bawah Ponsel"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="focus-ring flex flex-col items-center justify-center h-full min-h-[44px] px-1"
                style={{
                  color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="mt-1 text-[11px] font-medium whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
