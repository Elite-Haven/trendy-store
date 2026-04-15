import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { useSettingsStore } from '../stores/settingsStore';

function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const { settings } = useSettingsStore();
  const itemCount = getItemCount();
  const [menuOpen, setMenuOpen] = useState(false);

  const headerBg = settings?.header_bg_color || '#1a1a1a';
  const siteName = settings?.site_name || 'Trendy Store';
  const showCart = settings?.show_cart_icon !== '0' && settings?.show_cart_icon !== false;
  const showLogin = settings?.show_login_button !== '0' && settings?.show_login_button !== false;
  const showSearch = settings?.show_search !== '0' && settings?.show_search !== false;
  const sticky = settings?.sticky_header !== '0' && settings?.sticky_header !== false;
  const primaryColor = settings?.primary_color || '#8B5A2B';

  return (
    <nav className={`text-white ${sticky ? 'sticky top-0' : ''} z-50`} style={{ backgroundColor: headerBg }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-xl sm:text-2xl" style={{ backgroundColor: primaryColor }}>
            🪑
          </div>
          <span className="text-lg sm:text-xl font-bold hidden xs:block sm:block">{siteName}</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-1 lg:gap-2">
          <Link to="/" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium">Home</Link>
          <Link to="/products" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium">Products</Link>
          <Link to="/about" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium">About</Link>
          <Link to="/contact" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium">Contact</Link>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-3">
          {showSearch && (
            <Link to="/products" className="p-2.5 hover:bg-white/10 rounded-xl transition-all" title="Search">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
          )}
          {showCart && (
            <Link to="/cart" className="relative p-2.5 hover:bg-white/10 rounded-xl transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          )}
          
          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              {user?.role === 'admin' && (
                <Link to="/admin/dashboard" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Dashboard
              </Link>
              <Link to="/orders" className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Orders
              </Link>
              <button onClick={logout} className="px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-2 text-red-400 hover:text-red-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          ) : showLogin ? (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login" className="px-5 py-2.5 rounded-xl hover:bg-white/10 transition-all text-sm font-medium">Login</Link>
              <Link to="/register" className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all text-white" style={{ backgroundColor: primaryColor }}>Sign Up</Link>
            </div>
          ) : null}
          
          <button className="md:hidden p-2.5 hover:bg-white/10 rounded-xl transition-colors" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#151515] border-t border-gray-800">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">Home</Link>
            <Link to="/products" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">Products</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">About</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">Contact</Link>
            <div className="border-t border-gray-800 pt-3 mt-3">
              {isAuthenticated ? (
                <>
                  {user?.role === 'admin' && <Link to="/admin/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">Admin Dashboard</Link>}
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">My Dashboard</Link>
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 text-red-400">Logout</button>
                </>
              ) : showLogin ? (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5">Login</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold mt-2 text-white" style={{ backgroundColor: primaryColor }}>Create Account</Link>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;