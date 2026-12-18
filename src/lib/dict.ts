import type { Locale } from './constants';

export const en = {
  nav_buy: 'Buy', nav_rent: 'Rent', nav_land: 'Land', all: 'All',
  post: 'Post a property', sign_in: 'Sign in', sign_out: 'Sign out', saved: 'Saved', my_listings: 'My listings',
  hero_title: 'Homes, land and rentals in all 25 districts',
  hero_sub: 'Search by district, price, or distance from where you are.',
  search: 'Search', district: 'District', any_district: 'Any district', prop_type: 'Property type', any_type: 'Any type',
  min_price: 'Min price (Rs)', max_price: 'Max price (Rs)', bedrooms: 'Bedrooms', any: 'Any',
  near_me: 'Search near me', near_me_on: 'Searching near your location', clear: 'Clear', radius: 'Within', keyword: 'Town or keyword',
  loc_denied: 'Location is blocked. Allow it in your browser settings, or pick a district.',
  featured: 'Featured', verified: 'Verified', browse_district: 'Browse by district', listings: 'listings', properties: 'properties',
  per_month: 'per month', per_night: 'per night', per_perch: 'per perch', bd: 'bd', ba: 'ba', perches: 'perches', acres: 'ac', sqft: 'sq ft', sqm: 'm²',
  no_results: 'No properties match these filters. Try a wider price range or a different district.',
  view_list: 'List', view_map: 'Map', sort_new: 'Newest', sort_low: 'Price, low to high', sort_high: 'Price, high to low',
  inq_title: 'Ask about this property', send_inquiry: 'Send inquiry', name: 'Your name', email: 'Email', phone: 'Phone', message: 'Message',
  inq_sent: 'Inquiry sent. The owner will get back to you.',
  inq_invalid: 'Check your name, email and message (at least 10 characters).',
  inq_error: 'We could not send your inquiry. Try again.',
  inq_demo: 'Sample mode: your inquiry was not saved.',
  save: 'Save', unsave: 'Saved',
  cat_house: 'House', cat_apartment: 'Apartment', cat_land: 'Land', cat_commercial: 'Commercial', cat_industrial: 'Industrial', cat_agricultural: 'Agricultural',
  for_sale: 'For sale', for_rent: 'For rent', long_term: 'Long-term', short_term: 'Short-term',
  details: 'Details', description: 'Description', location: 'Location', listing: 'Listing', type: 'Type',
  land_size: 'Land size', floor_area: 'Floor area', price_perch: 'Price per perch', listed: 'Listed',
  cta_title: 'Selling or renting out?', cta_body: 'Post your property for free. We review every listing before it goes live.',
  footer_note: 'Property marketplace for Sri Lanka.',
} as const;
export type Key = keyof typeof en;

const si: Partial<Record<Key, string>> = {
  nav_buy: 'මිලදී ගන්න', nav_rent: 'කුලියට', nav_land: 'ඉඩම්', all: 'සියල්ල',
  post: 'දේපළක් පළ කරන්න', sign_in: 'පිවිසෙන්න', sign_out: 'ඉවත් වන්න', saved: 'සුරැකි', my_listings: 'මගේ දැන්වීම්',
  hero_title: 'දිස්ත්‍රික්ක 25ටම නිවාස, ඉඩම් සහ කුලී දේපළ',
  hero_sub: 'දිස්ත්‍රික්කය, මිල හෝ ඔබට ඇති දුර අනුව සොයන්න.',
  search: 'සොයන්න', district: 'දිස්ත්‍රික්කය', any_district: 'ඕනෑම දිස්ත්‍රික්කයක්', prop_type: 'දේපළ වර්ගය', any_type: 'ඕනෑම වර්ගයක්',
  min_price: 'අවම මිල (රු.)', max_price: 'උපරිම මිල (රු.)', bedrooms: 'නිදන කාමර', any: 'ඕනෑම',
  near_me: 'මා අසල සොයන්න', near_me_on: 'ඔබේ ස්ථානය අසල සොයමින්', clear: 'මකන්න', radius: 'දුර', keyword: 'නගරය හෝ වචනයක්',
  featured: 'විශේෂිත', verified: 'සත්‍යාපිත', browse_district: 'දිස්ත්‍රික්කය අනුව බලන්න', listings: 'දැන්වීම්', properties: 'දේපළ',
  per_month: 'මසකට', per_night: 'රාත්‍රියකට', per_perch: 'පර්චසයකට', bd: 'කාමර', ba: 'නාන කාමර', perches: 'පර්චස්', acres: 'අක්කර', sqft: 'වර්ග අඩි', sqm: 'මී²',
  no_results: 'මෙම පෙරහන්වලට ගැළපෙන දේපළ නැත. මිල පරාසය පුළුල් කරන්න හෝ වෙනත් දිස්ත්‍රික්කයක් තෝරන්න.',
  view_list: 'ලැයිස්තුව', view_map: 'සිතියම', sort_new: 'අලුත්ම', sort_low: 'මිල: අඩුවේ සිට වැඩි', sort_high: 'මිල: වැඩියේ සිට අඩු',
  inq_title: 'මෙම දේපළ ගැන විමසන්න', send_inquiry: 'විමසුම යවන්න', name: 'ඔබේ නම', email: 'ඊමේල්', phone: 'දුරකථන', message: 'පණිවිඩය',
  inq_sent: 'විමසුම යවන ලදී. හිමිකරු ඔබ අමතනු ඇත.',
  save: 'සුරකින්න', unsave: 'සුරැකිණි',
  cat_house: 'නිවස', cat_apartment: 'මහල් නිවාසය', cat_land: 'ඉඩම', cat_commercial: 'වාණිජ', cat_industrial: 'කාර්මික', cat_agricultural: 'කෘෂිකාර්මික',
  for_sale: 'විකිණීමට', for_rent: 'කුලියට', long_term: 'දිගුකාලීන', short_term: 'කෙටිකාලීන',
  details: 'විස්තර', description: 'විස්තරය', location: 'ස්ථානය', listing: 'දැන්වීම', type: 'වර්ගය',
  land_size: 'ඉඩමේ ප්‍රමාණය', floor_area: 'ගෙබිම් ප්‍රමාණය', price_perch: 'පර්චසයක මිල', listed: 'පළ කළ දිනය',
  cta_title: 'විකුණනවාද, කුලියට දෙනවාද?', cta_body: 'ඔබේ දේපළ නොමිලේ පළ කරන්න. සෑම දැන්වීමක්ම පළ වීමට පෙර අපි පරීක්ෂා කරමු.',
  footer_note: 'ශ්‍රී ලංකාවේ දේපළ වෙළඳපොළ.',
};

