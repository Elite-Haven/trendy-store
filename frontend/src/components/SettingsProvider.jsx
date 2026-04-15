import { useEffect, useCallback } from 'react';
import { useSettingsStore } from '../stores/settingsStore';

function SettingsProvider({ children }) {
  const { fetchSettings, settings, isInitialized } = useSettingsStore();

  const applySettingsToDOM = useCallback((settings) => {
    const root = document.documentElement;
    
    // Colors
    if (settings.primary_color) root.style.setProperty('--primary-color', settings.primary_color);
    if (settings.secondary_color) root.style.setProperty('--secondary-color', settings.secondary_color);
    if (settings.accent_color) root.style.setProperty('--accent-color', settings.accent_color);
    if (settings.header_bg_color) root.style.setProperty('--header-bg-color', settings.header_bg_color);
    if (settings.header_text_color) root.style.setProperty('--header-text-color', settings.header_text_color);
    if (settings.footer_bg_color) root.style.setProperty('--footer-bg-color', settings.footer_bg_color);
    if (settings.footer_text_color) root.style.setProperty('--footer-text-color', settings.footer_text_color);
    if (settings.text_color) root.style.setProperty('--text-color', settings.text_color);
    if (settings.link_color) root.style.setProperty('--link-color', settings.link_color);
    if (settings.body_bg_color) root.style.setProperty('--body-bg-color', settings.body_bg_color);
    if (settings.button_primary_color) root.style.setProperty('--button-primary', settings.button_primary_color);
    if (settings.button_hover_color) root.style.setProperty('--button-hover', settings.button_hover_color);
    
    // Typography
    if (settings.heading_font) {
      root.style.setProperty('--heading-font', settings.heading_font);
    }
    if (settings.body_font) {
      root.style.setProperty('--body-font', settings.body_font);
    }
    if (settings.h1_size) root.style.setProperty('--h1-size', settings.h1_size);
    if (settings.h2_size) root.style.setProperty('--h2-size', settings.h2_size);
    if (settings.body_size) root.style.setProperty('--body-size', settings.body_size);
    
    // Meta
    if (settings.meta_title) document.title = settings.meta_title;
    
    // Favicon
    if (settings.favicon) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.favicon;
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) {
      fetchSettings();
    }
  }, [isInitialized, fetchSettings]);

  useEffect(() => {
    if (isInitialized && settings && Object.keys(settings).length > 0) {
      applySettingsToDOM(settings);
    }
  }, [isInitialized, settings, applySettingsToDOM]);

  return children;
}

export default SettingsProvider;