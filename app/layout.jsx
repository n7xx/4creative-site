import './globals.css';
export const metadata = {
  title: '4Creative | شركة تسويق رقمي وتطوير مواقع في مصر',
  description: 'شركة (Agency) بتبني نظام تسويق كامل: تطوير مواقع، إدارة سوشيال ميديا، إعلانات مدفوعة، ريلز، وأنظمة ويب. من فريق واحد.',
  icons: { icon: '/brand/mark.png' },
};
export const viewport = { themeColor: '#0E0820', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }) {
  return (<html lang="ar" dir="rtl"><body>{children}</body></html>);
}
