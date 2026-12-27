'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Coffee,
  CupSoda,
  Flame,
  LayoutGrid,
  Sparkles,
  Utensils,
} from 'lucide-react';

interface LandingTemplatesProps {
  onStartFreeClick?: () => void;
  onPlansClick?: () => void;
}

interface TemplateChapter {
  id: string;
  number: string;
  planLabel: string;
  planTone: 'free' | 'starter' | 'pro';
  shortAr: string;
  shortEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
}

const CHAPTERS: TemplateChapter[] = [
  {
    id: 'free',
    number: '01',
    planLabel: 'Free · 3',
    planTone: 'free',
    shortAr: 'قوالب المجانية',
    shortEn: 'Free Trio',
    titleAr: '3 قوالب مجانية سريعة تنطلق بها اليوم',
    titleEn: '3 fast Free templates to launch in minutes',
    descAr:
      'ابدأ فوراً بنص نظيف بدون صور، أو قائمة أفقية متوازنة، أو شبكة 2×2 بسيطة. سلة الطلب تعمل لتجميع طلب الضيف مع تحديث لحظي للأسعار.',
    descEn:
      'Launch immediately with a text-only list, clean thumbnail rows, or a simple 2×2 grid. Guests can build their order smoothly with live price sync.',
    highlightsAr: ['نصي سريع بدون صور', 'قائمة مصوّرة متوازنة', 'شبكة 2×2 بسيطة'],
    highlightsEn: ['Zero-photo text list', 'Clean thumbnail list', 'Simple 2×2 grid'],
  },
  {
    id: 'starter_core',
    number: '02',
    planLabel: 'Starter',
    planTone: 'starter',
    shortAr: 'الكلاسيكي والجدول',
    shortEn: 'Classic & Table',
    titleAr: 'القالب الكلاسيكي الشامل أو جدول المنيو الضخم',
    titleEn: 'All-round Classic or high-density Price Table',
    descAr:
      'للمطاعم التي تضم 100+ صنف، بدّل بضغطة واحدة إلى جدول أسعار مدمج (عادي / وسط / سوبر) مع بحث فوري، أو استخدم القالب الكلاسيكي الشامل مع سلايدر العروض.',
    descEn:
      'For menus with 100+ dishes, switch to a compact tabular price-list (Regular / Med / Large) with live search, or run the full Classic storefront with promo sliders.',
    highlightsAr: ['بحث فوري + أعمدة أسعار', 'كفر كامل + سلايدر عروض'],
    highlightsEn: ['Live search + size columns', 'Full cover + promo slider'],
  },
  {
    id: 'qsr',
    number: '03',
    planLabel: 'Starter',
    planTone: 'starter',
    shortAr: 'الوجبات السريعة',
    shortEn: 'Fast Food / QSR',
    titleAr: 'مصمّم لسرعة طلب البرجر والبيتزا والكومبو',
    titleEn: 'Built for high-speed burger, pizza & combo orders',
    descAr:
      'بانر عروض واضح في المقدمة، شبكة صور بارزة، عداد كمية لحظي مكان زر الإضافة، وتخصيص سريع للإضافات والصوصات يرفع متوسط الفاتورة.',
    descEn:
      'Hero combo offers up front, bold 2-column food cards, instant quantity steppers, and quick add-on customization to maximize order value.',
    highlightsAr: ['إبراز الخصومات والكومبو', 'عداد كمية + إضافات سريعة'],
    highlightsEn: ['Combo & discount highlights', 'Live stepper + quick add-ons'],
  },
  {
    id: 'dining',
    number: '04',
    planLabel: 'Pro Brand',
    planTone: 'pro',
    shortAr: 'المطاعم و Fine Dining',
    shortEn: 'Dining & Fine',
    titleAr: 'هوية ضيافة راقية بوضعين: كاجوال و Fine Dining',
    titleEn: 'Hospitality craft with Casual & Fine Dining modes',
    descAr:
      'قراءة مريحة مع وصف كامل وشارات اختيار الشيف ومسببات الحساسية — مع وضع Fine Dining مطبوع بإطار أنيق وخطوط منقّطة وهوية بيضاء 100%.',
    descEn:
      'Spacious cards with full descriptions, chef picks, and dietary tags — plus a printed-style Fine Dining mode with dotted leaders and 100% white-label branding.',
    highlightsAr: ['وضع Fine Dining نصي فاخر', 'هوية بيضاء 100%'],
    highlightsEn: ['Editorial Fine Dining mode', '100% white-label branding'],
  },
  {
    id: 'cafe',
    number: '05',
    planLabel: 'Pro Brand',
    planTone: 'pro',
    shortAr: 'الكوفي شوبس',
    shortEn: 'Coffee Shops',
    titleAr: 'مصفوفة أحجام S / M / L وفلترة ساخن وبارد',
    titleEn: 'Direct S / M / L size matrix & Hot / Iced tabs',
    descAr:
      'عميل الكافيه يختار الحجم ويضيف مشروبه بضغطة واحدة من نفس الصف بدون فتح صفحات إضافية، مع إمكانية إخفاء أو إظهار الصور المصغرة.',
    descEn:
      'Coffee guests tap S / M / L prices right from the row with zero extra navigation, plus instant Hot / Iced filtering and optional thumbnails.',
    highlightsAr: ['أزرار S / M / L مباشرة', 'تبويب ساخن / بارد / حلويات'],
    highlightsEn: ['One-tap S / M / L buttons', 'Hot / Iced / Desserts tabs'],
  },
  {
    id: 'juice_bakery',
    number: '06',
    planLabel: 'Pro Brand',
    planTone: 'pro',
    shortAr: 'العصائر والمخابز',
    shortEn: 'Juice & Bakery',
    titleAr: 'بطاقات طولية للعصائر و Lookbook للمخابز والكيك',
    titleEn: 'Tall 3:4 juice tiles & Bakery Lookbook pricing',
    descAr:
      'أبرز ألوان العصائر والسموذي ببطاقات طولية 3:4 مع تبديل حجم فوري (وسط / كبير / لتر)، واعرض الكيك والبوكسات بتسعير قطعة / بوكس / كيلو وملاحظات الطلب المسبق.',
    descEn:
      'Showcase drinks in tall 3:4 tiles with live size switching (Med / Large / 1L), and present cakes & gift boxes with piece / box / kg pricing and preorder notices.',
    highlightsAr: ['عرض 3:4 بدون قص الكوب', 'تسعير قطعة / بوكس / كيلو'],
    highlightsEn: ['Uncropped 3:4 drink tiles', 'Piece / box / kg unit pricing'],
  },
];

