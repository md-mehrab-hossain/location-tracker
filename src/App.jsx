import { useState, useEffect, useCallback } from 'react';
import {
  Crosshair,
  Route,
  Settings,
  Menu,
  Locate,
} from 'lucide-react';
import useLocationTracker from './hooks/useLocationTracker';
import TrackerMap from './components/TrackerMap';
import Sidebar from './components/Sidebar';
import SettingsModal from './components/SettingsModal';
import Toast from './components/Toast';
import { getElapsedTime } from './utils/geo';

const DEFAULT_MAP_TILE = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

function App() {
  const tracker = useLocationTracker();
  const [autoCenter, setAutoCenter] = useState(true);
  const [showPath, setShowPath] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mapTileUrl, setMapTileUrl] = useState(DEFAULT_MAP_TILE);
  const [toast, setToast] = useState(null);
  const [elapsedTime, setElapsedTime] = useState('00:00:00');

  // Update elapsed time every second
  useEffect(() => {
    if (tracker.isTracking && tracker.startTime) {
      const interval = setInterval(() => {
        setElapsedTime(getElapsedTime(tracker.startTime));
      }, 1000);
      return () => clearInterval(interval);
    } else if (!tracker.isTracking) {
      setElapsedTime('00:00:00');
    }
  }, [tracker.isTracking, tracker.startTime]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleStart = useCallback(() => {
    tracker.startTracking();
    showToast('Tracking started! GPS is active.', 'success');
  }, [tracker, showToast]);

  const handleStop = useCallback(() => {
    tracker.stopTracking();
    showToast('Tracking paused.', 'info');
  }, [tracker, showToast]);

  const handleClear = useCallback(() => {
    if (window.confirm('Clear all tracking data? This cannot be undone.')) {
      tracker.clearHistory();
      showToast('All data cleared.', 'success');
    }
  }, [tracker, showToast]);

  const handleMapStyleChange = useCallback((url) => {
    setMapTileUrl(url);
    setSettingsOpen(false);
    showToast('Map style updated!', 'success');
  }, [showToast]);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        isTracking={tracker.isTracking}
        currentPosition={tracker.currentPosition}
        positions={tracker.positions}
        totalDistance={tracker.totalDistance}
        currentSpeed={tracker.currentSpeed}
        maxSpeed={tracker.maxSpeed}
        startTime={tracker.startTime}
        accuracy={tracker.accuracy}
        altitude={tracker.altitude}
        elapsedTime={elapsedTime}
        onStartTracking={handleStart}
        onStopTracking={handleStop}
        onClearHistory={handleClear}
        collapsed={sidebarCollapsed}
      />

      {/* Map Area */}
      <div className="map-wrapper">
        <TrackerMap
          currentPosition={tracker.currentPosition}
          positions={tracker.positions}
          isTracking={tracker.isTracking}
          autoCenter={autoCenter}
          showPath={showPath}
          accuracy={tracker.accuracy}
          mapTileUrl={mapTileUrl}
        />

        {/* Toggle Sidebar Button (mobile / collapsed) */}
        <button
          className="map-btn toggle-sidebar-btn"
          onClick={() => setSidebarCollapsed((c) => !c)}
          data-tooltip="Toggle sidebar"
          id="btn-toggle-sidebar"
          style={{ display: sidebarCollapsed ? 'flex' : undefined }}
        >
          <Menu size={20} />
        </button>

        {/* Map Overlay Controls */}
        <div className="map-overlay-controls">
          <button
            className={`map-btn ${autoCenter ? 'active' : ''}`}
            onClick={() => setAutoCenter((v) => !v)}
            data-tooltip="Auto-center"
            id="btn-auto-center"
          >
            <Crosshair size={20} />
          </button>

          <button
            className={`map-btn ${showPath ? 'active' : ''}`}
            onClick={() => setShowPath((v) => !v)}
            data-tooltip="Show route"
            id="btn-toggle-path"
          >
            <Route size={20} />
          </button>

          <button
            className="map-btn"
            onClick={() => setSettingsOpen(true)}
            data-tooltip="Settings"
            id="btn-settings"
          >
            <Settings size={20} />
          </button>
        </div>

        {/* Error Display */}
        {tracker.error && (
          <div
            style={{
              position: 'absolute',
              bottom: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(239, 68, 68, 0.9)',
              backdropFilter: 'blur(12px)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              fontWeight: 500,
              zIndex: 999,
              maxWidth: '90%',
              textAlign: 'center',
            }}
          >
            ⚠️ {tracker.error}
          </div>
        )}
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        mapTileUrl={mapTileUrl}
        onMapStyleChange={handleMapStyleChange}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
