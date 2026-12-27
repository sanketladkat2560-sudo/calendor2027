import { CATEGORY_META, RELIGION_META } from '../i18n/translations';
import { getFestivalText } from '../utils/dateUtils';
import {
  getDinadarshikaMatrix,
  getTithiInfo,
  toLocalDigits,
} from '../utils/panchangUtils';

// Exact 7 vertical weekday strip colors from original printed Marathi Dinadarshika
const WEEKDAY_COLORS = [
  '#DF2E2E', // रवि / SUN
  '#0693C9', // सोम / MON
  '#F29100', // मंगळ / TUE
  '#A838A3', // बुध / WED
  '#099E2C', // गुरु / THU
  '#D4B300', // शुक्र / FRI
  '#DF3D8A', // शनि / SAT
];

// Authentic 8-point scalloped red seal SVG badge for the lunar tithi number
function TithiSeal({ label }) {
  return (
    <div className="relative w-[17px] h-[17px] sm:w-[20px] sm:h-[20px] flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M12 1 L14.8 3.6 L18.6 3.1 L19.6 6.8 L22.9 8.7 L21.7 12 L22.9 15.3 L19.6 17.2 L18.6 20.9 L14.8 20.4 L12 23 L9.2 20.4 L5.4 20.9 L4.4 17.2 L1.1 15.3 L2.3 12 L1.1 8.7 L4.4 6.8 L5.4 3.1 L9.2 3.6 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="0.9"
        />
      </svg>
      <span className="relative z-10 text-[7.5px] sm:text-[9px] font-bold text-white leading-none">
        {label}
      </span>
    </div>
  );
}

