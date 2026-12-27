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
    title: isAr ? 'سياسة الخصوصية | متحكم' : 'Privacy Policy | MOT7KM',
    description: isAr
      ? 'سياسة الخصوصية وحماية البيانات لمنصة وتطبيق متحكم (MOT7KM).'
      : 'Privacy Policy and data protection practices for MOT7KM web and mobile applications.',
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return (
    <LegalPageShell
      title={isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
      subtitle={
        isAr
          ? 'توضح هذه السياسة كيفية جمع واستخدام وحماية البيانات عبر منصة متحكم (mot7km.store و menu.mot7km.store وتطبيق التاجر).'
          : 'This policy explains how MOT7KM collects, uses, and protects information across mot7km.store, menu.mot7km.store, and our merchant mobile app.'
      }
      lastUpdated="2026-12-27"
    >
      {isAr ? (
        <>
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">1. البيانات التي نجمعها</h2>
            <p>
              <strong>بيانات التجار وأصحاب المطاعم:</strong> الاسم، اسم النشاط التجاري، رقم الهاتف/الواتساب، البريد الإلكتروني، شعار المطعم، قائمة الأصناف والأسعار، وبيانات الفروع وساعات العمل. عند طلب الترقية بالتحويل اليدوي، قد يتم إرفاق مرجع أو صورة إيصال التحويل للتحقق فقط.
            </p>
            <p>
              <strong>بيانات زوار المنيو الرقمي:</strong> إحصائيات استخدام مجهولة الهوية مثل مسح رمز الـ QR (`menu_scan` / `table_scan`)، مشاهدات الأصناف، النقرات على زر الطلب عبر واتساب، والملاحظات أو التقييمات التي يرسلها الزائر طواعية.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">2. ملفات تعريف الارتباط والتخزين المحلي</h2>
            <p>
              نستخدم `localStorage` وملفات تعريف الارتباط لحفظ سلة التسوق المحلية لكل مطعم، وتفضيلات اللغة والمظهر (ليلي/نهاري)، ومعاملات الإحالة (`?ref` و `utm_source`) لمدة أقصاها 30 يوماً، دون استخدام إعلانات طرف ثالث أو تتبع عابر للمواقع.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">3. كيف نستخدم البيانات</h2>
            <ul className="list-disc ps-5 space-y-1">
              <li>تشغيل وعرض المنيو الرقمي الفوري للعملاء وتحديث الأسعار والتوافر.</li>
              <li>تجهيز رسالة الطلب عبر واتساب بدون تخزين أو معالجة مدفوعات بنكية لعملاء المطعم.</li>
              <li>تمكين التاجر من متابعة إحصائيات التصفح وملاحظات العملاء المباشرة لتحسين الخدمة.</li>
              <li>التحقق من اشتراكات التجار وتقديم الدعم الفني.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">4. مشاركة البيانات والأمان</h2>
            <p>
              لا نقوم ببيع أو تأجير بيانات المستخدمين لأي أطراف ثالثة. تتم حماية الاتصالات عبر HTTPS، وتُحفظ صور الإيصالات والوسائط عبر روابط موقّعة ومؤمّنة بصلاحيات وصول مقيدة.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">5. حقوقك وحذف البيانات</h2>
            <p>
              يحق لك طلب الوصول إلى بياناتك أو تعديلها أو حذف حسابك نهائياً في أي وقت عبر صفحة حذف الحساب `/delete-account` أو بمراسلتنا على{' '}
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
            <h2 className="text-xl font-bold text-(--lp-ink)">1. Information We Collect</h2>
            <p>
              <strong>Merchant & Store Data:</strong> Business name, owner contact details (phone/WhatsApp, email), store branding assets, menu categories, items, pricing, branch addresses, and operating hours. When submitting manual payment verification, transfer reference details and receipt images are stored strictly for verification.
            </p>
            <p>
              <strong>Menu Visitor Data:</strong> Pseudonymous usage events such as QR scans (`menu_scan` / `table_scan`), item views, WhatsApp order click events, and optional feedback voluntarily submitted by guests.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">2. Cookies & Local Storage</h2>
            <p>
              We use browser `localStorage` and essential cookies to preserve your local restaurant cart, language/theme preferences, and referral attribution (`?ref` / `utm_source`) for up to 30 days. We do not run third-party advertising networks on digital menus.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">3. How We Use Information</h2>
            <ul className="list-disc ps-5 space-y-1">
              <li>Deliver fast, interactive QR menus and real-time item updates.</li>
              <li>Compose structured WhatsApp order messages directly between guest and restaurant.</li>
              <li>Provide merchants with scan analytics and private customer feedback.</li>
              <li>Verify subscriptions and provide technical support.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">4. Security & Data Sharing</h2>
            <p>
              We never sell or rent user data. All traffic is encrypted over HTTPS, and uploaded payment proofs are accessible only to authorized administrators via short-lived signed URLs.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-(--lp-ink)">5. Your Rights & Account Deletion</h2>
            <p>
              You may request access, correction, or permanent deletion of your account and data at any time via our `/delete-account` page or by emailing{' '}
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
