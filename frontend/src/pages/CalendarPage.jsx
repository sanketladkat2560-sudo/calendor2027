import { useMemo, useState } from 'react';
import CalendarGrid from '../components/CalendarGrid';
import DayDetailPanel from '../components/DayDetailPanel';
import { CATEGORY_META, RELIGION_META } from '../i18n/translations';
import { formatReadableDate, getFestivalText, pad2 } from '../utils/dateUtils';

export default function CalendarPage({
  monthIndex,
  selectedDate,
  festivalsByDate,
  eventsByDate,
  enabledReligions,
  lang,
  t,
  onSelectDate,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleComplete,
  onSelectFestival,
}) {
  // Signature split toggle bar right under the grid: "Holidays" | "Fasting & Events"
  const [stripTab, setStripTab] = useState('holidays');

  const monthPrefix = `2027-${pad2(monthIndex + 1)}-`;

  const monthHolidays = useMemo(() => {
    const out = [];
    for (const [date, list] of Object.entries(festivalsByDate)) {
      if (!date.startsWith(monthPrefix)) continue;
      for (const f of list) {
        if (enabledReligions[f.religion] === false) continue;
        if (f.religion !== 'panchang') out.push(f);
      }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }, [festivalsByDate, monthPrefix, enabledReligions]);

  const monthFasting = useMemo(() => {
    const out = [];
    for (const [date, list] of Object.entries(festivalsByDate)) {
      if (!date.startsWith(monthPrefix)) continue;
      for (const f of list) {
        if (enabledReligions[f.religion] === false) continue;
        if (f.holiday_type === 'vrat' || f.religion === 'panchang') out.push(f);
      }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }, [festivalsByDate, monthPrefix, enabledReligions]);

  const monthEvents = useMemo(() => {
    const out = [];
    for (const [date, list] of Object.entries(eventsByDate)) {
      if (!date.startsWith(monthPrefix)) continue;
      for (const e of list) out.push(e);
    }
    return out.sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
  }, [eventsByDate, monthPrefix]);

  const selectedFestivals = (festivalsByDate[selectedDate] || []).filter(
    (f) => enabledReligions[f.religion] !== false
  );
  const selectedEvents = eventsByDate[selectedDate] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: Wall-Calendar Grid + Signature Green/White Split Bar */}
      <div className="lg:col-span-8 space-y-3">
        <CalendarGrid
          year={2027}
          monthIndex={monthIndex}
          selectedDate={selectedDate}
          festivalsByDate={festivalsByDate}
          eventsByDate={eventsByDate}
          enabledReligions={enabledReligions}
          lang={lang}
          t={t}
          onSelectDate={onSelectDate}
        />

        {/* Dual Toggle Bar: "सुट्टी" (Holidays) | "उपवास दिवस" (Fasting & Events) */}
        <div
          className="overflow-hidden"
          style={{
            backgroundColor: 'var(--app-surface)',
            border: '2px solid var(--app-frame)',
          }}
        >
          <div className="grid grid-cols-2">
            <button
              onClick={() => setStripTab('holidays')}
              className="py-3 text-sm sm:text-base font-extrabold transition"
              style={{
                backgroundColor:
                  stripTab === 'holidays'
                    ? 'var(--app-holiday-green)'
                    : 'var(--app-surface)',
                color:
                  stripTab === 'holidays' ? '#FFFFFF' : 'var(--app-text)',
              }}
            >
              {t.dayDetail.holidayTab} ({monthHolidays.length})
            </button>
            <button
              onClick={() => setStripTab('fasting')}
              className="py-3 text-sm sm:text-base font-extrabold transition border-l"
              style={{
                borderColor: 'var(--app-border)',
                backgroundColor:
                  stripTab === 'fasting'
                    ? 'var(--app-holiday-green)'
                    : 'var(--app-surface)',
                color:
                  stripTab === 'fasting' ? '#FFFFFF' : 'var(--app-text)',
              }}
            >
              {t.dayDetail.fastingTab} ({monthFasting.length + monthEvents.length})
            </button>
          </div>

          {/* Expandable Month List right under the Split Bar */}
          <div className="p-3 space-y-2 border-t" style={{ borderColor: 'var(--app-border)' }}>
            {stripTab === 'holidays' ? (
              monthHolidays.length === 0 ? (
                <p className="text-xs text-center py-2" style={{ color: 'var(--app-muted)' }}>
                  {t.dayDetail.noHolidaysMonth}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {monthHolidays.map((f) => {
                    const meta = RELIGION_META[f.religion] || RELIGION_META.hindu;
                    return (
                      <button
                        key={f.id}
                        onClick={() => {
                          onSelectDate(f.date);
                          onSelectFestival(f);
                        }}
                        className="flex items-center gap-2.5 p-2 rounded-lg text-left transition hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--app-bg)',
                          border: '1px solid var(--app-border)',
                        }}
                      >
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 font-bold"
                          style={{ background: meta.softBg, color: meta.color }}
                        >
                          {Number(f.date.split('-')[2])}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">
                            {getFestivalText(f, lang).title}
                          </div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--app-muted)' }}>
                            {t.religions[f.religion]} • {t.holidayTypes[f.holiday_type]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : monthFasting.length === 0 && monthEvents.length === 0 ? (
              <p className="text-xs text-center py-2" style={{ color: 'var(--app-muted)' }}>
                {t.dayDetail.noFastingMonth}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {monthFasting.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      onSelectDate(f.date);
                      onSelectFestival(f);
                    }}
                    className="flex items-center gap-2.5 p-2 rounded-lg text-left"
                    style={{
                      backgroundColor: 'var(--app-bg)',
                      border: '1px solid var(--app-border)',
                    }}
                  >
                    <span className="text-lg shrink-0">{f.icon || '🌕'}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {getFestivalText(f, lang).title}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--app-muted)' }}>
                        {formatReadableDate(f.date, t)}
                      </div>
                    </div>
                  </button>
                ))}
                {monthEvents.map((evt) => {
                  const eMeta = CATEGORY_META[evt.category] || CATEGORY_META.business;
                  return (
                    <button
                      key={evt.id}
                      onClick={() => onSelectDate(evt.date)}
                      className="flex items-center gap-2.5 p-2 rounded-lg text-left"
                      style={{
                        backgroundColor: 'var(--app-bg)',
                        border: '1px solid var(--app-border)',
                      }}
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                        style={{ background: eMeta.softBg, color: eMeta.color }}
                      >
                        {eMeta.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{evt.title}</div>
                        <div className="text-[11px]" style={{ color: 'var(--app-muted)' }}>
                          {formatReadableDate(evt.date, t)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right / Below: Selected Date Details + Add Event */}
      <div className="lg:col-span-4">
        <DayDetailPanel
          selectedDate={selectedDate}
          festivals={selectedFestivals}
          events={selectedEvents}
          lang={lang}
          t={t}
          onAddEvent={onAddEvent}
          onEditEvent={onEditEvent}
          onDeleteEvent={onDeleteEvent}
          onToggleComplete={onToggleComplete}
          onSelectFestival={onSelectFestival}
        />
      </div>
    </div>
  );
}
