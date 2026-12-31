import type {
  ApiBrandingFooter,
  ApiCategory,
  ApiProduct,
  ApiSliderItem,
  CompleteStoreData,
  MenuPlanTier,
  MenuTemplateId,
} from '@/lib/types/menuApi';
import { MENU_TEMPLATE_REGISTRY, isValidTemplateId } from '@/templates/registry';
import { MOT7KM_BRAND } from '@/lib/constants';

export type LivePreviewVenueType =
  | 'cafe'
  | 'restaurant'
  | 'qsr'
  | 'bakery'
  | 'juice';

export type LivePreviewColorMode = 'light' | 'dark';

export interface LivePreviewCustomItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  price: number;
  compareAtPrice?: number | null;
  categoryAr?: string;
  categoryEn?: string;
  image?: string;
}

export interface LivePreviewPayload {
  venueType: LivePreviewVenueType;
  templateId: MenuTemplateId;
  brandName: string;
  slogan?: string;
  logoDataUrl?: string | null;
  coverDataUrl?: string | null;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  colorMode: LivePreviewColorMode;
  planPreviewMode?: 'auto' | MenuPlanTier;
  whatsappNumber?: string;
  customItems?: LivePreviewCustomItem[];
}

export const PREVIEW_TENANT_ID = '__preview__mot7km';

interface PresetDishSeed {
  id: number;
  categoryId: number;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  compareAtPrice?: number | null;
  rating: number;
  image: string;
  featured?: boolean;
  isChefChoice?: boolean;
  tempTag?: 'hot' | 'iced' | 'neutral';
  servingInfoAr?: string;
  servingInfoEn?: string;
  leadTimeHours?: number;
  calories?: number;
  dietaryTags?: string[];
  variants?: Array<{
    id: string;
    label: string;
    labelAr: string;
    price: number;
    isDefault?: boolean;
  }>;
  customizationOptions?: Array<{
    nameAr: string;
    nameEn: string;
    defaultAr: string;
    defaultEn: string;
    choices: Array<{ labelAr: string; labelEn: string; extraPrice: number }>;
  }>;
}

interface VenuePreset {
  id: LivePreviewVenueType;
  defaultTemplate: MenuTemplateId;
  brandNameAr: string;
  brandNameEn: string;
  sloganAr: string;
  sloganEn: string;
  addressAr: string;
  addressEn: string;
  coverUrl: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  categories: Array<{ id: number; nameAr: string; nameEn: string; image: string }>;
  sliderHeaderAr: string;
  sliderHeaderEn: string;
  sliders: Array<{
    id: number;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
    badgeAr: string;
    badgeEn: string;
    image: string;
    linkedProductId: number;
  }>;
  dishes: PresetDishSeed[];
}

const IMG = {
  cafeCover:
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80',
  restaurantCover:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
  qsrCover:
    'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1000&q=80',
  bakeryCover:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  juiceCover:
    'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=1000&q=80',
  espresso:
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80',
  icedLatte:
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
  icedGlass:
    'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
  flatWhite:
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  croissant:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
  chocoCake:
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
  berryCake:
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
  pastry:
    'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80',
  donuts:
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
  burger:
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  crispyChicken:
    'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80',
  fries:
    'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
  ribs:
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  grillSkewers:
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
  ribeye:
    'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=600&q=80',
  saladBowl:
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
  freshSalad:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
  smoothie:
    'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=600&q=80',
  freshJuice:
    'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=600&q=80',
  healthyBowl:
    'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=600&q=80',
} as const;

