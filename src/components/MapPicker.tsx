'use client';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from 'react-leaflet';

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.setView(center, Math.max(map.getZoom(), 12)); }, [center, map]);
  return null;
}
function Clicks({ onPick }: { onPick: (p: { lat: number; lng: number }) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }) });
  return null;
}

export default function MapPicker({ center, pin, onPick }: { center: [number, number]; pin: { lat: number; lng: number } | null; onPick: (p: { lat: number; lng: number }) => void }) {
  const c: [number, number] = pin ? [pin.lat, pin.lng] : center;
  return (
    <MapContainer center={c} zoom={12} className="h-72 w-full border border-line">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Recenter center={c} />
      <Clicks onPick={onPick} />
      {pin && <CircleMarker center={[pin.lat, pin.lng]} radius={9} pathOptions={{ color: '#101B2D', fillColor: '#F0B31A', fillOpacity: 1, weight: 3 }} />}
    </MapContainer>
  );
}
