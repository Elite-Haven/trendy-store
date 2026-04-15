<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CmsController extends Controller
{
    public function pages()
    {
        $pages = [
            ['slug' => 'privacy-policy', 'name' => 'Privacy Policy', 'icon' => '🔒', 'default_content' => '<h1>Privacy Policy</h1><p>This is the privacy policy page. Add your content here.</p>'],
            ['slug' => 'terms-conditions', 'name' => 'Terms & Conditions', 'icon' => '📝', 'default_content' => '<h1>Terms & Conditions</h1><p>These are the terms and conditions. Add your content here.</p>'],
            ['slug' => 'refund-policy', 'name' => 'Refund Policy', 'icon' => '💵', 'default_content' => '<h1>Refund Policy</h1><p>This is the refund policy. Add your content here.</p>'],
            ['slug' => 'shipping-policy', 'name' => 'Shipping Policy', 'icon' => '🚚', 'default_content' => '<h1>Shipping Policy</h1><p>This is the shipping policy. Add your content here.</p>'],
            ['slug' => 'cookie-policy', 'name' => 'Cookie Policy', 'icon' => '🍪', 'default_content' => '<h1>Cookie Policy</h1><p>This is the cookie policy. Add your content here.</p>'],
            ['slug' => 'faq', 'name' => 'FAQ', 'icon' => '❓', 'default_content' => '<h1>Frequently Asked Questions</h1><h3>Question 1?</h3><p>Answer 1...</p>'],
            ['slug' => 'about', 'name' => 'About Us', 'icon' => 'ℹ️', 'default_content' => '<h1>About Us</h1><p>Welcome to our furniture shop! We provide quality furniture for your home.</p>'],
            ['slug' => 'contact', 'name' => 'Contact Us', 'icon' => '📞', 'default_content' => '<h1>Contact Us</h1><p>Get in touch with us for any inquiries.</p>'],
        ];

        $result = [];
        foreach ($pages as $page) {
            $content = \App\Models\Setting::get('cms_' . $page['slug'], $page['default_content']);
            $isActive = \App\Models\Setting::get('cms_' . $page['slug'] . '_active', '1');
            $result[] = [
                'slug' => $page['slug'],
                'name' => $page['name'],
                'icon' => $page['icon'],
                'content' => $content,
                'is_active' => $isActive,
            ];
        }

        return response()->json(['pages' => $result]);
    }

    public function updatePage(Request $request, $slug)
    {
        $request->validate([
            'content' => 'required|string',
            'is_active' => 'sometimes|boolean',
        ]);

        \App\Models\Setting::set('cms_' . $slug, $request->content);
        
        if ($request->has('is_active')) {
            \App\Models\Setting::set('cms_' . $slug . '_active', $request->is_active ? '1' : '0');
        }

        return response()->json(['message' => 'Page updated successfully']);
    }

    public function getPage($slug)
    {
        $pages = [
            'privacy-policy' => ['name' => 'Privacy Policy', 'icon' => '🔒'],
            'terms-conditions' => ['name' => 'Terms & Conditions', 'icon' => '📝'],
            'refund-policy' => ['name' => 'Refund Policy', 'icon' => '💵'],
            'shipping-policy' => ['name' => 'Shipping Policy', 'icon' => '🚚'],
            'cookie-policy' => ['name' => 'Cookie Policy', 'icon' => '🍪'],
            'faq' => ['name' => 'FAQ', 'icon' => '❓'],
            'about' => ['name' => 'About Us', 'icon' => 'ℹ️'],
            'contact' => ['name' => 'Contact Us', 'icon' => '📞'],
        ];

        if (!isset($pages[$slug])) {
            return response()->json(['error' => 'Page not found'], 404);
        }

        $defaultContent = '<h1>' . $pages[$slug]['name'] . '</h1><p>Add your content in the admin panel.</p>';
        $content = \App\Models\Setting::get('cms_' . $slug, $defaultContent);
        $isActive = \App\Models\Setting::get('cms_' . $slug . '_active', '1');

        return response()->json([
            'slug' => $slug,
            'name' => $pages[$slug]['name'],
            'icon' => $pages[$slug]['icon'],
            'content' => $content,
            'is_active' => $isActive,
        ]);
    }
}
