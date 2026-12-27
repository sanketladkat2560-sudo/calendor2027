import { useEffect, useMemo, useState } from 'react';
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  fetchFestivals,
  loadSettings,
  saveSettings,
  updateEvent,
} from './api';
import BottomNav from './components/BottomNav';
import EventModal from './components/EventModal';
import FestivalDetailModal from './components/FestivalDetailModal';
import Header from './components/Header';
import ReminderToast from './components/ReminderToast';
import { translations } from './i18n/translations';
import CalendarPage from './pages/CalendarPage';
import EventsPage from './pages/EventsPage';
import FestivalsPage from './pages/FestivalsPage';
import HomePage from './pages/HomePage';
import SettingsPage from './pages/SettingsPage';
import { getFestivalText, getTodayIn2027, parseISODate } from './utils/dateUtils';
import {
  getDueReminders,
  getNotificationPermissionState,
  playReminderChime,
  requestNotificationPermission,
  sendBrowserNotification,
} from './utils/reminder';

const DEFAULT_SETTINGS = {
  language: 'en',
  theme: 'light',
  soundEnabled: true,
  enabledReligions: {
    hindu: true,
    muslim: true,
    christian: true,
    sikh: true,
    jain: true,
    buddhist: true,
    national: true,
    panchang: true,
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [monthIndex, setMonthIndex] = useState(0); // 0 = Jan 2027
  const [selectedDate, setSelectedDate] = useState(getTodayIn2027());
  const [festivals, setFestivals] = useState([]);
  const [events, setEvents] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [selectedFestival, setSelectedFestival] = useState(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventModalDate, setEventModalDate] = useState('2027-01-01');
  const [editingEvent, setEditingEvent] = useState(null);
  const [reminderAlert, setReminderAlert] = useState(null);
  const [notifPermission, setNotifPermission] = useState(getNotificationPermissionState());
  const [statusMessage, setStatusMessage] = useState('');

  const t = translations[settings.language] || translations.en;

  // Initial load
  useEffect(() => {
    Promise.all([fetchFestivals(), fetchEvents(), loadSettings()])
      .then(([fests, evts, prefs]) => {
        setFestivals(fests);
        setEvents(evts);
        setSettings(prefs);
        const { monthIndex: mIdx } = parseISODate(getTodayIn2027());
        setMonthIndex(mIdx);
      })
      .catch(() => {});
  }, []);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Poll for due reminders every 15 seconds
  useEffect(() => {
    const check = async () => {
      const due = getDueReminders(events, new Date());
      if (due.length === 0) return;
      const first = due[0];
      if (settings.soundEnabled) playReminderChime();
      sendBrowserNotification(t.reminderToast.heading, first.title);
      setReminderAlert(first);
      try {
        const updated = await updateEvent(first.id, { reminder_sent: true });
        setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      } catch {
        // ignore
      }
    };
    const timer = setInterval(check, 15000);
    return () => clearInterval(timer);
  }, [events, settings.soundEnabled, t.reminderToast.heading]);

  const showQuickNotice = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 2600);
  };

  // Group festivals & events by ISO date for instant lookup
  const festivalsByDate = useMemo(() => {
    const map = {};
    for (const f of festivals) {
      if (!map[f.date]) map[f.date] = [];
      map[f.date].push(f);
    }
    return map;
  }, [festivals]);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const e of events) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [events]);

  const upcomingCount = useMemo(
    () => events.filter((e) => !e.is_completed).length,
    [events]
  );

  // Settings handlers (scroll-safe + sequential partial saves avoid race conditions)
  const updatePrefs = async (next, partial) => {
    setSettings(next);
    await saveSettings(partial || next);
  };

  const handleChangeLang = (language) =>
    updatePrefs({ ...settings, language }, { language });
  const handleChangeTheme = (theme) =>
    updatePrefs({ ...settings, theme }, { theme });
  const handleToggleTheme = () =>
    handleChangeTheme(settings.theme === 'dark' ? 'light' : 'dark');
  const handleToggleSound = () => {
    const soundEnabled = !settings.soundEnabled;
    return updatePrefs({ ...settings, soundEnabled }, { soundEnabled });
  };
  const handleToggleReligion = (key) => {
    const nextVal = settings.enabledReligions[key] === false;
    return updatePrefs(
      {
        ...settings,
        enabledReligions: {
          ...settings.enabledReligions,
          [key]: nextVal,
        },
      },
      { enabledReligions: { [key]: nextVal } }
    );
  };

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Event CRUD handlers
  const handleOpenAddEvent = (dateStr) => {
    setEditingEvent(null);
    setEventModalDate(dateStr || selectedDate);
    setEventModalOpen(true);
  };

  const handleOpenEditEvent = (evt) => {
    setEditingEvent(evt);
    setEventModalDate(evt.date);
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (payload) => {
    if (editingEvent) {
      const updated = await updateEvent(editingEvent.id, payload);
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    } else {
      const created = await createEvent(payload);
      setEvents((prev) => [...prev, created]);
      setSelectedDate(created.date);
      setMonthIndex(parseISODate(created.date).monthIndex);
    }
    setEventModalOpen(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm(t.eventsPage.confirmDelete)) return;
    await deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleToggleComplete = async (evt) => {
    const updated = await updateEvent(evt.id, { is_completed: !evt.is_completed });
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleAddFestivalReminder = async (festival) => {
    const { title, desc } = getFestivalText(festival, settings.language);
    const created = await createEvent({
      title,
      category: 'personal',
      date: festival.date,
      time: '08:00',
      notes: desc,
      reminder_minutes: 60,
      repeat: 'yearly',
    });
    setEvents((prev) => [...prev, created]);
    setSelectedFestival(null);
    showQuickNotice(t.festivalModal.reminderAdded);
  };

  const handleEnableNotifications = async () => {
    const result = await requestNotificationPermission();
    setNotifPermission(result);
  };

  const handleTestReminder = () => {
    if (settings.soundEnabled) playReminderChime();
    sendBrowserNotification(t.reminderToast.testTitle, t.reminderToast.testDesc);
    setReminderAlert({
      isTest: true,
      title: t.reminderToast.testTitle,
      subtitle: t.reminderToast.testDesc,
    });
  };

  const handleToday = () => {
    const today = getTodayIn2027();
    setSelectedDate(today);
    setMonthIndex(parseISODate(today).monthIndex);
    handleChangeTab('calendar');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        monthIndex={monthIndex}
        lang={settings.language}
        theme={settings.theme}
        t={t}
        onPrevMonth={() => setMonthIndex((m) => Math.max(0, m - 1))}
        onNextMonth={() => setMonthIndex((m) => Math.min(11, m + 1))}
        onToday={handleToday}
        onChangeLang={handleChangeLang}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => handleChangeTab('festivals')}
        onGoHome={() => handleChangeTab('home')}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-2 sm:px-5 py-3 pb-24">
        {activeTab === 'home' && (
          <HomePage
            festivals={festivals}
            events={events}
            lang={settings.language}
            t={t}
            onOpenCalendar={() => handleChangeTab('calendar')}
            onOpenMonth={(mIdx) => {
              setMonthIndex(mIdx);
              handleChangeTab('calendar');
            }}
            onOpenFestivals={() => handleChangeTab('festivals')}
            onOpenEvents={() => handleChangeTab('events')}
            onAddEvent={handleOpenAddEvent}
            onSelectFestival={(f) => setSelectedFestival(f)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarPage
            monthIndex={monthIndex}
            selectedDate={selectedDate}
            festivalsByDate={festivalsByDate}
            eventsByDate={eventsByDate}
            enabledReligions={settings.enabledReligions}
            lang={settings.language}
            t={t}
            onSelectDate={(iso) => setSelectedDate(iso)}
            onAddEvent={handleOpenAddEvent}
            onEditEvent={handleOpenEditEvent}
            onDeleteEvent={handleDeleteEvent}
            onToggleComplete={handleToggleComplete}
            onSelectFestival={(f) => setSelectedFestival(f)}
          />
        )}

        {activeTab === 'festivals' && (
          <FestivalsPage
            festivals={festivals}
            lang={settings.language}
            t={t}
            onSelectFestival={(f) => setSelectedFestival(f)}
          />
        )}

        {activeTab === 'events' && (
          <EventsPage
            events={events}
            t={t}
            onAddEvent={handleOpenAddEvent}
            onEditEvent={handleOpenEditEvent}
            onDeleteEvent={handleDeleteEvent}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            settings={settings}
            notifPermission={notifPermission}
            t={t}
            onChangeLang={handleChangeLang}
            onChangeTheme={handleChangeTheme}
            onToggleSound={handleToggleSound}
            onToggleReligion={handleToggleReligion}
            onEnableNotifications={handleEnableNotifications}
            onTestReminder={handleTestReminder}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        upcomingCount={upcomingCount}
        t={t}
        onChangeTab={handleChangeTab}
      />

      {/* Modals & Toasts */}
      <FestivalDetailModal
        festival={selectedFestival}
        lang={settings.language}
        t={t}
        onClose={() => setSelectedFestival(null)}
        onAddReminder={handleAddFestivalReminder}
      />

      <EventModal
        isOpen={eventModalOpen}
        initialDate={eventModalDate}
        editingEvent={editingEvent}
        t={t}
        onClose={() => {
          setEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
      />

      <ReminderToast
        alert={reminderAlert}
        t={t}
        onDismiss={() => setReminderAlert(null)}
        onMarkDone={async (evt) => {
          await handleToggleComplete(evt);
          setReminderAlert(null);
        }}
      />

      {statusMessage && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-bold shadow-lg animate-slide-up"
          style={{
            background: 'var(--app-selected-bg)',
            color: 'var(--app-selected-text)',
          }}
        >
          ✓ {statusMessage}
        </div>
      )}
    </div>
  );
}
