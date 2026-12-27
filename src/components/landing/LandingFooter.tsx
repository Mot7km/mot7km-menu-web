'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mail, Phone, MapPin, ArrowUp } from 'lucide-react';
import { useLocale } from 'next-intl';
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from '@/components/icons';
import { LANDING_NAV_OFFSET } from './LandingNavbar';

interface LandingFooterProps {
  onScrollTo?: (sectionId: string) => void;
  onRequestDemo?: () => void;
}

export function LandingFooter({ onScrollTo, onRequestDemo }: LandingFooterProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSectionLink = (sectionId: string) => {
    if (onScrollTo) {
      onScrollTo(sectionId);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - LANDING_NAV_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      router.push(`/${locale}#${sectionId}`);
    }
  };

  const handleOpenDemo = () => {
    if (onRequestDemo) {
      onRequestDemo();
    } else {
      router.push(`/${locale}#demo`);
    }
  };

  const socialLinks = [
    { name: 'WhatsApp', href: 'https://wa.me/201289099780', Icon: WhatsAppIcon },
    { name: 'Facebook', href: 'https://facebook.com/mot7km', Icon: FacebookIcon },
    { name: 'Instagram', href: 'https://instagram.com/mot7km', Icon: InstagramIcon },
    { name: 'TikTok', href: 'https://tiktok.com/@mot7km', Icon: TikTokIcon },
  ];

  const productLinks = [
    { label: isRtl ? 'كيف يعمل' : 'How It Works', id: 'how-it-works' },
    { label: isRtl ? 'المميزات' : 'Features', id: 'features' },
    { label: isRtl ? 'نماذج حية' : 'Live Menus', id: 'clients' },
    { label: isRtl ? 'الأسعار والباقات' : 'Pricing Plans', id: 'plans' },
    { label: isRtl ? 'الأسئلة الشائعة' : 'FAQ', id: 'faq' },
  ];

  return (
    <footer className="border-t border-(--lp-border) bg-(--lp-surface) pt-14 pb-8 text-(--lp-ink)">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 mb-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Link
              href={`/${locale}`}
              onClick={(e) => {
                if (document.getElementById('hero')) {
                  e.preventDefault();
                  scrollToTop();
                }
              }}
              className="focus-ring inline-flex items-center gap-2.5 rounded-xl"
            >
              <Image
                src="/assets/logo/mot7km_logo%20(2).png"
                alt={isRtl ? 'شعار متحكم' : 'Mot7km'}
                width={34}
                height={34}
                className="h-8.5 w-8.5 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-(--lp-ink)">
                {isRtl ? 'مُتحكِّم (MOT7KM)' : 'MOT7KM'}
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-(--lp-ink-secondary)">
              {isRtl
                ? 'منظومة سحابية لإدارة المنيو الرقمي للمطاعم والكافيهات: مسح فوري بالـ QR، طلبات واتساب بعمولة 0%، ومضاعفة تقييمات Google Maps.'
                : 'Cloud digital menu platform for restaurants and cafes: instant QR browsing, 0% commission WhatsApp ordering, and Google Maps review growth.'}
            </p>

            {/* Social Links (44x44 touch targets) */}
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border border-(--lp-border) bg-(--lp-bg-alt) text-(--lp-ink-secondary) hover:border-(--lp-accent-border) hover:text-(--lp-accent) transition-colors"
                >
                  <item.Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* In-Page Navigation (no dead routes, no redundant new tabs) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold text-(--lp-accent) mb-4">
              {isRtl ? 'المنتج' : 'Product'}
            </h4>
            <ul className="space-y-1 text-sm text-(--lp-ink-secondary)">
              {productLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleSectionLink(link.id)}
                    className="focus-ring inline-flex min-h-9 items-center rounded-lg hover:text-(--lp-ink) transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={handleOpenDemo}
                  className="focus-ring inline-flex min-h-9 items-center rounded-lg font-semibold text-(--lp-accent) hover:underline cursor-pointer"
                >
                  {isRtl ? 'ابدأ حسابك المجاني' : 'Create Free Account'}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold text-(--lp-accent) mb-4">
              {isRtl ? 'القانونية والبيانات' : 'Legal & Data'}
            </h4>
            <ul className="space-y-1 text-sm text-(--lp-ink-secondary)">
              <li>
                <Link
                  href={`/${locale}/privacy`}
                  className="focus-ring inline-flex min-h-9 items-center rounded-lg hover:text-(--lp-ink) transition-colors"
                >
                  {isRtl ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/terms`}
                  className="focus-ring inline-flex min-h-9 items-center rounded-lg hover:text-(--lp-ink) transition-colors"
                >
                  {isRtl ? 'الشروط والأحكام' : 'Terms of Service'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/delete-account`}
                  className="focus-ring inline-flex min-h-9 items-center rounded-lg hover:text-(--lp-danger-ink) transition-colors"
                >
                  {isRtl ? 'حذف الحساب والبيانات' : 'Delete Account'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold text-(--lp-accent) mb-4">
              {isRtl ? 'تواصل معنا' : 'Contact'}
            </h4>
            <ul className="space-y-2.5 text-sm text-(--lp-ink-secondary)">
              <li className="flex items-center gap-2.5">
                <MapPin size={15} className="text-(--lp-accent) shrink-0" />
                <span>{isRtl ? 'مصر · نخدم المطاعم في العالم العربي' : 'Egypt · Serving MENA'}</span>
              </li>
              <li>
                <a
                  href="tel:+201289099780"
                  className="focus-ring inline-flex min-h-9 items-center gap-2.5 rounded-lg hover:text-(--lp-ink) transition-colors"
                >
                  <Phone size={15} className="text-(--lp-accent) shrink-0" />
                  <span dir="ltr" className="tabular-nums">+20 128 909 9780</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/201289099780"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex min-h-9 items-center gap-2.5 rounded-lg hover:text-(--lp-ink) transition-colors"
                >
                  <WhatsAppIcon size={15} className="text-(--lp-success) shrink-0" />
                  <span>{isRtl ? 'واتساب المبيعات والدعم' : 'WhatsApp Sales & Support'}</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:mot7km@gmail.com"
                  className="focus-ring inline-flex min-h-9 items-center gap-2.5 rounded-lg hover:text-(--lp-ink) transition-colors"
                >
                  <Mail size={15} className="text-(--lp-accent) shrink-0" />
                  <span>mot7km@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="pt-6 border-t border-(--lp-border) flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-(--lp-ink-secondary)">
            {isRtl
              ? `© ${currentYear} مُتحكِّم (MOT7KM). جميع الحقوق محفوظة.`
              : `© ${currentYear} MOT7KM. All rights reserved.`}
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-full border border-(--lp-border) bg-(--lp-bg-alt) px-4 text-xs font-bold text-(--lp-ink-secondary) hover:text-(--lp-ink) transition-colors cursor-pointer"
          >
            <span>{isRtl ? 'العودة للأعلى' : 'Back to Top'}</span>
            <ArrowUp size={14} className="text-(--lp-accent)" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export const Footer = LandingFooter;
export default LandingFooter;