const ta: Partial<Record<Key, string>> = {
  nav_buy: 'வாங்க', nav_rent: 'வாடகை', nav_land: 'நிலம்', all: 'அனைத்தும்',
  post: 'சொத்தை பதிவிடு', sign_in: 'உள்நுழை', sign_out: 'வெளியேறு', saved: 'சேமித்தவை', my_listings: 'என் பதிவுகள்',
  hero_title: '25 மாவட்டங்களிலும் வீடுகள், நிலம் மற்றும் வாடகை சொத்துகள்',
  hero_sub: 'மாவட்டம், விலை அல்லது உங்கள் இடத்திலிருந்து தூரம் மூலம் தேடுங்கள்.',
  search: 'தேடு', district: 'மாவட்டம்', any_district: 'எந்த மாவட்டமும்', prop_type: 'சொத்து வகை', any_type: 'எந்த வகையும்',
  min_price: 'குறைந்த விலை (ரூ.)', max_price: 'அதிக விலை (ரூ.)', bedrooms: 'படுக்கையறைகள்', any: 'ஏதேனும்',
  near_me: 'என் அருகில் தேடு', near_me_on: 'உங்கள் இடத்தின் அருகில் தேடுகிறது', clear: 'அழி', radius: 'தூரம்', keyword: 'நகரம் அல்லது சொல்',
  featured: 'சிறப்பு', verified: 'சரிபார்க்கப்பட்டது', browse_district: 'மாவட்டம் வாரியாக பார்க்க', listings: 'பதிவுகள்', properties: 'சொத்துகள்',
  per_month: 'மாதத்திற்கு', per_night: 'இரவுக்கு', per_perch: 'பர்ச்சுக்கு', bd: 'அறை', ba: 'குளியலறை', perches: 'பர்ச்சஸ்', acres: 'ஏக்கர்', sqft: 'சதுர அடி', sqm: 'ச.மீ',
  no_results: 'இந்த வடிகட்டிகளுக்கு பொருந்தும் சொத்துகள் இல்லை. விலை வரம்பை விரிவாக்கவும் அல்லது வேறு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.',
  view_list: 'பட்டியல்', view_map: 'வரைபடம்', sort_new: 'புதியவை', sort_low: 'விலை: குறைவு முதல் அதிகம்', sort_high: 'விலை: அதிகம் முதல் குறைவு',
  inq_title: 'இந்த சொத்து பற்றி கேளுங்கள்', send_inquiry: 'விசாரணை அனுப்பு', name: 'உங்கள் பெயர்', email: 'மின்னஞ்சல்', phone: 'தொலைபேசி', message: 'செய்தி',
  inq_sent: 'விசாரணை அனுப்பப்பட்டது. உரிமையாளர் உங்களைத் தொடர்புகொள்வார்.',
  save: 'சேமி', unsave: 'சேமிக்கப்பட்டது',
  cat_house: 'வீடு', cat_apartment: 'அடுக்குமாடி', cat_land: 'நிலம்', cat_commercial: 'வணிகம்', cat_industrial: 'தொழில்துறை', cat_agricultural: 'விவசாயம்',
  for_sale: 'விற்பனைக்கு', for_rent: 'வாடகைக்கு', long_term: 'நீண்டகாலம்', short_term: 'குறுகியகாலம்',
  details: 'விவரங்கள்', description: 'விளக்கம்', location: 'இடம்', listing: 'பதிவு', type: 'வகை',
  land_size: 'நிலத்தின் அளவு', floor_area: 'தரைப் பரப்பு', price_perch: 'பர்ச்சுக்கான விலை', listed: 'பதிவிட்ட நாள்',
  cta_title: 'விற்கிறீர்களா அல்லது வாடகைக்கு விடுகிறீர்களா?', cta_body: 'உங்கள் சொத்தை இலவசமாக பதிவிடுங்கள். ஒவ்வொரு பதிவும் வெளியாகும் முன் நாங்கள் சரிபார்க்கிறோம்.',
  footer_note: 'இலங்கைக்கான சொத்து சந்தை.',
};

export function tr(l: Locale, k: Key): string {
  return (l === 'si' ? si[k] : l === 'ta' ? ta[k] : undefined) ?? en[k];
}
