import { Link } from 'react-router-dom';
import { useSettingsStore } from '../stores/settingsStore';

function Footer() {
  const { settings } = useSettingsStore();
  
  const primaryColor = settings?.primary_color || '#8B5A2B';
  const siteName = settings?.site_name || 'Trendy Store';
  const siteEmail = settings?.contact_email || settings?.site_email || 'info@example.com';
  const phone = settings?.phone || '03072480451';
  const address = settings?.address || '123 Furniture Street, City';
  const workingHours = settings?.working_hours || 'Mon-Sat: 9AM - 6PM';
  const showNewsletter = settings?.show_newsletter !== '0' && settings?.show_newsletter !== false;
  const showSocial = settings?.show_social_icons !== '0' && settings?.show_social_icons !== false;
  const showPayment = settings?.show_payment_icons !== '0' && settings?.show_payment_icons !== false;

  return (
    <footer className="mt-auto" style={{ backgroundColor: '#1a1a1a' }}>
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: primaryColor }}>
                🪑
              </div>
              <span className="text-white font-bold text-lg">{siteName}</span>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Your trusted destination for quality furniture. We bring comfort and style to your home.
            </p>
            {showSocial && (
              <div className="flex gap-2">
                <a href={settings?.facebook_url || '#'} className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg>
                </a>
                <a href={settings?.instagram_url || '#'} className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href={settings?.twitter_url || '#'} className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/products" className="hover:text-white transition">Products</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/dashboard" className="hover:text-white transition">My Dashboard</Link></li>
              <li><Link to="/orders" className="hover:text-white transition">Track Order</Link></li>
              <li><Link to="/faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link to="/returns-policy" className="hover:text-white transition">Returns</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><span>📍</span> {address}</li>
              <li className="flex items-center gap-2"><span>📞</span> {phone}</li>
              <li className="flex items-center gap-2"><span>✉️</span> {siteEmail}</li>
              <li className="flex items-center gap-2"><span>🕐</span> {workingHours}</li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        {showNewsletter && (
          <div className="mt-10 pt-8 border-t border-gray-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-white font-semibold">Newsletter</h4>
                <p className="text-gray-400 text-sm">Subscribe for exclusive offers</p>
              </div>
              <div className="flex gap-2">
                <input type="email" placeholder="Your email" className="px-4 py-2.5 bg-white/10 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-white/30" />
                <button className="px-6 py-2.5 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: primaryColor }}>Subscribe</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} {siteName}. All rights reserved.</p>
            <div className="flex gap-4">
              <Link to="/privacy-policy" className="hover:text-white transition">Privacy</Link>
              <Link to="/terms-conditions" className="hover:text-white transition">Terms</Link>
              <Link to="/contact" className="hover:text-white transition">Support</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;