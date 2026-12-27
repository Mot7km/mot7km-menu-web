import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/landing/LegalPageShell';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    title: isAr ? 'الشروط والأحكام | متحكم' : 'Terms of Service | MOT7KM',
    description: isAr
      ? 'شروط استخدام منصة وتطبيق متحكم لإدارة القوائم الرقمية للمطاعم.'
      : 'Terms of Service governing the use of MOT7KM SaaS platform and digital menus.',
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return (
    <LegalPageShell
      title={isAr ? 'الشروط والأحكام' : 'Terms of Service'}
      subtitle={
        isAr
          ? 'باستخدامك لمنصة متحكم أو إنشاء قائمة رقمية، فإنك توافق على الشروط التالية.'
          : 'By accessing or using MOT7KM services, you agree to be bound by these terms.'
      }
      lastUpdated="2026-12-27"
    >
      {isAr ? (
        <>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">1. نطاق الخدمة</h2>
            <p>
              توفر منصة متحكم نظاماً سحابياً لإدارة وعرض القوائم الرقمية للمطاعم والكافيهات عبر الويب وتطبيق الجوال، ويشمل ذلك عرض الأصناف، طلبات واتساب المباشرة، العروض الترويجية، وأدوات جمع آراء العملاء.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">2. الباقات والاشتراكات والدفع</h2>
            <p>
              تتوفر الخدمة عبر ثلاث باقات: الباقة المجانية (`Free`)، باقة `Starter`، وباقة `Pro Brand`. تتضمن الباقة المجانية شريطاً تعريفياً بمتحكم أسفل المنيو ولا يجوز إزالته إلا بالترقية. تُفعّل الاشتراكات المدفوعة بعد مراجعة وتأكيد الدفع الإلكتروني أو التحويل اليدوي.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">3. مسؤولية المحتوى والطلبات</h2>
            <p>
              يتحمل التاجر المسؤولية الكاملة عن دقة الأسعار، الصور، المكونات، توافر الأصناف، وتنفيذ الطلبات الواردة عبر واتساب أو في الصالة. متحكم مزوّد تقنية ولا يتدخل في عملية البيع أو التحصيل بين المطعم والعميل.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">4. الاستخدام المقبول</h2>
            <p>
              يُمنع استخدام المنصة لنشر محتوى غير قانوني أو مضلل أو انتهاك حقوق الملكية الفكرية، كما يُمنع إساءة استخدام نظام التقييمات أو التلاعب بالإحالات. نحتفظ بحق تعليق الحسابات المخالفة.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">5. التواصل</h2>
            <p>
              للاستفسارات القانونية أو الدعم الفني، يمكنك التواصل عبر:{' '}
              <a href="mailto:mot7km@gmail.com" className="text-(--lp-accent) underline">
                mot7km@gmail.com
              </a>
              .
            </p>
          </section>
        </>
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">1. Scope of Service</h2>
            <p>
              MOT7KM provides a cloud SaaS platform enabling restaurants and cafes to publish QR digital menus, receive WhatsApp order inquiries, schedule promotional banners, and collect customer feedback.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">2. Plans, Billing & Activation</h2>
            <p>
              Plans are offered under Free, Starter, and Pro Brand tiers. The Free tier displays a compact Mot7km footer banner which may only be removed by upgrading. Paid subscriptions are activated upon payment or manual transfer verification.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">3. Merchant Content & Orders</h2>
            <p>
              Merchants are solely responsible for menu accuracy, allergen/ingredient descriptions, pricing, and fulfilling customer orders sent via WhatsApp or in-store. MOT7KM is a technology provider and is not a party to food/beverage transactions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">4. Acceptable Use</h2>
            <p>
              Users agree not to upload unlawful or infringing content, abuse review workflows, or generate fraudulent referral traffic. We reserve the right to suspend accounts that violate these terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">5. Contact</h2>
            <p>
              For legal or support inquiries, contact{' '}
              <a href="mailto:mot7km@gmail.com" className="text-(--lp-accent) underline">
                mot7km@gmail.com
              </a>
              .
            </p>
          </section>
        </>
      )}
    </LegalPageShell>
  );
}
