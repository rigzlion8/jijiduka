import { jsxDEV as _jsxDEV } from "react/jsx-dev-runtime";
import Link from 'next/link';
import './globals.css';
import CartSidebar from '@/components/cart/CartSidebar';
import { UserProvider } from '@/components/auth/UserContext';
import Navigation from '@/components/navigation/Navigation';
import MobileNavigation from '@/components/navigation/MobileNavigation';
import ErrorNotification from '@/components/ui/ErrorNotification';

export const metadata = {
  title: 'Fashion Store',
  description: 'Your premium fashion destination',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body className="font-sans">
        <UserProvider>
          <header className="navbar rounded-xl shadow-lg mx-auto mt-2 md:mt-4 max-w-5xl">
          <div className="flex justify-between items-center px-4 md:px-6 py-3">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="navbar-logo w-8 h-8 md:w-10 md:h-10 rounded-full bg-black flex items-center justify-center">
                <span className="text-white text-lg md:text-xl font-bold">F</span>
              </div>
              <Link href="/" className="text-xl md:text-2xl font-extrabold tracking-tight text-black">FASHION</Link>
            </div>
            
            <Navigation />

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button className="text-black p-2" id="mobile-menu-button">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          <MobileNavigation />
        </header>
        {children}
        <footer className="bg-black text-white py-8 md:py-12 mt-8 md:mt-16">
          <div className="container mx-auto px-4">
            <p className="text-center text-sm md:text-base">© 2025 Fashion Store email rigzlion@gmail.com. All rights reserved.</p>
          </div>
        </footer>

        {/* Cart Sidebar */}
        <CartSidebar />

        {/* Error Notification */}
        <ErrorNotification />

        {/* Mobile Menu JavaScript */}
        <script dangerouslySetInnerHTML={{
          __html: `
            document.getElementById('mobile-menu-button').addEventListener('click', function() {
              const menu = document.getElementById('mobile-menu');
              menu.classList.toggle('hidden');
            });
          `
        }} />
          </UserProvider>
      </body>
    </html>
  );
}