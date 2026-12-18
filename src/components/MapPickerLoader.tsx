'use client';
import dynamic from 'next/dynamic';
const MapPicker = dynamic(() => import('./MapPicker'), { ssr: false, loading: () => <div className="h-72 w-full bg-mist" /> });
export default MapPicker;
