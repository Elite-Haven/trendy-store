import { create } from 'zustand';
import { settingsService } from '../services/api';

const defaultSettings = {
  site_name: 'Trendy Store',
  site_email: 'info@example.com',
  site_tagline: 'Quality Furniture for Your Home',
  currency: 'USD',
  currency_symbol: '$',
  timezone: 'UTC',
  language: 'en',
  maintenance_mode: '0',
  allow_registration: '1',
  require_email_verification: '0',
  show_announcement_bar: '1',
  announcement_text: '🎉 Free Shipping on Orders Above $500',
  contact_email: 'info@example.com',
  phone: '03072480451',
  address: '123 Furniture Street, City',
  working_hours: 'Mon-Sat: 9AM - 6PM',
  header_style: 'standard',
  show_search: '1',
  show_cart_icon: '1',
  show_login_button: '1',
  sticky_header: '1',
  footer_style: 'standard',
  show_newsletter: '1',
  show_social_icons: '1',
  show_payment_icons: '1',
  product_columns: '4',
  products_per_page: '12',
  product_card_style: 'standard',
  show_quick_view: '1',
  show_wishlist: '1',
  banner_type: 'slider',
  slider_autoplay: '1',
  slider_delay: '5',
  slider_show_arrows: '1',
  slider_show_dots: '1',
  mobile_responsive: '1',
  mobile_menu_style: 'hamburger',
  show_back_to_top: '1',
  sidebar_position: 'left',
  show_filters: '1',
  filter_by_price: '1',
  filter_by_category: '1',
  primary_color: '#8B5A2B',
  secondary_color: '#6B4423',
  accent_color: '#D4C4A8',
  header_bg_color: '#1a1a1a',
  header_text_color: '#ffffff',
  footer_bg_color: '#1a1a1a',
  footer_text_color: '#9ca3af',
  button_primary_color: '#8B5A2B',
  button_hover_color: '#6B4423',
  body_bg_color: '#FFFFFF',
  text_color: '#1a1a1a',
  link_color: '#8B5A2B',
  enable_dark_mode: '0',
  default_theme: 'light',
  heading_font: 'Inter',
  body_font: 'Inter',
  h1_size: '32px',
  h2_size: '24px',
  body_size: '16px',
  button_style: 'rounded',
  button_size: 'medium',
  button_show_icons: '1',
  uppercase_headings: '0',
  italic_subtitles: '0',
  link_underline: '0',
  section_spacing: 'medium',
  card_padding: 'normal',
  show_hero_section: '1',
  show_featured_products: '1',
  show_new_arrivals: '1',
  show_categories: '1',
  show_banner_section: '1',
  show_flash_sale: '0',
  show_best_sellers: '1',
  show_special_offers: '1',
  show_testimonials: '1',
  show_brands: '1',
  show_blog_section: '0',
  show_why_choose_us: '1',
  show_recently_viewed: '1',
  show_related_products: '1',
  show_promo_banners: '1',
  show_amenities: '1',
  hero_title: 'Welcome to Our Furniture Store',
  hero_subtitle: 'Discover quality furniture for your home',
  hero_button_text: 'Shop Now',
  hero_button_link: '/products',
  facebook_url: '',
  instagram_url: '',
  twitter_url: '',
  youtube_url: '',
  linkedin_url: '',
  pinterest_url: '',
  tiktok_url: '',
  whatsapp_url: '',
  meta_title: 'Furniture Shop',
  meta_description: 'Your trusted destination for quality furniture',
  meta_keywords: 'furniture, home decor, interior design',
};

export const useSettingsStore = create((set, get) => ({
  settings: {},
  isLoading: true,
  error: null,
  isInitialized: false,

  fetchSettings: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await settingsService.getSettings();
      
      const settingsData = response.data || {};
      
      // Merge API settings with defaults
      const mergedSettings = { ...defaultSettings, ...settingsData };
      
      set({ settings: mergedSettings, isLoading: false, isInitialized: true });
      return mergedSettings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      set({ settings: defaultSettings, isLoading: false, isInitialized: true });
      return defaultSettings;
    }
  },

  updateSetting: async (key, value) => {
    try {
      const newSettings = { ...get().settings, [key]: value };
      await settingsService.updateSettings({ [key]: value });
      set({ settings: newSettings });
      return true;
    } catch (error) {
      console.error(`Error updating setting ${key}:`, error);
      return false;
    }
  },

  updateSettings: async (settingsToUpdate) => {
    try {
      await settingsService.updateSettings(settingsToUpdate);
      set({ settings: { ...get().settings, ...settingsToUpdate } });
      return true;
    } catch (error) {
      console.error('Error updating settings:', error);
      return false;
    }
  },

  getSetting: (key, defaultValue = null) => {
    return get().settings[key] ?? defaultValue;
  },
}));

export default useSettingsStore;