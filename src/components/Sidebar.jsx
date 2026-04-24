import {
  MapPin,
  Navigation,
  Gauge,
  Route,
  Clock,
  Crosshair,
  Mountain,
  Zap,
} from 'lucide-react';
import { formatDistance, formatSpeed, formatCoords, formatTime } from '../utils/geo';

/**
 * Sidebar component displaying tracking stats, coordinates, and history.
 */
export default function Sidebar({
  isTracking,
  currentPosition,
  positions,
  totalDistance,
  currentSpeed,
  maxSpeed,
  startTime,
  accuracy,
  altitude,
  elapsedTime,
  onStartTracking,
  onStopTracking,
  onClearHistory,
  collapsed,
}) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} id="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Navigation size={22} />
          </div>
          <h1>TrackPulse</h1>
        </div>
        <p className="sidebar-brand-tagline">Real-time Location Tracker</p>

        {/* Tracking Status */}
        <div className={`tracking-status ${isTracking ? 'active' : 'inactive'}`}>
          <span className={`status-dot ${isTracking ? 'active' : 'inactive'}`} />
          <span>{isTracking ? 'Tracking Active' : 'Tracking Inactive'}</span>
          {isTracking && (
            <span style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              {elapsedTime}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="sidebar-content">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card" id="stat-distance">
            <div className="stat-icon blue">
              <Route size={16} />
            </div>
            <div className="stat-label">Distance</div>
            <div className="stat-value">
              {totalDistance >= 1000
                ? (totalDistance / 1000).toFixed(2)
                : Math.round(totalDistance)}
              <span className="stat-unit">
                {totalDistance >= 1000 ? 'km' : 'm'}
              </span>
            </div>
          </div>

          <div className="stat-card" id="stat-speed">
            <div className="stat-icon cyan">
              <Gauge size={16} />
            </div>
            <div className="stat-label">Speed</div>
            <div className="stat-value">
              {formatSpeed(currentSpeed)}
              <span className="stat-unit">km/h</span>
            </div>
          </div>

          <div className="stat-card" id="stat-max-speed">
            <div className="stat-icon orange">
              <Zap size={16} />
            </div>
            <div className="stat-label">Max Speed</div>
            <div className="stat-value">
              {formatSpeed(maxSpeed)}
              <span className="stat-unit">km/h</span>
            </div>
          </div>

          <div className="stat-card" id="stat-points">
            <div className="stat-icon green">
              <MapPin size={16} />
            </div>
            <div className="stat-label">Points</div>
            <div className="stat-value">
              {positions.length}
              <span className="stat-unit">pts</span>
            </div>
          </div>
        </div>

        {/* Current Coordinates */}
        <div className="coordinates-section">
          <div className="section-title">Current Position</div>
          <div className="coord-card">
            <div className="coord-row">
              <span className="coord-label">Latitude</span>
              <span className="coord-value">
                {currentPosition ? currentPosition.lat.toFixed(6) : '—'}
              </span>
            </div>
            <div className="coord-row">
              <span className="coord-label">Longitude</span>
              <span className="coord-value">
                {currentPosition ? currentPosition.lng.toFixed(6) : '—'}
              </span>
            </div>
            <div className="coord-row">
              <span className="coord-label">Accuracy</span>
              <span className="coord-value">
                {accuracy ? `±${Math.round(accuracy)} m` : '—'}
              </span>
            </div>
            <div className="coord-row">
              <span className="coord-label">Altitude</span>
              <span className="coord-value">
                {altitude != null ? `${Math.round(altitude)} m` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Location History */}
        <div className="history-section">
          <div className="section-title">Location History</div>
          {positions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <MapPin size={24} />
              </div>
              <p>No location data yet. Start tracking to see your route history.</p>
            </div>
          ) : (
            <div className="history-list">
              {[...positions].reverse().slice(0, 30).map((pos, idx) => (
                <div className="history-item" key={pos.timestamp + idx} id={`history-${idx}`}>
                  <div className="history-index">{positions.length - idx}</div>
                  <div className="history-details">
                    <div className="history-coords">
                      {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}
                    </div>
                    <div className="history-time">
                      {formatTime(pos.timestamp)}
                      {pos.speed > 0 && ` • ${formatSpeed(pos.speed)} km/h`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Controls */}
      <div className="sidebar-footer">
        <div className="controls-row">
          {!isTracking ? (
            <button className="btn btn-primary" onClick={onStartTracking} id="btn-start">
              <Navigation size={18} />
              Start Tracking
            </button>
          ) : (
            <button className="btn btn-danger" onClick={onStopTracking} id="btn-stop">
              <span style={{ width: 14, height: 14, background: 'white', borderRadius: 3, display: 'inline-block' }} />
              Stop Tracking
            </button>
          )}
        </div>
        {positions.length > 0 && (
          <button className="btn btn-clear" onClick={onClearHistory} id="btn-clear">
            Clear All Data
          </button>
        )}
      </div>
    </aside>
  );
}
