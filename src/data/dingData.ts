export type CountryCode = 'ET' | 'MX' | 'IN' | 'PH' | 'SD' | 'EG' | 'NG' | 'US' | 'GB';
export type RegionFilter = 'all' | 'africa' | 'americas' | 'asia' | 'europe';
export type ViewName = 'home' | 'countries' | 'promotions' | 'giftcards' | 'esim' | 'help' | 'account';
export type ProductType = 'topup' | 'giftcards' | 'esim';
export type PaymentMethod = 'Visa / Card' | 'PayPal' | 'Apple Pay' | 'Google Pay';
export type LanguageCode = 'EN' | 'AM' | 'ES' | 'FR' | 'AR';

export interface CountryInfo {
  id: CountryCode;
  name: string;
  selectLabel: string;
  code: string;
  operator: string;
  operatorsSummary: string;
  rate: number;
  currency: string;
  placeholder: string;
  flag: string;
  region: Exclude<RegionFilter, 'all'>;
  searchTerms: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  vipPoints: number;
  preferredLanguage: LanguageCode;
}

export interface TransactionRecord {
  id: string;
  productType: 'topup' | 'giftcard' | 'esim';
  countryCode: string;
  recipientTarget: string;
  operatorName: string;
  amountUsd: number;
  localValueDisplay: string;
  paymentMethod: string;
  status: 'delivered' | 'active';
  deliveryCode: string;
  promoApplied: string;
  createdAtMs: number;
  createdAtLabel: string;
}

export interface SavedContact {
  id: string;
  label: string;
  countryCode: CountryCode;
  phoneNumber: string;
  operatorName: string;
  createdAtMs: number;
}

export interface AutoTopUpSchedule {
  id: string;
  recipientLabel: string;
  countryCode: CountryCode;
  phoneNumber: string;
  operatorName: string;
  amountUsd: number;
  frequencyDays: 7 | 14 | 30;
  status: 'active' | 'paused';
  createdAtMs: number;
}

export interface SupportMessageRecord {
  id: string;
  sender: 'support' | 'user';
  text: string;
  createdAtMs: number;
}

export const COUNTRIES: Record<CountryCode, CountryInfo> = {
  ET: {
    id: 'ET',
    name: 'Ethiopia',
    selectLabel: 'Ethiopia (+251)',
    code: '+251',
    operator: 'Ethio Telecom',
    operatorsSummary: 'Ethio Telecom · Safaricom',
    rate: 129,
    currency: 'ETB',
    placeholder: '911 234 567',
    flag: '🇪🇹',
    region: 'africa',
    searchTerms: 'ethiopia ethio telecom safaricom +251',
  },
  MX: {
    id: 'MX',
    name: 'Mexico',
    selectLabel: 'Mexico (+52)',
    code: '+52',
    operator: 'Telcel Mexico',
    operatorsSummary: 'Telcel · AT&T · Movistar',
    rate: 20.2,
    currency: 'MXN',
    placeholder: '55 1234 5678',
    flag: '🇲🇽',
    region: 'americas',
    searchTerms: 'mexico telcel att movistar +52',
  },
  IN: {
    id: 'IN',
    name: 'India',
    selectLabel: 'India (+91)',
    code: '+91',
    operator: 'Airtel India',
    operatorsSummary: 'Airtel · Jio · Vi',
    rate: 84.5,
    currency: 'INR',
    placeholder: '98765 43210',
    flag: '🇮🇳',
    region: 'asia',
    searchTerms: 'india airtel jio vi +91',
  },
  PH: {
    id: 'PH',
    name: 'Philippines',
    selectLabel: 'Philippines (+63)',
    code: '+63',
    operator: 'Globe Telecom',
    operatorsSummary: 'Globe · Smart · TNT',
    rate: 58.1,
    currency: 'PHP',
    placeholder: '917 123 4567',
    flag: '🇵🇭',
    region: 'asia',
    searchTerms: 'philippines globe smart tnt +63',
  },
  SD: {
    id: 'SD',
    name: 'Sudan',
    selectLabel: 'Sudan (+249)',
    code: '+249',
    operator: 'Zain Sudan',
    operatorsSummary: 'Zain Sudan · MTN',
    rate: 601,
    currency: 'SDG',
    placeholder: '91 234 5678',
    flag: '🇸🇩',
    region: 'africa',
    searchTerms: 'sudan zain mtn sudani +249',
  },
  EG: {
    id: 'EG',
    name: 'Egypt',
    selectLabel: 'Egypt (+20)',
    code: '+20',
    operator: 'Vodafone Egypt',
    operatorsSummary: 'Vodafone · Orange',
    rate: 49.5,
    currency: 'EGP',
    placeholder: '100 123 4567',
    flag: '🇪🇬',
    region: 'africa',
    searchTerms: 'egypt vodafone orange etisalat +20',
  },
  NG: {
    id: 'NG',
    name: 'Nigeria',
    selectLabel: 'Nigeria (+234)',
    code: '+234',
    operator: 'MTN Nigeria',
    operatorsSummary: 'MTN · Airtel · Glo',
    rate: 1620,
    currency: 'NGN',
    placeholder: '803 123 4567',
    flag: '🇳🇬',
    region: 'africa',
    searchTerms: 'nigeria mtn airtel glo +234',
  },
  US: {
    id: 'US',
    name: 'United States',
    selectLabel: 'USA (+1)',
    code: '+1',
    operator: 'AT&T Prepaid',
    operatorsSummary: 'AT&T · T-Mobile · Cricket',
    rate: 1,
    currency: 'USD',
    placeholder: '202 555 0143',
    flag: '🇺🇸',
    region: 'americas',
    searchTerms: 'usa united states att tmobile verizon +1',
  },
  GB: {
    id: 'GB',
    name: 'United Kingdom',
    selectLabel: 'UK (+44)',
    code: '+44',
    operator: 'EE / Vodafone UK',
    operatorsSummary: 'EE · Vodafone · O2',
    rate: 0.79,
    currency: 'GBP',
    placeholder: '7700 900123',
    flag: '🇬🇧',
    region: 'europe',
    searchTerms: 'uk united kingdom ee vodafone o2 +44',
  },
};

