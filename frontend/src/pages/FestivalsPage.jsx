import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { RELIGION_META } from '../i18n/translations';
import { formatReadableDate, getFestivalText, parseISODate } from '../utils/dateUtils';

const FILTER_KEYS = [
  'all',
  'hindu',
  'muslim',
  'christian',
  'sikh',
  'jain',
  'buddhist',
  'national',
  'panchang',
];

export default function FestivalsPage({
  festivals,
  lang,
  t,
  onSelectFestival,
}) {
  const [religion, setReligion] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return festivals.filter((f) => {
      if (religion !== 'all' && f.religion !== religion) return false;
      if (!q) return true;
      return (
        f.title_en.toLowerCase().includes(q) ||
        f.title_hi.toLowerCase().includes(q) ||
        f.title_mr.toLowerCase().includes(q) ||
        f.desc_en.toLowerCase().includes(q)
      );
    });
  }, [festivals, religion, query]);

  const grouped = useMemo(() => {
    const map = {};
    for (const f of filtered) {
      const { monthIndex } = parseISODate(f.date);
      if (!map[monthIndex]) map[monthIndex] = [];
      map[monthIndex].push(f);
    }
    return Object.entries(map).sort(([a], [b]) => Number(a) - Number(b));
  }, [filtered]);

  return (
    <div className="space-y-4">
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">{t.festivalsPage.title}</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
              {t.festivalsPage.subtitle}
            </p>
          </div>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full shrink-0"
            style={{ background: 'var(--app-surface-2)', color: 'var(--app-accent)' }}
          >
            {filtered.length} {t.festivalsPage.countLabel}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--app-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.festivalsPage.searchPlaceholder}
            className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm focus:outline-none"
            style={{
              background: 'var(--app-bg)',
              color: 'var(--app-text)',
              border: '1px solid var(--app-border)',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Religion Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_KEYS.map((key) => {
            const active = religion === key;
            const meta = RELIGION_META[key];
            return (
              <button
                key={key}
                onClick={() => setReligion(key)}
                className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0"
                style={{
                  background: active
                    ? meta?.color || 'var(--app-selected-bg)'
                    : 'var(--app-bg)',
                  color: active ? '#FFFFFF' : 'var(--app-text)',
                  border: `1px solid ${active ? meta?.color || 'var(--app-selected-bg)' : 'var(--app-border)'}`,
                }}
              >
                {meta ? `${meta.icon} ` : ''}
                {t.religions[key]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grouped by Month */}
      {grouped.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--app-muted)' }}>
          {t.festivalsPage.noResults}
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([monthIdxStr, list]) => (
            <div key={monthIdxStr} className="space-y-2">
              <div className="flex items-center gap-2 px-1">
                <h3 className="text-sm font-bold" style={{ color: 'var(--app-accent)' }}>
                  {t.months[Number(monthIdxStr)]} {t.appYear}
                </h3>
                <div className="flex-1 h-px" style={{ background: 'var(--app-border)' }} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {list.map((fest) => {
                  const meta = RELIGION_META[fest.religion] || RELIGION_META.hindu;
                  const { title } = getFestivalText(fest, lang);
                  return (
                    <button
                      key={fest.id}
                      onClick={() => onSelectFestival(fest)}
                      className="app-card rounded-2xl p-3 text-left flex items-start gap-3 transition hover:opacity-95 active:scale-[0.99]"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                        style={{ background: meta.softBg }}
                      >
                        {fest.icon || meta.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold" style={{ color: meta.color }}>
                          {formatReadableDate(fest.date, t)}
                        </div>
                        <div className="text-sm font-bold mt-0.5 leading-snug">{title}</div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: meta.softBg, color: meta.color }}
                          >
                            {t.religions[fest.religion]}
                          </span>
                          <span className="text-[11px]" style={{ color: 'var(--app-muted)' }}>
                            {t.holidayTypes[fest.holiday_type]}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
