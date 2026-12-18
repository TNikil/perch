'use client';
import dynamic from 'next/dynamic';
const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="h-[560px] w-full bg-mist" /> });
export default MapView;
export type { Pin } from './MapView';
