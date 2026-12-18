import type { Category } from './constants';
export type ListingType = 'sale' | 'rent';
export type Status = 'pending' | 'approved' | 'rejected' | 'closed';
export interface Property {
  id: string; owner_id: string | null; title: string; description: string | null;
  listing_type: ListingType; category: Category; rent_term: 'long' | 'short' | null;
  price: number; district: string; city: string | null; address: string | null;
  lat: number | null; lng: number | null;
  bedrooms: number | null; bathrooms: number | null; land_perches: number | null; floor_sqft: number | null;
  contact_whatsapp: string | null; status: Status; featured: boolean; verified: boolean; created_at: string; images: string[];
}
export interface Filters {
  type?: ListingType; category?: string; district?: string; min?: number; max?: number; beds?: number; q?: string;
  lat?: number; lng?: number; radius?: number; sort?: 'new' | 'price_asc' | 'price_desc';
}
