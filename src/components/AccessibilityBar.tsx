import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types/diacare';

interface AccessibilityBarProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  onDecreaseFont: () => void;
  onResetFont: () => void;
  onIncreaseFont: () => void;
}

const THEMES: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'soft-green', label: 'Soft Green' },
  { id: 'soft-blue', label: 'Soft Blue' },
];

export function AccessibilityBar({
  theme,
  onChangeTheme,
  canDecreaseFont,
  canIncreaseFont,
  onDecreaseFont,
  onResetFont,
  onIncreaseFont,
}: AccessibilityBarProps) {
  return (
    <div
      className="w-full border-b px-4 py-2"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-hairline)',
      }}
      aria-label="Pengaturan ukuran tulisan dan tema tampilan"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
            Ukuran Teks:
          </span>
          <button
            type="button"
            onClick={onDecreaseFont}
            disabled={!canDecreaseFont}
            aria-label="Perkecil ukuran tulisan"
            className="focus-ring min-h-[36px] min-w-[40px] rounded-lg px-2.5 py-1 font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            A−
          </button>
          <button
            type="button"
            onClick={onResetFont}
            aria-label="Kembalikan ukuran tulisan normal"
            className="focus-ring min-h-[36px] rounded-lg px-2.5 py-1 font-medium whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            Normal
          </button>
          <button
            type="button"
            onClick={onIncreaseFont}
            disabled={!canIncreaseFont}
            aria-label="Perbesar ukuran tulisan"
            className="focus-ring min-h-[36px] min-w-[40px] rounded-lg px-2.5 py-1 font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            A+
          </button>
        </div>

        <div
          className="flex items-center gap-1 overflow-x-auto"
          role="group"
          aria-label="Pilihan tema warna"
        >
          <span
            className="hidden sm:inline-flex items-center gap-1 font-medium mr-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            Tema:
          </span>
          {THEMES.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTheme(item.id)}
                aria-pressed={active}
                className="focus-ring min-h-[36px] rounded-lg px-2.5 py-1 font-medium whitespace-nowrap shrink-0"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-ink)',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