function getPlanBadgeClass(tone: TemplateChapter['planTone']) {
  if (tone === 'free') {
    return 'border-(--lp-border-strong) bg-(--lp-bg-alt) text-(--lp-ink-secondary)';
  }
  if (tone === 'starter') {
    return 'border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent)';
  }
  return 'border-transparent bg-(--lp-primary) text-(--lp-on-primary)';
}

export function LandingTemplates({
  onStartFreeClick,
  onPlansClick,
}: LandingTemplatesProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [freeVariant, setFreeVariant] = useState<'text' | 'list' | 'grid'>('list');
  const [starterVariant, setStarterVariant] = useState<'compact' | 'classic'>('compact');
  const [diningFine, setDiningFine] = useState(true);
  const [cafeTemp, setCafeTemp] = useState<'hot' | 'iced'>('iced');
  const [showcaseMode, setShowcaseMode] = useState<'juice' | 'bakery'>('juice');
  const [juiceSize, setJuiceSize] = useState<'M' | 'L' | '1L'>('M');
  const [bakeryUnit, setBakeryUnit] = useState<'piece' | 'box6' | 'box12'>('box6');
  const [qsrQty, setQsrQty] = useState(1);

  const sectionRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Apple-style GPU-only scroll parallax & perspective tilt on the sticky mockup
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const phoneParallaxY = useTransform(smoothScroll, [0, 0.5, 1], [28, 0, -24]);
  const phoneScale = useTransform(smoothScroll, [0, 0.25, 0.85, 1], [0.95, 1, 1, 0.96]);
  const phoneRotate = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    isRtl ? [-1.5, 0, 1.5] : [1.5, 0, -1.5]
  );

  // Sync active chapter while scrolling on desktop
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    if (!mq.matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-template-index'));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    chapterRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS[activeIndex];
  const progressFraction = (activeIndex + 1) / CHAPTERS.length;

  const renderMockupBody = () => {
    // 1. FREE TRIO
    if (current.id === 'free') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-1 text-xs font-bold">
              {(
                [
                  ['text', isRtl ? 'نصي' : 'Text'],
                  ['list', isRtl ? 'قائمة' : 'List'],
                  ['grid', isRtl ? 'شبكة' : 'Grid'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFreeVariant(id)}
                  className={`focus-ring min-h-8 rounded-lg transition-colors cursor-pointer ${
                    freeVariant === id
                      ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                      : 'text-(--lp-ink-secondary)'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {freeVariant === 'text' && (
              <div className="rounded-2xl border border-(--lp-border) divide-y divide-(--lp-border) bg-(--lp-bg-alt)/50">
                {[
                  [isRtl ? 'شاورما عربي' : 'Chicken Shawarma', '75'],
                  [isRtl ? 'كبدة إسكندراني' : 'Alexandrian Liver', '45'],
                  [isRtl ? 'طبق كفتة مشوي' : 'Grilled Kofta Plate', '130'],
                ].map(([name, price]) => (
                  <div key={name} className="flex items-center justify-between gap-2 px-3 py-3 text-xs">
                    <span className="font-bold text-(--lp-ink)">{name}</span>
                    <span className="font-extrabold tabular-nums text-(--lp-ink)">
                      {price} {isRtl ? 'ج.م' : 'EGP'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {freeVariant === 'list' && (
              <div className="space-y-2">
                {[
                  [isRtl ? 'برجر كلاسيك' : 'Classic Burger', '115'],
                  [isRtl ? 'سلطة سيزر' : 'Caesar Salad', '95'],
                ].map(([name, price]) => (
                  <div
                    key={name}
                    className="flex items-center gap-2.5 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-2.5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-(--lp-accent-soft) text-(--lp-accent)">
                      <Utensils size={18} />
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-(--lp-ink) truncate">{name}</p>
                      <p className="mt-0.5 font-extrabold tabular-nums text-(--lp-ink-secondary)">
                        {price} {isRtl ? 'ج.م' : 'EGP'}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--lp-border) bg-(--lp-surface) text-sm font-bold text-(--lp-ink)">
                      +
                    </span>
                  </div>
                ))}
              </div>
            )}

            {freeVariant === 'grid' && (
              <div className="grid grid-cols-2 gap-2">
                {[
                  [isRtl ? 'سماش برجر' : 'Smash Burger', '120'],
                  [isRtl ? 'مارغريتا' : 'Margherita', '155'],
                ].map(([name, price]) => (
                  <div
                    key={name}
                    className="overflow-hidden rounded-xl border border-(--lp-border) bg-(--lp-bg-alt)"
                  >
                    <div className="flex aspect-square items-center justify-center bg-(--lp-accent-soft) text-(--lp-accent)">
                      <LayoutGrid size={22} />
                    </div>
                    <div className="p-2 text-xs">
                      <p className="font-bold text-(--lp-ink) truncate">{name}</p>
                      <p className="mt-0.5 font-extrabold tabular-nums text-(--lp-ink-secondary)">
                        {price} {isRtl ? 'ج.م' : 'EGP'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3 py-2 text-center text-xs text-(--lp-ink-secondary)">
            {isRtl ? 'شريط تعريفي صغير لـ مُتحكِّم · مجاني للأبد' : 'Compact Mot7km footer · Free forever'}
          </div>
        </div>
      );
    }

    // 2. STARTER: COMPACT + CLASSIC
    if (current.id === 'starter_core') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setStarterVariant('compact')}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  starterVariant === 'compact'
                    ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                {isRtl ? 'جدول الأسعار' : 'Price Table'}
              </button>
              <button
                type="button"
                onClick={() => setStarterVariant('classic')}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  starterVariant === 'classic'
                    ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                {isRtl ? 'الكلاسيكي' : 'Classic'}
              </button>
            </div>

            {starterVariant === 'compact' ? (
              <div className="overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-surface) text-xs">
                <div className="grid grid-cols-12 bg-(--lp-bg-alt) px-2.5 py-2 font-bold text-(--lp-ink-secondary)">
                  <span className="col-span-6">{isRtl ? 'الصنف' : 'Item'}</span>
                  <span className="col-span-2 text-center">{isRtl ? 'عادي' : 'S'}</span>
                  <span className="col-span-2 text-center">{isRtl ? 'وسط' : 'M'}</span>
                  <span className="col-span-2 text-center">{isRtl ? 'سوبر' : 'L'}</span>
                </div>
                <div className="divide-y divide-(--lp-border)">
                  {[
                    [isRtl ? 'كشري كلاسيك' : 'Classic Koshary', '35', '45', '60'],
                    [isRtl ? 'طاجن لحمة' : 'Beef Casserole', '55', '70', '90'],
                    [isRtl ? 'فلافل مخصوص' : 'Special Falafel', '18', '25', '35'],
                  ].map(([name, s, m, l]) => (
                    <div key={name} className="grid grid-cols-12 items-center px-2.5 py-2.5">
                      <span className="col-span-6 font-bold text-(--lp-ink) truncate">{name}</span>
                      {[s, m, l].map((p, idx) => (
                        <span
                          key={idx}
                          className="col-span-2 mx-0.5 rounded-md bg-(--lp-bg-alt) py-1 text-center font-bold tabular-nums text-(--lp-ink)"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-(--lp-primary) p-3 text-(--lp-on-primary)">
                  <p className="text-xs font-bold opacity-90">{isRtl ? 'سلايدر العروض' : 'Promo Slider'}</p>
                  <p className="mt-0.5 text-sm font-extrabold">
                    {isRtl ? 'بوكس التوفير العائلي' : 'Family Value Box'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[isRtl ? 'زنجر سوبريم' : 'Zinger Supreme', isRtl ? 'كول سلو' : 'Coleslaw'].map(
                    (item) => (
                      <div
                        key={item}
                        className="rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-2.5 text-xs font-bold text-(--lp-ink)"
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-(--lp-ink-muted)">Powered by Mot7km</p>
        </div>
      );
    }

    // 3. STARTER: QSR
    if (current.id === 'qsr') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-(--lp-primary) p-3.5 text-(--lp-on-primary)">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-xs font-bold">
                  <Flame size={12} />
                  <span>{isRtl ? 'وفّر 40 ج.م' : 'Save 40 EGP'}</span>
                </span>
                <p className="text-sm font-extrabold">
                  {isRtl ? 'كومبو سماش دبل' : 'Double Smash Combo'}
                </p>
                <p className="text-xs font-bold tabular-nums opacity-95">
                  185 {isRtl ? 'ج.م' : 'EGP'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQsrQty((q) => (q >= 5 ? 1 : q + 1))}
                className="focus-ring flex h-10 min-w-10 items-center justify-center rounded-xl bg-white/20 px-2.5 text-xs font-extrabold tabular-nums cursor-pointer"
              >
                ×{qsrQty}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { name: isRtl ? 'سماش كلاسيك' : 'Classic Smash', price: '125' },
                { name: isRtl ? 'بيبروني مدخن' : 'Smoked Pepperoni', price: '195' },
              ].map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-2.5 space-y-2"
                >
                  <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-(--lp-accent-soft) text-(--lp-accent)">
                    <Flame size={20} />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-(--lp-ink) truncate">{card.name}</p>
                    <p className="mt-0.5 font-extrabold tabular-nums text-(--lp-ink-secondary)">
                      {card.price} {isRtl ? 'ج.م' : 'EGP'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-(--lp-ink-muted)">
            {isRtl ? 'سلة واتساب بعمولة 0% · Powered by Mot7km' : '0% WhatsApp ordering · Powered by Mot7km'}
          </p>
        </div>
      );
    }

    // 4. PRO BRAND: DINING / FINE DINING
    if (current.id === 'dining') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDiningFine(false)}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  !diningFine
                    ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                {isRtl ? 'كاجوال بصور' : 'Casual'}
              </button>
              <button
                type="button"
                onClick={() => setDiningFine(true)}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  diningFine
                    ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                Fine Dining
              </button>
            </div>

            {diningFine ? (
              <div className="rounded-2xl border border-(--lp-border-strong) bg-(--lp-bg-alt)/50 p-4 ring-1 ring-inset ring-(--lp-border) space-y-3.5">
                <p className="text-center text-xs font-bold text-(--lp-accent)">
                  <Sparkles size={12} className="inline me-1" />
                  {isRtl ? 'مختارات الشيف المسائية' : 'Evening Chef Selections'}
                </p>
                {[
                  {
                    name: isRtl ? 'ريش ضاني متبّلة' : 'Herb Lamb Chops',
                    desc: isRtl ? 'روزماري وثوم مشوي على الفحم' : 'Rosemary & charcoal garlic',
                    price: '420',
                  },
                  {
                    name: isRtl ? 'مازة شرق متوسطية' : 'Mezze Platter',
                    desc: isRtl ? 'حمص، بابا غنوج، خبز تنور دافئ' : 'Hummus, smoked eggplant, flatbread',
                    price: '145',
                  },
                ].map((dish) => (
                  <div key={dish.name} className="space-y-1 text-xs">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-(--lp-ink) shrink-0">{dish.name}</span>
                      <span className="flex-1 border-b border-dotted border-(--lp-border-strong)" />
                      <span className="font-extrabold tabular-nums text-(--lp-ink) shrink-0">
                        {dish.price}
                      </span>
                    </div>
                    <p className="text-(--lp-ink-secondary)">{dish.desc}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  [isRtl ? 'مشكل مشويات البيت' : 'Signature Grill Mix', '390'],
                  [isRtl ? 'أم علي بالمكسرات' : 'Pistachio Om Ali', '95'],
                ].map(([name, price]) => (
                  <div
                    key={name}
                    className="flex items-center gap-3 rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) p-3"
                  >
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-(--lp-ink)">{name}</p>
                      <p className="mt-1 font-extrabold tabular-nums text-(--lp-accent)">
                        {price} {isRtl ? 'ج.م' : 'EGP'}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--lp-accent-soft) text-(--lp-accent)">
                      <Utensils size={18} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-center text-xs font-semibold text-(--lp-success-ink)">
            {isRtl ? 'White-label 100% · بدون شعار مُتحكِّم' : '100% White-label · Zero Mot7km branding'}
          </p>
        </div>
      );
    }

    // 5. PRO BRAND: CAFE
    if (current.id === 'cafe') {
      const drinks =
        cafeTemp === 'hot'
          ? [
              [isRtl ? 'فلات وايت' : 'Flat White', [55, 65, 75]],
              [isRtl ? 'كابتشينو' : 'Cappuccino', [50, 60, 70]],
            ]
          : [
              [isRtl ? 'آيس سبانيش لاتيه' : 'Iced Spanish Latte', [65, 78, 90]],
              [isRtl ? 'كولد برو برتقال' : 'Orange Cold Brew', [70, 82, 95]],
            ];

      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setCafeTemp('hot')}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  cafeTemp === 'hot'
                    ? 'bg-(--lp-primary) text-(--lp-on-primary)'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                {isRtl ? 'ساخن' : 'Hot'}
              </button>
              <button
                type="button"
                onClick={() => setCafeTemp('iced')}
                className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                  cafeTemp === 'iced'
                    ? 'bg-(--lp-primary) text-(--lp-on-primary)'
                    : 'text-(--lp-ink-secondary)'
                }`}
              >
                {isRtl ? 'بارد' : 'Iced'}
              </button>
            </div>

            <div className="divide-y divide-(--lp-border) rounded-2xl border border-(--lp-border) bg-(--lp-surface)">
              {drinks.map(([name, prices]) => (
                <div key={String(name)} className="flex items-center justify-between gap-2 p-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--lp-accent-soft) text-(--lp-accent)">
                      <Coffee size={17} />
                    </div>
                    <span className="truncate text-xs font-bold text-(--lp-ink)">{String(name)}</span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {['S', 'M', 'L'].map((sz, i) => (
                      <span
                        key={sz}
                        className="flex min-w-9 flex-col items-center rounded-lg border border-(--lp-border) bg-(--lp-bg-alt) px-1 py-1 text-xs"
                      >
                        <strong className="text-(--lp-accent) leading-none">{sz}</strong>
                        <span className="tabular-nums text-(--lp-ink) leading-tight">
                          {(prices as number[])[i]}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs font-semibold text-(--lp-success-ink)">
            {isRtl ? 'اختيار الحجم بضغطة واحدة · White-label' : 'One-tap size selection · White-label'}
          </p>
        </div>
      );
    }

    // 6. PRO BRAND: JUICE & BAKERY
    const juicePrices: Record<'M' | 'L' | '1L', string> = { M: '45', L: '60', '1L': '135' };
    const bakeryPrices: Record<'piece' | 'box6' | 'box12', string> = {
      piece: '55',
      box6: '295',
      box12: '560',
    };

    return (
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setShowcaseMode('juice')}
              className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                showcaseMode === 'juice'
                  ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                  : 'text-(--lp-ink-secondary)'
              }`}
            >
              {isRtl ? 'عصائر 3:4' : 'Juice 3:4'}
            </button>
            <button
              type="button"
              onClick={() => setShowcaseMode('bakery')}
              className={`focus-ring min-h-8 rounded-lg cursor-pointer ${
                showcaseMode === 'bakery'
                  ? 'bg-(--lp-surface) text-(--lp-ink) shadow-xs'
                  : 'text-(--lp-ink-secondary)'
              }`}
            >
              {isRtl ? 'مخابز وبوكسات' : 'Bakery'}
            </button>
          </div>

          {showcaseMode === 'juice' ? (
            <div className="rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) p-3 space-y-2.5">
              <div className="flex h-28 items-center justify-center rounded-xl bg-(--lp-accent-soft) text-(--lp-accent)">
                <CupSoda size={38} strokeWidth={1.7} />
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-(--lp-ink)">{isRtl ? 'مانجو فص طبيعي' : 'Fresh Mango'}</span>
                <span className="tabular-nums text-(--lp-accent)">
                  {juicePrices[juiceSize]} {isRtl ? 'ج.م' : 'EGP'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(['M', 'L', '1L'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setJuiceSize(sz)}
                    className={`focus-ring min-h-8 rounded-lg text-xs font-bold cursor-pointer ${
                      juiceSize === sz
                        ? 'bg-(--lp-primary) text-(--lp-on-primary)'
                        : 'border border-(--lp-border) bg-(--lp-surface) text-(--lp-ink-secondary)'
                    }`}
                  >
                    {sz === 'M'
                      ? isRtl
                        ? 'وسط'
                        : 'Med'
                      : sz === 'L'
                        ? isRtl
                          ? 'كبير'
                          : 'Large'
                        : isRtl
                          ? 'لتر'
                          : '1L'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-(--lp-surface) px-2.5 py-0.5 font-semibold text-(--lp-accent) border border-(--lp-border)">
                  <Clock size={12} />
                  <span>{isRtl ? 'طلب مسبق 24س' : '24h preorder'}</span>
                </span>
                <span className="font-extrabold tabular-nums text-(--lp-ink)">
                  {bakeryPrices[bakeryUnit]} {isRtl ? 'ج.م' : 'EGP'}
                </span>
              </div>
              <p className="text-sm font-extrabold text-(--lp-ink)">
                {isRtl ? 'بوكس ماكارون وتارت' : 'Macaron & Tart Box'}
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['piece', isRtl ? 'قطعة' : 'Piece'],
                    ['box6', isRtl ? 'بوكس 6' : 'Box 6'],
                    ['box12', isRtl ? 'بوكس 12' : 'Box 12'],
                  ] as const
                ).map(([u, label]) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setBakeryUnit(u)}
                    className={`focus-ring min-h-8 rounded-lg text-xs font-bold cursor-pointer ${
                      bakeryUnit === u
                        ? 'bg-(--lp-primary) text-(--lp-on-primary)'
                        : 'border border-(--lp-border) bg-(--lp-surface) text-(--lp-ink-secondary)'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs font-semibold text-(--lp-success-ink)">
          {isRtl ? 'تسعير ديناميكي لكل حجم ووحدة · White-label' : 'Dynamic variant pricing · White-label'}
        </p>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="templates"
      className="relative border-t border-(--lp-border) bg-(--lp-bg) py-16 sm:py-24 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRtl ? '10 قوالب مصمّمة لكل مجال' : '10 purpose-built menu templates'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-(--lp-ink)">
            {isRtl
              ? 'مش بس ألوان مختلفة — شكل وتجربة طلب تفصيل على مقاس مطعمك'
              : 'Not just color themes — layouts tailored to how your guests order'}
          </h2>
          <p className="mt-3 text-pretty text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {isRtl
              ? 'من 3 قوالب مجانية سريعة إلى قوالب مخصصة للبرجر، المطاعم الفاخرة، الكوفي شوبس، العصائر، والمخابز.'
              : 'From 3 fast Free menus to tailored layouts for QSR, Fine Dining, specialty cafes, juice bars, and bakeries.'}
          </p>
        </div>

        {/* Mobile / Tablet Chapter Tabs */}
        <div
          role="tablist"
          aria-label={isRtl ? 'قوالب المنيو' : 'Menu template categories'}
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden scrollbar-hide"
        >
          {CHAPTERS.map((ch, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`focus-ring inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-(--lp-ink-btn) text-(--lp-on-ink-btn)'
                    : 'border border-(--lp-border) bg-(--lp-bg-alt) text-(--lp-ink-secondary)'
                }`}
              >
                <span className="tabular-nums opacity-75">{ch.number}</span>
                <span>{isRtl ? ch.shortAr : ch.shortEn}</span>
              </button>
            );
          })}
        </div>

        {/* Main Scroll-Effect Stage */}
        <div className="mt-8 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Parallax Phone Mockup */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: phoneParallaxY, scale: phoneScale, rotate: phoneRotate }
              }
              className="mx-auto max-w-sm"
            >
              <div className="rounded-[36px] bg-(--lp-device-frame) p-3 shadow-(--lp-shadow-stage)">
                <div className="min-h-104 flex flex-col rounded-[24px] bg-(--lp-surface) p-4 sm:p-5">
                  <div
                    className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-(--lp-device-notch)"
                    aria-hidden="true"
                  />

                  <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-(--lp-border) pb-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getPlanBadgeClass(
                        current.planTone
                      )}`}
                    >
                      {current.planLabel}
                    </span>
                    <span className="text-xs font-bold text-(--lp-ink-secondary) tabular-nums">
                      {current.number} / 06
                    </span>
                  </div>

                  {/* Interactive Mockup Screen */}
                  <div className="flex-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={current.id}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full"
                      >
                        {renderMockupBody()}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Subtle Step Progress Bar */}
              <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-(--lp-border)">
                <motion.div
                  className="h-full bg-(--lp-primary)"
                  initial={false}
                  animate={{ scaleX: progressFraction }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: isRtl ? 'right center' : 'left center' }}
                />
              </div>

              {/* Mobile Copy Card */}
              <div className="mt-4 rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) p-4 lg:hidden">
                <p className="text-xs font-bold text-(--lp-accent) tabular-nums">
                  {current.number} · {current.planLabel}
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold text-(--lp-ink)">
                  {isRtl ? current.titleAr : current.titleEn}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-(--lp-ink-secondary)">
                  {isRtl ? current.descAr : current.descEn}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Desktop Scrollable Narrative Chapters */}
          <div className="hidden lg:flex lg:col-span-7 flex-col gap-5">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeIndex;
              const highlights = isRtl ? ch.highlightsAr : ch.highlightsEn;
              return (
                <button
                  key={ch.id}
                  ref={(node) => {
                    chapterRefs.current[idx] = node;
                  }}
                  data-template-index={idx}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`focus-ring w-full rounded-3xl border p-6 text-start transition-all duration-200 cursor-pointer ${
                    active
                      ? 'border-(--lp-accent-border) bg-(--lp-surface) shadow-(--lp-shadow-card) opacity-100'
                      : 'border-transparent bg-(--lp-bg-alt)/50 opacity-60 hover:opacity-95'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-(--lp-accent) tabular-nums">
                      <span>{ch.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isRtl ? ch.shortAr : ch.shortEn}</span>
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getPlanBadgeClass(
                        ch.planTone
                      )}`}
                    >
                      {ch.planLabel}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-extrabold leading-snug text-(--lp-ink)">
                    {isRtl ? ch.titleAr : ch.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--lp-ink-secondary)">
                    {isRtl ? ch.descAr : ch.descEn}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-(--lp-border) bg-(--lp-bg-alt) px-3 py-1 text-xs font-semibold text-(--lp-ink)"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Conversion Strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartFreeClick}
            className="focus-ring inline-flex min-h-12 items-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-6 text-sm font-bold text-(--lp-on-primary) transition-transform active:scale-[0.97] cursor-pointer"
          >
            <span>{isRtl ? 'ابدأ بـ 3 قوالب مجانية' : 'Start with 3 Free templates'}</span>
            <ArrowIcon size={16} strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={onPlansClick}
            className="focus-ring inline-flex min-h-12 items-center gap-2 rounded-full border border-(--lp-border-strong) bg-(--lp-surface) hover:bg-(--lp-bg-alt) px-6 text-sm font-bold text-(--lp-ink) transition-colors cursor-pointer"
          >
            <span>{isRtl ? 'قارن القوالب في الباقات' : 'Compare plans & templates'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
