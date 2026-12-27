import { BellRing, X } from 'lucide-react';
import { formatTime12h } from '../utils/dateUtils';

export default function ReminderToast({ alert, t, onDismiss, onMarkDone }) {
  if (!alert) return null;

  return (
    <div className="fixed top-4 left-3 right-3 sm:left-auto sm:right-5 sm:w-96 z-50 animate-slide-up">
      <div
        className="rounded-2xl p-4 shadow-2xl space-y-2.5"
        style={{
          background: 'var(--app-surface)',
          color: 'var(--app-text)',
          border: '2px solid var(--app-gold)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--app-accent-soft)', color: 'var(--app-accent)' }}
          >
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--app-accent)' }}>
              {t.reminderToast.heading}
            </div>
            <div className="text-sm font-bold mt-0.5">{alert.title}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
              {alert.subtitle ||
                `${alert.date}${alert.time ? ` • ${formatTime12h(alert.time)}` : ''}`}
            </div>
          </div>
          <button
            onClick={onDismiss}
            className="w-7 h-7 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onDismiss}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ background: 'var(--app-surface-2)', color: 'var(--app-text)' }}
          >
            {t.reminderToast.dismiss}
          </button>
          {!alert.isTest && alert.id && (
            <button
              onClick={() => onMarkDone(alert)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold"
              style={{
                background: 'var(--app-selected-bg)',
                color: 'var(--app-selected-text)',
              }}
            >
              {t.reminderToast.markDone}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
