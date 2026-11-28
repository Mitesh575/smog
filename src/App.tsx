import React, { Suspense, useMemo } from 'react';
import { useAppContext, type ViewName } from './context/AppContext';
import { getTranslations, type Language } from './lib/i18n';
import ErrorBoundary from './components/ErrorBoundary';

const Onboarding = React.lazy(() => import('./components/Onboarding'));
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const PlanView = React.lazy(() => import('./components/PlanView'));
const ImpactView = React.lazy(() => import('./components/ImpactView'));
const CommunityCard = React.lazy(() => import('./components/CommunityCard'));
const Chat = React.lazy(() => import('./components/Chat'));

const NAV_ITEMS: ReadonlyArray<{
  view: ViewName;
  icon: string;
  labelKey: 'dashboard' | 'plan' | 'impact' | 'community' | 'chat';
}> = [
  { view: 'dashboard', icon: '📊', labelKey: 'dashboard' },
  { view: 'plan', icon: '📋', labelKey: 'plan' },
  { view: 'impact', icon: '📈', labelKey: 'impact' },
  { view: 'community', icon: '🤝', labelKey: 'community' },
  { view: 'chat', icon: '💬', labelKey: 'chat' },
];

const LANGUAGE_BUTTONS: ReadonlyArray<{ code: Language; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'Switch language to English' },
  { code: 'hi', short: 'हिन्दी', label: 'Switch language to Hindi' },
  { code: 'ta', short: 'தமிழ்', label: 'Switch language to Tamil' },
];

function LoadingFallback({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center min-h-[50vh]" role="status" aria-live="polite">
      <div className="text-center">
        <div
          className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-700 mx-auto"
          aria-hidden="true"
        />
        <p className="mt-4 text-gray-700">{label}</p>
      </div>
    </div>
  );
}

/**
 * Root application shell with semantic landmarks, skip link,
 * code-split views, EN/HI/TA language switcher, and medical disclaimer footer.
 */
export default function App() {
  const { state, navigate, setLanguage } = useAppContext();
  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);
  const showNav = state.currentView !== 'onboarding' && state.profile !== null;

  const renderView = () => {
    switch (state.currentView) {
      case 'onboarding':
        return <Onboarding />;
      case 'dashboard':
        return <Dashboard />;
      case 'plan':
        return <PlanView />;
      case 'impact':
        return <ImpactView />;
      case 'community':
        return <CommunityCard />;
      case 'chat':
        return <Chat />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded focus:shadow-lg focus:text-blue-700 focus:font-semibold"
      >
        {t.skipToContent}
      </a>

      <div className="min-h-screen flex flex-col bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-xl mx-auto px-4 py-2 flex items-center justify-between gap-2">
            <h1 className="text-lg font-bold text-gray-900">{t.appName}</h1>
            <div className="flex items-center gap-1" role="group" aria-label="Language switcher">
              {LANGUAGE_BUTTONS.map((btn) => (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => setLanguage(btn.code)}
                  aria-label={btn.label}
                  aria-pressed={state.preferredLanguage === btn.code}
                  className={`!px-2.5 !py-1.5 text-xs rounded-lg border font-medium min-h-[44px] min-w-[44px] transition-colors ${
                    state.preferredLanguage === btn.code
                      ? 'border-blue-700 bg-blue-50 text-blue-950 font-semibold'
                      : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  {btn.short}
                </button>
              ))}
              {showNav && (
                <button
                  type="button"
                  onClick={() => navigate('onboarding')}
                  className="btn-secondary !px-3 !py-1.5 text-sm"
                  aria-label={t.nav.settings}
                >
                  <span aria-hidden="true">⚙️</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 max-w-xl mx-auto w-full px-4 py-6">
          <ErrorBoundary key={state.currentView} fallbackTitle={t.common.error}>
            <Suspense fallback={<LoadingFallback label={t.common.loading} />}>
              {renderView()}
            </Suspense>
          </ErrorBoundary>
        </main>

        {showNav && (
          <nav
            className="bg-white border-t border-gray-200 sticky bottom-0 z-40"
            aria-label="Main navigation"
          >
            <div className="max-w-xl mx-auto flex justify-around py-1 px-2">
              {NAV_ITEMS.map(({ view, icon, labelKey }) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => navigate(view)}
                  className={`nav-link ${state.currentView === view ? 'nav-link-active' : ''}`}
                  aria-current={state.currentView === view ? 'page' : undefined}
                >
                  <span aria-hidden="true" className="text-lg">
                    {icon}
                  </span>
                  <span>{t.nav[labelKey]}</span>
                </button>
              ))}
            </div>
          </nav>
        )}

        <footer className="bg-gray-100 border-t border-gray-200 py-3 px-4 text-center">
          <p className="text-xs text-gray-700 max-w-xl mx-auto">{t.common.disclaimer}</p>
          <p className="text-xs text-gray-600 max-w-xl mx-auto mt-1">{t.common.poweredBy}</p>
        </footer>
      </div>
    </>
  );
}
