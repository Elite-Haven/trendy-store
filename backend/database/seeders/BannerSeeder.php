<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        Banner::create([
            'title' => 'Modern Furniture for Your Home',
            'subtitle' => 'Discover our exclusive collection',
            'image' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200',
            'link' => '/products',
            'order' => 1,
            'is_active' => true,
        ]);

        Banner::create([
            'title' => 'Transform Your Living Space',
            'subtitle' => 'Quality furniture at unbeatable prices',
            'image' => 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1200',
            'link' => '/products?category=1',
            'order' => 2,
            'is_active' => true,
        ]);

        Banner::create([
            'title' => 'Elegant Bedroom Sets',
            'subtitle' => 'Create your perfect sanctuary',
            'image' => 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200',
            'link' => '/products?category=2',
            'order' => 3,
            'is_active' => true,
        ]);
    }
}
