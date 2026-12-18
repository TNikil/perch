'use client';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';

export interface Pin { id: string; lat: number; lng: number; label: string; title: string; href: string }

function Fit({ pins }: { pins: Pin[] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length === 0) return;
    if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 13);
    else map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 14 });
  }, [pins, map]);
  return null;
}

export default function MapView({ pins }: { pins: Pin[] }) {
  return (
    <MapContainer center={[7.8, 80.7]} zoom={7} scrollWheelZoom={false} className="h-[560px] w-full border border-line">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit pins={pins} />
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={L.divIcon({ className: '', html: `<div class="pin">${p.label}</div>`, iconSize: [0, 0] })}>
          <Popup><a href={p.href} className="font-semibold text-sapphire underline">{p.title}</a></Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
