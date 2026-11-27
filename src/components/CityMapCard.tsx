import React, { useMemo, useState } from 'react';

interface CityMapCardProps {
  city: string;
  latitude: number;
  longitude: number;
  title: string;
  showLabel: string;
  hideLabel: string;
  externalLabel: string;
}

const MAP_BBOX_DELTA = 0.08;

/** Build a bounding-box OpenStreetMap embed URL around the selected city coordinates. */
function buildOsmEmbedUrl(lat: number, lon: number): string {
  const minLon = (lon - MAP_BBOX_DELTA).toFixed(4);
  const minLat = (lat - MAP_BBOX_DELTA).toFixed(4);
  const maxLon = (lon + MAP_BBOX_DELTA).toFixed(4);
  const maxLat = (lat + MAP_BBOX_DELTA).toFixed(4);
  const params = new URLSearchParams({
    bbox: `${minLon},${minLat},${maxLon},${maxLat}`,
    layer: 'mapnik',
    marker: `${lat.toFixed(4)},${lon.toFixed(4)}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
}

function buildOsmLinkUrl(lat: number, lon: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat.toFixed(4)}&mlon=${lon.toFixed(4)}#map=12/${lat.toFixed(4)}/${lon.toFixed(4)}`;
}

function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${ns}, ${Math.abs(lon).toFixed(2)}° ${ew}`;
}

/**
 * Zero-dependency OpenStreetMap city pin card for verifying live location coordinates.
 */
const CityMapCard = React.memo(function CityMapCard({
  city,
  latitude,
  longitude,
  title,
  showLabel,
  hideLabel,
  externalLabel,
}: CityMapCardProps) {
  const [expanded, setExpanded] = useState(true);

  const embedUrl = useMemo(() => buildOsmEmbedUrl(latitude, longitude), [latitude, longitude]);
  const externalUrl = useMemo(() => buildOsmLinkUrl(latitude, longitude), [latitude, longitude]);
  const coordsText = useMemo(() => formatCoords(latitude, longitude), [latitude, longitude]);

  return (
    <section className="card" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-700">
            {city} • {coordsText}
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5 text-xs"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls="city-map-frame"
        >
          {expanded ? hideLabel : showLabel}
        </button>
      </div>

      {expanded && (
        <div id="city-map-frame" className="mt-3 space-y-2">
          <iframe
            key={embedUrl}
            title={`${title}: ${city}`}
            src={embedUrl}
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-56 rounded-lg border border-gray-300 bg-gray-100"
          />
          <div className="text-right">
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-blue-700 underline hover:text-blue-900 inline-flex items-center min-h-[44px]"
            >
              {externalLabel}
            </a>
          </div>
        </div>
      )}
    </section>
  );
});

export default CityMapCard;
