import './globals.css';
import Kashida from '../components/Kashida';
import AssistantFab from '../components/AssistantFab';
export const metadata = {
  title: '4Creative | شركة تسويق رقمي وتطوير مواقع في مصر',
  description: 'شركة (Agency) بتبني نظام تسويق كامل: تطوير مواقع، إدارة سوشيال ميديا، إعلانات مدفوعة، ريلز، وأنظمة ويب. من فريق واحد.',
  icons: { icon: '/brand/mark.png' },
};
export const viewport = { themeColor: '#0E0820', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/azahar-black.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/tajawal-700.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/geist-medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body><Kashida />{children}<AssistantFab /></body>
    </html>
  );
}
