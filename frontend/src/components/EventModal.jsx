import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_META } from '../i18n/translations';

export default function EventModal({
  isOpen,
  initialDate,
  editingEvent,
  t,
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('business');
  const [date, setDate] = useState(initialDate || '2027-01-01');
  const [time, setTime] = useState('10:00');
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [repeat, setRepeat] = useState('none');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingEvent) {
      setTitle(editingEvent.title || '');
      setCategory(editingEvent.category || 'business');
      setDate(editingEvent.date || initialDate || '2027-01-01');
      setTime(editingEvent.time || '');
      setReminderMinutes(
        typeof editingEvent.reminder_minutes === 'number'
          ? editingEvent.reminder_minutes
          : 15
      );
      setRepeat(editingEvent.repeat || 'none');
      setNotes(editingEvent.notes || '');
    } else {
      setTitle('');
      setCategory('business');
      setDate(initialDate || '2027-01-01');
      setTime('10:00');
      setReminderMinutes(15);
      setRepeat('none');
      setNotes('');
    }
    setError('');
  }, [isOpen, editingEvent, initialDate]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) {
      setError(t.eventModal.requiredError);
      return;
    }
    onSave({
      title: title.trim(),
      category,
      date,
      time,
      reminder_minutes: Number(reminderMinutes),
      repeat,
      notes: notes.trim(),
      reminder_sent: false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl animate-slide-up"
        style={{
          background: 'var(--app-surface)',
          color: 'var(--app-text)',
          border: '1px solid var(--app-gold)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="app-header-gradient px-5 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {editingEvent ? t.eventModal.editTitle : t.eventModal.addTitle}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25"
            aria-label={t.eventModal.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="gold-divider" />

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-xl p-2.5 text-xs font-semibold bg-red-100 text-red-700">
              {error}
            </div>
          )}

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--app-muted)' }}>
              {t.eventModal.categoryLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['business', 'personal'].map((cat) => {
                const meta = CATEGORY_META[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className="py-2.5 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition"
                    style={{
                      background: active ? meta.color : 'var(--app-bg)',
                      color: active ? '#FFFFFF' : 'var(--app-text)',
                      border: `1px solid ${active ? meta.color : 'var(--app-border)'}`,
                    }}
                  >
                    <span>{meta.icon}</span>
                    <span>{t.eventModal[cat]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
              {t.eventModal.titleLabel} *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.eventModal.titlePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
              style={{
                background: 'var(--app-bg)',
                color: 'var(--app-text)',
                border: '1px solid var(--app-border)',
              }}
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
                {t.eventModal.dateLabel} *
              </label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm focus:outline-none"
                style={{
                  background: 'var(--app-bg)',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-border)',
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
                {t.eventModal.timeLabel}
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm focus:outline-none"
                style={{
                  background: 'var(--app-bg)',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-border)',
                }}
              />
            </div>
          </div>

          {/* Reminder & Repeat */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
                {t.eventModal.reminderLabel}
              </label>
              <select
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl text-sm focus:outline-none"
                style={{
                  background: 'var(--app-bg)',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-border)',
                }}
              >
                {Object.entries(t.eventModal.reminderOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
                {t.eventModal.repeatLabel}
              </label>
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm focus:outline-none"
                style={{
                  background: 'var(--app-bg)',
                  color: 'var(--app-text)',
                  border: '1px solid var(--app-border)',
                }}
              >
                {Object.entries(t.eventModal.repeatOptions).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold mb-1" style={{ color: 'var(--app-muted)' }}>
              {t.eventModal.notesLabel}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.eventModal.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none resize-none"
              style={{
                background: 'var(--app-bg)',
                color: 'var(--app-text)',
                border: '1px solid var(--app-border)',
              }}
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
              style={{
                background: 'var(--app-surface-2)',
                color: 'var(--app-text)',
                border: '1px solid var(--app-border)',
              }}
            >
              {t.eventModal.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-sm font-bold shadow-sm transition active:scale-[0.99]"
              style={{
                background: 'var(--app-selected-bg)',
                color: 'var(--app-selected-text)',
              }}
            >
              {editingEvent ? t.eventModal.update : t.eventModal.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
