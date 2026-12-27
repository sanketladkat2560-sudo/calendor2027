import { Bell, CalendarPlus, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_META, RELIGION_META } from '../i18n/translations';
import { formatReadableDate, formatTime12h, getFestivalText, parseISODate } from '../utils/dateUtils';
import { getTithiInfo, toLocalDigits } from '../utils/panchangUtils';
import { downloadEventIcs } from '../utils/ics';

export default function DayDetailPanel({
  selectedDate,
  festivals,
  events,
  lang,
  t,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleComplete,
  onSelectFestival,
}) {
  const { monthIndex } = parseISODate(selectedDate);
  const readableDate = formatReadableDate(selectedDate, t);
  const tithi = getTithiInfo(selectedDate, lang);

  return (
    <div
      className="p-3.5 sm:p-4 space-y-3.5"
      style={{
        backgroundColor: 'var(--app-surface)',
        border: '2px solid var(--app-frame)',
        boxShadow: 'var(--app-shadow)',
      }}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--app-border)' }}>
        <div className="min-w-0">
          <h2 className="font-deva-serif text-lg sm:text-xl font-bold leading-snug">{readableDate}</h2>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'var(--app-accent-soft)', color: 'var(--app-cell-paksha)' }}
            >
              <span
                className="w-4 h-4 rounded-full inline-flex items-center justify-center text-[9px] font-bold text-white"
                style={{ backgroundColor: '#DC2626' }}
              >
                {toLocalDigits(tithi.lunarDay, lang)}
              </span>
              {tithi.paksha} • {tithi.tithiName}
            </span>
          </div>
          <p className="text-xs mt-1 font-medium" style={{ color: 'var(--app-muted)' }}>
            {t.hinduMonths[monthIndex]} • {tithi.nakshatra} • {tithi.suryaRashi}
          </p>
        </div>
        <button
          onClick={() => onAddEvent(selectedDate)}
          className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 shadow-sm transition active:scale-95"
          style={{
            background: 'var(--app-selected-bg)',
            color: 'var(--app-selected-text)',
          }}
        >
          {t.dayDetail.addEvent}
        </button>
      </div>

      {/* Empty State */}
      {festivals.length === 0 && events.length === 0 && (
        <div
          className="rounded-xl p-5 text-center space-y-1"
          style={{
            background: 'var(--app-bg)',
            border: '1px dashed var(--app-border)',
          }}
        >
          <p className="text-sm font-semibold">{t.dayDetail.empty}</p>
          <p className="text-xs" style={{ color: 'var(--app-muted)' }}>
            {t.dayDetail.emptyHint}
          </p>
        </div>
      )}

      {/* Festivals Section */}
      {festivals.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--app-muted)' }}>
            {t.dayDetail.festivalsHeading}
          </div>
          {festivals.map((fest) => {
            const meta = RELIGION_META[fest.religion] || RELIGION_META.hindu;
            const { title, desc } = getFestivalText(fest, lang);
            return (
              <button
                key={fest.id}
                onClick={() => onSelectFestival(fest)}
                className="w-full text-left rounded-xl p-3 flex items-start gap-3 transition hover:opacity-95 active:scale-[0.99]"
                style={{
                  background: 'var(--app-bg)',
                  border: '1px solid var(--app-border)',
                }}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                  style={{ background: meta.softBg }}
                >
                  {fest.icon || meta.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: meta.softBg, color: meta.color }}
                    >
                      {t.religions[fest.religion]}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--app-muted)' }}>
                      {t.holidayTypes[fest.holiday_type]}
                    </span>
                  </div>
                  <div className="text-sm font-bold mt-1 leading-snug">{title}</div>
                  <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--app-muted)' }}>
                    {desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* User Events Section */}
      {events.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--app-muted)' }}>
            {t.dayDetail.eventsHeading}
          </div>
          {events.map((evt) => {
            const meta = CATEGORY_META[evt.category] || CATEGORY_META.business;
            const reminderLabel =
              evt.reminder_minutes >= 0
                ? t.eventModal.reminderOptions[String(evt.reminder_minutes)] || ''
                : '';

            return (
              <div
                key={evt.id}
                className="rounded-xl p-3 space-y-2"
                style={{
                  background: 'var(--app-bg)',
                  border: '1px solid var(--app-border)',
                  opacity: evt.is_completed ? 0.65 : 1,
                }}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    onClick={() => onToggleComplete(evt)}
                    className="mt-0.5 shrink-0"
                    style={{ color: evt.is_completed ? '#0E8A5F' : meta.color }}
                    aria-label="Toggle completed"
                  >
                    {evt.is_completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: meta.softBg, color: meta.color }}
                      >
                        {meta.icon} {t.eventsPage[evt.category]}
                      </span>
                      {evt.time && (
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--app-muted)' }}>
                          {formatTime12h(evt.time)}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-sm font-bold mt-1 ${
                        evt.is_completed ? 'line-through' : ''
                      }`}
                    >
                      {evt.title}
                    </div>
                    {evt.notes && (
                      <p className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
                        {evt.notes}
                      </p>
                    )}
                    {reminderLabel && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold mt-1.5" style={{ color: 'var(--app-accent)' }}>
                        <Bell className="w-3 h-3" />
                        {reminderLabel}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t" style={{ borderColor: 'var(--app-border)' }}>
                  <button
                    onClick={() => downloadEventIcs(evt)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold hover:opacity-80"
                    style={{ background: 'var(--app-surface-2)', color: 'var(--app-text)' }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    {t.eventsPage.exportIcs}
                  </button>
                  <button
                    onClick={() => onEditEvent(evt)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold hover:opacity-80"
                    style={{ background: 'var(--app-surface-2)', color: 'var(--app-text)' }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t.eventsPage.edit}
                  </button>
                  <button
                    onClick={() => onDeleteEvent(evt.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-red-600 dark:text-red-400 hover:opacity-80"
                    style={{ background: 'var(--app-accent-soft)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.eventsPage.delete}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