export const VENUE_PRESETS: Record<LivePreviewVenueType, VenuePreset> = {
  cafe: {
    id: 'cafe',
    defaultTemplate: 'cafe',
    brandNameAr: 'روستري كافيه',
    brandNameEn: 'Roastery Cafe',
    sloganAr: 'قهوة مختصة محمّصة يومياً ومخبوزات طازجة',
    sloganEn: 'Daily roasted specialty coffee & artisan pastries',
    addressAr: 'المعادي، شارع 9 — القاهرة',
    addressEn: 'Street 9, Maadi — Cairo',
    coverUrl: IMG.cafeCover,
    colors: { primary: '#C68B59', secondary: '#2C1D14', accent: '#E6B17E' },
    categories: [
      { id: 1, nameAr: 'قهوة باردة', nameEn: 'Iced Coffee', image: IMG.icedLatte },
      { id: 2, nameAr: 'قهوة ساخنة', nameEn: 'Hot Coffee', image: IMG.espresso },
      { id: 3, nameAr: 'مخبوزات وحلويات', nameEn: 'Pastries & Desserts', image: IMG.croissant },
    ],
    sliderHeaderAr: 'عروض اليوم المميزة',
    sliderHeaderEn: "Today's Featured Offers",
    sliders: [
      {
        id: 1,
        titleAr: 'كومبو الصباح: لاتيه + كرواسون',
        titleEn: 'Morning Combo: Latte + Croissant',
        descAr: 'خصم 20% يومياً من 8 ص حتى 12 ظ',
        descEn: '20% off daily from 8 AM to 12 PM',
        badgeAr: 'عرض الصباح',
        badgeEn: 'Morning Deal',
        image: IMG.icedLatte,
        linkedProductId: 101,
      },
    ],
    dishes: [
      {
        id: 101,
        categoryId: 1,
        nameAr: 'آيس سبانيش لاتيه',
        nameEn: 'Iced Spanish Latte',
        descAr: 'دبل شوت إسبريسو مع حليب مكثف محلى ومكعبات ثلج',
        descEn: 'Double espresso poured over chilled milk and sweet condensed drizzle',
        price: 115,
        compareAtPrice: 135,
        rating: 4.9,
        image: IMG.icedLatte,
        featured: true,
        isChefChoice: true,
        tempTag: 'iced',
        calories: 210,
        variants: [
          { id: 's', label: 'S', labelAr: 'صغير', price: 95 },
          { id: 'm', label: 'M', labelAr: 'وسط', price: 115, isDefault: true },
          { id: 'l', label: 'L', labelAr: 'كبير', price: 135 },
        ],
        customizationOptions: [
          {
            nameAr: 'نوع الحليب',
            nameEn: 'Milk Choice',
            defaultAr: 'حليب كامل',
            defaultEn: 'Whole Milk',
            choices: [
              { labelAr: 'حليب كامل', labelEn: 'Whole Milk', extraPrice: 0 },
              { labelAr: 'حليب شوفان', labelEn: 'Oat Milk', extraPrice: 25 },
              { labelAr: 'حليب لوز', labelEn: 'Almond Milk', extraPrice: 25 },
            ],
          },
        ],
      },
      {
        id: 102,
        categoryId: 2,
        nameAr: 'فلات وايت إثيوبي',
        nameEn: 'Ethiopian Flat White',
        descAr: 'تحميص متوسط بنكهة الشوكولاتة الداكنة وفوم ناعم',
        descEn: 'Medium roast single-origin espresso with velvety microfoam',
        price: 90,
        rating: 4.8,
        image: IMG.flatWhite,
        tempTag: 'hot',
        calories: 130,
        variants: [
          { id: 's', label: 'S', labelAr: 'صغير', price: 80 },
          { id: 'm', label: 'M', labelAr: 'وسط', price: 90, isDefault: true },
        ],
      },
      {
        id: 103,
        categoryId: 1,
        nameAr: 'آيس شيكن وايت موكا',
        nameEn: 'Iced Shaken White Mocha',
        descAr: 'شوكولاتة بيضاء بلجيكية مخفوقة مع إسبريسو بارد',
        descEn: 'Belgian white chocolate shaken over ice with bold espresso',
        price: 125,
        rating: 4.9,
        image: IMG.icedGlass,
        tempTag: 'iced',
        calories: 260,
      },
      {
        id: 104,
        categoryId: 2,
        nameAr: 'كابتشينو كلاسيك',
        nameEn: 'Classic Cappuccino',
        descAr: 'توازن مثالي بين الإسبريسو الغني والفوم الكريمي',
        descEn: 'Rich espresso balanced with steamed milk and thick foam',
        price: 85,
        rating: 4.7,
        image: IMG.espresso,
        tempTag: 'hot',
        calories: 120,
      },
      {
        id: 105,
        categoryId: 3,
        nameAr: 'كرواسون زبدة فرنسية',
        nameEn: 'French Butter Croissant',
        descAr: 'مخبوز طازج كل صباح بطبقات مقرمشة وزبدة طبيعية',
        descEn: 'Freshly baked flaky layers made with pure French butter',
        price: 85,
        rating: 4.9,
        image: IMG.croissant,
        tempTag: 'neutral',
        calories: 320,
      },
      {
        id: 106,
        categoryId: 3,
        nameAr: 'سان سيباستيان فستق',
        nameEn: 'Pistachio San Sebastian',
        descAr: 'تشيز كيك كريمي محمّر مع صوص فستق طبيعي فاخر',
        descEn: 'Caramelized Basque cheesecake topped with roasted pistachio cream',
        price: 165,
        compareAtPrice: 185,
        rating: 5.0,
        image: IMG.berryCake,
        featured: true,
        tempTag: 'neutral',
        calories: 440,
      },
    ],
  },

  restaurant: {
    id: 'restaurant',
    defaultTemplate: 'dining',
    brandNameAr: 'ميزون جريل',
    brandNameEn: 'Maison Grill',
    sloganAr: 'مشويات فاخرة وستيك معتّق على الفحم',
    sloganEn: 'Dry-aged steaks & charcoal-grilled fine dining',
    addressAr: 'التجمع الخامس، القاهرة الجديدة',
    addressEn: 'Fifth Settlement, New Cairo',
    coverUrl: IMG.restaurantCover,
    colors: { primary: '#14B8A6', secondary: '#0F172A', accent: '#D4AF37' },
    categories: [
      { id: 1, nameAr: 'الأطباق الرئيسية', nameEn: 'Main Courses', image: IMG.ribeye },
      { id: 2, nameAr: 'مشويات على الفحم', nameEn: 'Charcoal Grill', image: IMG.grillSkewers },
      { id: 3, nameAr: 'سلطات ومقبلات', nameEn: 'Starters & Salads', image: IMG.saladBowl },
    ],
    sliderHeaderAr: 'اختيارات الشيف الليلة',
    sliderHeaderEn: "Chef's Specials Tonight",
    sliders: [
      {
        id: 1,
        titleAr: 'سفرة العشاء الفاخرة لفردين',
        titleEn: 'Signature Dinner for Two',
        descAr: 'ستيك ريب آي + 2 مقبلات + مشروبين بـ 890 ج.م',
        descEn: 'Ribeye steak + 2 starters + 2 drinks for 890 EGP',
        badgeAr: 'اختيار الشيف',
        badgeEn: "Chef's Pick",
        image: IMG.ribeye,
        linkedProductId: 201,
      },
    ],
    dishes: [
      {
        id: 201,
        categoryId: 1,
        nameAr: 'ستيك ريب آي معتّق 300 جم',
        nameEn: 'Dry-Aged Ribeye Steak 300g',
        descAr: 'مشوي على اللهب مع زبدة الأعشاب وبطاطس مهروسة بالترافل',
        descEn: 'Flame-seared ribeye with herb butter and truffle mashed potatoes',
        price: 490,
        compareAtPrice: 540,
        rating: 4.9,
        image: IMG.ribeye,
        featured: true,
        isChefChoice: true,
        dietaryTags: ['Gluten Free', 'High Protein'],
        customizationOptions: [
          {
            nameAr: 'درجة التسوية',
            nameEn: 'Cooking Level',
            defaultAr: 'ميديم',
            defaultEn: 'Medium',
            choices: [
              { labelAr: 'ميديم رير', labelEn: 'Medium Rare', extraPrice: 0 },
              { labelAr: 'ميديم', labelEn: 'Medium', extraPrice: 0 },
              { labelAr: 'ويل دان', labelEn: 'Well Done', extraPrice: 0 },
            ],
          },
        ],
      },
      {
        id: 202,
        categoryId: 1,
        nameAr: 'ريش ضاني مشوية بصوص الروزماري',
        nameEn: 'Rosemary Grilled Lamb Ribs',
        descAr: 'ريش ضاني طرية متبلة 24 ساعة وتُقدم مع خضار سوتيه',
        descEn: '24-hour marinated tender lamb ribs served with sautéed vegetables',
        price: 420,
        rating: 4.9,
        image: IMG.ribs,
        isChefChoice: true,
        dietaryTags: ['Chef Pick'],
      },
      {
        id: 203,
        categoryId: 2,
        nameAr: 'شيش طاووق على الفحم',
        nameEn: 'Charcoal Shish Tawook',
        descAr: 'صدور دجاج متبلة بالزبادي والزعفران مع أرز بسمتي وتومية',
        descEn: 'Saffron-yogurt marinated chicken skewers with basmati rice & toum',
        price: 245,
        rating: 4.8,
        image: IMG.grillSkewers,
      },
      {
        id: 204,
        categoryId: 3,
        nameAr: 'سلطة سيزر بالدجاج المشوي',
        nameEn: 'Grilled Chicken Caesar Salad',
        descAr: 'خس كابوتشا مقرمش مع بارميزان معتّق وصوص سيزر منزلي',
        descEn: 'Crisp romaine, aged parmesan shavings, and house Caesar dressing',
        price: 165,
        rating: 4.7,
        image: IMG.saladBowl,
        dietaryTags: ['Fresh'],
      },
      {
        id: 205,
        categoryId: 3,
        nameAr: 'بطاطس ترافل بالبارميزان',
        nameEn: 'Truffle Parmesan Fries',
        descAr: 'بطاطس ذهبية مقرمشة بزيت الترافل الأبيض وجبنة بارميزان',
        descEn: 'Crispy golden fries tossed with white truffle oil and parmesan',
        price: 115,
        rating: 4.8,
        image: IMG.fries,
        dietaryTags: ['Vegetarian'],
      },
      {
        id: 206,
        categoryId: 3,
        nameAr: 'فوندان شوكولاتة بلجيكي',
        nameEn: 'Belgian Chocolate Fondant',
        descAr: 'كيك شوكولاتة ساخن بقلب سائل مع بولة آيس كريم فانيليا',
        descEn: 'Warm molten Belgian chocolate cake with Madagascar vanilla gelato',
        price: 145,
        rating: 5.0,
        image: IMG.chocoCake,
      },
    ],
  },

  qsr: {
    id: 'qsr',
    defaultTemplate: 'qsr',
    brandNameAr: 'أنجوس سماش هاوس',
    brandNameEn: 'Angus Smash House',
    sloganAr: 'سماش برجر طازج 100% لحم أنجوس وصوصات بيتي',
    sloganEn: 'Fresh 100% Angus smash burgers & signature house sauces',
    addressAr: 'الشيخ زايد، أركان بلازا',
    addressEn: 'Arkan Plaza, Sheikh Zayed',
    coverUrl: IMG.qsrCover,
    colors: { primary: '#E11D48', secondary: '#18181B', accent: '#F59E0B' },
    categories: [
      { id: 1, nameAr: 'سماش برجر', nameEn: 'Smash Burgers', image: IMG.burger },
      { id: 2, nameAr: 'فرايد تشيكن', nameEn: 'Crispy Chicken', image: IMG.crispyChicken },
      { id: 3, nameAr: 'مقبلات وكومبو', nameEn: 'Sides & Combos', image: IMG.fries },
    ],
    sliderHeaderAr: 'عروض الكومبو السريعة',
    sliderHeaderEn: 'Hot Combo Deals',
    sliders: [
      {
        id: 1,
        titleAr: 'دبل أنجوس + فرايز + مشروب',
        titleEn: 'Double Angus Combo Meal',
        descAr: 'وفّر 65 ج.م على الكومبو الأكثر طلباً',
        descEn: 'Save 65 EGP on our #1 bestselling combo meal',
        badgeAr: 'خصم 22%',
        badgeEn: '22% OFF',
        image: IMG.burger,
        linkedProductId: 301,
      },
    ],
    dishes: [
      {
        id: 301,
        categoryId: 1,
        nameAr: 'دبل سماش أنجوس برجر',
        nameEn: 'Double Angus Smash Burger',
        descAr: 'قطعتين لحم أنجوس، دبل شيدر أمريكي، بصل مكرمل وصوص سماش',
        descEn: 'Two smashed Angus patties, double American cheddar, caramelized onions & house sauce',
        price: 235,
        compareAtPrice: 275,
        rating: 4.9,
        image: IMG.burger,
        featured: true,
        isChefChoice: true,
        customizationOptions: [
          {
            nameAr: 'ترقية كومبو',
            nameEn: 'Make it a Combo',
            defaultAr: 'ساندوتش فقط',
            defaultEn: 'Sandwich Only',
            choices: [
              { labelAr: 'ساندوتش فقط', labelEn: 'Sandwich Only', extraPrice: 0 },
              { labelAr: 'كومبو فرايز + صودا', labelEn: 'Combo Fries + Drink', extraPrice: 65 },
              { labelAr: 'كومبو فرايز بالجبنة + صودا', labelEn: 'Cheesy Fries + Drink', extraPrice: 85 },
            ],
          },
        ],
      },
      {
        id: 302,
        categoryId: 2,
        nameAr: 'تشيكن كريسبي سبايسي',
        nameEn: 'Spicy Crispy Chicken',
        descAr: 'صدر دجاج مقرمش بتتبيلة ناشفيل مع كول سلو ومخلل هالبينو',
        descEn: 'Nashville-spiced crispy chicken fillet, slaw, and jalapeño pickles',
        price: 185,
        compareAtPrice: 210,
        rating: 4.8,
        image: IMG.crispyChicken,
        featured: true,
      },
      {
        id: 303,
        categoryId: 1,
        nameAr: 'ترافل مشروم سماش',
        nameEn: 'Truffle Mushroom Smash',
        descAr: 'مشروم سوتيه بالزبدة وجبنة سويسرية ذايبة وصوص ترافل',
        descEn: 'Butter-sautéed mushrooms, melted Swiss cheese, and truffle aioli',
        price: 255,
        rating: 4.9,
        image: IMG.burger,
      },
      {
        id: 304,
        categoryId: 3,
        nameAr: 'فرايز مقرمشة بالتوابل',
        nameEn: 'Seasoned Crispy Fries',
        descAr: 'بطاطس مقرمشة من بره وطرية من جوه مع صوص شيدر ساخن',
        descEn: 'Extra-crispy seasoned skin-on fries served with warm cheddar dip',
        price: 75,
        rating: 4.7,
        image: IMG.fries,
      },
      {
        id: 305,
        categoryId: 2,
        nameAr: 'تشيكن ستريبس 5 قطع',
        nameEn: '5pcs Chicken Tenders',
        descAr: 'خمس قطع ستريبس مقرمشة تُقدم مع صوص هاني مسترد وباربكيو',
        descEn: 'Five golden crispy chicken tenders with honey mustard & BBQ dips',
        price: 160,
        compareAtPrice: 185,
        rating: 4.8,
        image: IMG.crispyChicken,
      },
      {
        id: 306,
        categoryId: 3,
        nameAr: 'ميلك شيك شوكولاتة بلجيكي',
        nameEn: 'Belgian Chocolate Shake',
        descAr: 'شيك كريمي غني مع كريمة مخفوقة وصوص شوكولاتة',
        descEn: 'Rich thick chocolate shake topped with whipped cream',
        price: 95,
        rating: 4.8,
        image: IMG.icedGlass,
      },
    ],
  },

  bakery: {
    id: 'bakery',
    defaultTemplate: 'bakery',
    brandNameAr: 'لو بريوش بيكري',
    brandNameEn: 'Le Brioche Bakery',
    sloganAr: 'تورت مناسبات ومخبوزات فرنسية تُخبز طازجة يومياً',
    sloganEn: 'Artisan French viennoiserie & made-to-order celebration cakes',
    addressAr: 'الزمالك، شارع 26 يوليو — القاهرة',
    addressEn: '26th of July St, Zamalek — Cairo',
    coverUrl: IMG.bakeryCover,
    colors: { primary: '#D97706', secondary: '#291D16', accent: '#F59E0B' },
    categories: [
      { id: 1, nameAr: 'تورت المناسبات', nameEn: 'Celebration Cakes', image: IMG.chocoCake },
      { id: 2, nameAr: 'مخبوزات فرنسية', nameEn: 'French Pastries', image: IMG.croissant },
      { id: 3, nameAr: 'حلويات وبوكسات', nameEn: 'Treats & Boxes', image: IMG.donuts },
    ],
    sliderHeaderAr: 'طلبات المناسبات والتورت',
    sliderHeaderEn: 'Celebration & Pre-Order Specials',
    sliders: [
      {
        id: 1,
        titleAr: 'بوكس الجمعات (12 قطعة مختارة)',
        titleEn: 'Gathering Box (12 Assorted Pieces)',
        descAr: 'تجهيز طازج خلال ساعتين — مثالي للضيافة والهدايا',
        descEn: 'Baked fresh within 2 hours — ideal for hosting & gifting',
        badgeAr: 'طلب مسبق',
        badgeEn: 'Pre-order',
        image: IMG.pastry,
        linkedProductId: 401,
      },
    ],
    dishes: [
      {
        id: 401,
        categoryId: 1,
        nameAr: 'تورتة شوكولاتة جاناش بلجيكي',
        nameEn: 'Belgian Chocolate Ganache Cake',
        descAr: 'طبقات سبونج كاكاو غني مع جاناش شوكولاتة داكنة 70%',
        descEn: 'Rich cocoa sponge layered with silky 70% Belgian dark ganache',
        price: 680,
        compareAtPrice: 750,
        rating: 5.0,
        image: IMG.chocoCake,
        featured: true,
        isChefChoice: true,
        servingInfoAr: 'تكفي 8–10 أفراد',
        servingInfoEn: 'Serves 8–10 guests',
        leadTimeHours: 4,
        variants: [
          { id: 'slice', label: 'Slice', labelAr: 'قطعة', price: 115 },
          { id: 'med', label: '6–8 Guests', labelAr: 'تكفي 6–8 أفراد', price: 540 },
          { id: 'lg', label: '10–12 Guests', labelAr: 'تكفي 10–12 فرد', price: 680, isDefault: true },
        ],
      },
      {
        id: 402,
        categoryId: 1,
        nameAr: 'تارت التوت والكريمة الفانيليا',
        nameEn: 'Wild Berry Vanilla Tart',
        descAr: 'عجينة سابليه بالزبدة مع كريمة باتسيير وفواكه طازجة',
        descEn: 'Crisp butter sablé filled with vanilla pastry cream and fresh berries',
        price: 520,
        rating: 4.9,
        image: IMG.berryCake,
        servingInfoAr: 'تكفي 6–8 أفراد',
        servingInfoEn: 'Serves 6–8 guests',
        leadTimeHours: 3,
      },
      {
        id: 403,
        categoryId: 2,
        nameAr: 'كرواسون لوز محمّص',
        nameEn: 'Toasted Almond Croissant',
        descAr: 'محشو كريمة لوز فرنسية ومغطى برقائق اللوز المحمّص',
        descEn: 'Twice-baked croissant filled with almond frangipane & toasted flakes',
        price: 95,
        rating: 4.9,
        image: IMG.croissant,
        servingInfoAr: 'قطعة فردية',
        servingInfoEn: 'Single piece',
      },
      {
        id: 404,
        categoryId: 3,
        nameAr: 'بوكس دوناتس 6 قطع',
        nameEn: 'Assorted Donuts Box (6pcs)',
        descAr: 'فستق، لوتس، نوتيلا، وفراولة طبيعية بطعم خفيف',
        descEn: 'Pistachio, Lotus, hazelnut chocolate, and glazed strawberry',
        price: 260,
        rating: 4.8,
        image: IMG.donuts,
        servingInfoAr: '6 قطع',
        servingInfoEn: '6 pieces',
        leadTimeHours: 2,
      },
      {
        id: 405,
        categoryId: 3,
        nameAr: 'كب كيك ريد فيلفت (4 قطع)',
        nameEn: 'Red Velvet Cupcakes (4pcs)',
        descAr: 'بكريمة الجبنة الأصلية وتزيين راقي للمناسبات',
        descEn: 'Velvety cocoa cupcakes crowned with cream cheese frosting',
        price: 210,
        rating: 4.8,
        image: IMG.pastry,
        servingInfoAr: '4 قطع',
        servingInfoEn: '4 pieces',
      },
      {
        id: 406,
        categoryId: 2,
        nameAr: 'بوكس فطار فرنسي لشخصين',
        nameEn: 'French Breakfast Box for Two',
        descAr: '2 كرواسون زبدة + 2 دانماركي + مربى فراولة وعسل',
        descEn: '2 butter croissants, 2 fruit danishes, strawberry jam & honey',
        price: 310,
        compareAtPrice: 350,
        rating: 4.9,
        image: IMG.croissant,
        servingInfoAr: 'يكفي فردين',
        servingInfoEn: 'Serves 2',
      },
    ],
  },

  juice: {
    id: 'juice',
    defaultTemplate: 'juice',
    brandNameAr: 'فريش لاب للعصائر',
    brandNameEn: 'Fresh Lab Juice Bar',
    sloganAr: 'عصائر طبيعية 100% بدون سكر مضاف وبولز صحية',
    sloganEn: '100% cold-pressed juices, smoothies & energizing bowls',
    addressAr: 'مصر الجديدة، الكوربة — القاهرة',
    addressEn: 'Korba, Heliopolis — Cairo',
    coverUrl: IMG.juiceCover,
    colors: { primary: '#10B981', secondary: '#064E3B', accent: '#F59E0B' },
    categories: [
      { id: 1, nameAr: 'سموذي وفريش', nameEn: 'Smoothies & Juices', image: IMG.smoothie },
      { id: 2, nameAr: 'ديتوكس وعصر بارد', nameEn: 'Cold-Pressed Detox', image: IMG.freshJuice },
      { id: 3, nameAr: 'بولز صحية', nameEn: 'Healthy Bowls', image: IMG.healthyBowl },
    ],
    sliderHeaderAr: 'انتعاش طبيعي 100%',
    sliderHeaderEn: '100% Natural Refreshers',
    sliders: [
      {
        id: 1,
        titleAr: 'باقة الديتوكس اليومية (3 زجاجات)',
        titleEn: 'Daily Detox Pack (3 Bottles)',
        descAr: 'معصور على البارد يومياً للحفاظ على كل الفيتامينات',
        descEn: 'Cold-pressed every morning to lock in maximum nutrients',
        badgeAr: 'بدون سكر',
        badgeEn: 'Zero Sugar',
        image: IMG.freshJuice,
        linkedProductId: 501,
      },
    ],
    dishes: [
      {
        id: 501,
        categoryId: 1,
        nameAr: 'سموذي مانجو وباشن فروت',
        nameEn: 'Mango Passion Smoothie',
        descAr: 'مانجو طبيعي 100% مع باشن فروت وعسل أبيض',
        descEn: 'Fresh Alphonso mango blended with tangy passion fruit & raw honey',
        price: 95,
        compareAtPrice: 110,
        rating: 4.9,
        image: IMG.smoothie,
        featured: true,
        isChefChoice: true,
        calories: 185,
        dietaryTags: ['No Added Sugar', 'Vegan'],
        variants: [
          { id: 'r', label: 'Regular', labelAr: 'وسط', price: 95, isDefault: true },
          { id: 'l', label: 'Large', labelAr: 'كبير', price: 120 },
        ],
      },
      {
        id: 502,
        categoryId: 2,
        nameAr: 'جرين ديتوكس أناناس وكيل',
        nameEn: 'Green Glow Detox',
        descAr: 'تفاح أخضر، أناناس، كيل، زنجبيل طازج ونعناع',
        descEn: 'Cold-pressed green apple, pineapple, kale, fresh ginger & mint',
        price: 90,
        rating: 4.8,
        image: IMG.freshJuice,
        calories: 110,
        dietaryTags: ['Cold-Pressed', 'Detox'],
      },
      {
        id: 503,
        categoryId: 3,
        nameAr: 'بولة الطاقة بالأفوكادو والكينوا',
        nameEn: 'Avocado Quinoa Energy Bowl',
        descAr: 'كينوا، أفوكادو، رمان، خضار طازج وصوص ليمون وزيت زيتون',
        descEn: 'Tri-color quinoa, ripe avocado, pomegranate & lemon herb dressing',
        price: 165,
        rating: 4.9,
        image: IMG.healthyBowl,
        featured: true,
        calories: 380,
        dietaryTags: ['High Protein', 'Gluten Free'],
      },
      {
        id: 504,
        categoryId: 1,
        nameAr: 'تروبيكال بيري شيك',
        nameEn: 'Tropical Berry Shake',
        descAr: 'توت أزرق، فراولة، زبادي يوناني وشيا',
        descEn: 'Blueberries, strawberries, Greek yogurt, and organic chia seeds',
        price: 105,
        rating: 4.8,
        image: IMG.smoothie,
        calories: 220,
      },
      {
        id: 505,
        categoryId: 3,
        nameAr: 'سلطة رينبو بالبروتين',
        nameEn: 'Rainbow Protein Salad',
        descAr: 'خضار موسمية ملونة، حمص محمّص وبذور يقطين',
        descEn: 'Seasonal crisp greens, roasted chickpeas, and toasted pumpkin seeds',
        price: 150,
        rating: 4.7,
        image: IMG.freshSalad,
        calories: 310,
        dietaryTags: ['Vegan'],
      },
      {
        id: 506,
        categoryId: 2,
        nameAr: 'برتقال وجزر بالزنجبيل',
        nameEn: 'Immunity Citrus Booster',
        descAr: 'برتقال بلدي معصور طازج مع جزر ولمسة زنجبيل',
        descEn: 'Freshly squeezed Valencia oranges, sweet carrots & ginger zing',
        price: 75,
        rating: 4.8,
        image: IMG.freshJuice,
        calories: 130,
      },
    ],
  },
};

