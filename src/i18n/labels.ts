/**
 * Every UI label in English and Hindi. Hindi is a draft and must be checked by a Hindi speaker at
 * the godown before release. Item names, SKUs, racks and amounts are data and are not translated.
 */
export type Place = 'nav' | 'heading' | 'action' | 'column' | 'status' | 'text';
export interface Label { en: string; hi: string }

export const LABELS = {
  appName: { en: 'BolStock', hi: 'बोलस्टॉक' },
  position: { en: 'Position', hi: 'स्थिति' },
  home: { en: 'Today', hi: 'आज' },
  stockRegister: { en: 'Stock register', hi: 'स्टॉक रजिस्टर' },
  stock: { en: 'Stock', hi: 'स्टॉक' },
  money: { en: 'Money', hi: 'हिसाब' },
  positionToday: { en: 'Position on', hi: 'आज की स्थिति' },
  lowStock: { en: 'At or below reorder level', hi: 'कम स्टॉक' },
  expiringSoon: { en: 'Expiring within 30 days', hi: 'जल्द एक्सपायर' },
  agentCallLog: { en: 'Agent call log', hi: 'एजेंट कॉल' },
  addItem: { en: 'Add item', hi: 'नया आइटम' },
  signIn: { en: 'Sign in', hi: 'साइन इन' },
  signOut: { en: 'Sign out', hi: 'साइन आउट' },
  phone: { en: 'Phone number', hi: 'फ़ोन नंबर' },
  pin: { en: 'PIN', hi: 'पिन' },
  search: { en: 'Search', hi: 'खोजें' },
  all: { en: 'All', hi: 'सभी' },
  lowStockShort: { en: 'Low stock', hi: 'कम स्टॉक' },
  expiringShort: { en: 'Expiring', hi: 'एक्सपायरी' },
  item: { en: 'Item', hi: 'आइटम' },
  rack: { en: 'Rack', hi: 'रैक' },
  available: { en: 'Available', hi: 'उपलब्ध' },
  reorderAt: { en: 'Reorder at', hi: 'री-ऑर्डर' },
  rate: { en: 'Rate ₹', hi: 'दर' },
  status: { en: 'Status', hi: 'हालत' },
  reorder: { en: 'Reorder', hi: 'मँगाएँ' },
  ok: { en: 'OK', hi: 'ठीक' },
  daysLeft: { en: 'days left', hi: 'दिन बाकी' },
  expired: { en: 'Expired', hi: 'एक्सपायर' },
  recentMovements: { en: 'Recent movements', hi: 'हाल की आवक-जावक' },
  save: { en: 'Save item', hi: 'आइटम सेव करें' },
  cancel: { en: 'Cancel', hi: 'रद्द करें' },
  retry: { en: 'Try again', hi: 'फिर कोशिश करें' },
  darkTheme: { en: 'Dark theme', hi: 'डार्क थीम' },
  lightTheme: { en: 'Light theme', hi: 'लाइट थीम' },
  noAccess: { en: 'You don’t have access to this', hi: 'आपको यह देखने की अनुमति नहीं है' },
  notFound: { en: 'Page not found', hi: 'पेज नहीं मिला' },
  back: { en: 'Back to stock register', hi: 'स्टॉक रजिस्टर पर वापस' },
} as const satisfies Record<string, Label>;

export type LabelKey = keyof typeof LABELS;
