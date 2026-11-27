import React, { useState } from 'react';
import { AQI_BREAKPOINTS } from '../lib/config';
import type { Translations } from '../lib/i18n';

interface AqiGuideCardProps {
  guide: Translations['guide'];
}

/**
 * Collapsible beginner-friendly explainer for AQI, PM2.5, exposure budget units,
 * and US EPA AQI emoji/color signs in English, Hindi, and Tamil.
 */
const AqiGuideCard = React.memo(function AqiGuideCard({ guide }: AqiGuideCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="card" aria-label={guide.title}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900">{guide.title}</h3>
          <p className="text-xs text-gray-700">{guide.subtitle}</p>
        </div>
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5 text-xs shrink-0"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls="aqi-beginner-guide"
        >
          {expanded ? guide.hide : guide.show}
        </button>
      </div>

      {expanded && (
        <div id="aqi-beginner-guide" className="mt-4 pt-4 border-t border-gray-200 space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700 mb-2">
              {guide.metricsHeading}
            </h4>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {guide.metrics.map((item) => (
                <div key={item.term} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200">
                  <dt className="font-bold text-gray-900">{item.term}</dt>
                  <dd className="text-gray-700 mt-0.5 leading-relaxed">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700 mb-2">
              {guide.signsHeading}
            </h4>
            <ul className="space-y-1.5 text-xs">
              {AQI_BREAKPOINTS.map((bp) => (
                <li
                  key={bp.label}
                  className="flex items-start gap-2.5 p-2 rounded-lg bg-gray-50 border border-gray-200"
                >
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold shrink-0 mt-0.5"
                    style={{ backgroundColor: bp.color, color: bp.textColor }}
                    aria-hidden="true"
                  >
                    {bp.icon}
                  </span>
                  <div>
                    <p className="font-bold text-gray-900">
                      {bp.min}–{bp.max}: {bp.label}
                    </p>
                    <p className="text-gray-700">{guide.signs[bp.label]}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
});

export default AqiGuideCard;
