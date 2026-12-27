export type PlanId = 'free' | 'starter' | 'pro_brand';
export type BillingCycle = 'monthly' | 'annual';

export interface OptionAPricingPlan {
  id: PlanId;
  nameAr: string;
  nameEn: string;
  badgeAr?: string;
  badgeEn?: string;
  descriptionAr: string;
  descriptionEn: string;
  monthlyPrice: number;
  annualPrice: number;
  popular: boolean;
  featuresAr: string[];
  featuresEn: string[];
  ctaAr: string;
  ctaEn: string;
}

export const OPTION_A_PLANS: OptionAPricingPlan[] = [
  {
    id: 'free',
    nameAr: 'المجانية',
    nameEn: 'Free',
    descriptionAr: 'ابدأ فوراً بمنيو رقمي سريع مجاناً بدون أي تكاليف.',
    descriptionEn: 'Start instantly with a fast digital QR menu at zero cost.',
    monthlyPrice: 0,
    annualPrice: 0,
    popular: false,
    featuresAr: [
      '3 قوالب سريعة مجاناً (نصي، قائمة، شبكة بسيطة)',
      'منيو رقمي تفاعلي بـ QR Code',
      'تعديل الأسعار وتوافر الأصناف لحظياً',
      'دعم كامل للغة العربية والإنجليزية',
      'الوضع الليلي والنهاري التلقائي',
      'يظهر شريط دعائي صغير لـ Mot7km أسفل المنيو',
    ],
    featuresEn: [
      '3 fast Free templates (Text, List, Simple Grid)',
      'Interactive QR digital menu',
      'Instant price & item availability updates',
      'Native Arabic & English bilingual support',
      'Automatic Light & Dark mode',
      'Includes a compact Mot7km footer banner',
    ],
    ctaAr: 'ابدأ مجاناً',
    ctaEn: 'Start for Free',
  },
  {
    id: 'starter',
    nameAr: 'البداية (Starter)',
    nameEn: 'Starter',
    descriptionAr: 'مثالي للمطاعم والكافيهات لاستقبال طلبات الواتساب وعروض الساعات السعيدة.',
    descriptionEn: 'Ideal for restaurants and cafes with WhatsApp ordering & scheduled offers.',
    monthlyPrice: 590,
    annualPrice: 5900,
    popular: false,
    featuresAr: [
      'كل مميزات باقة Free',
      '6 قوالب (تشمل الكلاسيكي الشامل، QSR للبرجر، وجدول الأسعار)',
      'بدون شريط دعائي (سطر Powered by Mot7km هادئ فقط)',
      'منيو الطلب الذكي عبر واتساب + رقم الترابيزة تلقائياً',
      'سلايدر عروض مجدولة و Happy Hour بالفروع',
      'دعم فني عبر واتساب',
    ],
    featuresEn: [
      'Everything in Free',
      '6 templates (Classic, QSR Fast Food & Compact Table)',
      'No promo banner (quiet Powered by Mot7km footer only)',
      'Smart WhatsApp Menu cart with auto table detection',
      'Scheduled Happy Hour & branch-aware promo sliders',
      'WhatsApp customer support',
    ],
    ctaAr: 'اختر Starter',
    ctaEn: 'Choose Starter',
  },
  {
    id: 'pro_brand',
    nameAr: 'الاحترافية (Pro Brand)',
    nameEn: 'Pro Brand',
    badgeAr: 'الأكثر اختياراً',
    badgeEn: 'Most Popular',
    descriptionAr: 'هوية بيضاء 100% باسم علامتك التجارية مع مضاعفة تقييمات Google Maps.',
    descriptionEn: '100% white-label brand experience built to boost your Google Maps reviews.',
    monthlyPrice: 950,
    annualPrice: 9500,
    popular: true,
    featuresAr: [
      'كل مميزات باقة Starter',
      'كل الـ 10 قوالب (المطاعم و Fine Dining، الكافيهات، العصائر، والمخابز)',
      'White-label 100% (إزالة أي أثر لـ Mot7km تماماً)',
      'نظام Review Boost الذكي لزيادة تقييمات Google Maps',
      'تخصيص كامل للألوان والخطوط والهوية البصرية',
      'تحليلات مسح الطاولات وطلبات الواتساب ومشاهدات الأصناف',
    ],
    featuresEn: [
      'Everything in Starter',
      'All 10 templates (Dining/Fine Dining, Cafe, Juice & Bakery)',
      '100% White-label (zero Mot7km branding anywhere)',
      'Dine-In Review Boost for Google Maps & private feedback',
      'Full custom colors, typography & brand identity',
      'Table scan, product view & WhatsApp order analytics',
    ],
    ctaAr: 'اشترك في Pro Brand',
    ctaEn: 'Get Pro Brand',
  },
];
