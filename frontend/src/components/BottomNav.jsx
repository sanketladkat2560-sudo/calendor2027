import { Bell, CalendarDays, Flame, Home, Settings } from 'lucide-react';

export default function BottomNav({ activeTab, upcomingCount, t, onChangeTab }) {
  const tabs = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'festivals', label: t.nav.festivals, icon: Flame },
    { id: 'events', label: t.nav.events, icon: Bell, badge: upcomingCount },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 shadow-lg"
      style={{
        background: 'var(--app-nav-bg)',
        borderTop: '1.5px solid var(--app-border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-6xl mx-auto grid grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className="py-2 flex flex-col items-center justify-center gap-0.5 relative transition"
              style={{ color: active ? 'var(--app-accent)' : 'var(--app-muted)' }}
            >
              {active && (
                <span
                  className="absolute top-0 w-9 h-0.5 rounded-full"
                  style={{ background: 'var(--app-accent)' }}
                />
              )}
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                {tab.badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                    style={{ background: '#DC2626' }}
                  >
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10.5px] font-bold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
