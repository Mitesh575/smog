import React, { useCallback, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { getTranslations } from '../lib/i18n';

/**
 * One-tap shareable community card for family or neighborhood messaging groups.
 */
const CommunityCard = React.memo(function CommunityCard() {
  const { state } = useAppContext();
  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const shareText = useMemo(() => {
    if (!state.profile || !state.aqiData) return '';

    const budgetLines = state.impact
      ? [
          `📉 Without plan: ${state.impact.budgetUsedWithout}% of daily budget`,
          `✅ With plan: ${state.impact.budgetUsedWith}% of daily budget`,
          `🛡️ Estimated exposure saved: ~${Math.round(state.impact.totalSaved)} µg·h/m³`,
          ...(state.impact.co2Saved > 0
            ? [`🌱 Estimated CO₂ saved: ~${state.impact.co2Saved} g/day`]
            : []),
        ]
      : ['📋 Open Smog Budget to build your daily exposure plan.'];

    return [
      `🌫️ ${t.appName} — ${state.profile.city}`,
      `📊 US AQI: ${state.aqiData.usAqi} (${state.aqiData.category.label})`,
      `💨 PM2.5: ${state.aqiData.pm25} µg/m³`,
      ...budgetLines,
      '',
      `⚠️ ${t.common.disclaimer}`,
    ].join('\n');
  }, [state.profile, state.aqiData, state.impact, t]);

  const handleShare = useCallback(async () => {
    if (!shareText) return;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t.appName, text: shareText });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setStatus('copied');
      setTimeout(() => setStatus('idle'), 3000);
    } catch {
      setStatus('error');
    }
  }, [shareText, t.appName]);

  return (
    <section className="space-y-4" aria-label={t.community.title}>
      <h2 className="text-2xl font-bold text-gray-900">{t.community.title}</h2>
      <p className="text-gray-700">{t.community.subtitle}</p>

      <div className="card bg-gradient-to-br from-blue-50 to-green-50 border-blue-200">
        <pre className="whitespace-pre-wrap text-sm text-gray-900 font-sans leading-relaxed">
          {shareText || t.impact.noData}
        </pre>
      </div>

      <button
        type="button"
        className="btn-primary w-full"
        onClick={handleShare}
        disabled={!shareText}
      >
        {status === 'copied' ? `✓ ${t.community.copied}` : t.community.shareCard}
      </button>

      <div aria-live="polite" className="text-sm text-center">
        {status === 'error' && <p className="text-red-700">{t.community.shareError}</p>}
      </div>
    </section>
  );
});

export default CommunityCard;
