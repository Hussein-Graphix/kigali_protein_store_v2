export interface Product {
  id: string;
  name: string;
  shortName: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  category: string;
  image: string;
  description: string;
  benefits: string[];
  ingredients: string[];
  badge?: string;
  inStock: boolean;
  stockQuantity?: number;
  availableOnRequest?: boolean;
  flavors?: string[];
  isDeleted?: boolean;
  weight: number | string;
  sizeVariants?: { weight: string; price: number }[];
}

export interface ProductCategory {
  id: string;
  name: string;
}

export const DEFAULT_PRODUCT_CATEGORIES: ProductCategory[] = [
  { id: 'featured', name: 'Featured' },
  { id: 'whey', name: 'Whey' },
  { id: 'fat-burning', name: 'Fat Burners' },
  { id: 'mass-gainer', name: 'Mass Gainers' },
  { id: 'wellness', name: 'Wellness' },
  { id: 'new', name: 'New Arrivals' },
];

export const DEFAULT_PRODUCT_FLAVORS = ['Chocolate', 'Vanilla', 'Strawberry', 'Cookies & Cream'];

export const products: Product[] = [
  {
    id: 'mutant-mass-gainer',
    name: 'Mutant Mass Gainer',
    shortName: 'Mutant Mass Gainer',
    price: 155000,
    rating: 5,
    reviewCount: 248,
    category: 'mass-gainer',
    image: '/images/mutant mass.jpg',
    description: 'Mutant Mass Gainer is a high-calorie supplement for athletes working toward their muscle-gain and bulking goals.',
    benefits: [
      'Supports calorie intake for bulking goals',
      'Convenient post-workout shake option',
      'Helps complement a consistent training routine',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Best Seller',
    inStock: true,
    weight: '2.3kg',
  },
  {
    id: 'Super-mass-gainer',
    name: 'Super Mass Gainer',
    shortName: 'Super Mass Gainer',
    price: 260000,
    rating: 4.5,
    reviewCount: 186,
    category: 'mass-gainer',
    image: '/images/isolate-mass-gainer.jpg',
    description: 'Isolate Mass Gainer is a mass-gain supplement for customers looking to support a higher-calorie nutrition plan.',
    benefits: [
      'Supports mass-gain nutrition goals',
      'Easy to add to a daily shake routine',
      'Designed for active training plans',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Popular',
    inStock: true,
    weight: '4kg',
  },
  {
    id: 'mass-tech',
    name: 'Mass Tech Extreme 2000',
    shortName: 'Mass Tech 2000',
    price: 360000,
    rating: 4,
    reviewCount: 320,
    category: 'mass-gainer',
    image: '/images/mass tech.webp',
    description: 'Mass Tech Extreme 2000 is a mass-gain powder for athletes who want substantial calorie and protein support.',
    weight: '5.4 kg',
    benefits: [
      'Supports muscle-gain nutrition goals',
      'Convenient high-calorie shake format',
      'Complements strength-training routines',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Top Pick',
    inStock: true,
  },
  {
    id: 'hyperbolic-mass',
    name: 'Hyperbolic Mass',
    shortName: 'Hyperbolic Mass',
    price: 120000,
    weight: '2 kg',
    rating: 4,
    reviewCount: 275,
    category: 'mass-gainer',
    image: '/images/hyperbolic-mass.jpg',
    description: 'Hyperbolic Mass is a mass gainer for athletes who want to complement their training and nutrition plans.',
    benefits: [
      'Supports calorie intake for bulking goals',
      'Easy to mix into a shake routine',
      'Complements regular resistance training',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    inStock: true,
  },
  {
    id: 'nitrotech-whey',
    weight: '1.8 kg',
    name: 'NitroTech Whey Protein',
    shortName: 'NitroTech',
    price: 225000,
    rating: 5,
    reviewCount: 534,
    category: 'whey',
    image: '/images/nitrotech-whey-protein.avif',
    description: 'NitroTech Whey Protein is a whey protein supplement for everyday recovery and muscle-support nutrition.',
    benefits: [
      'Provides a convenient protein shake option',
      'Supports post-workout nutrition',
      'Complements active fitness routines',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Premium',
    inStock: true,
  },
  {
    id: 'c4-preworkout',
    name: 'C4 Preworkout',
    shortName: 'C4',
    price: 90000,
    weight: 'N/A',
    rating: 4.5,
    reviewCount: 198,
    category: 'new',
    image: '/images/c4.jpg',
    description: 'C4 Preworkout is a pre-workout supplement for customers who want to prepare for their training session.',
    benefits: [
      'Designed for use before training',
      'Supports workout preparation',
      'Convenient pre-workout serving format',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'New Arrival',
    inStock: true,
  },
  {
    id: 'bcaa',
    name: 'BCAA',
    shortName: 'BCAA',
    price: 75000,
    weight: '30 servings',
    rating: 4,
    reviewCount: 156,
    category: 'new',
    image: '/images/bcaa.jpg',
    description: 'BCAA is an amino acid supplement that can be added to an active nutrition and training routine.',
    benefits: [
      'Convenient amino acid supplement format',
      'Complements active training routines',
      'Easy to include in daily nutrition plans',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    inStock: true,
  },
  {
    id: 'platinum-creatine',
    name: 'Platinum',
    shortName: 'Platinum',
    price: 80000,
    weight: '400 g',
    rating: 4.5,
    reviewCount: 203,
    category: 'featured',
    image: '/images/platinum-creatine.webp',
    description: 'Platinum is a creatine supplement for customers working on strength and performance goals.',
    benefits: [
      'Complements strength-training routines',
      'Convenient daily supplement format',
      'Supports performance-focused nutrition plans',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Popular',
    inStock: true,
  },
  {
    id: 'creatine-monohydrate',
    name: 'Applied Monohydrate',
    shortName: 'Creatine',
    price: 75000,
    rating: 4.5,
    reviewCount: 412,
    category: 'featured',
    image: '/images/ap creatine.jpg',
    description: 'Creatine Monohydrate is a performance supplement commonly used alongside resistance and high-intensity training.',
    benefits: [
      'Complements strength-training routines',
      'Supports performance-focused nutrition plans',
      'Easy to include in a daily supplement routine',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Best Value',
    weight: 'N/A',
    inStock: true,
  },
  {
    id: 'creatine-monster',
    weight: '300 g',
    name: 'Monster Lab 300gr',
    shortName: 'Monster Lab',
    price: 75000,
    rating: 4.5,
    reviewCount: 198,
    category: 'featured',
    image: '/images/monster-lab-creatine.jpg',
    description: 'Monster Lab 300gr is a creatine supplement with 100 servings, according to the Kigali Protein Store listing.',
    benefits: [
      'Convenient 100-serving creatine format',
      'Complements strength-training routines',
      'Fits an active nutrition plan',
    ],
    ingredients: ['See the product label for full ingredient information.'],
    badge: 'Exclusive',
    inStock: true,
  },
];

export const getProductFlavorOptions = (product: Product): string[] => {
  if (product.flavors !== undefined) return product.flavors;
  const supportsFlavorSelection = product.category === 'mass-gainer'
    || product.category === 'whey'
    || /whey|protein|iso100|syntha|beef xp/i.test(product.name);
  return supportsFlavorSelection ? DEFAULT_PRODUCT_FLAVORS : [];
};

type PlaceholderProductInput = Pick<
  Product,
  'id' | 'name' | 'shortName' | 'price' | 'category' | 'image' | 'weight'
>;

const createPlaceholderProduct = (product: PlaceholderProductInput): Product => ({
  ...product,
  rating: 4.5,
  reviewCount: 25,
  description: `${product.name} is available in the Kigali Protein Store catalogue. The displayed price is a temporary placeholder and should be confirmed before ordering.`,
  benefits: ['Product details are listed on the packaging.'],
  ingredients: ['See the product label for full ingredient information.'],
  badge: 'Limited Stock',
  inStock: true,
});

const additionalProducts: Product[] = [
  createPlaceholderProduct(
    { id: 'critical-mass-6kg',
      name: 'Critical Mass 6kg'
      , shortName: 'Critical Mass',
       price: 400000, category: 'mass-gainer',
       image: '/images/critical mass 6kg.jpg',
        weight: '6 kg' }),

  createPlaceholderProduct({
    id: 'critical-oats',
     name: 'Critical Oats Porridge',
      shortName: 'Critical Oats',
      price: 90000,
      category: 'whey',
       image: '/images/oats porridge.webp',
        weight: '600 g' ,}),
  createPlaceholderProduct({
     id: 'gibbons-mass-gainer',
     name: 'Gibbons Mass Gainer',
      shortName: 'Gibbons Mass',
       price: 160000, 
       category: 'mass-gainer', 
       image: '/images/gibbons mass gainer.webp',
        weight: '2.3 kg' }),
  createPlaceholderProduct({ 
    id: 'instant-mass',
     name: 'Instant Mass', 
     shortName: 'Instant Mass', 
     price: 85000, 
     category: 'mass-gainer', 
     image: '/images/instant mass.webp', 
     weight: '1 kg' }),
  createPlaceholderProduct({ 
    id: 'serious-mass-5-4kg', 
    name: 'Serious Mass 5.4kg', 
    shortName: 'Serious Mass', 
    price: 310000, 
    category: 'mass-gainer', 
    image: '/images/serious mass 5.4kg.webp', 
    weight: '5.4 kg' }),
  createPlaceholderProduct({
     id: 'total-gainer', 
     name: 'Total Gainer', 
     shortName: 'Total Gainer', 
     price: 170000, 
     category: 'mass-gainer', 
     image: '/images/total gainer.webp', 
     weight: '2.3 kg' }),
  createPlaceholderProduct({
     id: 'usn-super-grow-beast-4kg',
      name: 'USN Super Grow Beast 4kg',
       shortName: 'Super Grow Beast',
        price: 260000, 
        category: 'mass-gainer',
         image: '/images/usn-super-grow-beast-4kg-assorted-954356.webp',
          weight: '4 kg' }),

  {
    ...createPlaceholderProduct({ id: 'applied-nutrition-beef-xp', name: 'Applied Nutrition Beef XP', shortName: 'Beef XP', price: 250000, category: 'whey', image: '/images/beef xp.webp', weight: '2.3 kg' }),
    description: 'Applied Nutrition Beef XP is available in a 2.3 kg package.',
    sizeVariants: [{ weight: '2.3 kg', price: 250000 }],
  },
  {
    ...createPlaceholderProduct({ id: 'gibbons-whey', name: 'Gibbons Whey', shortName: 'Gibbons Whey', price: 230000, category: 'whey', image: '/images/gibbons whey.webp', weight: '2.3 kg' }),
    description: 'Gibbons Whey is available in a 2.3 kg package.',
    sizeVariants: [{ weight: '2.3 kg', price: 230000 }],
  },
  {
    ...createPlaceholderProduct({ id: 'gold-standard-whey-2-3kg', name: 'Gold Standard Whey', shortName: 'Gold Standard', price: 250000, category: 'whey', image: '/images/gold standard 2.3 kg.jpg', weight: '2.3 kg' }),
    description: 'Gold Standard Whey is available in three package sizes.',
    sizeVariants: [
      { weight: '900 g', price: 70000 },
      { weight: '2.3 kg', price: 250000 },
      { weight: '4.5 kg', price: 450000 },
    ],
  },
  createPlaceholderProduct({ id: 'iso100', name: 'ISO100 WHEY', shortName: 'ISO100', price: 300000, category: 'whey', image: '/images/iso100.avif', weight: '2.3 kg' }),
  createPlaceholderProduct({ id: 'syntha-6', name: 'Syntha-6 WHEY', shortName: 'Syntha-6', price: 200000, category: 'whey', image: '/images/syntha.jpg', weight: '2.0 kg' }),
  createPlaceholderProduct({ id: 'usn-whey', name: 'USN Whey', shortName: 'USN Whey', price: 195000, category: 'whey', image: '/images/usn whey.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'whey-900g', name: 'Whey Protein 900g', shortName: 'Whey 900g', price: 70000, category: 'whey', image: '/images/whey 900gr.jpg', weight: '900 g' }),
  createPlaceholderProduct({ id: 'whey-5-4kg', name: 'Whey Protein 5.4kg', shortName: 'Whey 5.4kg', price: 450000, category: 'whey', image: '/images/whey 5.4.webp', weight: '5.4 kg' }),

  createPlaceholderProduct({ id: 'amino-fuel', name: 'Amino Fuel', shortName: 'Amino Fuel', price: 90000, category: 'new', image: '/images/amino fuel.webp', weight: '30 servings' }),

  createPlaceholderProduct({ id: 'amino-hardcore', name: 'Amino Hardcore', shortName: 'Amino Hardcore', price: 135000, category: 'new', image: '/images/amino hardcore.jpg', weight: '325 tablets' }),

  createPlaceholderProduct({ id: 'eaa', name: 'EAA', shortName: 'EAA', price: 85000, category: 'new', image: '/images/eaa.jpg', weight: '30 servings' }),
  createPlaceholderProduct({ id: 'hydration', name: 'Hydration', shortName: 'Hydration', price: 90000, category: 'new', image: '/images/hydration.webp', weight: '30 servings' }),
  createPlaceholderProduct({ id: 'creatine-peptide', name: 'Applied Nutrition Creatine Peptide', shortName: 'Creatine Peptide', price: 130000, category: 'new', image: '/images/AN_CREATINE_PEPTIDE_1_1768639553_1.webp', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'gold-creatine', name: 'Kevin Levrone Gold Creatine', shortName: 'Gold Creatine', price: 70000, category: 'new', image: '/images/gold creatine.jpg', weight: '300 g' }),
  createPlaceholderProduct({ id: 'creatine-micronized', name: 'Micronized Creatine', shortName: 'Creatine 300g', price: 70000, category: 'new', image: '/images/on unf.webp', weight: '250 g' }),

  createPlaceholderProduct({ id: 'electrolyte', name: 'ON Electrolyte ', shortName: 'Creatine 500g', price: 90000, category: 'new', image: '/images/electrolytes.webp', weight: '500 g' }),

  createPlaceholderProduct({ id: 'abe-pre-workout', name: 'ABE Pre Workout', shortName: 'ABE', price: 90000, category: 'new', image: '/images/abe pre workout.webp', weight: '30 servings' }),
  createPlaceholderProduct({ id: 'enhanced-pre-workout', name: 'Enhanced Creatine', shortName: 'Enhanced', price: 60000, category: 'new', image: '/images/enhanced.webp', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'pump-pre-workout', name: 'Pump Pre Workout', shortName: 'Pump', price: 90000, category: 'new', image: '/images/pump.webp', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'the-curse-pre-workout', name: 'The Curse Pre Workout', shortName: 'The Curse', price: 90000, category: 'new', image: '/images/the curse.jpg', weight: '50 servings' }),
  createPlaceholderProduct({ id: 'total-war-pre-workout', name: 'Total War Pre Workout', shortName: 'Total War', price: 90000, category: 'new', image: '/images/total war.jpg', weight: '30 servings' }),

  createPlaceholderProduct({ id: 'applied-collagen', name: 'Applied Collagen', shortName: 'Applied Collagen', price: 95000, category: 'wellness', image: '/images/applied collagen.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'ashwagandha', name: 'Ashwagandha', shortName: 'Ashwagandha', price: 65000, category: 'wellness', image: '/images/ashwagandha.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'biotin', name: 'Biotin', shortName: 'Biotin', price: 60000, category: 'wellness', image: '/images/biotin.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'calcium-mag-zinc', name: 'Calcium Magnesium Zinc', shortName: 'Calcium Mag Zinc', price: 70000, category: 'wellness', image: '/images/calcium mag zinc.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'calcium-vitamin-k2', name: 'Applied Nutrition Calcium + Vitamin K2', shortName: 'Calcium + K2', price: 65000, category: 'wellness', image: '/images/APPLIED_CALCIUM___VITAMIN_K2_60_CAPS_1_1771607891_1.webp', weight: '60 capsules' }),
  createPlaceholderProduct({ id: 'collagen-up', name: 'Collagen UP', shortName: 'Collagen UP', price: 90000, category: 'wellness', image: '/images/collagen up.jpg', weight: 'N/A' }),
  createPlaceholderProduct({ id: 'coq10', name: 'CoQ10', shortName: 'CoQ10', price: 70000, category: 'wellness', image: '/images/coq10.jpg', weight: '60 capsules' }),
  createPlaceholderProduct({ id: 'fish-oil', name: 'Fish Oil', shortName: 'Fish Oil', price: 70000, category: 'wellness', image: '/images/fish oil.jpg', weight: '90 capsules' }),
  createPlaceholderProduct({ id: 'glutathione', name: 'Glutathione', shortName: 'Glutathione', price: 75000, category: 'wellness', image: '/images/gluthatione.jpg', weight: '30 capsules' }),
  createPlaceholderProduct({ id: 'health-tone', name: 'Health Tone', shortName: 'Health Tone', price: 95000, category: 'mass-gainer', image: '/images/health tone.jpg', weight: '90 capsules' }),
  createPlaceholderProduct({ id: 'magnesium', name: 'Magnesium', shortName: 'Magnesium', price: 60000, category: 'wellness', image: '/images/magnesium.jpg', weight: '90 capsules' }),
  createPlaceholderProduct({ id: 'omega-3', name: 'Omega 3', shortName: 'Omega 3', price: 70000, category: 'wellness', image: '/images/omega3.webp', weight: '90 capsules' }),
  createPlaceholderProduct({ id: 'vitamin-D3', name: 'Vitamin D3', shortName: 'Vitamin D3', price: 65000, category: 'wellness', image: '/images/vit d3.webp', weight: '60 capsules' }),
  createPlaceholderProduct({ id: 'zinc-citrate', name: 'Zinc Citrate', shortName: 'Zinc Citrate', price: 70000, category: 'wellness', image: '/images/zinc citrate.avif', weight: '60 capsules' }),
  createPlaceholderProduct({ id: 'zma', name: 'ZMA', shortName: 'ZMA', price: 75000, category: 'wellness', image: '/images/zma.png', weight: '90 capsules' }),

  createPlaceholderProduct({ id: 'slim-fat-burner', name: 'Slim Fat Burner', shortName: 'Slim Fat Burner', price: 40000, category: 'fat-burning', image: '/images/slim fat burner.jpg', weight: '90 capsules' }),
  createPlaceholderProduct({ id: 'sex-bomb', name: 'Sex Bomb', shortName: 'Sex Bomb', price: 80000, category: 'wellness', image: '/images/sex bomb.webp', weight: '60 capsules' }),
  createPlaceholderProduct({ id: 'l-carnitine', name: 'L-Carnitine', shortName: 'L-Carnitine', price: 70000, category: 'fat-burning', image: '/images/l-carnitine.jpg', weight: '45 capsules' }),
  createPlaceholderProduct({ id: 'fit-tea', name: 'FIT-TEA', shortName: 'Fit Tea', price: 35000, category: 'fat-burning', image: '/images/fit-tea.webp', weight: '30 servings' }),
  createPlaceholderProduct({ id: 'hydroxycut', name: 'Hydroxycut', shortName: 'Hydroxycut', price: 85000, category: 'fat-burning', image: '/images/hydroxycut.webp', weight: '60 capsules' }),
];

products.push(...additionalProducts);

export const getProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id);
};

export const getProductsByCategory = (category: Product['category']): Product[] => {
  return products.filter((p) => p.category === category);
};

export const getFeaturedProducts = (): Product[] => {
  return products.filter((p) => p.category === 'featured' || p.badge === 'Best Seller');
};