export function isValidVenueType(value: string | null | undefined): value is LivePreviewVenueType {
  return (
    value === 'cafe' ||
    value === 'restaurant' ||
    value === 'qsr' ||
    value === 'bakery' ||
    value === 'juice'
  );
}

export function sanitizeHexColor(value: string | null | undefined, fallback: string): string {
  if (!value || typeof value !== 'string') return fallback;
  const cleaned = value.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  return fallback;
}

export function sanitizeDataImageUrl(value: string | null | undefined): string | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > 260_000) return null;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function getDefaultPreviewPayload(
  venueType: LivePreviewVenueType = 'cafe',
  templateId?: MenuTemplateId
): LivePreviewPayload {
  const preset = VENUE_PRESETS[venueType];
  return {
    venueType,
    templateId: templateId && isValidTemplateId(templateId) ? templateId : preset.defaultTemplate,
    brandName: '',
    slogan: '',
    logoDataUrl: null,
    coverDataUrl: null,
    colors: { ...preset.colors },
    colorMode: 'dark',
    planPreviewMode: 'auto',
    whatsappNumber: MOT7KM_BRAND.whatsappNumber,
  };
}

function resolveBrandingFooter(
  templateId: MenuTemplateId,
  planMode: 'auto' | MenuPlanTier = 'auto'
): ApiBrandingFooter {
  const effectivePlan: MenuPlanTier =
    planMode === 'auto' ? MENU_TEMPLATE_REGISTRY[templateId].minPlan : planMode;

  if (effectivePlan === 'free') {
    return {
      mode: 'promo_banner',
      referralUrl: MOT7KM_BRAND.domain,
    };
  }
  if (effectivePlan === 'starter') {
    return {
      mode: 'minimal_footer',
      referralUrl: MOT7KM_BRAND.domain,
    };
  }
  return {
    mode: 'none',
  };
}

