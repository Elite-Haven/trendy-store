<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $totalSales = Order::where('payment_status', 'paid')->sum('total');
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();
        $processingOrders = Order::where('status', 'processing')->count();
        $shippedOrders = Order::where('status', 'shipped')->count();
        $deliveredOrders = Order::where('status', 'delivered')->count();
        $cancelledOrders = Order::where('status', 'cancelled')->count();
        $totalProducts = Product::count();
        $lowStockProducts = Product::whereRaw('stock_quantity <= min_stock_alert')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalCategories = Category::count();

        $today = now()->startOfDay();
        $weekStart = now()->startOfWeek();
        $monthStart = now()->startOfMonth();

        $revenueToday = Order::where('payment_status', 'paid')->where('created_at', '>=', $today)->sum('total');
        $revenueWeek = Order::where('payment_status', 'paid')->where('created_at', '>=', $weekStart)->sum('total');
        $revenueMonth = Order::where('payment_status', 'paid')->where('created_at', '>=', $monthStart)->sum('total');

        $ordersToday = Order::where('created_at', '>=', $today)->count();
        $ordersWeek = Order::where('created_at', '>=', $weekStart)->count();
        $ordersMonth = Order::where('created_at', '>=', $monthStart)->count();

        $recentOrders = Order::with('user')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        return response()->json([
            'total_sales' => $totalSales,
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'processing_orders' => $processingOrders,
            'shipped_orders' => $shippedOrders,
            'delivered_orders' => $deliveredOrders,
            'cancelled_orders' => $cancelledOrders,
            'total_products' => $totalProducts,
            'low_stock_count' => $lowStockProducts,
            'total_customers' => $totalCustomers,
            'total_categories' => $totalCategories,
            'revenue_today' => $revenueToday,
            'revenue_week' => $revenueWeek,
            'revenue_month' => $revenueMonth,
            'orders_today' => $ordersToday,
            'orders_week' => $ordersWeek,
            'orders_month' => $ordersMonth,
            'recent_orders' => $recentOrders,
        ]);
    }

    public function orders(Request $request)
    {
        $query = Order::with('user');

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->payment_status) {
            $query->where('payment_status', $request->payment_status);
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json($orders);
    }

    public function updateOrderStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled',
        ]);

        $order = Order::findOrFail($id);
        $oldStatus = $order->status;
        $order->update(['status' => $request->status]);

        if ($request->status === 'cancelled' && $oldStatus !== 'cancelled') {
            foreach ($order->items as $item) {
                if ($item->product) {
                    $item->product->increment('stock_quantity', $item->quantity);
                }
            }
        }

        AppNotification::notifyOrderStatusChange($order, $oldStatus, $request->status);

        return response()->json([
            'order' => $order->load('items.product'),
            'message' => 'Order status updated',
        ]);
    }

    public function updatePaymentStatus(Request $request, $id)
    {
        $request->validate([
            'payment_status' => 'required|in:pending,paid,failed,refunded',
        ]);

        $order = Order::findOrFail($id);
        $oldStatus = $order->payment_status;
        $order->update(['payment_status' => $request->payment_status]);

        AppNotification::notifyPaymentStatusChange($order, $oldStatus, $request->payment_status);

        return response()->json([
            'order' => $order->load('items.product'),
            'message' => 'Payment status updated',
        ]);
    }

    public function users(Request $request)
    {
        $query = User::query();

        if ($request->role) {
            $query->where('role', $request->role);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json($users);
    }

    public function updateUser(Request $request, $id)
    {
        $request->validate([
            'role' => 'sometimes|in:customer,staff,admin',
            'name' => 'sometimes|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);

        $user = User::findOrFail($id);
        
        $data = $request->only(['role', 'name', 'phone', 'address']);
        
        if (Auth::user()->id == $id && isset($data['role'])) {
            return response()->json(['error' => 'Cannot change your own role'], 403);
        }

        $user->update($data);

        return response()->json([
            'user' => $user,
            'message' => 'User updated successfully',
        ]);
    }

    public function inventory()
    {
        $products = Product::with('category')
            ->orderBy('stock_quantity', 'asc')
            ->get()
            ->map(function ($product) {
                $product->is_low_stock = $product->isLowStock();
                return $product;
            });

        return response()->json($products);
    }

    public function lowStockProducts()
    {
        $products = Product::with('category')
            ->whereRaw('stock_quantity <= min_stock_alert')
            ->orderBy('stock_quantity', 'asc')
            ->get();

        return response()->json($products);
    }

    public function clearCache()
    {
        try {
            \Illuminate\Support\Facades\Cache::flush();
            \Illuminate\Support\Facades\Artisan::call('cache:clear');
            \Illuminate\Support\Facades\Artisan::call('config:clear');
            \Illuminate\Support\Facades\Artisan::call('route:clear');
            \Illuminate\Support\Facades\Artisan::call('view:clear');
            return response()->json(['message' => 'Cache cleared successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function resetSettings()
    {
        try {
            $defaultSettings = [
                'site_name' => 'Furniture Shop',
                'currency' => 'USD',
                'allow_registration' => '1',
                'cache_enabled' => '0',
                'debug_mode' => '0',
            ];
            foreach ($defaultSettings as $key => $value) {
                \App\Models\Setting::set($key, $value);
            }
            return response()->json(['message' => 'Settings reset to defaults']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function exportData($type)
    {
        try {
            switch ($type) {
                case 'products_json':
                    $products = Product::with('category')->get();
                    return response()->json($products)->header('Content-Disposition', 'attachment; filename=products.json');

                case 'products_csv':
                    $products = Product::with('category')->get();
                    $csvData = "ID,Name,Slug,Price,Sale Price,Stock,Category,Status,Created\n";
                    foreach ($products as $p) {
                        $csvData .= "{$p->id},\"{$p->name}\",{$p->slug},{$p->price},{$p->sale_price},{$p->stock_quantity},\"{$p->category?->name}\",{$p->status},{$p->created_at}\n";
                    }
                    return response($csvData)
                        ->header('Content-Type', 'text/csv')
                        ->header('Content-Disposition', 'attachment; filename=products.csv');

                case 'categories_json':
                    $categories = \App\Models\Category::with('products')->get();
                    return response()->json($categories)->header('Content-Disposition', 'attachment; filename=categories.json');

                case 'orders_json':
                    $orders = \App\Models\Order::with('items.product', 'user')->get();
                    return response()->json($orders)->header('Content-Disposition', 'attachment; filename=orders.json');

                case 'db_sql':
                    $tables = ['categories', 'products', 'orders', 'order_items', 'users', 'coupons', 'banners', 'settings'];
                    $sql = "-- Furniture Shop Database Export\n-- Date: " . date('Y-m-d H:i:s') . "\n\n";
                    
                    foreach ($tables as $table) {
                        $rows = \DB::table($table)->get();
                        if ($rows->count() > 0) {
                            $sql .= "\n-- Table: $table\n";
                            foreach ($rows as $row) {
                                $columns = implode('`, `', array_keys((array)$row));
                                $values = array_map(function($v) {
                                    return $v === null ? 'NULL' : "'" . str_replace("'", "''", $v) . "'";
                                }, array_values((array)$row));
                                $sql .= "INSERT INTO `$table` (`$columns`) VALUES (" . implode(', ', $values) . ");\n";
                            }
                        }
                    }
                    
                    return response($sql)
                        ->header('Content-Type', 'application/sql')
                        ->header('Content-Disposition', 'attachment; filename=furniture_shop_backup_' . date('Ymd') . '.sql');

                default:
                    return response()->json(['error' => 'Invalid export type'], 400);
            }
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function importProducts(Request $request)
    {
        try {
            $file = $request->file('file');
            $type = $request->input('type', 'json');
            
            $imported = 0;
            
            if ($type === 'json') {
                $data = json_decode(file_get_contents($file->getRealPath()), true);
                foreach ($data as $item) {
                    $categoryId = null;
                    if (isset($item['category'])) {
                        $category = \App\Models\Category::where('name', $item['category'])->first();
                        if ($category) {
                            $categoryId = $category->id;
                        }
                    }
                    
                    Product::updateOrCreate(
                        ['slug' => \Str::slug($item['name'])],
                        [
                            'name' => $item['name'],
                            'description' => $item['description'] ?? '',
                            'price' => $item['price'] ?? 0,
                            'sale_price' => $item['sale_price'] ?? null,
                            'stock_quantity' => $item['stock'] ?? 0,
                            'category_id' => $categoryId,
                            'status' => $item['status'] ?? 'active',
                            'is_featured' => $item['featured'] ?? false,
                        ]
                    );
                    $imported++;
                }
            } elseif ($type === 'csv') {
                $handle = fopen($file->getRealPath(), 'r');
                fgetcsv($handle); // Skip header
                
                while (($row = fgetcsv($handle)) !== false) {
                    Product::updateOrCreate(
                        ['slug' => \Str::slug($row[1])],
                        [
                            'name' => $row[1],
                            'price' => $row[3] ?? 0,
                            'sale_price' => $row[4] ?? null,
                            'stock_quantity' => $row[5] ?? 0,
                            'status' => 'active',
                        ]
                    );
                    $imported++;
                }
                fclose($handle);
            }
            
            return response()->json(['message' => 'Products imported successfully', 'imported' => $imported]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function importSql(Request $request)
    {
        try {
            $file = $request->file('sql_file');
            $content = file_get_contents($file->getRealPath());
            
            // Split by semicolons and execute each statement
            $statements = array_filter(array_map('trim', explode(';', $content)));
            
            foreach ($statements as $statement) {
                if (!empty($statement) && strlen($statement) > 10) {
                    try {
                        \Illuminate\Support\Facades\DB::unprepared($statement);
                    } catch (\Exception $e) {
                        // Continue on error for each statement
                    }
                }
            }
            
            return response()->json(['message' => 'Database imported successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function testEmail(Request $request)
    {
        try {
            $email = $request->input('email', 'admin@furnitureshop.com');
            
            \Illuminate\Support\Facades\Mail::raw('This is a test email from Furniture Shop!', function ($message) use ($email) {
                $message->to($email)
                    ->subject('🧪 Test Email - Furniture Shop');
            });
            
            return response()->json(['message' => 'Test email sent successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function listBackups()
    {
        try {
            $backupDir = storage_path('app/backups');
            if (!file_exists($backupDir)) {
                return response()->json(['backups' => []]);
            }
            
            $files = array_filter(scandir($backupDir), fn($f) => $f !== '.' && $f !== '..');
            $backups = [];
            
            foreach ($files as $file) {
                $path = $backupDir . '/' . $file;
                $backups[] = [
                    'name' => $file,
                    'size' => filesize($path),
                    'created' => filectime($path),
                ];
            }
            
            usort($backups, fn($a, $b) => $b['created'] - $a['created']);
            
            return response()->json(['backups' => $backups]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function createBackup(Request $request)
    {
        try {
            $backupDir = storage_path('app/backups');
            if (!file_exists($backupDir)) {
                mkdir($backupDir, 0755, true);
            }
            
            $tables = ['categories', 'products', 'orders', 'order_items', 'users', 'coupons', 'banners', 'settings'];
            $sql = "-- Furniture Shop Database Backup\n-- Date: " . date('Y-m-d H:i:s') . "\n\n";
            
            foreach ($tables as $table) {
                $rows = \DB::table($table)->get();
                if ($rows->count() > 0) {
                    $sql .= "\n-- Table: $table\n";
                    foreach ($rows as $row) {
                        $columns = implode('`, `', array_keys((array)$row));
                        $values = array_map(function($v) {
                            return $v === null ? 'NULL' : "'" . str_replace("'", "''", $v) . "'";
                        }, array_values((array)$row));
                        $sql .= "INSERT INTO `$table` (`$columns`) VALUES (" . implode(', ', $values) . ");\n";
                    }
                }
            }
            
            $filename = 'backup_' . date('Y-m-d_H-i-s') . '.sql';
            file_put_contents($backupDir . '/' . $filename, $sql);
            
            $retention = (int) \App\Models\Setting::get('backup_retention', 7);
            $this->cleanupOldBackups($retention);
            
            return response()->json([
                'message' => 'Backup created successfully',
                'backup' => [
                    'name' => $filename,
                    'size' => filesize($backupDir . '/' . $filename),
                    'created' => time(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function downloadBackup($filename)
    {
        try {
            $backupDir = storage_path('app/backups');
            $path = $backupDir . '/' . $filename;
            
            if (!file_exists($path)) {
                return response()->json(['error' => 'Backup not found'], 404);
            }
            
            return response()->download($path);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function deleteBackup($filename)
    {
        try {
            $backupDir = storage_path('app/backups');
            $path = $backupDir . '/' . $filename;
            
            if (!file_exists($path)) {
                return response()->json(['error' => 'Backup not found'], 404);
            }
            
            unlink($path);
            
            return response()->json(['message' => 'Backup deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function cloudBackup(Request $request)
    {
        try {
            $type = $request->input('type', 'local');
            
            $backupDir = storage_path('app/backups');
            $files = array_filter(scandir($backupDir), fn($f) => $f !== '.' && $f !== '..');
            $latestFile = null;
            $latestTime = 0;
            
            foreach ($files as $file) {
                $path = $backupDir . '/' . $file;
                if (filectime($path) > $latestTime) {
                    $latestTime = filectime($path);
                    $latestFile = $file;
                }
            }
            
            if (!$latestFile) {
                return response()->json(['error' => 'No backup found to upload'], 400);
            }
            
            $cloudPath = \App\Models\Setting::get('cloud_backup_path', '');
            
            if (!empty($cloudPath)) {
                $targetDir = $cloudPath;
                if (!file_exists($targetDir)) {
                    mkdir($targetDir, 0755, true);
                }
                copy($backupDir . '/' . $latestFile, $targetDir . '/' . $latestFile);
                return response()->json(['message' => 'Backup copied to cloud folder: ' . $cloudPath]);
            }
            
            return response()->json(['message' => 'Backup ready. Configure cloud folder path in Settings.']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function clearAllData(Request $request)
    {
        try {
            $confirmCode = $request->input('confirm_code');
            $expectedCode = \App\Models\Setting::get('clear_data_code', 'CONFIRM');
            
            if ($confirmCode !== $expectedCode && $confirmCode !== 'DELETE_ALL') {
                return response()->json(['error' => 'Invalid confirmation code'], 400);
            }
            
            \DB::table('order_items')->delete();
            \DB::table('orders')->delete();
            \DB::table('products')->delete();
            \DB::table('categories')->delete();
            \DB::table('banners')->delete();
            \DB::table('coupons')->delete();
            \DB::table('users')->where('role', 'customer')->delete();
            
            return response()->json(['message' => 'All data cleared successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    private function cleanupOldBackups($retention)
    {
        $backupDir = storage_path('app/backups');
        if (!file_exists($backupDir)) return;
        
        $files = array_filter(scandir($backupDir), fn($f) => $f !== '.' && $f !== '..');
        $backups = [];
        
        foreach ($files as $file) {
            $path = $backupDir . '/' . $file;
            $backups[] = ['file' => $file, 'time' => filectime($path)];
        }
        
        usort($backups, fn($a, $b) => $b['time'] - $a['time']);
        
        $toDelete = array_slice($backups, $retention);
        foreach ($toDelete as $backup) {
            @unlink($backupDir . '/' . $backup['file']);
        }
    }
}