export const COUNTRY_LIST: CountryInfo[] = Object.values(COUNTRIES);

export const POPULAR_COUNTRIES: Array<{ code: CountryCode; operators: string }> = [
  { code: 'ET', operators: 'Ethio Telecom' },
  { code: 'MX', operators: 'Telcel · AT&T' },
  { code: 'IN', operators: 'Airtel · Jio' },
  { code: 'PH', operators: 'Globe · Smart' },
  { code: 'SD', operators: 'Zain Sudan' },
  { code: 'NG', operators: 'MTN · Airtel' },
];

export const I18N: Record<
  LanguageCode,
  {
    nav_topup: string;
    nav_countries: string;
    nav_promos: string;
    nav_giftcards: string;
    nav_help: string;
    nav_signin: string;
    nav_cta: string;
    hero_title: string;
    hero_sub: string;
  }
> = {
  EN: {
    nav_topup: 'Send top-up',
    nav_countries: 'Countries',
    nav_promos: 'Promotions',
    nav_giftcards: 'Gift cards',
    nav_help: 'Help',
    nav_signin: 'Sign In',
    nav_cta: 'Send top-up',
    hero_title: 'The fastest way to send mobile top-up worldwide',
    hero_sub:
      '99% of mobile recharges sent online with ሙከራ arrive in 3 seconds. Keep loved ones connected across 700+ networks globally.',
  },
  AM: {
    nav_topup: 'ካርድ ላክ',
    nav_countries: 'አገሮች',
    nav_promos: 'ቅናሾች',
    nav_giftcards: 'የስጦታ ካርድ',
    nav_help: 'እገዛ',
    nav_signin: 'ግባ',
    nav_cta: 'አሁን ላክ',
    hero_title: 'በዓለም ዙሪያ የሞባይል ካርድ በፍጥነት የሚላክበት መንገድ',
    hero_sub: 'በሙከራ የሚላኩ 99% የሞባይል ካርዶች በ3 ሰከንድ ውስጥ ይደርሳሉ። ከ700+ ኔትወርኮች ጋር በቀላሉ ይገናኙ።',
  },
  ES: {
    nav_topup: 'Enviar recarga',
    nav_countries: 'Países',
    nav_promos: 'Promociones',
    nav_giftcards: 'Tarjetas regalo',
    nav_help: 'Ayuda',
    nav_signin: 'Iniciar sesión',
    nav_cta: 'Enviar recarga',
    hero_title: 'La forma más rápida de enviar recargas al mundo',
    hero_sub: 'El 99% de las recargas enviadas con ሙከራ llegan en 3 segundos.',
  },
  FR: {
    nav_topup: 'Envoyer recharge',
    nav_countries: 'Pays',
    nav_promos: 'Promotions',
    nav_giftcards: 'Cartes cadeaux',
    nav_help: 'Aide',
    nav_signin: 'Connexion',
    nav_cta: 'Envoyer',
    hero_title: 'Le moyen le plus rapide d’envoyer une recharge mobile',
    hero_sub: '99% des recharges envoyées avec ሙከራ arrivent en 3 secondes.',
  },
  AR: {
    nav_topup: 'إرسال رصيد',
    nav_countries: 'الدول',
    nav_promos: 'العروض',
    nav_giftcards: 'بطاقات الهدايا',
    nav_help: 'المساعدة',
    nav_signin: 'تسجيل الدخول',
    nav_cta: 'أرسل الآن',
    hero_title: 'أسرع طريقة لإرسال رصيد الهاتف حول العالم',
    hero_sub: '99% من عمليات الشحن عبر ሙከራ تصل خلال 3 ثوانٍ فقط.',
  },
};

