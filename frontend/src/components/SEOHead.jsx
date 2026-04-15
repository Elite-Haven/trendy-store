import { useEffect } from 'react';
import { useSettingsStore } from '../stores/settingsStore';

function SEOHead() {
  const { settings } = useSettingsStore();

  useEffect(() => {
    if (!settings) return;

    // Meta Tags
    const metaTitle = settings.home_meta_title || settings.meta_title || 'Furniture Shop';
    const metaDescription = settings.home_meta_description || settings.meta_description || 'Quality furniture for your home';
    const metaKeywords = settings.meta_keywords || 'furniture, home, decor';

    // Update or create meta tags
    const updateMetaTag = (name, content, isProperty = false) => {
      let tag = document.querySelector(isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        if (isProperty) {
          tag.setAttribute('property', name);
        } else {
          tag.setAttribute('name', name);
        }
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // Title
    document.title = metaTitle;

    // Meta tags
    updateMetaTag('description', metaDescription);
    updateMetaTag('keywords', metaKeywords);

    // Open Graph
    const ogImage = settings.og_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200';
    updateMetaTag('og:title', settings.og_title || metaTitle, true);
    updateMetaTag('og:description', settings.og_description || metaDescription, true);
    updateMetaTag('og:image', ogImage, true);
    updateMetaTag('og:type', 'website', true);

    // Twitter Card
    updateMetaTag('twitter:card', settings.twitter_card_type || 'summary_large_image');
    updateMetaTag('twitter:title', settings.og_title || metaTitle);
    updateMetaTag('twitter:description', settings.og_description || metaDescription);
    updateMetaTag('twitter:image', ogImage);

    // Google Analytics
    if (settings.ga4_enabled && settings.ga4_measurement_id) {
      const gaId = settings.ga4_measurement_id;
      let gaScript = document.getElementById('ga4-script');
      if (!gaScript) {
        gaScript = document.createElement('script');
        gaScript.id = 'ga4-script';
        gaScript.async = true;
        gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        document.head.appendChild(gaScript);
        
        const gtagScript = document.createElement('script');
        gtagScript.id = 'gtag-js';
        gtagScript.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}');
        `;
        document.head.appendChild(gtagScript);
      }
    }

    // Facebook Pixel
    if (settings.facebook_pixel_enabled && settings.facebook_pixel_id) {
      let fbScript = document.getElementById('fb-pixel');
      if (!fbScript) {
        fbScript = document.createElement('script');
        fbScript.id = 'fb-pixel';
        fbScript.innerHTML = `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${settings.facebook_pixel_id}');
          fbq('track', 'PageView');
        `;
        document.head.appendChild(fbScript);
      }
    }

    // Custom CSS
    let customCssStyle = document.getElementById('custom-css');
    if (!customCssStyle) {
      customCssStyle = document.createElement('style');
      customCssStyle.id = 'custom-css';
      document.head.appendChild(customCssStyle);
    }
    customCssStyle.textContent = settings.custom_css || '';

    // Custom JS Head
    if (settings.custom_js_head) {
      let customJsHead = document.getElementById('custom-js-head');
      if (customJsHead) customJsHead.remove();
      customJsHead = document.createElement('script');
      customJsHead.id = 'custom-js-head';
      customJsHead.textContent = settings.custom_js_head;
      document.head.appendChild(customJsHead);
    }

    // Schema.org JSON-LD
    if (settings.schema_enabled) {
      let schemaScript = document.getElementById('schema-org');
      if (schemaScript) schemaScript.remove();
      schemaScript = document.createElement('script');
      schemaScript.id = 'schema-org';
      schemaScript.type = 'application/ld+json';
      
      const schemaData = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": metaTitle,
        "description": metaDescription,
        "url": window.location.origin,
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${window.location.origin}/products?search={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      };
      
      if (settings.schema_organization) {
        schemaData.publisher = {
          "@type": "Organization",
          "name": "Furniture Shop",
          "logo": {
            "@type": "ImageObject",
            "url": settings.site_logo || ogImage
          }
        };
      }
      
      schemaScript.textContent = JSON.stringify(schemaData);
      document.head.appendChild(schemaScript);
    }

    // WhatsApp Chat Widget
    if (settings.whatsapp_chat_enabled && settings.whatsapp_number) {
      let waWidget = document.getElementById('whatsapp-widget');
      if (!waWidget) {
        waWidget = document.createElement('div');
        waWidget.id = 'whatsapp-widget';
        waWidget.innerHTML = `
          <a href="https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(settings.whatsapp_message || 'Hello!')}" 
             target="_blank" 
             style="position:fixed;bottom:20px;right:20px;background:#25D366;color:white;padding:15px 20px;border-radius:50px;box-shadow:0 4px 12px rgba(0,0,0,0.3);z-index:9999;display:flex;align-items:center;gap:8px;font-weight:bold;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" width="24" height="24" alt="WhatsApp">
            Chat on WhatsApp
          </a>
        `;
        document.body.appendChild(waWidget);
      }
    }

  }, [settings]);

  return null;
}

export default SEOHead;
