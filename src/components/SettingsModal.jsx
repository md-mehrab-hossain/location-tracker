import { Settings, X } from 'lucide-react';

const MAP_STYLES = [
  {
    name: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    preview: '🌑',
  },
  {
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    preview: '🛰️',
  },
  {
    name: 'Light',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    preview: '☀️',
  },
  {
    name: 'Streets',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    preview: '🗺️',
  },
  {
    name: 'Topo',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    preview: '⛰️',
  },
];

/**
 * Settings modal for map style and preferences.
 */
export default function SettingsModal({ isOpen, onClose, mapTileUrl, onMapStyleChange }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} id="settings-modal">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <Settings size={20} />
          Settings
          <button
            className="btn btn-secondary btn-icon"
            onClick={onClose}
            style={{ marginLeft: 'auto', width: 32, height: 32 }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-field">
          <label>Map Style</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {MAP_STYLES.map((style) => (
              <button
                key={style.name}
                className="btn btn-secondary"
                onClick={() => onMapStyleChange(style.url)}
                style={{
                  justifyContent: 'flex-start',
                  borderColor: mapTileUrl === style.url ? 'var(--accent-primary)' : undefined,
                  background: mapTileUrl === style.url ? 'rgba(59,130,246,0.08)' : undefined,
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{style.preview}</span>
                <span>{style.name}</span>
                {mapTileUrl === style.url && (
                  <span style={{ marginLeft: 'auto', color: 'var(--accent-primary)', fontSize: '0.75rem' }}>
                    Active
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export { MAP_STYLES };
