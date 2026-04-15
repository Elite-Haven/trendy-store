<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\Coupon;
use App\Models\Review;
use App\Models\AppNotification;
use App\Models\Product;
use App\Models\Order;
use App\Models\User;
use App\Models\Category;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function getSettings()
    {
        $stats = [
            'total_products' => Product::count(),
            'total_orders' => Order::count(),
            'total_customers' => User::where('role', 'customer')->count(),
            'total_categories' => Category::count(),
        ];

        $keys = [
            // General Settings
            'site_name', 'site_email', 'site_tagline', 'site_logo', 'favicon',
            'currency', 'currency_symbol', 'timezone', 'language',
            'maintenance_mode', 'allow_registration', 'require_email_verification',
            'show_announcement_bar', 'announcement_text',
            'contact_email', 'phone', 'address', 'working_hours',
            
            // Design Settings
            'header_style', 'show_search', 'show_cart_icon', 'show_login_button', 'sticky_header',
            'footer_style', 'show_newsletter', 'show_social_icons', 'show_payment_icons',
            'product_columns', 'products_per_page', 'product_card_style', 'show_quick_view', 'show_wishlist',
            'banner_type', 'slider_autoplay', 'slider_delay', 'slider_show_arrows', 'slider_show_dots',
            'mobile_responsive', 'mobile_menu_style', 'show_back_to_top',
            'sidebar_position', 'show_filters', 'filter_by_price', 'filter_by_category',
            
            // Theme & Colors
            'primary_color', 'secondary_color', 'accent_color',
            'header_bg_color', 'header_text_color',
            'footer_bg_color', 'footer_text_color',
            'button_primary_color', 'button_hover_color',
            'body_bg_color', 'text_color', 'link_color',
            'enable_dark_mode', 'default_theme',
            
            // Typography
            'heading_font', 'body_font', 'h1_size', 'h2_size', 'body_size',
            'button_style', 'button_size', 'button_show_icons',
            'uppercase_headings', 'italic_subtitles', 'link_underline',
            'section_spacing', 'card_padding',
            
            // Homepage Sections
            'show_hero_section', 'show_featured_products', 'show_new_arrivals', 'show_categories',
            'show_banner_section', 'show_flash_sale', 'show_best_sellers', 'show_testimonials',
            'show_brands', 'show_newsletter', 'show_blog_section', 'show_why_choose_us',
            'show_recently_viewed', 'show_related_products', 'show_promo_banners', 'show_amenities',
            'hero_title', 'hero_subtitle', 'hero_button_text', 'hero_button_link',
            
            // Payment
            'stripe_enabled', 'stripe_key', 'stripe_secret',
            'paypal_enabled', 'paypal_client_id', 'paypal_secret', 'paypal_mode',
            'cod_enabled', 'cod_fee', 'cod_min_amount',
            'bank_transfer_enabled', 'bank_details',
            
            // Shipping
            'shipping_cost', 'free_shipping_threshold', 'free_shipping_enabled',
            'tax_rate', 'tax_included',
            'enable_standard_shipping', 'enable_express_shipping', 'enable_pickup', 'enable_international',
            
            // Email (SMTP)
            'smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'smtp_from_email', 'smtp_from_name',
            'smtp_encryption', 'email_order_confirm', 'email_shipping', 'email_delivered',
            'email_password_reset', 'email_promotions',
            
            // Social Media
            'facebook_url', 'instagram_url', 'twitter_url', 'youtube_url',
            'linkedin_url', 'pinterest_url', 'tiktok_url', 'whatsapp_url', 'snapchat_url', 'reddit_url',
            
            // SEO
            'meta_title', 'meta_description', 'meta_keywords',
            'home_meta_title', 'home_meta_description',
            'og_image', 'og_title', 'og_description',
            'twitter_card_type', 'use_canonical_urls',
            'ga4_measurement_id', 'ga4_api_secret', 'ga4_enabled', 'ga_track_events', 'ga_track_outbound',
            'google_analytics_id', 'ga_measurement_id', 'ga_enabled',
            'google_search_console', 'bing_webmaster', 'yandex_verification',
            'facebook_pixel_id', 'facebook_pixel_enabled', 'facebook_chat_id', 'facebook_chat_enabled',
            'whatsapp_chat_enabled', 'whatsapp_number', 'whatsapp_message', 'livechat_enabled',
            'sitemap_enabled', 'sitemap_url', 'auto_canonical',
            'force_ssl', 'www_redirect', 'url_structure', 'trailing_slash',
            'allow_indexing', 'allow_sitemap', 'robots_txt',
            'schema_enabled', 'schema_organization', 'schema_product', 'schema_breadcrumb',
            'custom_css', 'custom_js_head', 'custom_js_body',
            'pwa_enabled', 'pwa_name', 'pwa_short_name', 'pwa_theme_color', 'pwa_bg_color', 'pwa_icon', 'pwa_splash',
            'push_enabled', 'vapid_public_key', 'push_order_notifications', 'push_promo_notifications',
            'local_business_name', 'local_address', 'local_city', 'local_state', 'local_zip', 'local_country', 'local_lat', 'local_lng', 'local_phone', 'local_price',
            'google_ads_enabled', 'google_ads_conversion_id', 'google_ads_conversion_label',
            'tiktok_pixel_enabled', 'tiktok_pixel_id', 'pinterest_enabled', 'pinterest_tag_id',
            
            // Language
            'default_language', 'rtl_support', 'show_language_switcher',
            'lang_en_enabled', 'lang_ur_enabled', 'lang_hi_enabled', 'lang_es_enabled',
            'lang_fr_enabled', 'lang_de_enabled', 'lang_ar_enabled', 'lang_zh_enabled',
            
            // Notifications
            'notify_new_order', 'notify_order_status', 'notify_payment', 'notify_registration', 'notify_low_stock',
            'push_enabled', 'fcm_server_key', 'browser_notifications',
            'sms_enabled', 'sms_api_key',
            
            // Security
            'force_https', 'require_2fa', 'session_timeout',
            'firewall_enabled', 'rate_limiting', 'captcha_enabled', 'ip_blocking',
            'moderate_reviews', 'approve_comments', 'block_bad_words',
            'audit_logs', 'log_retention',
            
            // Backup
            'backup_frequency', 'backup_retention',
            
            // API
            'api_key', 'api_secret', 'api_version', 'rest_api_enabled', 'api_rate_limit', 'webhook_url',
            'woocommerce_enabled', 'woocommerce_url', 'woocommerce_key', 'woocommerce_secret',
            'shopify_enabled', 'shopify_store', 'shopify_api_key', 'shopify_token',
            'custom_api_enabled',
            'fedex_enabled', 'fedex_key', 'fedex_secret',
            'dhl_enabled', 'dhl_key', 'dhl_secret',
            'ups_enabled', 'ups_key', 'ups_secret',
            'twilio_enabled', 'twilio_sid', 'twilio_token', 'twilio_phone',
            'whatsapp_api_enabled', 'whatsapp_token', 'whatsapp_phone_id',
            'google_ads_api_enabled', 'google_ads_token',
            'mailchimp_enabled', 'mailchimp_key', 'mailchimp_list',
            'sms_marketing_enabled',
            'stripe_connect_enabled', 'stripe_connect_secret',
            'paypal_pro_enabled', 'paypal_client_id', 'paypal_client_secret',
            'google_oauth_enabled', 'google_oauth_id', 'google_oauth_secret',
            'facebook_oauth_enabled', 'facebook_app_id', 'facebook_app_secret',
            'webhook_order_enabled', 'webhook_order_url',
            'webhook_product_enabled', 'webhook_product_url',
            'webhook_customer_enabled', 'webhook_customer_url',
            
            // Advanced
            'cache_enabled', 'lazy_loading', 'minify_assets', 'cdn_enabled', 'cache_ttl', 'image_compression',
            'query_debug', 'max_upload_size', 'memory_limit', 'max_execution_time', 'slow_query_log', 'auto_optimize_db', 'log_queries', 'developer_mode',
            'debug_mode', 'error_log_enabled', 'show_errors',
        ];
        
        $settings = Setting::getMultiple($keys);
        $settings = array_merge($settings, $stats);
        return response()->json($settings);
    }

    public function updateSettings(Request $request)
    {
        $data = $request->all();
        
        // Set currency symbol based on currency code
        $currencySymbols = [
            'USD' => '$',
            'EUR' => '€',
            'GBP' => '£',
            'PKR' => '₨',
            'INR' => '₹',
            'AUD' => 'A$',
            'CAD' => 'C$',
            'JPY' => '¥',
            'CNY' => '¥',
            'SAR' => 'ر.س',
        ];
        
        if (isset($data['currency']) && isset($currencySymbols[$data['currency']])) {
            $data['currency_symbol'] = $currencySymbols[$data['currency']];
        }
        
        foreach ($data as $key => $value) {
            Setting::set($key, $value);
        }
        return response()->json(['message' => 'Settings updated successfully']);
    }

    public function getCoupons()
    {
        $coupons = Coupon::orderBy('created_at', 'desc')->get();
        return response()->json($coupons);
    }

    public function createCoupon(Request $request)
    {
        $request->validate([
            'code' => 'required|unique:coupons',
            'type' => 'required|in:percentage,fixed',
            'value' => 'required|numeric|min:0',
            'valid_from' => 'required|date',
            'valid_until' => 'required|date|after:valid_from',
        ]);

        $coupon = Coupon::create($request->all());
        return response()->json(['coupon' => $coupon, 'message' => 'Coupon created successfully'], 201);
    }

    public function updateCoupon(Request $request, $id)
    {
        $coupon = Coupon::findOrFail($id);
        $coupon->update($request->all());
        return response()->json(['coupon' => $coupon, 'message' => 'Coupon updated successfully']);
    }

    public function deleteCoupon($id)
    {
        Coupon::findOrFail($id)->delete();
        return response()->json(['message' => 'Coupon deleted successfully']);
    }

    public function getReviews()
    {
        $reviews = Review::with(['product', 'user'])->orderBy('created_at', 'desc')->get();
        return response()->json($reviews);
    }

    public function approveReview($id)
    {
        $review = Review::findOrFail($id);
        $review->update(['is_approved' => true]);
        return response()->json(['message' => 'Review approved']);
    }

    public function deleteReview($id)
    {
        Review::findOrFail($id)->delete();
        return response()->json(['message' => 'Review deleted']);
    }

    public function getNotifications()
    {
        $notifications = AppNotification::with('user')->orderBy('created_at', 'desc')->get();
        return response()->json($notifications);
    }

    public function markNotificationRead($id)
    {
        $notification = AppNotification::findOrFail($id);
        $notification->update(['is_read' => true]);
        return response()->json(['message' => 'Notification marked as read']);
    }

    public function deleteNotification($id)
    {
        AppNotification::findOrFail($id)->delete();
        return response()->json(['message' => 'Notification deleted']);
    }

    public function createNotification(Request $request)
    {
        $request->validate([
            'title' => 'required',
            'message' => 'required',
            'user_id' => 'required',
        ]);

        $notification = AppNotification::create($request->all());
        return response()->json(['notification' => $notification], 201);
    }
}