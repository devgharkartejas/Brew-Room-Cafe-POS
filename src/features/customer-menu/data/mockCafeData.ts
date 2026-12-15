import type { Cafe, CafeTable, MenuCategory, MenuItem } from '@/shared/types/pos';

export type MoodTag =
  | 'date_specials'
  | 'group_combos'
  | 'matcha_picks'
  | 'desserts'
  | 'solo_study'
  | 'under_299';

export interface StorefrontMenuItem extends MenuItem {
  isBestseller?: boolean;
  moodTags: MoodTag[];
}

export interface MoodCardItem {
  id: MoodTag;
  label: string;
  subtitle: string;
  imageUrl: string;
  accentBg: string;
}

export const MOCK_CAFE: Cafe = {
  id: 'cafe-brew-room',
  name: 'The Brew Room',
  slug: 'the-brew-room',
  tagline: 'Café & Kitchen · Single-origin espresso, ceremonial matcha & warm plates',
  taxRate: 0.05,
  isGstEnabled: true,
  planTier: 'standard',
  subscriptionStatus: 'active',
  trialEndsAt: null,
  graceEndsAt: null,
  dayCloseHour: 23,
  createdAt: '2026-12-01T08:00:00.000Z',
};

export const MOCK_TABLES: CafeTable[] = [
  {
    id: 'table-t07',
    cafeId: MOCK_CAFE.id,
    code: 'Table 07',
    area: 'Main Lounge',
    capacity: 4,
    qrToken: 'qr_demo_t07_9f3a8c12e4b7',
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'table-w02',
    cafeId: MOCK_CAFE.id,
    code: 'Window Booth',
    area: 'Window Side',
    capacity: 2,
    qrToken: 'qr_demo_w02_4a7d1e90b3c8',
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'table-g01',
    cafeId: MOCK_CAFE.id,
    code: 'Garden 01',
    area: 'Courtyard',
    capacity: 6,
    qrToken: 'qr_demo_g01_7c2e5a19d8f4',
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];

export const MOCK_CATEGORIES: MenuCategory[] = [
  {
    id: 'cat-coffee',
    cafeId: MOCK_CAFE.id,
    name: 'Coffee',
    sortOrder: 1,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-matcha',
    cafeId: MOCK_CAFE.id,
    name: 'Matcha',
    sortOrder: 2,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-cold-brews',
    cafeId: MOCK_CAFE.id,
    name: 'Cold Brews',
    sortOrder: 3,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-burgers',
    cafeId: MOCK_CAFE.id,
    name: 'Burgers',
    sortOrder: 4,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-pizzas',
    cafeId: MOCK_CAFE.id,
    name: 'Pizzas',
    sortOrder: 5,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-snacks',
    cafeId: MOCK_CAFE.id,
    name: 'Snacks',
    sortOrder: 6,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'cat-desserts',
    cafeId: MOCK_CAFE.id,
    name: 'Desserts',
    sortOrder: 7,
    isActive: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];

export const MOCK_MOOD_CARDS: MoodCardItem[] = [
  {
    id: 'date_specials',
    label: 'Date Specials',
    subtitle: 'Cozy pairings for two',
    imageUrl:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=640&q=80',
    accentBg: 'from-[#2A1B16]/90 via-[#2A1B16]/55 to-transparent',
  },
  {
    id: 'group_combos',
    label: 'Group Combos',
    subtitle: 'Shareable plates & fries',
    imageUrl:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=640&q=80',
    accentBg: 'from-[#222B14]/90 via-[#222B14]/55 to-transparent',
  },
  {
    id: 'matcha_picks',
    label: 'Matcha Picks',
    subtitle: 'Ceremonial Uji pours',
    imageUrl:
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=640&q=80',
    accentBg: 'from-[#2E3D10]/90 via-[#2E3D10]/50 to-transparent',
  },
  {
    id: 'desserts',
    label: 'Desserts',
    subtitle: 'Sweet bakehouse finishes',
    imageUrl:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=640&q=80',
    accentBg: 'from-[#4A2525]/90 via-[#4A2525]/50 to-transparent',
  },
];

export const MOCK_MENU_ITEMS: StorefrontMenuItem[] = [
  {
    id: 'item-caramel-cold-brew',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-cold-brews',
    name: 'Caramel Cold Brew',
    description: 'Bold coffee, smooth caramel and a hint of vanilla.',
    pricePaise: 29500,
    dietTag: 'veg',
    isBestseller: false,
    moodTags: ['solo_study', 'under_299'],
    modifiers: [
      {
        id: 'mod-ccb-milk',
        name: 'Milk Choice',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-ccb-reg', label: 'Regular Cream', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-ccb-oat', label: 'Oat Milk', priceDeltaPaise: 4500, isAvailable: true },
        ],
      },
      {
        id: 'mod-ccb-addons',
        name: 'Add-Ons',
        required: false,
        maxSelect: 2,
        options: [
          { id: 'opt-ccb-shot', label: 'Extra Espresso Shot', priceDeltaPaise: 5000, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-classic-matcha-latte',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-matcha',
    name: 'Classic Matcha Latte',
    description: 'Earthy, creamy and perfectly balanced.',
    pricePaise: 34500,
    dietTag: 'vegan',
    isBestseller: false,
    moodTags: ['matcha_picks', 'solo_study', 'date_specials'],
    modifiers: [
      {
        id: 'mod-cml-temp',
        name: 'Serve Style',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-cml-hot', label: 'Hot', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-cml-iced', label: 'Iced', priceDeltaPaise: 0, isAvailable: true },
        ],
      },
      {
        id: 'mod-cml-milk',
        name: 'Milk Choice',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-cml-oat', label: 'Oat Milk', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-cml-reg', label: 'Regular Milk', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-cml-almond', label: 'Almond Milk', priceDeltaPaise: 3500, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-signature-burger',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-burgers',
    name: 'Signature Burger',
    description: 'Crispy patty, fresh greens, house sauce.',
    pricePaise: 39900,
    dietTag: 'veg',
    isBestseller: true,
    moodTags: ['group_combos', 'date_specials'],
    modifiers: [
      {
        id: 'mod-sb-style',
        name: 'Preparation',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-sb-classic', label: 'Classic', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-sb-spicy', label: 'Spicy Herb', priceDeltaPaise: 2500, isAvailable: true },
        ],
      },
      {
        id: 'mod-sb-addons',
        name: 'Add-Ons',
        required: false,
        maxSelect: 2,
        options: [
          { id: 'opt-sb-cheese', label: 'Double Cheddar', priceDeltaPaise: 4500, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-margherita-pizza',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-pizzas',
    name: 'Margherita Pizza',
    description: 'Classic tomato, mozzarella and fresh basil.',
    pricePaise: 54900,
    dietTag: 'veg',
    isBestseller: false,
    moodTags: ['group_combos', 'date_specials'],
    modifiers: [
      {
        id: 'mod-mp-crust',
        name: 'Crust',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-mp-sourdough', label: 'Sourdough Thin', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-mp-garlic', label: 'Garlic Herb Edge', priceDeltaPaise: 4000, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-hazelnut-mocha',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-coffee',
    name: 'Hazelnut Mocha Latte',
    description: 'Roasted hazelnut espresso folded with dark cocoa and velvety milk.',
    pricePaise: 29500,
    dietTag: 'contains_nuts',
    isBestseller: true,
    moodTags: ['date_specials', 'solo_study', 'under_299'],
    modifiers: [
      {
        id: 'mod-hml-size',
        name: 'Size & Temp',
        required: true,
        maxSelect: 1,
        options: [
          { id: 'opt-hml-reg-hot', label: 'Regular · Hot', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-hml-iced', label: 'Regular · Iced', priceDeltaPaise: 2000, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-truffle-fries',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-snacks',
    name: 'Truffle Fries',
    description: 'Crispy skin-on fries tossed in truffle oil and aged parmesan.',
    pricePaise: 14900,
    dietTag: 'veg',
    isBestseller: false,
    moodTags: ['group_combos', 'under_299', 'solo_study'],
    modifiers: [
      {
        id: 'mod-tf-style',
        name: 'Topping',
        required: false,
        maxSelect: 1,
        options: [
          { id: 'opt-tf-cheese', label: 'With cheese', priceDeltaPaise: 0, isAvailable: true },
          { id: 'opt-tf-chili', label: 'Peri-Peri Dust', priceDeltaPaise: 2000, isAvailable: true },
        ],
      },
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-strawberry-matcha',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-matcha',
    name: 'Iced Strawberry Matcha',
    description: 'House berry compote layered with oat milk and ceremonial matcha.',
    pricePaise: 32500,
    dietTag: 'vegan',
    isBestseller: true,
    moodTags: ['matcha_picks', 'date_specials'],
    modifiers: [],
    imageUrl:
      'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-berry-tiramisu',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-desserts',
    name: 'Berry Espresso Tiramisu',
    description: 'Layered mascarpone sponge soaked in estate espresso and topped with berries.',
    pricePaise: 28500,
    dietTag: 'veg',
    isBestseller: false,
    moodTags: ['desserts', 'date_specials', 'under_299'],
    modifiers: [],
    imageUrl:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=640&q=80',
    isAvailable: true,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'item-pistachio-croissant',
    cafeId: MOCK_CAFE.id,
    categoryId: 'cat-desserts',
    name: 'Pistachio Rose Croissant',
    description: 'Twice-baked laminated croissant filled with roasted pistachio frangipane.',
    pricePaise: 26000,
    dietTag: 'contains_nuts',
    isBestseller: false,
    moodTags: ['desserts', 'under_299'],
    modifiers: [],
    imageUrl:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=640&q=80',
    isAvailable: false,
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];
