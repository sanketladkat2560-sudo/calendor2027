import { ArrowLeft, ChevronLeft, ChevronRight, Moon, Search, Sun } from 'lucide-react';

export default function Header({
  activeTab,
  monthIndex,
  lang,
  theme,
  t,
  onPrevMonth,
  onNextMonth,
  onToday,
  onChangeLang,
  onToggleTheme,
  onOpenSearch,
  onGoHome,
}) {
  const langOrder = ['en', 'hi', 'mr'];
  const langLabels = { en: 'EN', hi: 'हिं', mr: 'मर' };

  return (
    <header className="sticky top-0 z-30 shadow-sm">
      {/* Row 1: Flat Classic Android Red App Bar */}
      <div className="app-header-gradient px-2.5 sm:px-4 py-2">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {activeTab !== 'home' && (
              <button
                onClick={onGoHome}
                aria-label="Home"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center hover:bg-white/15 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.2} />
              </button>
            )}
            <h1 className="text-[13.5px] sm:text-lg font-bold tracking-tight sm:tracking-normal truncate">
              {t.appTitle} {t.appYear}
            </h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {activeTab === 'calendar' && (
              <button
                onClick={onToday}
                className="px-2 py-1 rounded text-[11px] sm:text-xs font-bold hover:bg-white/20 transition border border-white/30"
              >
                {t.todayBtn}
              </button>
            )}

            <button
              onClick={onOpenSearch}
              aria-label="Search"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center hover:bg-white/15"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="inline-flex rounded overflow-hidden border border-white/40 text-[10.5px] sm:text-[11px] font-bold">
              {langOrder.map((code) => (
                <button
                  key={code}
                  onClick={() => onChangeLang(code)}
                  className={`px-1.5 sm:px-2 py-1 transition ${
                    lang === code
                      ? 'bg-white text-[#C81E1E]'
                      : 'bg-transparent text-white hover:bg-white/15'
                  }`}
                >
                  {langLabels[code]}
                </button>
              ))}
            </div>

            <button
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center hover:bg-white/15"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FDE047]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Flat Blue Month Bar with Crisp Light-Gray Circular Arrows */}
      {activeTab === 'calendar' && (
        <div
          className="px-3 sm:px-4 py-1.5 border-t border-white/25"
          style={{ backgroundColor: 'var(--app-header-dark)', color: '#FFFFFF' }}
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <button
              onClick={onPrevMonth}
              disabled={monthIndex === 0}
              aria-label="Previous month"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition active:scale-95 disabled:opacity-35"
              style={{ backgroundColor: '#FDECEC', color: '#A61B1B' }}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.8} />
            </button>

            <div className="text-center font-bold text-base sm:text-lg tracking-wide">
              {t.months[monthIndex]} {t.appYear}
            </div>

            <button
              onClick={onNextMonth}
              disabled={monthIndex === 11}
              aria-label="Next month"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition active:scale-95 disabled:opacity-35"
              style={{ backgroundColor: '#FDECEC', color: '#A61B1B' }}
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.8} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
