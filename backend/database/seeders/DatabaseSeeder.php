<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@furnitureshop.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'phone' => '1234567890',
            'address' => '123 Admin Street',
        ]);

        $staff = User::create([
            'name' => 'Staff User',
            'email' => 'staff@furnitureshop.com',
            'password' => Hash::make('password123'),
            'role' => 'staff',
            'phone' => '1234567891',
            'address' => '456 Staff Avenue',
        ]);

        $customer = User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password123'),
            'role' => 'customer',
            'phone' => '1234567892',
            'address' => '789 Customer Road',
        ]);

        $livingRoom = Category::create([
            'name' => 'Living Room',
            'slug' => 'living-room',
            'description' => 'Sofas, chairs, coffee tables and more for your living space.',
        ]);

        $bedroom = Category::create([
            'name' => 'Bedroom',
            'slug' => 'bedroom',
            'description' => 'Beds, wardrobes, nightstands and bedroom essentials.',
        ]);

        $dining = Category::create([
            'name' => 'Dining',
            'slug' => 'dining',
            'description' => 'Dining tables, chairs and sets for your dining area.',
        ]);

        $office = Category::create([
            'name' => 'Office',
            'slug' => 'office',
            'description' => 'Desks, office chairs and storage solutions.',
        ]);

        $outdoor = Category::create([
            'name' => 'Outdoor',
            'slug' => 'outdoor',
            'description' => 'Patio furniture and outdoor living essentials.',
        ]);

        Product::create([
            'name' => 'Modern Leather Sofa',
            'slug' => 'modern-leather-sofa',
            'description' => 'Luxurious 3-seater leather sofa with premium craftsmanship.',
            'price' => 1299.99,
            'cost_price' => 800.00,
            'stock_quantity' => 15,
            'min_stock_alert' => 5,
            'sku' => 'LR-SOF-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800']),
            'category_id' => $livingRoom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Comfort Armchair',
            'slug' => 'comfort-armchair',
            'description' => 'Cozy armchair perfect for reading corners.',
            'price' => 449.99,
            'cost_price' => 250.00,
            'stock_quantity' => 20,
            'min_stock_alert' => 8,
            'sku' => 'LR-CHA-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800']),
            'category_id' => $livingRoom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Oak Coffee Table',
            'slug' => 'oak-coffee-table',
            'description' => 'Solid oak coffee table with minimalist design.',
            'price' => 299.99,
            'cost_price' => 150.00,
            'stock_quantity' => 25,
            'min_stock_alert' => 10,
            'sku' => 'LR-TAB-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800']),
            'category_id' => $livingRoom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'King Size Bed Frame',
            'slug' => 'king-size-bed-frame',
            'description' => 'Sturdy king size bed frame with upholstered headboard.',
            'price' => 899.99,
            'cost_price' => 550.00,
            'stock_quantity' => 12,
            'min_stock_alert' => 5,
            'sku' => 'BD-BED-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800']),
            'category_id' => $bedroom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Wooden Wardrobe',
            'slug' => 'wooden-wardrobe',
            'description' => 'Spacious wooden wardrobe with sliding doors.',
            'price' => 749.99,
            'cost_price' => 450.00,
            'stock_quantity' => 8,
            'min_stock_alert' => 5,
            'sku' => 'BD-WAR-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800']),
            'category_id' => $bedroom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Nightstand Set',
            'slug' => 'nightstand-set',
            'description' => 'Pair of matching nightstands with drawer storage.',
            'price' => 199.99,
            'cost_price' => 100.00,
            'stock_quantity' => 30,
            'min_stock_alert' => 10,
            'sku' => 'BD-NST-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1499933374294-458485205119?w=800']),
            'category_id' => $bedroom->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Dining Table Set',
            'slug' => 'dining-table-set',
            'description' => '6-seater dining table with matching chairs.',
            'price' => 1199.99,
            'cost_price' => 750.00,
            'stock_quantity' => 5,
            'min_stock_alert' => 3,
            'sku' => 'DN-TAB-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800']),
            'category_id' => $dining->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Office Desk',
            'slug' => 'office-desk',
            'description' => 'Modern office desk with cable management system.',
            'price' => 549.99,
            'cost_price' => 300.00,
            'stock_quantity' => 18,
            'min_stock_alert' => 8,
            'sku' => 'OF-DSK-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800']),
            'category_id' => $office->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Ergonomic Office Chair',
            'slug' => 'ergonomic-office-chair',
            'description' => 'Adjustable ergonomic chair with lumbar support.',
            'price' => 399.99,
            'cost_price' => 200.00,
            'stock_quantity' => 22,
            'min_stock_alert' => 10,
            'sku' => 'OF-CHR-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800']),
            'category_id' => $office->id,
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Garden Patio Set',
            'slug' => 'garden-patio-set',
            'description' => '4-piece outdoor patio set with weather-resistant cushions.',
            'price' => 799.99,
            'cost_price' => 450.00,
            'stock_quantity' => 7,
            'min_stock_alert' => 3,
            'sku' => 'OD-PAT-001',
            'images' => json_encode(['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800']),
            'category_id' => $outdoor->id,
            'is_active' => true,
        ]);
    }
}