export const PROMOTIONS = [
  {
    country: 'ET' as CountryCode,
    badge: '+50% Bonus Data',
    title: 'Ethiopia · Ethio Telecom',
    description:
      'Send $10 or more to Ethiopia and your recipient automatically gets 50% extra mobile data.',
    cta: 'Send to Ethiopia',
    featured: true,
  },
  {
    country: 'MX' as CountryCode,
    badge: '2x Credit Weekend',
    title: 'Mexico · Telcel & AT&T',
    description: 'Double airtime balance on recharges of $20+ sent before Sunday midnight.',
    cta: 'Send to Mexico',
    featured: false,
  },
  {
    country: 'IN' as CountryCode,
    badge: 'Free 2 GB Bonus',
    title: 'India · Airtel & Jio',
    description: 'Instant 2 GB high-speed 5G data added to any unlimited pack recharge.',
    cta: 'Send to India',
    featured: false,
  },
];

export const GIFT_CARDS = [
  {
    id: 'amazon',
    name: 'Amazon Gift Card',
    payload: 'Amazon Gift Card ($25)',
    subtitle: '$10 – $100 · Global',
    cta: 'Buy $25 Code',
    amount: '$25.00',
    icon: 'bag' as const,
    primary: true,
  },
  {
    id: 'google-play',
    name: 'Google Play Card',
    payload: 'Google Play ($15)',
    subtitle: '$10 – $50 · Instant Code',
    cta: 'Buy $15 Code',
    amount: '$15.00',
    icon: 'play' as const,
    primary: false,
  },
  {
    id: 'uber',
    name: 'Uber & Uber Eats',
    payload: 'Uber Gift Card ($25)',
    subtitle: '$15 – $100 · Rides & Food',
    cta: 'Buy $25 Code',
    amount: '$25.00',
    icon: 'taxi' as const,
    primary: false,
  },
];

export const ESIM_PLANS = [
  {
    id: '1gb',
    tier: 'Light Trip',
    headline: '1 GB · $5',
    description: 'Valid for 7 days · 4G/5G high-speed data · Instant QR delivery.',
    payload: '1 GB eSIM (7 Days) — $5',
    cta: 'Activate 1 GB eSIM',
    amount: '$5.00',
    popular: false,
  },
  {
    id: '5gb',
    tier: 'Most Popular',
    headline: '5 GB · $20',
    description: 'Valid for 30 days · Works in 190+ countries · Instant QR code.',
    payload: '5 GB Global eSIM (30 Days) — $20',
    cta: 'Activate 5 GB eSIM',
    amount: '$20.00',
    popular: true,
  },
  {
    id: '10gb',
    tier: 'Heavy Data',
    headline: '10 GB · $30',
    description: 'Valid for 30 days · Hotspot enabled · 24/7 support.',
    payload: '10 GB Global eSIM (30 Days) — $30',
    cta: 'Activate 10 GB eSIM',
    amount: '$30.00',
    popular: false,
  },
];

export const FAQS = [
  {
    id: 'faq-1',
    question: 'What is ሙከራ?',
    answer:
      "ሙከራ is the world's leading international mobile top-up platform. You can buy mobile top-ups for your own phone or send a prepaid mobile recharge online to someone else in over 150 countries.",
  },
  {
    id: 'faq-2',
    question: 'Can I also send data?',
    answer:
      'Yes, you can recharge data to any mobile number with ሙከራ—either by sending a dedicated MB/GB data bundle or regular credit that can be used for data.',
  },
  {
    id: 'faq-3',
    question: 'Can I pay with credit card, PayPal, or Apple Pay?',
    answer:
      'Yes, we support all major payment methods including Visa, Mastercard, American Express, PayPal, Apple Pay, and Google Pay.',
  },
  {
    id: 'faq-4',
    question: 'Can I also buy gift cards and eSIMs online?',
    answer:
      'Yes! Switch to the Gift cards or eSIM tab in the widget above to send instant digital gift cards or connect in 190+ countries with a ሙከራ eSIM.',
  },
];

