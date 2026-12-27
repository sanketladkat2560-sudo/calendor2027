import { Bell, CalendarDays, ChevronRight, Flame, Plus } from 'lucide-react';
import { RELIGION_META } from '../i18n/translations';
import {
  formatReadableDate,
  getFestivalText,
  getTodayIn2027,
  parseISODate,
} from '../utils/dateUtils';
import { getTithiInfo, toLocalDigits } from '../utils/panchangUtils';

export default function HomePage({
  festivals,
  events,
  lang,
  t,
  onOpenCalendar,
  onOpenMonth,
  onOpenFestivals,
  onOpenEvents,
  onAddEvent,
  onSelectFestival,
}) {
  const todayIso = getTodayIn2027();
  const { monthIndex, day } = parseISODate(todayIso);
  const tithi = getTithiInfo(todayIso, lang);
  const eraText = monthIndex >= 3 ? t.eraShortAfterApril : t.eraShort;

  // Next 5 festivals from todayIso onward (or first 5 of 2027)
  const upcomingFestivals = festivals
    .filter((f) => f.religion !== 'panchang' && f.date >= todayIso)
    .slice(0, 5);
  const shownFestivals =
    upcomingFestivals.length > 0
      ? upcomingFestivals
      : festivals.filter((f) => f.religion !== 'panchang').slice(0, 5);

  const upcomingEventsCount = events.filter((e) => !e.is_completed).length;

  return (
    <div className="space-y-3.5">
      {/* Hero Traditional Banner Card (Red & Gold Dinadarshika Front Cover) */}
      <section
        className="overflow-hidden shadow-md"
        style={{ border: '2.5px solid var(--app-frame)', backgroundColor: 'var(--app-surface)' }}
      >
        <div className="poster-banner h-[142px] sm:h-[172px] flex flex-col items-center justify-center relative">
          <img
            src="./dinadarshika-banner.jpg"
            alt={t.bannerTitle}
            className="absolute inset-0 w-full h-full object-cover object-[center_40%]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(60,8,8,0.35) 0%, rgba(55,6,6,0.62) 55%, rgba(45,4,4,0.82) 100%)',
            }}
          />
          <div className="relative z-10 text-center px-6">
            <div className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-amber-200 mb-1">
              {t.homePage.welcomeBadge}
            </div>
            <h2
              className="font-deva-banner text-3xl sm:text-5xl leading-none text-white"
              style={{
                textShadow:
                  '0 2px 0 #450A0A, 0 4px 10px rgba(0,0,0,0.85), 0 0 14px rgba(251,191,36,0.55)',
              }}
            >
              {t.bannerTitle}
            </h2>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/95 text-[#4C0D0D] text-xs font-extrabold shadow">
              <span>{t.appYear}</span>
              <span>•</span>
              <span>{eraText}</span>
            </div>
          </div>
        </div>

        {/* Today's Panchang Highlight Strip */}
        <div
          className="p-3.5 sm:p-4 flex items-center justify-between gap-3"
          style={{
            background: 'var(--app-cell-grad)',
            borderTop: '2px solid #F59E0B',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Big Date Tear-off Tile */}
            <div
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm"
              style={{
                background: 'linear-gradient(180deg, #C81E1E 0%, #8F1717 100%)',
                border: '2px solid #F5B841',
                color: '#FFFFFF',
              }}
            >
              <span className="text-[10px] font-bold uppercase opacity-90 leading-none">
                {t.months[monthIndex].slice(0, 3)}
              </span>
              <span className="font-deva-serif text-3xl font-bold leading-tight">
                {toLocalDigits(day, lang)}
              </span>
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--app-accent)' }}>
                {t.homePage.todayPanchang}
              </div>
              <div className="font-deva-serif text-base sm:text-lg font-bold leading-snug truncate">
                {toLocalDigits(formatReadableDate(todayIso, t), lang)}
              </div>
              <div className="text-xs font-semibold truncate" style={{ color: 'var(--app-cell-paksha)' }}>
                {tithi.paksha} • {tithi.tithiName} • {tithi.nakshatra}
              </div>
            </div>
          </div>

          <button
            onClick={onOpenCalendar}
            className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold shrink-0 shadow-sm flex items-center gap-1 transition active:scale-95"
            style={{
              background: 'var(--app-selected-bg)',
              color: 'var(--app-selected-text)',
            }}
          >
            {t.homePage.openCalendar}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4 Quick Action Cards (Clean 2x2 Grid) */}
      <section className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onOpenCalendar}
          className="app-card rounded-xl p-3.5 text-left flex items-center gap-3 transition active:scale-[0.98]"
          style={{ borderLeft: '4px solid #C81E1E' }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-red-100 text-[#C81E1E] dark:bg-red-950/60 dark:text-red-300">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight truncate">{t.nav.calendar}</div>
            <div className="text-[11px] truncate" style={{ color: 'var(--app-muted)' }}>
              {t.homePage.tileCalendarSub}
            </div>
          </div>
        </button>

        <button
          onClick={onOpenFestivals}
          className="app-card rounded-xl p-3.5 text-left flex items-center gap-3 transition active:scale-[0.98]"
          style={{ borderLeft: '4px solid #D96B00' }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-orange-100 text-[#D96B00] dark:bg-orange-950/60 dark:text-orange-300">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight truncate">{t.nav.festivals}</div>
            <div className="text-[11px] truncate" style={{ color: 'var(--app-muted)' }}>
              {toLocalDigits(festivals.length, lang)} {t.festivalsPage.countLabel}
            </div>
          </div>
        </button>

        <button
          onClick={onOpenEvents}
          className="app-card rounded-xl p-3.5 text-left flex items-center gap-3 transition active:scale-[0.98]"
          style={{ borderLeft: '4px solid #4338CA' }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-indigo-100 text-[#4338CA] dark:bg-indigo-950/60 dark:text-indigo-300">
            <Bell className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight truncate">{t.nav.events}</div>
            <div className="text-[11px] truncate" style={{ color: 'var(--app-muted)' }}>
              {toLocalDigits(upcomingEventsCount, lang)} {t.eventsPage.tabs.upcoming}
            </div>
          </div>
        </button>

        <button
          onClick={() => onAddEvent(todayIso)}
          className="app-card rounded-xl p-3.5 text-left flex items-center gap-3 transition active:scale-[0.98]"
          style={{ borderLeft: '4px solid #119822' }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-100 text-[#119822] dark:bg-emerald-950/60 dark:text-emerald-300">
            <Plus className="w-5 h-5" strokeWidth={2.6} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight truncate">{t.eventsPage.newEvent.replace(/^\+\s*/, '')}</div>
            <div className="text-[11px] truncate" style={{ color: 'var(--app-muted)' }}>
              {t.homePage.tileAddSub}
            </div>
          </div>
        </button>
      </section>

      {/* 12-Month Quick Jump Grid (Classic Wall Calendar Index) */}
      <section
        className="p-3.5 space-y-2.5 shadow-sm"
        style={{
          backgroundColor: 'var(--app-surface)',
          border: '2px solid var(--app-frame)',
        }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider" style={{ color: 'var(--app-accent)' }}>
            {t.homePage.monthsHeading}
          </h3>
          <span className="text-xs font-bold" style={{ color: 'var(--app-muted)' }}>
            {t.appYear}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
          {t.months.map((mName, idx) => {
            const isCurrent = idx === monthIndex;
            return (
              <button
                key={mName}
                onClick={() => onOpenMonth(idx)}
                className="py-2 px-2 rounded-md text-center transition active:scale-95"
                style={{
                  background: isCurrent
                    ? 'linear-gradient(180deg, #C81E1E 0%, #991B1B 100%)'
                    : 'var(--app-cell-grad)',
                  color: isCurrent ? '#FFFFFF' : 'var(--app-text)',
                  border: isCurrent
                    ? '1.5px solid #F5B841'
                    : '1px solid var(--app-border)',
                }}
              >
                <div className="text-[10px] font-bold opacity-80 leading-none">
                  {toLocalDigits(idx + 1, lang)}
                </div>
                <div className="text-xs sm:text-[13px] font-extrabold mt-0.5 truncate">
                  {mName}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Upcoming Major Festivals */}
      <section
        className="p-3.5 space-y-2.5 shadow-sm"
        style={{
          backgroundColor: 'var(--app-surface)',
          border: '2px solid var(--app-frame)',
        }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider" style={{ color: 'var(--app-accent)' }}>
            {t.homePage.upcomingHeading}
          </h3>
          <button
            onClick={onOpenFestivals}
            className="text-xs font-bold flex items-center gap-0.5"
            style={{ color: 'var(--app-accent)' }}
          >
            {t.homePage.viewAll}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {shownFestivals.map((fest) => {
            const meta = RELIGION_META[fest.religion] || RELIGION_META.hindu;
            const { monthIndex: fMonth, day: fDay } = parseISODate(fest.date);
            const { title } = getFestivalText(fest, lang);
            return (
              <button
                key={fest.id}
                onClick={() => onSelectFestival(fest)}
                className="w-full text-left p-2.5 rounded-lg flex items-center gap-3 transition active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--app-bg)',
                  border: '1px solid var(--app-border)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0 font-bold"
                  style={{ background: meta.softBg, color: meta.color }}
                >
                  <span className="text-[10px] leading-none uppercase">
                    {t.months[fMonth].slice(0, 3)}
                  </span>
                  <span className="font-deva-serif text-lg leading-tight">
                    {toLocalDigits(fDay, lang)}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold leading-snug truncate">{title}</div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px]" style={{ color: 'var(--app-muted)' }}>
                    <span className="font-bold" style={{ color: meta.color }}>
                      {t.religions[fest.religion]}
                    </span>
                    <span>•</span>
                    <span className="truncate">{t.holidayTypes[fest.holiday_type]}</span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 shrink-0 opacity-50" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
