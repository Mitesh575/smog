import React, { useCallback, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { getTranslations } from '../lib/i18n';

/**
 * Render a clean visual summary PNG card on an offscreen canvas.
 * Returns null if 2D canvas rendering is unsupported in the environment.
 */
function renderCommunityCardPng(lines: string[], accentColor: string): Promise<Blob | null> {
  if (typeof document === 'undefined') return Promise.resolve(null);
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 18, canvas.height);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(lines[0] ?? 'Smog Budget', 46, 60);

  ctx.fillStyle = '#1e293b';
  ctx.font = '20px sans-serif';
  let y = 115;
  for (const line of lines.slice(1)) {
    if (!line.trim()) {
      y += 14;
      continue;
    }
    ctx.fillText(line.slice(0, 72), 46, y);
    y += 38;
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

/**
 * One-tap shareable & downloadable PNG community card for family or neighborhood groups.
 */
const CommunityCard = React.memo(function CommunityCard() {
  const { state } = useAppContext();
  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);
  const [status, setStatus] = useState<'idle' | 'copied' | 'downloaded' | 'error'>('idle');

  const cardLines = useMemo(() => {
    if (!state.profile || !state.aqiData) return [];

    const budgetLines = state.impact
      ? [
          `📉 ${t.impact.withoutPlan}: ${Math.round(state.impact.budgetUsedWithout)}%`,
          `✅ ${t.impact.withPlan}: ${Math.round(state.impact.budgetUsedWith)}%`,
          `🛡️ ${t.impact.saved}: ~${Math.round(state.impact.totalSaved)} µg·h/m³ (${t.impact.dailyLabel}) / ~${Math.round(state.impact.weeklySaved)} µg·h/m³ (${t.impact.weeklyExposureLabel})`,
          ...(state.impact.co2Saved > 0
            ? [
                `🌱 ${t.impact.co2Saved}: ~${Math.round(state.impact.co2Saved)} ${t.impact.grams} (${t.impact.dailyLabel}) / ~${Math.round(state.impact.weeklyCo2Saved)} ${t.impact.grams} (${t.impact.weeklyCo2Label})`,
              ]
            : []),
        ]
      : [t.impact.noData];

    return [
      `🌫️ ${t.appName} — ${state.profile.city}`,
      `📊 US AQI: ${Math.round(state.aqiData.usAqi)} (${state.aqiData.category.label})`,
      `💨 PM2.5: ${Math.round(state.aqiData.pm25)} µg/m³`,
      ...budgetLines,
      '',
      `⚠️ ${t.common.disclaimer}`,
    ];
  }, [state.profile, state.aqiData, state.impact, t]);

  const shareText = useMemo(() => cardLines.join('\n'), [cardLines]);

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

  const handleDownloadPng = useCallback(async () => {
    if (!state.aqiData || cardLines.length === 0) return;
    const blob = await renderCommunityCardPng(cardLines, state.aqiData.category.color);
    if (!blob) {
      setStatus('error');
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smog-budget-plan.png';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('downloaded');
    setTimeout(() => setStatus('idle'), 3000);
  }, [cardLines, state.aqiData]);

  return (
    <section className="space-y-4" aria-label={t.community.title}>
      <h2 className="text-2xl font-bold text-gray-900">{t.community.title}</h2>
      <p className="text-gray-700">{t.community.subtitle}</p>

      <div className="card bg-gradient-to-br from-blue-50 to-green-50 border-blue-200">
        <pre className="whitespace-pre-wrap text-sm text-gray-900 font-sans leading-relaxed">
          {shareText || t.impact.noData}
        </pre>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          className="btn-primary w-full"
          onClick={handleShare}
          disabled={!shareText}
        >
          {status === 'copied' ? `✓ ${t.community.copied}` : t.community.shareCard}
        </button>

        <button
          type="button"
          className="btn-secondary w-full"
          onClick={handleDownloadPng}
          disabled={!shareText}
        >
          {status === 'downloaded' ? `✓ ${t.community.downloaded}` : t.community.downloadPng}
        </button>
      </div>

      <div aria-live="polite" className="text-sm text-center">
        {status === 'error' && <p className="text-red-700">{t.community.shareError}</p>}
      </div>
    </section>
  );
});

export default CommunityCard;