export function buildPreviewStoreData(
  payload: LivePreviewPayload,
  locale: 'ar' | 'en'
): CompleteStoreData {
  const isAr = locale === 'ar';
  const preset = VENUE_PRESETS[payload.venueType] ?? VENUE_PRESETS.cafe;
  const templateId: MenuTemplateId = isValidTemplateId(payload.templateId)
    ? payload.templateId
    : preset.defaultTemplate;

  const displayName =
    payload.brandName.trim() || (isAr ? preset.brandNameAr : preset.brandNameEn);
  const slogan =
    payload.slogan?.trim() || (isAr ? preset.sloganAr : preset.sloganEn);

  const primary = sanitizeHexColor(payload.colors?.primary, preset.colors.primary);
  const secondary = sanitizeHexColor(payload.colors?.secondary, preset.colors.secondary);
  const accent = sanitizeHexColor(payload.colors?.accent, preset.colors.accent);

  const logoUrl = sanitizeDataImageUrl(payload.logoDataUrl);
  const coverUrl = sanitizeDataImageUrl(payload.coverDataUrl) || preset.coverUrl;

  const brandingFooter = resolveBrandingFooter(templateId, payload.planPreviewMode);
  const isFreePlan = brandingFooter.mode === 'promo_banner';

  const categories: ApiCategory[] = preset.categories.map((cat) => ({
    id: cat.id,
    categoryName: isAr ? cat.nameAr : cat.nameEn,
    name: isAr ? cat.nameAr : cat.nameEn,
    categoryImageUrl: cat.image,
    imageUrl: cat.image,
  }));

  const firstCategory = categories[0];

  const baseProducts: ApiProduct[] = preset.dishes.map((dish) => {
    const cat = preset.categories.find((c) => c.id === dish.categoryId) ?? preset.categories[0];
    return {
      id: dish.id,
      productName: isAr ? dish.nameAr : dish.nameEn,
      name: isAr ? dish.nameAr : dish.nameEn,
      description: isAr ? dish.descAr : dish.descEn,
      price: dish.price,
      compareAtPrice: dish.compareAtPrice ?? null,
      rating: dish.rating,
      averageRating: dish.rating,
      productImageUrl: dish.image,
      image: dish.image,
      categoryId: dish.categoryId,
      categoryName: isAr ? cat.nameAr : cat.nameEn,
      category: isAr ? cat.nameAr : cat.nameEn,
      featured: Boolean(dish.featured),
      isFeatured: Boolean(dish.featured),
      isChefChoice: Boolean(dish.isChefChoice),
      isAvailable: true,
      tempTag: dish.tempTag ?? 'neutral',
      servingInfo: isAr ? dish.servingInfoAr : dish.servingInfoEn,
      leadTimeHours: dish.leadTimeHours ?? null,
      calories: dish.calories ?? null,
      dietaryTags: dish.dietaryTags ?? null,
      variants: dish.variants
        ? dish.variants.map((v, idx) => ({
            id: v.id,
            label: v.label,
            labelAr: v.labelAr,
            price: v.price,
            isDefault: Boolean(v.isDefault),
            sortOrder: idx,
          }))
        : null,
      customizationOptions: dish.customizationOptions
        ? dish.customizationOptions.map((opt) => ({
            name: isAr ? opt.nameAr : opt.nameEn,
            defaultChoice: isAr ? opt.defaultAr : opt.defaultEn,
            choices: opt.choices.map((c) => ({
              label: isAr ? c.labelAr : c.labelEn,
              extraPrice: c.extraPrice,
            })),
          }))
        : undefined,
    };
  });

  // Apply user's edited / custom items cleanly on top of preset catalog
  let products: ApiProduct[] = baseProducts;
  if (Array.isArray(payload.customItems) && payload.customItems.length > 0) {
    const validCustom = payload.customItems
      .filter((item) => (item.nameAr?.trim() || item.nameEn?.trim()) && Number.isFinite(item.price))
      .slice(0, 10);

    if (validCustom.length > 0) {
      const customMapped: ApiProduct[] = validCustom.map((item, idx) => {
        const fallbackDish = preset.dishes[idx % preset.dishes.length];
        const fallbackCat =
          preset.categories.find((c) => c.id === fallbackDish.categoryId) ?? preset.categories[0];
        const itemName = isAr
          ? item.nameAr?.trim() || item.nameEn?.trim()
          : item.nameEn?.trim() || item.nameAr?.trim();
        const itemDesc = isAr
          ? item.descriptionAr?.trim() || fallbackDish.descAr
          : item.descriptionEn?.trim() || fallbackDish.descEn;
        const catName =
          (isAr ? item.categoryAr?.trim() : item.categoryEn?.trim()) ||
          (isAr ? fallbackCat.nameAr : fallbackCat.nameEn);

        return {
          id: `custom-${item.id || idx + 1}`,
          productName: itemName,
          name: itemName,
          description: itemDesc,
          price: Math.max(0, Number(item.price) || 0),
          compareAtPrice: item.compareAtPrice ?? fallbackDish.compareAtPrice ?? null,
          rating: fallbackDish.rating,
          averageRating: fallbackDish.rating,
          productImageUrl: item.image || fallbackDish.image,
          image: item.image || fallbackDish.image,
          categoryId: Number(fallbackCat.id),
          categoryName: catName,
          category: catName,
          featured: idx === 0,
          isFeatured: idx === 0,
          isChefChoice: idx === 0,
          isAvailable: true,
          tempTag: fallbackDish.tempTag ?? 'neutral',
          servingInfo: isAr ? fallbackDish.servingInfoAr : fallbackDish.servingInfoEn,
          leadTimeHours: fallbackDish.leadTimeHours ?? null,
          calories: fallbackDish.calories ?? null,
          dietaryTags: fallbackDish.dietaryTags ?? null,
          customizationOptions: fallbackDish.customizationOptions
            ? fallbackDish.customizationOptions.map((opt) => ({
                name: isAr ? opt.nameAr : opt.nameEn,
                defaultChoice: isAr ? opt.defaultAr : opt.defaultEn,
                choices: opt.choices.map((c) => ({
                  label: isAr ? c.labelAr : c.labelEn,
                  extraPrice: c.extraPrice,
                })),
              }))
            : undefined,
        };
      });

      // Keep custom items first + remaining preset dishes so all category tabs stay populated
      const remainder = baseProducts.slice(Math.min(customMapped.length, baseProducts.length));
      products = [...customMapped, ...remainder];
    }
  }

  const sliders: ApiSliderItem[] = preset.sliders.map((s) => ({
    id: s.id,
    header: isAr ? s.titleAr : s.titleEn,
    title: isAr ? s.titleAr : s.titleEn,
    desc: isAr ? s.descAr : s.descEn,
    description: isAr ? s.descAr : s.descEn,
    badgeText: isAr ? s.badgeAr : s.badgeEn,
    badge: isAr ? s.badgeAr : s.badgeEn,
    imageUrl: s.image,
    image: s.image,
    linkedProductId: s.linkedProductId,
  }));

  const workingHours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    open: '00:00',
    close: '23:59',
    isClosed: false,
  }));

  const whatsappNum = payload.whatsappNumber?.trim() || MOT7KM_BRAND.whatsappNumber;

  return {
    tenantId: PREVIEW_TENANT_ID,
    businessName: PREVIEW_TENANT_ID,
    displayBusinessName: displayName,
    menuId: 0,
    brandingFooter,
    identity: {
      id: PREVIEW_TENANT_ID,
      businessName: displayName,
      businessDescription: slogan,
      slogan,
      logo: logoUrl,
      templateId,
      templateOptions: MENU_TEMPLATE_REGISTRY[templateId].defaultOptions,
      colors: {
        primary,
        secondary,
        accent,
      },
    },
    header: {
      tenantId: PREVIEW_TENANT_ID,
      businessName: displayName,
      displayBusinessName: displayName,
      slogan,
      logo: logoUrl,
      logoUrl,
      coverUrl,
      backGroundImage: coverUrl,
      phoneNumber: MOT7KM_BRAND.whatsappDisplay,
      address: preset.addressEn,
      addressAr: preset.addressAr,
      isCurrentlyOpen: true,
      isTemporarilyClosed: false,
      workingHours,
      brandingFooter,
      whatsappOrderingEnabled: !isFreePlan,
      whatsappNumber: whatsappNum,
      minOrderAmount: 0,
      googleMapsReviewUrl: 'https://maps.google.com',
      currency: isAr ? 'ج.م' : 'EGP',
      currencySymbol: isAr ? 'ج.م' : 'EGP',
      socialLinks: {
        whatsapp: whatsappNum,
        instagram: MOT7KM_BRAND.socials.instagram,
        facebook: MOT7KM_BRAND.socials.facebook,
        tiktok: MOT7KM_BRAND.socials.tiktok,
      },
      branches: [
        {
          id: 'main',
          name: isAr ? 'الفرع الرئيسي' : 'Main Branch',
          location: isAr ? preset.addressAr : preset.addressEn,
          isMainBranch: true,
          phoneNumber: MOT7KM_BRAND.whatsappDisplay,
        },
        {
          id: 'branch-2',
          name: isAr ? 'فرع الشيخ زايد' : 'Sheikh Zayed Branch',
          location: isAr ? 'أركان بلازا، الشيخ زايد' : 'Arkan Plaza, Sheikh Zayed',
          isMainBranch: false,
          phoneNumber: MOT7KM_BRAND.whatsappDisplay,
        },
      ],
    },
    categories: categories.length ? categories : [firstCategory],
    products,
    sliders,
    sliderHeader: isAr ? preset.sliderHeaderAr : preset.sliderHeaderEn,
  };
}
