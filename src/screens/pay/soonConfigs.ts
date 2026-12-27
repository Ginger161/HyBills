export type Block =
  | { t: 'field'; label: string; value?: string; placeholder?: string; mono?: boolean }
  | { t: 'choice'; label: string; items: { title: string; sub?: string; end?: string }[] }
  | { t: 'chips'; label: string; items: string[] }
  | { t: 'kv'; label?: string; items: [string, string][] }
  | { t: 'note'; text: string }
  | {
      t: 'cards';
      label: string;
      items: { title: string; sub: string; end: string; meta?: string }[];
    };

export interface SoonConfig {
  title: string;
  icon: string;
  intro: string;
  blocks: Block[];
  action: string;
  feature: string;
  blurb: string;
  when?: string;
}

export const SOON: Record<string, SoonConfig> = {
  data: {
    title: 'Data',
    icon: 'wifi',
    intro: 'Bundles from every network, delivered in seconds.',
    action: 'Buy bundle',
    feature: 'Data bundles',
    when: 'in January',
    blurb: 'Buy data for any number on any network, with your favourite bundles one tap away.',
    blocks: [
      { t: 'chips', label: 'Network', items: ['MTN', 'Airtel', 'Glo', '9mobile'] },
      { t: 'field', label: 'Phone number', value: '0803 412 7781', mono: true },
      {
        t: 'choice',
        label: 'Bundles',
        items: [
          { title: '1.5 GB', sub: '30 days', end: '₦1,200' },
          { title: '3 GB', sub: '30 days', end: '₦1,800' },
          { title: '10 GB', sub: '30 days', end: '₦4,500' },
          { title: '25 GB', sub: '30 days', end: '₦9,000' },
          { title: '1 GB', sub: '1 day', end: '₦350' },
        ],
      },
    ],
  },
  tv: {
    title: 'Cable TV',
    icon: 'tv',
    intro: 'Renew or change your package without a trip to the office.',
    action: 'Pay subscription',
    feature: 'Cable TV',
    when: 'in January',
    blurb: 'Renew DStv, GOtv, StarTimes and Showmax, with a reminder before your package runs out.',
    blocks: [
      { t: 'chips', label: 'Provider', items: ['DStv', 'GOtv', 'StarTimes', 'Showmax'] },
      { t: 'field', label: 'Smartcard number', value: '7023 118 455', mono: true },
      { t: 'note', text: 'TOLU ADEBAYO · Compact · renews 22 Dec' },
      {
        t: 'choice',
        label: 'Package',
        items: [
          { title: 'Compact', sub: 'Current package', end: '₦15,700' },
          { title: 'Compact Plus', end: '₦25,000' },
          { title: 'Premium', end: '₦37,000' },
          { title: 'Confam', end: '₦9,300' },
        ],
      },
    ],
  },
  education: {
    title: 'Education PINs',
    icon: 'book',
    intro: 'Result checker and registration PINs, sent to you instantly.',
    action: 'Buy PINs',
    feature: 'Education PINs',
    blurb: 'WAEC, NECO and JAMB PINs delivered to your receipt and your email the moment you pay.',
    blocks: [
      {
        t: 'choice',
        label: 'Exam body',
        items: [
          { title: 'WAEC result checker', end: '₦3,900' },
          { title: 'NECO result checker', end: '₦1,300' },
          { title: 'JAMB UTME e-PIN', sub: 'Includes CBT fee', end: '₦6,200' },
        ],
      },
      { t: 'chips', label: 'Quantity', items: ['1', '2', '5', '10'] },
    ],
  },
  gaming: {
    title: 'Gaming',
    icon: 'game',
    intro: 'Fund your betting and game wallets from HyBills.',
    action: 'Fund wallet',
    feature: 'Gaming top-ups',
    blurb: 'Fund Bet9ja, SportyBet, 1xBet and more, with your account name checked before you pay.',
    blocks: [
      {
        t: 'chips',
        label: 'Platform',
        items: ['Bet9ja', 'SportyBet', '1xBet', 'BetKing', 'NairaBet'],
      },
      { t: 'field', label: 'User ID', value: '2219 4471', mono: true },
      { t: 'note', text: 'Account name: TOLU A.' },
      { t: 'chips', label: 'Amount', items: ['₦1,000', '₦2,000', '₦5,000', '₦10,000'] },
    ],
  },
  giftcards: {
    title: 'Gift cards',
    icon: 'gift',
    intro: 'Digital gift cards in naira, delivered as a code.',
    action: 'Buy gift card',
    feature: 'Gift cards',
    blurb:
      'Apple, Google Play, Netflix and Steam cards in naira, delivered as a code you can send.',
    blocks: [
      {
        t: 'choice',
        label: 'Brand',
        items: [
          { title: 'Apple', sub: 'App Store & iTunes', end: 'from ₦8,000' },
          { title: 'Google Play', end: 'from ₦5,000' },
          { title: 'Netflix', end: 'from ₦7,500' },
          { title: 'Steam', end: 'from ₦10,000' },
        ],
      },
      { t: 'chips', label: 'Value', items: ['$10', '$25', '$50', '$100'] },
    ],
  },
  cowry: {
    title: 'Cowry Card',
    icon: 'transit',
    intro: 'Top up your Lagos transit card and tap through BRT, LagRide and the Blue Line.',
    action: 'Top up card',
    feature: 'Cowry Card top-up',
    when: 'in February',
    blurb:
      'Load your Cowry Card from your wallet. The money lands on your card the next time you tap a validator.',
    blocks: [
      { t: 'field', label: 'Card number', value: '6280 0412 7781 0093', mono: true },
      {
        t: 'kv',
        items: [
          ['Card balance', '₦1,850.00'],
          ['Last trip', 'Ikeja → CMS, BRT · ₦500'],
        ],
      },
      { t: 'chips', label: 'Amount', items: ['₦1,000', '₦2,000', '₦5,000', '₦10,000'] },
      { t: 'note', text: 'Tap your card on any validator to load the top-up.' },
    ],
  },
  splits: {
    title: 'Premium Splits',
    icon: 'users',
    intro: 'Join a shared plan and pay only your seat. We collect from everyone each month.',
    action: 'Join this plan',
    feature: 'Premium Splits',
    when: 'in Q1',
    blurb:
      'Share Netflix, Spotify, YouTube Premium and Apple One with people you trust, and pay only your seat.',
    blocks: [
      {
        t: 'cards',
        label: 'Open plans',
        items: [
          {
            title: 'Netflix Premium',
            sub: '3 of 4 seats taken',
            end: '₦2,200/mo',
            meta: 'Hosted by Ada · renews 3rd',
          },
          {
            title: 'Spotify Family',
            sub: '4 of 6 seats taken',
            end: '₦850/mo',
            meta: 'Hosted by Kunle · renews 11th',
          },
          {
            title: 'YouTube Premium Family',
            sub: '2 of 5 seats taken',
            end: '₦700/mo',
            meta: 'Hosted by Ife · renews 20th',
          },
          {
            title: 'Apple One Family',
            sub: '5 of 6 seats taken',
            end: '₦1,400/mo',
            meta: 'Hosted by Musa · renews 1st',
          },
        ],
      },
      { t: 'note', text: 'Your seat is paid from your wallet on renewal day. Leave any time.' },
    ],
  },
  boosts: {
    title: 'Social boosts',
    icon: 'megaphone',
    intro: 'Grow a page or push a post across the platforms you use.',
    action: 'Place order',
    feature: 'Social boosts',
    blurb:
      'Followers, likes and views for Instagram, TikTok, X and YouTube, with delivery you can track.',
    blocks: [
      { t: 'chips', label: 'Platform', items: ['Instagram', 'TikTok', 'X', 'YouTube'] },
      {
        t: 'choice',
        label: 'Service',
        items: [
          { title: 'Followers', sub: 'Delivered over 2 days', end: '₦3,500 / 1,000' },
          { title: 'Likes', sub: 'Starts within an hour', end: '₦1,200 / 1,000' },
          { title: 'Views', sub: 'Starts within an hour', end: '₦600 / 1,000' },
        ],
      },
      { t: 'field', label: 'Link to your page or post', placeholder: 'https://' },
    ],
  },
  bulksms: {
    title: 'Bulk SMS',
    icon: 'sms',
    intro: 'Send one message to thousands of customers, under your business name.',
    action: 'Send messages',
    feature: 'Bulk SMS',
    blurb:
      'Send promotions and reminders to your customers with your own sender name, at ₦3.50 a message.',
    blocks: [
      { t: 'field', label: 'Sender name', value: 'TOLUGADGET' },
      {
        t: 'field',
        label: 'Message',
        value:
          'December deals at Tolu’s Gadgets: 15% off power banks until Sunday. Reply STOP to opt out.',
      },
      {
        t: 'kv',
        items: [
          ['Recipients', '1,240 contacts'],
          ['Pages', '1 per message'],
          ['Cost', '₦4,340.00'],
        ],
      },
    ],
  },
  vtu: {
    title: 'VTU reseller',
    icon: 'chart',
    intro: 'Buy airtime and data at a discount and sell at your own price.',
    action: 'Become a reseller',
    feature: 'VTU reseller',
    when: 'in Q1',
    blurb:
      'Get reseller discounts on airtime and data, your own price list, and an API for your website.',
    blocks: [
      {
        t: 'kv',
        label: 'Your discount',
        items: [
          ['MTN airtime', '3.0%'],
          ['Airtel airtime', '3.2%'],
          ['Glo airtime', '6.0%'],
          ['Data, all networks', 'up to 12%'],
        ],
      },
      {
        t: 'kv',
        label: 'This month, as a reseller',
        items: [
          ['Sales', '₦412,000.00'],
          ['Your margin', '₦18,540.00'],
          ['Customers', '64'],
        ],
      },
    ],
  },
  pins: {
    title: 'Recharge PINs',
    icon: 'printer',
    intro: 'Generate recharge cards in bulk and print them for your shop.',
    action: 'Generate PINs',
    feature: 'Recharge PIN printing',
    blurb: 'Generate recharge PINs in bulk at a discount and print them on any receipt printer.',
    blocks: [
      { t: 'chips', label: 'Network', items: ['MTN', 'Airtel', 'Glo', '9mobile'] },
      { t: 'chips', label: 'Denomination', items: ['₦100', '₦200', '₦500', '₦1,000'] },
      { t: 'chips', label: 'Quantity', items: ['20', '50', '100', '200'] },
      {
        t: 'kv',
        items: [
          ['Face value', '₦10,000.00'],
          ['You pay', '₦9,700.00'],
          ['You save', '₦300.00'],
        ],
      },
    ],
  },
  train: {
    title: 'Train',
    icon: 'train',
    intro: 'Book NRC intercity seats and travel with a QR ticket.',
    action: 'Book seat',
    feature: 'Train tickets',
    when: 'in Q2',
    blurb:
      'Book Lagos–Ibadan, Abuja–Kaduna and Warri–Itakpe trains, pick your class and board with a QR ticket.',
    blocks: [
      { t: 'chips', label: 'Route', items: ['Lagos → Ibadan', 'Abuja → Kaduna', 'Warri → Itakpe'] },
      {
        t: 'choice',
        label: 'Tomorrow',
        items: [
          { title: '08:00 → 10:40', sub: 'Mobolaji Johnson Station · Business', end: '₦6,000' },
          { title: '08:00 → 10:40', sub: 'Standard', end: '₦3,500' },
          { title: '16:00 → 18:40', sub: 'First class', end: '₦10,000' },
        ],
      },
    ],
  },
  hotels: {
    title: 'Hotels',
    icon: 'bed',
    intro: 'Rooms in Lagos and Abuja, paid from your wallet.',
    action: 'Reserve room',
    feature: 'Hotels',
    when: 'in Q2',
    blurb:
      'Book verified hotels in Lagos and Abuja and pay from your wallet, with free cancellation on most rooms.',
    blocks: [
      { t: 'chips', label: 'City', items: ['Lagos', 'Abuja'] },
      {
        t: 'kv',
        items: [
          ['Check in', 'Fri 12 Dec'],
          ['Check out', 'Sun 14 Dec'],
          ['Guests', '1 adult'],
        ],
      },
      {
        t: 'cards',
        label: '18 places',
        items: [
          {
            title: 'Wuse Garden Hotel',
            sub: 'Wuse II · 4.6 rating',
            end: '₦68,000',
            meta: 'Free cancellation until Thu',
          },
          {
            title: 'The Maitama Residence',
            sub: 'Maitama · 4.8 rating',
            end: '₦112,000',
            meta: 'Breakfast included',
          },
          {
            title: 'Garki Court Suites',
            sub: 'Area 11 · 4.3 rating',
            end: '₦45,500',
            meta: 'Pay at check-in available',
          },
        ],
      },
    ],
  },
  esim: {
    title: 'Travel eSIM',
    icon: 'sim',
    intro: 'Data abroad without roaming fees. Install before you fly.',
    action: 'Buy eSIM',
    feature: 'Travel eSIM',
    when: 'in Q2',
    blurb: 'Data plans in 140 countries that install in minutes, priced in naira.',
    blocks: [
      {
        t: 'choice',
        label: 'Popular',
        items: [
          { title: 'United Kingdom', sub: '10 GB · 30 days', end: '₦18,900' },
          { title: 'United States', sub: '10 GB · 30 days', end: '₦21,500' },
          { title: 'Ghana', sub: '5 GB · 15 days', end: '₦9,800' },
          { title: 'United Arab Emirates', sub: '5 GB · 15 days', end: '₦14,200' },
        ],
      },
    ],
  },
  bus: {
    title: 'Bus',
    icon: 'bus',
    intro: 'Intercity buses from the operators you know.',
    action: 'Choose seat',
    feature: 'Bus booking',
    when: 'in January',
    blurb:
      'Book ABC Transport, GUO, God is Good and more, pick your seat and board with a QR ticket.',
    blocks: [
      {
        t: 'kv',
        items: [
          ['From', 'Lagos (Jibowu)'],
          ['To', 'Ibadan (Challenge)'],
          ['Date', 'Sat 13 Dec'],
        ],
      },
      {
        t: 'choice',
        label: '6 departures',
        items: [
          { title: 'ABC Transport · 07:30', sub: 'Executive · 14 seats left', end: '₦9,500' },
          { title: 'GUO · 08:00', sub: 'Standard · 22 seats left', end: '₦7,800' },
          { title: 'God is Good · 09:15', sub: 'Luxury · 6 seats left', end: '₦11,200' },
          { title: 'Chisco · 12:00', sub: 'Standard · 30 seats left', end: '₦7,500' },
        ],
      },
    ],
  },
  verification: {
    title: 'Verification',
    icon: 'shield',
    intro: 'Higher levels raise your limits.',
    action: 'Upgrade to level 3',
    feature: 'Level 3 verification',
    blurb: 'Verify your address to raise your daily limit to ₦5,000,000.',
    blocks: [
      {
        t: 'cards',
        label: 'Your level',
        items: [
          { title: 'Level 1 · Phone', sub: 'Done', end: '₦50,000/day' },
          { title: 'Level 2 · BVN and NIN', sub: 'Done · verified 2 Nov', end: '₦500,000/day' },
          {
            title: 'Level 3 · Address',
            sub: 'Utility bill or bank statement',
            end: '₦5,000,000/day',
          },
        ],
      },
    ],
  },
  banks: {
    title: 'Banks and cards',
    icon: 'bank',
    intro: 'Where you withdraw to and fund from.',
    action: 'Add bank account',
    feature: 'Adding accounts',
    blurb: 'Add more bank accounts and debit cards, checked with your BVN.',
    blocks: [
      {
        t: 'choice',
        label: 'Bank accounts',
        items: [
          { title: 'GTBank ••• 4410', sub: 'Tolu Adebayo · Default' },
          { title: 'Access Bank ••• 6789', sub: 'Tolu’s Gadgets · Settlement' },
        ],
      },
      { t: 'choice', label: 'Cards', items: [{ title: 'Verve ••• 2231', sub: 'Expires 08/27' }] },
    ],
  },
  referrals: {
    title: 'Invite friends',
    icon: 'users',
    intro: 'You both get ₦500 when a friend pays their first bill.',
    action: 'Share your link',
    feature: 'Referrals',
    blurb: 'Earn ₦500 for every friend who joins and pays their first bill.',
    blocks: [
      { t: 'field', label: 'Your code', value: 'TOLU7781', mono: true },
      {
        t: 'kv',
        items: [
          ['Friends joined', '0'],
          ['Earned', '₦0.00'],
        ],
      },
    ],
  },
  'add-product': {
    title: 'New product',
    icon: 'tag',
    intro: 'Publish to the HyBills Store.',
    action: 'Publish product',
    feature: 'Product editor',
    blurb: 'Add photos, variants and stock, and publish straight to the HyBills Store.',
    blocks: [
      { t: 'field', label: 'Name', placeholder: 'e.g. Solar lamp, 10W' },
      { t: 'field', label: 'Price', placeholder: '₦0', mono: true },
      { t: 'field', label: 'Stock', placeholder: '0', mono: true },
      { t: 'chips', label: 'Category', items: ['Electronics', 'Fashion', 'Home', 'Groceries'] },
    ],
  },
  promotions: {
    title: 'Promotions',
    icon: 'megaphone',
    intro: 'Discounts and featured spots in the Store.',
    action: 'Create promotion',
    feature: 'Promotions',
    blurb: 'Run discounts and pay for featured spots in the HyBills Store.',
    blocks: [
      { t: 'chips', label: 'Type', items: ['% off', 'Free delivery', 'Featured spot'] },
      {
        t: 'kv',
        items: [
          ['Reach', 'about 18,000 shoppers a week'],
          ['Cost', 'from ₦2,500/day'],
        ],
      },
    ],
  },
};
