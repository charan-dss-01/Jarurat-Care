"use client";

import { LocateFixed, MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";

const defaultCenter = [20.5937, 78.9629];

async function reverseGeocode(lat, lng) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
  );
  if (!response.ok) {
    throw new Error("Unable to resolve address");
  }

  const data = await response.json();
  return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function LocationEvents({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

export default function LocationPickerMap({
  label,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  touched,
  onCoordinatesChange,
}) {
  const [coords, setCoords] = useState(null);
  const [mapError, setMapError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const hintText = useMemo(() => {
    if (touched && error) {
      return error;
    }
    if (mapError) {
      return mapError;
    }
    return helperText;
  }, [error, helperText, mapError, touched]);

  const hintColor = touched && error ? "text-red-200" : mapError ? "text-amber-200" : "text-gray-400";

  useEffect(() => {
    if (coords && onCoordinatesChange) {
      onCoordinatesChange(coords);
    }
  }, [coords, onCoordinatesChange]);

  const handlePick = async (lat, lng) => {
    setMapError("");
    setCoords({ lat, lng });
    onBlur?.();

    try {
      const address = await reverseGeocode(lat, lng);
      onChange(address);
    } catch {
      onChange(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      setMapError("Could not fetch full address, coordinates added instead.");
    }
  };

  const handleAutoDetect = () => {
    if (!navigator.geolocation) {
      setMapError("Geolocation is not available in this browser.");
      return;
    }

    setIsLocating(true);
    setMapError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        await handlePick(lat, lng);
        setIsLocating(false);
      },
      () => {
        setMapError("Unable to detect your location. Please pick on the map.");
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-gray-200">{label}</label>
        <button type="button" onClick={handleAutoDetect} className="btn-secondary px-3 py-1.5 text-xs" disabled={isLocating}>
          <LocateFixed className="mr-1 h-3.5 w-3.5" />
          {isLocating ? "Detecting..." : "Auto-Detect Location"}
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        <MapContainer
          key={coords ? `${coords.lat}-${coords.lng}` : "default"}
          center={coords ? [coords.lat, coords.lng] : defaultCenter}
          zoom={coords ? 13 : 5}
          className="h-56 w-full bg-gray-900 sm:h-64"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationEvents onPick={handlePick} />
          {coords ? (
            <CircleMarker center={[coords.lat, coords.lng]} radius={10} pathOptions={{ color: "#22d3ee", fillColor: "#06b6d4", fillOpacity: 0.8 }} />
          ) : null}
        </MapContainer>
      </div>

      <div className="rounded-lg border border-white/10 bg-gray-800/70 px-3 py-2.5">
        <div className="flex items-start gap-2 text-sm text-gray-200">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <div className="space-y-1">
            <p className="font-medium text-gray-100">Selected Location</p>
            <p className="text-xs text-gray-300">{value || "Click on map or use auto-detect to select location."}</p>
            {coords ? (
              <p className="text-xs text-cyan-200">Lat: {coords.lat.toFixed(5)} | Lng: {coords.lng.toFixed(5)}</p>
            ) : null}
          </div>
        </div>
      </div>

      <p className={`text-xs ${hintColor}`}>{hintText}</p>
    </div>
  );
}
