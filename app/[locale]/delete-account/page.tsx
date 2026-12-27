import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/landing/LegalPageShell';
import { DeleteAccountForm } from '@/components/landing/DeleteAccountForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    title: isAr ? 'حذف الحساب والبيانات | متحكم' : 'Delete Account & Data | MOT7KM',
    description: isAr
      ? 'صفحة طلب حذف حساب تطبيق وموقع متحكم وإزالة جميع البيانات المرتبطة به نهائياً.'
      : 'Request permanent deletion of your MOT7KM account and associated restaurant data.',
  };
}

export default async function DeleteAccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return (
    <LegalPageShell
      title={isAr ? 'حذف الحساب والبيانات' : 'Delete Account & Data'}
      subtitle={
        isAr
          ? 'يمكنك طلب حذف حسابك وجميع بيانات متجرك من تطبيق وموقع متحكم بسهولة وفقاً لسياسات Google Play.'
          : 'Submit a request to permanently delete your MOT7KM merchant account and associated data in compliance with Google Play Data Safety standards.'
      }
      lastUpdated="2026-12-27"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-(--lp-ink)">
          {isAr ? 'البيانات التي يتم حذفها مقابل البيانات المحتفظ بها' : 'What Gets Deleted vs. Retained'}
        </h2>
        <ul className="list-disc ps-5 space-y-1.5">
          <li>
            {isAr
              ? 'يتم حذف ملف الحساب، بيانات تسجيل الدخول، القوائم والأصناف، الصور، وفروع المتجر نهائياً خلال 30 يوماً من التحقق.'
              : 'Your account profile, login credentials, menus, items, images, and branch records are permanently deleted within 30 days of verification.'}
          </li>
          <li>
            {isAr
              ? 'قد نحتفظ بسجلات الفواتير الضريبية أو سجلات الامتثال المالي لفترة محدودة فقط متى ما تطلب القانون ذلك.'
              : 'Financial transfer/invoice logs may be retained only where legally required for accounting or fraud prevention.'}
          </li>
        </ul>
      </section>

      <DeleteAccountForm />
    </LegalPageShell>
  );
}
