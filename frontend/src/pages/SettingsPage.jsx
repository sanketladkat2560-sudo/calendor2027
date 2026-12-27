import { Bell, Database, Globe, Moon, RotateCcw, Smartphone, Sun, Volume2 } from 'lucide-react';
import { USE_BACKEND } from '../api';
import { RELIGION_META } from '../i18n/translations';

const RELIGION_KEYS = ['hindu', 'muslim', 'christian', 'sikh', 'jain', 'buddhist', 'national', 'panchang'];

export default function SettingsPage({
  settings,
  notifPermission,
  t,
  onChangeLang,
  onChangeTheme,
  onToggleSound,
  onToggleReligion,
  onEnableNotifications,
  onTestReminder,
  onResetDemo,
}) {
  return (
    <div className="space-y-4">
      <div className="app-card rounded-2xl p-4">
        <h2 className="text-lg font-bold">{t.settingsPage.title}</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
          {t.settingsPage.subtitle}
        </p>
      </div>

      {/* Language Picker */}
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Globe className="w-4 h-4" style={{ color: 'var(--app-accent)' }} />
          {t.settingsPage.languageTitle}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { code: 'en', label: 'English', sub: 'EN' },
            { code: 'hi', label: 'हिंदी', sub: 'Hindi' },
            { code: 'mr', label: 'मराठी', sub: 'Marathi' },
          ].map((item) => {
            const active = settings.language === item.code;
            return (
              <button
                key={item.code}
                onClick={() => onChangeLang(item.code)}
                className="py-3 px-2 rounded-xl text-center transition"
                style={{
                  background: active ? 'var(--app-selected-bg)' : 'var(--app-bg)',
                  color: active ? 'var(--app-selected-text)' : 'var(--app-text)',
                  border: `1px solid ${active ? 'var(--app-gold)' : 'var(--app-border)'}`,
                }}
              >
                <div className="text-sm font-bold">{item.label}</div>
                <div className="text-[11px] opacity-80">{item.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme Mode */}
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div className="text-sm font-bold">{t.settingsPage.themeTitle}</div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => onChangeTheme('light')}
            className="p-3 rounded-xl text-left space-y-1 transition"
            style={{
              background: '#FDECEC',
              color: '#111827',
              border: `2px solid ${settings.theme === 'light' ? '#C81E1E' : '#F3B4B4'}`,
            }}
          >
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Sun className="w-4 h-4 text-[#C81E1E]" />
              {t.settingsPage.lightMode}
            </div>
            <div className="text-[11px] text-[#5B3E3E]">{t.settingsPage.lightDesc}</div>
          </button>
          <button
            onClick={() => onChangeTheme('dark')}
            className="p-3 rounded-xl text-left space-y-1 transition"
            style={{
              background: '#1A0B0D',
              color: '#F8F1F1',
              border: `2px solid ${settings.theme === 'dark' ? '#F87171' : '#6E2326'}`,
            }}
          >
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Moon className="w-4 h-4 text-[#F87171]" />
              {t.settingsPage.darkMode}
            </div>
            <div className="text-[11px] text-[#CFAFAF]">{t.settingsPage.darkDesc}</div>
          </button>
        </div>
      </div>

      {/* Notifications & Reminders */}
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Bell className="w-4 h-4" style={{ color: 'var(--app-accent)' }} />
          {t.settingsPage.notifTitle}
        </div>
        <p className="text-xs" style={{ color: 'var(--app-muted)' }}>
          {t.settingsPage.notifDesc}
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onEnableNotifications}
            className="px-3.5 py-2 rounded-xl text-xs font-bold transition"
            style={{
              background: notifPermission === 'granted' ? '#0E8A5F' : 'var(--app-selected-bg)',
              color: notifPermission === 'granted' ? '#FFFFFF' : 'var(--app-selected-text)',
            }}
          >
            {notifPermission === 'granted'
              ? `✓ ${t.settingsPage.notifEnabled}`
              : notifPermission === 'denied'
              ? t.settingsPage.notifBlocked
              : t.settingsPage.notifOff}
          </button>
          <button
            onClick={onTestReminder}
            className="px-3.5 py-2 rounded-xl text-xs font-bold"
            style={{
              background: 'var(--app-surface-2)',
              color: 'var(--app-text)',
              border: '1px solid var(--app-border)',
            }}
          >
            🔔 {t.settingsPage.testReminder}
          </button>
        </div>

        <label className="flex items-center justify-between gap-2 pt-2 border-t text-xs font-semibold cursor-pointer" style={{ borderColor: 'var(--app-border)' }}>
          <span className="flex items-center gap-2">
            <Volume2 className="w-4 h-4" style={{ color: 'var(--app-accent)' }} />
            {t.settingsPage.soundLabel}
          </span>
          <input
            type="checkbox"
            checked={Boolean(settings.soundEnabled)}
            onChange={onToggleSound}
            className="w-4 h-4 accent-[#8B1E2D]"
          />
        </label>
      </div>

      {/* Religion Marker Visibility */}
      <div className="app-card rounded-2xl p-4 space-y-3">
        <div>
          <div className="text-sm font-bold">{t.settingsPage.markersTitle}</div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--app-muted)' }}>
            {t.settingsPage.markersDesc}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RELIGION_KEYS.map((key) => {
            const meta = RELIGION_META[key];
            const enabled = settings.enabledReligions[key] !== false;
            return (
              <button
                key={key}
                onClick={() => onToggleReligion(key)}
                className="p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition"
                style={{
                  background: enabled ? meta.softBg : 'var(--app-bg)',
                  color: enabled ? meta.color : 'var(--app-muted)',
                  border: `1px solid ${enabled ? meta.color : 'var(--app-border)'}`,
                  opacity: enabled ? 1 : 0.65,
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: meta.color }} />
                <span className="truncate">{t.religions[key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Install on Phone (PWA) */}
      <div className="app-card rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Smartphone className="w-4 h-4" style={{ color: 'var(--app-accent)' }} />
          {t.settingsPage.installTitle}
        </div>
        <ol className="list-decimal pl-5 space-y-1.5 text-xs" style={{ color: 'var(--app-muted)' }}>
          {t.settingsPage.installSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      {/* Storage Status */}
      <div className="app-card rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Database className="w-4 h-4" style={{ color: 'var(--app-accent)' }} />
          {t.settingsPage.dataTitle}
        </div>
        <p className="text-xs" style={{ color: 'var(--app-muted)' }}>
          {USE_BACKEND ? t.settingsPage.backendModeMsg : t.settingsPage.localModeMsg}
        </p>
        {!USE_BACKEND && (
          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
            style={{
              background: 'var(--app-surface-2)',
              color: 'var(--app-text)',
              border: '1px solid var(--app-border)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.settingsPage.resetDemo}
          </button>
        )}
      </div>
    </div>
  );
}