// Tiny crisp monochrome sun icon for Surya Rashi line (no cartoon emoji!)
function MiniSun() {
  return (
    <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0 text-amber-500" fill="currentColor" aria-hidden="true">
      <circle cx="6" cy="6" r="2.6" />
      <path d="M6 .6v1.8M6 9.6v1.8M.6 6h1.8M9.6 6h1.8M2.2 2.2l1.3 1.3M8.5 8.5l1.3 1.3M9.8 2.2L8.5 3.5M3.5 8.5L2.2 9.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export default function CalendarGrid({
  year = 2027,
  monthIndex,
  selectedDate,
  festivalsByDate,
  eventsByDate,
  enabledReligions,
  lang,
  t,
  onSelectDate,
}) {
  const { rows, numCols } = getDinadarshikaMatrix(year, monthIndex);
  const monthNum = toLocalDigits(monthIndex + 1, lang);
  const eraText = monthIndex >= 3 ? t.eraShortAfterApril : t.eraShort;

  return (
    <div className="dinadarshika-frame space-y-1.5">
      {/* Authentic Printed Graphic Banner (real generated artwork, zero AI emojis) */}
      <div className="poster-banner h-[98px] sm:h-[134px] flex items-center justify-center rounded-sm">
        <img
          src="./dinadarshika-banner.jpg"
          alt={t.bannerTitle}
          className="absolute inset-0 w-full h-full object-cover object-[center_38%]"
        />
        {/* Subtle dark center vignette for razor-sharp serif headline legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(60,8,8,0.25) 0%, rgba(55,6,6,0.52) 50%, rgba(60,8,8,0.2) 100%)',
          }}
        />
        <div className="relative z-10 text-center px-6">
          <h2
            className="font-deva-banner text-[28px] sm:text-[44px] leading-none tracking-wide text-white"
            style={{
              textShadow:
                '0 2px 0 #450A0A, 0 3px 6px rgba(0,0,0,0.85), 0 0 12px rgba(251,191,36,0.55)',
            }}
          >
            {t.bannerTitle}
          </h2>
          <div
            className="text-[11px] sm:text-xs font-bold tracking-wider text-amber-100 mt-1"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
          >
            {t.hinduMonths[monthIndex]}
          </div>
        </div>
      </div>

      {/* Signature 4-Box Double-Bordered Ribbon Bar: [1] [जानेवारी] [२०२७] [शके १९४८] */}
      <div className="flex items-stretch gap-1 text-xs sm:text-sm">
        {/* Magenta Month Number */}
        <div className="ribbon-pill shrink-0 min-w-[36px] sm:min-w-[42px]" style={{ background: '#EC4899' }}>
          <div className="ribbon-pill-inner font-deva-serif text-base sm:text-lg leading-none px-2">
            {monthNum}
          </div>
        </div>

        {/* Orange Month Name */}
        <div className="ribbon-pill shrink-0" style={{ background: '#EA580C' }}>
          <div className="ribbon-pill-inner font-deva-serif text-sm sm:text-lg leading-none whitespace-nowrap px-3 sm:px-5">
            {t.months[monthIndex]}
          </div>
        </div>

        {/* Red Year */}
        <div className="ribbon-pill shrink-0" style={{ background: '#DC2626' }}>
          <div className="ribbon-pill-inner font-deva-serif text-sm sm:text-lg leading-none whitespace-nowrap px-2.5 sm:px-4">
            {t.appYear}
          </div>
        </div>

        {/* Forest Green Era / Samvat / Shaka */}
        <div className="ribbon-pill flex-1 min-w-0" style={{ background: '#118B1A' }}>
          <div className="ribbon-pill-inner text-[11px] sm:text-sm leading-none truncate">
            {eraText}
          </div>
        </div>
      </div>

      {/* Authentic Tight Printed 7-Row Dinadarshika Matrix (Blue hairline borders) */}
      <div className="overflow-x-auto no-scrollbar">
        <div
          className="min-w-[348px]"
          style={{ border: '1.5px solid var(--app-grid-line)' }}
        >
          {rows.map((weekCells, weekdayIdx) => {
            const wColor = WEEKDAY_COLORS[weekdayIdx];
            const isSunday = weekdayIdx === 0;

            return (
              <div
                key={weekdayIdx}
                className="grid"
                style={{
                  gridTemplateColumns: `46px repeat(${numCols}, minmax(0, 1fr))`,
                }}
              >
                {/* Left Vertical Color Strip Weekday Cell */}
                <div
                  className="flex flex-col justify-between select-none"
                  style={{
                    backgroundColor: wColor,
                    borderRight: '1.5px solid var(--app-grid-line)',
                    borderBottom: weekdayIdx < 6 ? '1px solid var(--app-grid-line)' : 'none',
                  }}
                >
                  <div className="flex-1 flex items-center justify-center px-0.5 py-1 text-white font-deva-serif text-[13px] sm:text-[17px] font-bold leading-none">
                    {t.weekdaysShort[weekdayIdx]}
                  </div>
                  <div
                    className="bg-white text-center text-[9.5px] sm:text-[11px] font-extrabold py-[2px] tracking-tight leading-none"
                    style={{ color: wColor }}
                  >
                    {t.weekdaysEng[weekdayIdx]}
                  </div>
                </div>

                {/* Week Column Cells */}
                {weekCells.map((cell, colIdx) => {
                  const cellBorderRight =
                    colIdx < numCols - 1 ? '1px solid var(--app-grid-line)' : 'none';
                  const cellBorderBottom =
                    weekdayIdx < 6 ? '1px solid var(--app-grid-line)' : 'none';

                  if (!cell) {
                    return (
                      <div
                        key={`empty-${weekdayIdx}-${colIdx}`}
                        className="min-h-[82px] sm:min-h-[104px]"
                        style={{
                          background: 'var(--app-cell-empty)',
                          borderRight: cellBorderRight,
                          borderBottom: cellBorderBottom,
                        }}
                      />
                    );
                  }

                  const rawFestivals = festivalsByDate[cell.iso] || [];
                  const visibleFestivals = rawFestivals.filter(
                    (f) => enabledReligions[f.religion] !== false
                  );
                  const dayEvents = eventsByDate[cell.iso] || [];
                  const tithi = getTithiInfo(cell.iso, lang);

                  const isSelected = cell.iso === selectedDate;
                  const hasGazetted = visibleFestivals.some(
                    (f) => f.holiday_type === 'gazetted'
                  );
                  const amavasya =
                    tithi.isAmavasya ||
                    visibleFestivals.some((f) => f.icon === '🌑');
                  const purnima =
                    tithi.isPurnima ||
                    visibleFestivals.some((f) => f.icon === '🌕');

                  let cellBg = 'var(--app-cell-grad)';
                  if (hasGazetted) cellBg = 'var(--app-cell-holiday)';
                  else if (purnima) cellBg = 'var(--app-cell-purnima)';
                  else if (amavasya) cellBg = 'var(--app-cell-amavasya)';

                  const nonMoonFests = visibleFestivals.filter(
                    (f) => f.religion !== 'panchang'
                  );
                  const primaryFest = nonMoonFests[0] || visibleFestivals[0];
                  const primaryMeta = primaryFest
                    ? RELIGION_META[primaryFest.religion] || RELIGION_META.hindu
                    : null;

                  const dateNumColor =
                    isSunday || hasGazetted
                      ? 'var(--app-sunday)'
                      : 'var(--app-text)';

                  return (
                    <button
                      key={cell.iso}
                      onClick={() => onSelectDate(cell.iso)}
                      className="min-h-[82px] sm:min-h-[104px] p-[3px] sm:p-1.5 flex flex-col justify-between text-left relative focus:outline-none overflow-hidden transition-colors"
                      style={{
                        background: cellBg,
                        borderRight: cellBorderRight,
                        borderBottom: cellBorderBottom,
                        boxShadow: isSelected
                          ? 'inset 0 0 0 2.5px #D97706'
                          : 'none',
                      }}
                    >
                      {/* Top: Paksha name + 8-point scalloped red seal */}
                      <div className="w-full flex items-start justify-between gap-[1px] leading-none">
                        <span
                          className="text-[7px] sm:text-[9.5px] font-bold tracking-tight truncate"
                          style={{ color: 'var(--app-cell-paksha)' }}
                        >
                          {tithi.paksha}
                        </span>
                        <TithiSeal label={toLocalDigits(tithi.lunarDay, lang)} />
                      </div>

                      {/* Line 2: Tithi name */}
                      <div
                        className="text-[7px] sm:text-[9px] font-semibold leading-tight truncate mt-[1px]"
                        style={{ color: 'var(--app-cell-tithi)' }}
                      >
                        {tithi.tithiName}
                      </div>

                      {/* Center: Heavy classic printed Serif Date Numeral */}
                      <div className="w-full flex items-center justify-between gap-0.5 my-auto py-[2px]">
                        <span
                          className="font-deva-serif text-[22px] sm:text-[30px] font-bold leading-none pl-0.5"
                          style={{ color: dateNumColor }}
                        >
                          {toLocalDigits(cell.day, lang)}
                        </span>

                        {purnima && (
                          <span
                            className="w-3 h-3 sm:w-4 sm:h-4 rounded-full inline-block shrink-0"
                            style={{
                              background:
                                'radial-gradient(circle at 35% 35%, #FEF08A, #EAB308)',
                              border: '1px solid #B45309',
                            }}
                            title="Purnima"
                          />
                        )}
                        {amavasya && (
                          <span
                            className="w-3 h-3 sm:w-4 sm:h-4 rounded-full inline-block shrink-0"
                            style={{
                              background:
                                'radial-gradient(circle at 35% 35%, #52525B, #111827)',
                              border: '1px solid #374151',
                            }}
                            title="Amavasya"
                          />
                        )}
                      </div>

                      {/* Bottom Printed Panchang / Festival / Event Micro-lines */}
                      <div className="w-full space-y-[1px] leading-tight">
                        {primaryFest ? (
                          <div
                            className="text-[7px] sm:text-[9.5px] font-bold truncate"
                            style={{
                              color: hasGazetted
                                ? 'var(--app-sunday)'
                                : primaryMeta?.color || 'var(--app-cell-micro)',
                            }}
                          >
                            {getFestivalText(primaryFest, lang).title}
                          </div>
                        ) : (
                          <div
                            className="flex items-center justify-center gap-0.5 text-[6.5px] sm:text-[8.5px] font-semibold truncate"
                            style={{ color: 'var(--app-cell-tithi)' }}
                          >
                            <MiniSun />
                            <span className="truncate">{tithi.nakshatra}</span>
                          </div>
                        )}

                        {dayEvents.length > 0 ? (
                          <div
                            className="text-[6.5px] sm:text-[8.5px] font-bold truncate border-l-2 pl-1"
                            style={{
                              borderColor:
                                CATEGORY_META[dayEvents[0].category]?.color || '#4338CA',
                              color:
                                CATEGORY_META[dayEvents[0].category]?.color || '#4338CA',
                            }}
                          >
                            {dayEvents[0].title}
                          </div>
                        ) : (
                          <div
                            className="text-center text-[6.5px] sm:text-[8px] font-semibold truncate"
                            style={{ color: 'var(--app-cell-micro)' }}
                          >
                            {tithi.suryaRashi}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Simple flat print-style key strip */}
      <div
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-2 py-1 text-[10.5px] font-semibold"
        style={{
          backgroundColor: 'var(--app-surface-2)',
          color: 'var(--app-muted)',
          border: '1px solid var(--app-border)',
        }}
      >
        <span className="inline-flex items-center gap-1">
          <TithiSeal label={toLocalDigits(1, lang)} />
          {lang === 'en' ? 'Tithi' : 'तिथी'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 inline-block bg-red-200 border border-red-400" />
          {t.legend.national}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full inline-block bg-amber-400 border border-amber-700" />
          {lang === 'mr' ? 'पौर्णिमा' : lang === 'hi' ? 'पूर्णिमा' : 'Purnima'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full inline-block bg-zinc-900" />
          {lang === 'mr' ? 'अमावस्या' : lang === 'hi' ? 'अमावस्या' : 'Amavasya'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 inline-block" style={{ background: CATEGORY_META.business.color }} />
          {t.legend.business}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 inline-block" style={{ background: CATEGORY_META.personal.color }} />
          {t.legend.personal}
        </span>
      </div>
    </div>
  );
}
