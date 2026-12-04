import './globals.css';
export const metadata = {
  title: '4Creative | شركة بتبني براندات ومواقع وأنظمة من الصفر',
  description: 'تسويق رقمي، إعلانات مدفوعة، تصوير ريلز، تطوير مواقع وأنظمة ويب. كل ده من فريق واحد، ومن الصفر.',
  icons: { icon: '/brand/mark.png' },
};
export const viewport = { themeColor: '#0E0820', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }) {
  return (<html lang="ar" dir="rtl"><body>{children}</body></html>);
}
