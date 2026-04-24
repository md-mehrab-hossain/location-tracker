import { useState, useEffect, useRef, useCallback } from 'react';
import { haversineDistance } from '../utils/geo';

const STORAGE_KEY = 'trackpulse_data';

/**
 * Custom hook for managing geolocation tracking.
 */
export default function useLocationTracker() {
  const [isTracking, setIsTracking] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [positions, setPositions] = useState([]);
  const [error, setError] = useState(null);
  const [totalDistance, setTotalDistance] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [altitude, setAltitude] = useState(null);

  const watchIdRef = useRef(null);
  const lastPositionRef = useRef(null);

  // Load saved data on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.positions?.length > 0) {
          setPositions(data.positions);
          setTotalDistance(data.totalDistance || 0);
          setMaxSpeed(data.maxSpeed || 0);
        }
      }
    } catch (e) {
      console.warn('Failed to load saved data:', e);
    }
  }, []);

  // Save data whenever positions change
  useEffect(() => {
    if (positions.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          positions,
          totalDistance,
          maxSpeed,
        }));
      } catch (e) {
        console.warn('Failed to save data:', e);
      }
    }
  }, [positions, totalDistance, maxSpeed]);

  const handlePositionUpdate = useCallback((position) => {
    const { latitude, longitude, speed, accuracy: acc, altitude: alt } = position.coords;
    const timestamp = position.timestamp;

    const newPos = {
      lat: latitude,
      lng: longitude,
      timestamp,
      speed: speed || 0,
      accuracy: acc,
      altitude: alt,
    };

    setCurrentPosition(newPos);
    setAccuracy(acc);
    setAltitude(alt);

    // Update speed
    const currentSpd = speed || 0;
    setCurrentSpeed(currentSpd);
    setMaxSpeed((prev) => Math.max(prev, currentSpd));

    // Calculate distance from last position
    if (lastPositionRef.current) {
      const dist = haversineDistance(
        lastPositionRef.current.lat,
        lastPositionRef.current.lng,
        latitude,
        longitude
      );
      // Only add distance if it's meaningful (more than 2m to filter GPS jitter)
      if (dist > 2) {
        setTotalDistance((prev) => prev + dist);
        lastPositionRef.current = newPos;
        setPositions((prev) => [...prev, newPos]);
      }
    } else {
      lastPositionRef.current = newPos;
      setPositions((prev) => [...prev, newPos]);
    }

    setError(null);
  }, []);

  const handleError = useCallback((err) => {
    setError(err.message);
    console.error('Geolocation error:', err);
  }, []);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsTracking(true);
    setStartTime(Date.now());
    setError(null);

    // Get initial position
    navigator.geolocation.getCurrentPosition(
      handlePositionUpdate,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );

    // Watch for position changes
    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePositionUpdate,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }, [handlePositionUpdate, handleError]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setCurrentSpeed(0);
  }, []);

  const clearHistory = useCallback(() => {
    stopTracking();
    setPositions([]);
    setTotalDistance(0);
    setCurrentSpeed(0);
    setMaxSpeed(0);
    setStartTime(null);
    setCurrentPosition(null);
    setAccuracy(null);
    setAltitude(null);
    lastPositionRef.current = null;
    localStorage.removeItem(STORAGE_KEY);
  }, [stopTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    isTracking,
    currentPosition,
    positions,
    error,
    totalDistance,
    currentSpeed,
    maxSpeed,
    startTime,
    accuracy,
    altitude,
    startTracking,
    stopTracking,
    clearHistory,
  };
}
