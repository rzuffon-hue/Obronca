import { Language } from '../game/types';

interface LoadingScreenProps {
  loaded: number;
  total: number;
  fadingOut: boolean;
  language: Language;
}

export function LoadingScreen({
  loaded,
  total,
  fadingOut,
  language,
}: LoadingScreenProps) {
  const isPl = language === 'pl';
  const safeTotal = Math.max(1, total);
  const pct = Math.min(100, Math.round((loaded / safeTotal) * 100));

  const statusLabel =
    pct >= 100
      ? isPl
        ? 'Rafa gotowa! Wpływamy do Bastionu…'
        : 'Reef ready! Entering Coral Bastion…'
      : pct >= 65
      ? isPl
        ? 'Ładowanie budynków Bazy i sojuszników 3D…'
        : 'Loading Base structures & 3D allies…'
      : pct >= 30
      ? isPl
        ? 'Przygotowywanie koralowych głębin…'
        : 'Preparing coral depths…'
      : isPl
      ? 'Ładowanie grafik aplikacji…'
      : 'Loading application artwork…';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isPl ? 'Ładowanie gry Coral Bastion' : 'Loading Coral Bastion'}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#043b62] via-[#062847] to-[#021426] px-6 text-white transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Sunlit volumetric ocean rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(125,211,252,0.42), transparent 70%), radial-gradient(circle at 20% 85%, rgba(45,212,191,0.18), transparent 45%), radial-gradient(circle at 82% 80%, rgba(251,191,36,0.14), transparent 42%)',
        }}
      />

      {/* Gentle rising pearl bubbles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[14%] bottom-8 h-3 w-3 rounded-full bg-cyan-200/35 animate-bounce" />
        <span
          className="absolute left-[28%] bottom-20 h-2 w-2 rounded-full bg-white/40 animate-pulse"
          style={{ animationDelay: '300ms' }}
        />
        <span
          className="absolute right-[22%] bottom-12 h-4 w-4 rounded-full bg-sky-200/25 animate-bounce"
          style={{ animationDelay: '550ms' }}
        />
        <span
          className="absolute right-[12%] bottom-28 h-2.5 w-2.5 rounded-full bg-amber-200/35 animate-pulse"
          style={{ animationDelay: '150ms' }}
        />
      </div>

      {/* Central Sunlit Pearl Crest & Progress Panel */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-cyan-200/45 bg-gradient-to-br from-cyan-300/25 via-sky-500/25 to-indigo-900/40 shadow-[0_0_50px_rgba(56,189,248,0.38)] backdrop-blur-md">
          <div className="absolute inset-2 rounded-full border border-amber-200/45 animate-spin [animation-duration:7s]" />
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12 drop-shadow-[0_4px_12px_rgba(251,191,36,0.45)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cbPearlGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
            <path
              d="M32 8 C44 14 54 24 54 36 C54 46 44 54 32 54 C20 54 10 46 10 36 C10 24 20 14 32 8 Z"
              fill="url(#cbPearlGrad)"
              opacity="0.92"
            />
            <circle cx="32" cy="34" r="9" fill="#fffbeb" />
            <circle cx="29" cy="31" r="3" fill="#ffffff" />
          </svg>
        </div>

        <h1
          className="comic-title-ink font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-amber-100"
          style={{ textWrap: 'balance' }}
        >
          Coral Bastion
        </h1>
        <p className="mt-2 text-sm font-semibold text-sky-100/90">
          {statusLabel}
        </p>

        {/* Smooth Pearl Progress Bar */}
        <div className="mt-6 w-full">
          <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/25 bg-slate-950/55 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-300 transition-[width] duration-200 ease-out"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-sky-200/90 font-mono-tabular">
            <span>
              {isPl ? `Grafiki: ${loaded}/${safeTotal}` : `Assets: ${loaded}/${safeTotal}`}
            </span>
            <span className="text-amber-200">{pct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
