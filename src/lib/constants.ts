export type Locale = 'en' | 'si' | 'ta';
export type Currency = 'LKR' | 'USD';

export const DISTRICTS = [
  { id: 'Ampara', si: 'අම්පාර', ta: 'அம்பாறை', lat: 7.30, lng: 81.67 },
  { id: 'Anuradhapura', si: 'අනුරාධපුරය', ta: 'அனுராதபுரம்', lat: 8.34, lng: 80.41 },
  { id: 'Badulla', si: 'බදුල්ල', ta: 'பதுளை', lat: 6.99, lng: 81.06 },
  { id: 'Batticaloa', si: 'මඩකලපුව', ta: 'மட்டக்களப்பு', lat: 7.71, lng: 81.69 },
  { id: 'Colombo', si: 'කොළඹ', ta: 'கொழும்பு', lat: 6.93, lng: 79.86 },
  { id: 'Galle', si: 'ගාල්ල', ta: 'காலி', lat: 6.03, lng: 80.22 },
  { id: 'Gampaha', si: 'ගම්පහ', ta: 'கம்பஹா', lat: 7.09, lng: 79.99 },
  { id: 'Hambantota', si: 'හම්බන්තොට', ta: 'அம்பாந்தோட்டை', lat: 6.12, lng: 81.12 },
  { id: 'Jaffna', si: 'යාපනය', ta: 'யாழ்ப்பாணம்', lat: 9.66, lng: 80.01 },
  { id: 'Kalutara', si: 'කළුතර', ta: 'களுத்துறை', lat: 6.58, lng: 79.96 },
  { id: 'Kandy', si: 'මහනුවර', ta: 'கண்டி', lat: 7.29, lng: 80.63 },
  { id: 'Kegalle', si: 'කෑගල්ල', ta: 'கேகாலை', lat: 7.25, lng: 80.35 },
  { id: 'Kilinochchi', si: 'කිලිනොච්චිය', ta: 'கிளிநொச்சி', lat: 9.40, lng: 80.40 },
  { id: 'Kurunegala', si: 'කුරුණෑගල', ta: 'குருநாகல்', lat: 7.49, lng: 80.37 },
  { id: 'Mannar', si: 'මන්නාරම', ta: 'மன்னார்', lat: 8.98, lng: 79.90 },
  { id: 'Matale', si: 'මාතලේ', ta: 'மாத்தளை', lat: 7.47, lng: 80.62 },
  { id: 'Matara', si: 'මාතර', ta: 'மாத்தறை', lat: 5.95, lng: 80.55 },
  { id: 'Monaragala', si: 'මොණරාගල', ta: 'மொணராகலை', lat: 6.87, lng: 81.35 },
  { id: 'Mullaitivu', si: 'මුලතිව්', ta: 'முல்லைத்தீவு', lat: 9.27, lng: 80.81 },
  { id: 'Nuwara Eliya', si: 'නුවරඑළිය', ta: 'நுவரெலியா', lat: 6.97, lng: 80.77 },
  { id: 'Polonnaruwa', si: 'පොළොන්නරුව', ta: 'பொலன்னறுவை', lat: 7.94, lng: 81.00 },
  { id: 'Puttalam', si: 'පුත්තලම', ta: 'புத்தளம்', lat: 8.03, lng: 79.83 },
  { id: 'Ratnapura', si: 'රත්නපුරය', ta: 'இரத்தினபுரி', lat: 6.68, lng: 80.40 },
  { id: 'Trincomalee', si: 'ත්‍රිකුණාමලය', ta: 'திருகோணமலை', lat: 8.57, lng: 81.23 },
  { id: 'Vavuniya', si: 'වවුනියාව', ta: 'வவுனியா', lat: 8.75, lng: 80.50 },
];
export const dname = (d: { id: string; si: string; ta: string }, l: Locale) => (l === 'si' ? d.si : l === 'ta' ? d.ta : d.id);
export const districtById = (id?: string | null) => DISTRICTS.find((d) => d.id === id);

export const CATEGORIES = ['house', 'apartment', 'land', 'commercial', 'industrial', 'agricultural'] as const;
export type Category = (typeof CATEGORIES)[number];

export const PERCHES_PER_ACRE = 160;
export const SQFT_PER_SQM = 10.7639;
/** Placeholder rate. Replace with a daily fetched rate in a later phase. */
export const LKR_PER_USD = 300;
export const COLOMBO = { lat: 6.9271, lng: 79.8612 };
