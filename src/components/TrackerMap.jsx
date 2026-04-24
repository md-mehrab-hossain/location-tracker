import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { formatTime, formatCoords } from '../utils/geo';

// Fix default marker icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom current position marker
const currentPosIcon = L.divIcon({
  className: 'current-pos-marker',
  html: `
    <div style="
      width: 20px;
      height: 20px;
      background: linear-gradient(135deg, #3b82f6, #06b6d4);
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 15px rgba(59,130,246,0.5), 0 2px 8px rgba(0,0,0,0.3);
      position: relative;
    ">
      <div style="
        position: absolute;
        inset: -12px;
        border: 2px solid rgba(59,130,246,0.3);
        border-radius: 50%;
        animation: markerPulse 2s infinite;
      "></div>
    </div>
    <style>
      @keyframes markerPulse {
        0% { transform: scale(0.8); opacity: 1; }
        100% { transform: scale(2); opacity: 0; }
      }
    </style>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -15],
});

// Start position marker
const startIcon = L.divIcon({
  className: 'start-marker',
  html: `
    <div style="
      width: 16px;
      height: 16px;
      background: #22c55e;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 10px rgba(34,197,94,0.4), 0 2px 6px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  popupAnchor: [0, -12],
});

/**
 * Component that auto-pans the map to the current position.
 */
function MapAutoCenter({ position, autoCenter }) {
  const map = useMap();

  useEffect(() => {
    if (position && autoCenter) {
      map.setView([position.lat, position.lng], map.getZoom(), {
        animate: true,
        duration: 0.5,
      });
    }
  }, [position, autoCenter, map]);

  return null;
}

/**
 * Interactive map component for the location tracker.
 */
export default function TrackerMap({
  currentPosition,
  positions,
  isTracking,
  autoCenter,
  showPath,
  accuracy,
  mapTileUrl,
}) {
  const mapRef = useRef(null);

  const defaultCenter = [23.8103, 90.4125]; // Dhaka, Bangladesh
  const center = currentPosition
    ? [currentPosition.lat, currentPosition.lng]
    : defaultCenter;

  const pathCoords = positions.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer
      center={center}
      zoom={16}
      className="map-container"
      ref={mapRef}
      zoomControl={true}
      attributionControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
        url={mapTileUrl || 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'}
      />

      <MapAutoCenter position={currentPosition} autoCenter={autoCenter} />

      {/* Accuracy circle */}
      {currentPosition && accuracy && accuracy < 100 && (
        <Circle
          center={[currentPosition.lat, currentPosition.lng]}
          radius={accuracy}
          pathOptions={{
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: 0.08,
            weight: 1,
            opacity: 0.3,
          }}
        />
      )}

      {/* Route path */}
      {showPath && pathCoords.length > 1 && (
        <>
          {/* Glow effect */}
          <Polyline
            positions={pathCoords}
            pathOptions={{
              color: '#3b82f6',
              weight: 8,
              opacity: 0.15,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
          {/* Main path */}
          <Polyline
            positions={pathCoords}
            pathOptions={{
              color: '#3b82f6',
              weight: 3,
              opacity: 0.9,
              lineCap: 'round',
              lineJoin: 'round',
              dashArray: null,
            }}
          />
        </>
      )}

      {/* Start marker */}
      {positions.length > 0 && (
        <Marker
          position={[positions[0].lat, positions[0].lng]}
          icon={startIcon}
        >
          <Popup>
            <div className="popup-title">📍 Start Point</div>
            <div className="popup-detail">
              {formatCoords(positions[0].lat, positions[0].lng)}
            </div>
            <div className="popup-detail">
              {formatTime(positions[0].timestamp)}
            </div>
          </Popup>
        </Marker>
      )}

      {/* Current position marker */}
      {currentPosition && (
        <Marker
          position={[currentPosition.lat, currentPosition.lng]}
          icon={currentPosIcon}
        >
          <Popup>
            <div className="popup-title">📌 Current Location</div>
            <div className="popup-detail">
              {formatCoords(currentPosition.lat, currentPosition.lng)}
            </div>
            <div className="popup-detail">
              Accuracy: {accuracy ? `±${Math.round(accuracy)}m` : 'N/A'}
            </div>
            <div className="popup-detail">
              {formatTime(currentPosition.timestamp)}
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
