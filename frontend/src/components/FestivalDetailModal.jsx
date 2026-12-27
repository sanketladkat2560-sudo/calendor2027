import { BellPlus, CalendarPlus, Info, X } from 'lucide-react';
import { RELIGION_META } from '../i18n/translations';
import { formatReadableDate, getFestivalText } from '../utils/dateUtils';
import { downloadEventIcs } from '../utils/ics';

export default function FestivalDetailModal({
  festival,
  lang,
  t,
  onClose,
  onAddReminder,
}) {
  if (!festival) return null;

  const meta = RELIGION_META[festival.religion] || RELIGION_META.hindu;
  const { title, desc } = getFestivalText(festival, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden animate-slide-up"
        style={{
          background: 'var(--app-surface)',
          color: 'var(--app-text)',
          border: '1px solid var(--app-gold)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Colored Header */}
        <div className="app-header-gradient px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
              style={{ background: 'rgba(255,255,255,0.18)' }}
            >
              {festival.icon || meta.icon}
            </div>
            <div>
              <div className="text-xs font-semibold opacity-90">
                {formatReadableDate(festival.date, t)}
              </div>
              <h3 className="text-lg font-bold leading-snug">{title}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25"
            aria-label={t.festivalModal.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="gold-divider" />

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-xs font-bold px-3 py-1 rounded-full"
              style={{ background: meta.softBg, color: meta.color }}
            >
              {meta.icon} {t.religions[festival.religion]}
            </span>
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{
                background: 'var(--app-surface-2)',
                color: 'var(--app-text)',
                border: '1px solid var(--app-border)',
              }}
            >
              {t.holidayTypes[festival.holiday_type]}
            </span>
          </div>

          <p className="text-sm leading-relaxed">{desc}</p>

          {/* Show multilingual names nicely */}
          <div
            className="rounded-xl p-3 text-xs space-y-1"
            style={{
              background: 'var(--app-bg)',
              border: '1px solid var(--app-border)',
              color: 'var(--app-muted)',
            }}
          >
            <div><strong>EN:</strong> {festival.title_en}</div>
            <div><strong>हिंदी:</strong> {festival.title_hi}</div>
            <div><strong>मराठी:</strong> {festival.title_mr}</div>
          </div>

          {festival.is_lunar_approx && (
            <div
              className="rounded-xl p-3 flex items-start gap-2 text-xs"
              style={{
                background: 'var(--app-surface-2)',
                color: 'var(--app-muted)',
                border: '1px solid var(--app-border)',
              }}
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--app-gold)' }} />
              <span>{t.festivalModal.lunarNote}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              onClick={() => onAddReminder(festival)}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.99]"
              style={{
                background: 'var(--app-selected-bg)',
                color: 'var(--app-selected-text)',
              }}
            >
              <BellPlus className="w-4 h-4" />
              {t.festivalModal.addToEvents}
            </button>
            <button
              onClick={() =>
                downloadEventIcs({
                  id: `fest-${festival.id}`,
                  title,
                  date: festival.date,
                  notes: desc,
                  reminder_minutes: 1440,
                })
              }
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition hover:opacity-90"
              style={{
                background: 'var(--app-surface-2)',
                color: 'var(--app-text)',
                border: '1px solid var(--app-border)',
              }}
            >
              <CalendarPlus className="w-4 h-4" />
              {t.festivalModal.exportIcs}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
