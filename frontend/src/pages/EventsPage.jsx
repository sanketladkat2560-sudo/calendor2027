import { useMemo, useState } from 'react';
import { Bell, CalendarPlus, CheckCircle2, Circle, Pencil, Plus, Trash2 } from 'lucide-react';
import { CATEGORY_META } from '../i18n/translations';
import { formatReadableDate, formatTime12h } from '../utils/dateUtils';
import { downloadEventIcs } from '../utils/ics';

export default function EventsPage({
  events,
  t,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleComplete,
}) {
  const [filterTab, setFilterTab] = useState('all');

  const counts = useMemo(
    () => ({
      all: events.length,
      business: events.filter((e) => e.category === 'business').length,
      personal: events.filter((e) => e.category === 'personal').length,
      upcoming: events.filter((e) => !e.is_completed).length,
      completed: events.filter((e) => e.is_completed).length,
    }),
    [events]
  );

  const filtered = useMemo(() => {
    const sorted = [...events].sort((a, b) =>
      `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)
    );
    if (filterTab === 'business') return sorted.filter((e) => e.category === 'business');
    if (filterTab === 'personal') return sorted.filter((e) => e.category === 'personal');
    if (filterTab === 'upcoming') return sorted.filter((e) => !e.is_completed);
    if (filterTab === 'completed') return sorted.filter((e) => e.is_completed);
    return sorted;
  }, [events, filterTab]);

  return (
    <div className="space-y-4">
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">{t.eventsPage.title}</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
              {t.eventsPage.subtitle}
            </p>
          </div>
          <button
            onClick={() => onAddEvent('2027-01-01')}
            className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 transition active:scale-95"
            style={{
              background: 'var(--app-selected-bg)',
              color: 'var(--app-selected-text)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            {t.eventsPage.newEvent.replace(/^\+\s*/, '')}
          </button>
        </div>

        {/* Summary Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {['all', 'business', 'personal', 'upcoming', 'completed'].map((tabKey) => {
            const active = filterTab === tabKey;
            return (
              <button
                key={tabKey}
                onClick={() => setFilterTab(tabKey)}
                className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0"
                style={{
                  background: active ? 'var(--app-selected-bg)' : 'var(--app-bg)',
                  color: active ? 'var(--app-selected-text)' : 'var(--app-text)',
                  border: `1px solid ${active ? 'var(--app-gold)' : 'var(--app-border)'}`,
                }}
              >
                {t.eventsPage.tabs[tabKey]} ({counts[tabKey]})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center space-y-1.5">
          <p className="text-sm font-bold">{t.eventsPage.noEvents}</p>
          <p className="text-xs" style={{ color: 'var(--app-muted)' }}>
            {t.eventsPage.noEventsHint}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((evt) => {
            const meta = CATEGORY_META[evt.category] || CATEGORY_META.business;
            const reminderLabel =
              evt.reminder_minutes >= 0
                ? t.eventModal.reminderOptions[String(evt.reminder_minutes)] || ''
                : '';

            return (
              <div
                key={evt.id}
                className="app-card rounded-2xl p-3.5 space-y-2.5"
                style={{ opacity: evt.is_completed ? 0.65 : 1 }}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleComplete(evt)}
                    className="mt-0.5 shrink-0"
                    style={{ color: evt.is_completed ? '#0E8A5F' : meta.color }}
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
                      <span className="text-xs font-semibold" style={{ color: 'var(--app-muted)' }}>
                        {formatReadableDate(evt.date, t)}
                        {evt.time ? ` • ${formatTime12h(evt.time)}` : ''}
                      </span>
                    </div>
                    <div className={`text-sm font-bold mt-1 ${evt.is_completed ? 'line-through' : ''}`}>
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

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--app-border)' }}>
                  <button
                    onClick={() => downloadEventIcs(evt)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                    style={{ background: 'var(--app-surface-2)', color: 'var(--app-text)' }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    {t.eventsPage.exportIcs}
                  </button>
                  <button
                    onClick={() => onEditEvent(evt)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                    style={{ background: 'var(--app-surface-2)', color: 'var(--app-text)' }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t.eventsPage.edit}
                  </button>
                  <button
                    onClick={() => onDeleteEvent(evt.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400"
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
