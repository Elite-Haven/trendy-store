<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function adminIndex(Request $request)
    {
        try {
            $query = Product::with('category');

            if ($request->search) {
                $query->where(function ($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->search . '%')
                      ->orWhere('sku', 'like', '%' . $request->search . '%');
                });
            }

            if ($request->type === 'best_seller') {
                $query->where('is_best_seller', true);
            } elseif ($request->type === 'new_arrival') {
                $query->where('is_new_arrival', true);
            } elseif ($request->type === 'regular') {
                $query->where('is_best_seller', false)
                      ->where('is_new_arrival', false)
                      ->where('is_special_offer', false);
            }

            $products = $query->orderBy('created_at', 'desc')->get();

            $products->transform(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'price' => (float) $product->price,
                    'cost_price' => (float) $product->cost_price,
                    'sale_price' => (float) $product->sale_price,
                    'discount_percentage' => (float) $product->discount_percentage,
                    'stock_quantity' => $product->stock_quantity,
                    'min_stock_alert' => $product->min_stock_alert,
                    'sku' => $product->sku,
                    'images' => is_array($product->images) ? $product->images : json_decode($product->images, true),
                    'category_id' => $product->category_id,
                    'is_active' => $product->is_active,
                    'is_featured' => $product->is_featured ?? false,
                    'is_on_sale' => $product->is_on_sale ?? false,
                    'is_best_seller' => $product->is_best_seller ?? false,
                    'is_new_arrival' => $product->is_new_arrival ?? false,
                    'is_special_offer' => $product->is_special_offer ?? false,
                    'is_low_stock' => $product->stock_quantity <= $product->min_stock_alert,
                    'category' => $product->category,
                ];
            });

            return response()->json(['products' => $products]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function index(Request $request)
    {
        $query = Product::with('category')->where('is_active', true);

        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }

        $allowedSorts = ['created_at', 'price', 'name', 'stock_quantity'];
        $sortBy = in_array($request->sort_by, $allowedSorts) ? $request->sort_by : 'created_at';
        $sortOrder = $request->sort_order === 'asc' ? 'asc' : 'desc';

        $products = $query->orderBy($sortBy, $sortOrder)->paginate(12);

        $products->getCollection()->transform(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description,
                'price' => (float) $product->price,
                'cost_price' => (float) $product->cost_price,
                'sale_price' => (float) $product->sale_price,
                'discount_percentage' => (float) $product->discount_percentage,
                'stock_quantity' => $product->stock_quantity,
                'min_stock_alert' => $product->min_stock_alert,
                'sku' => $product->sku,
                'images' => $product->images ?? [],
                'category_id' => $product->category_id,
                'is_active' => $product->is_active,
                'is_on_sale' => $product->is_on_sale,
                'category' => $product->category,
            ];
        });

        return response()->json($products);
    }

    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'cost_price' => 'nullable|numeric|min:0',
                'stock_quantity' => 'required|integer|min:0',
                'min_stock_alert' => 'nullable|integer|min:0',
                'sku' => 'required|string|unique:products',
                'images' => 'nullable|array',
                'category_id' => 'nullable|exists:categories,id',
                'is_active' => 'boolean',
            ]);

            $slug = $request->slug ?? Str::slug($request->name);
            $originalSlug = $slug;
            $counter = 1;
            while (Product::where('slug', $slug)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }

            $product = Product::create([
                'name' => $request->name,
                'slug' => $slug,
                'description' => $request->description,
                'price' => $request->price,
                'cost_price' => $request->cost_price ?? 0,
                'sale_price' => $request->sale_price,
                'discount_percentage' => $request->discount_percentage ?? 0,
                'stock_quantity' => $request->stock_quantity,
                'min_stock_alert' => $request->min_stock_alert ?? 10,
                'sku' => $request->sku,
                'images' => $request->images ?? [],
                'category_id' => $request->category_id,
                'is_active' => $request->is_active ?? true,
                'is_featured' => $request->is_featured ?? false,
                'is_on_sale' => $request->is_on_sale ?? false,
                'is_best_seller' => $request->is_best_seller ?? false,
                'is_new_arrival' => $request->is_new_arrival ?? false,
                'is_special_offer' => $request->is_special_offer ?? false,
            ]);

            return response()->json([
                'product' => $product->load('category'),
                'message' => 'Product created successfully',
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'cost_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'sometimes|integer|min:0',
            'min_stock_alert' => 'nullable|integer|min:0',
            'sku' => 'sometimes|string|unique:products,sku,' . $id,
            'images' => 'nullable|array',
            'category_id' => 'nullable|exists:categories,id',
            'is_active' => 'boolean',
        ]);

        $data = $request->only([
            'name', 'slug', 'description', 'price', 'cost_price', 'sale_price', 
            'discount_percentage', 'stock_quantity', 'min_stock_alert', 'sku', 
            'images', 'category_id', 'is_active', 'is_featured', 'is_on_sale',
            'is_best_seller', 'is_new_arrival', 'is_special_offer'
        ]);

        if ($request->name) {
            $slug = $request->slug ?? Str::slug($request->name);
            $originalSlug = $slug;
            $counter = 1;
            while (Product::where('slug', $slug)->where('id', '!=', $id)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }
            $data['slug'] = $slug;
        }

        $product->update($data);

        return response()->json([
            'product' => $product->load('category'),
            'message' => 'Product updated successfully',
        ]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Product deleted successfully']);
    }

    public function featured()
    {
        $products = Product::with('category')
            ->where('is_active', true)
            ->where('is_featured', true)
            ->orderBy('created_at', 'desc')
            ->take(8)
            ->get();

        $products->transform(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description,
                'price' => (float) $product->price,
                'cost_price' => (float) $product->cost_price,
                'sale_price' => (float) $product->sale_price,
                'discount_percentage' => (float) $product->discount_percentage,
                'stock_quantity' => $product->stock_quantity,
                'min_stock_alert' => $product->min_stock_alert,
                'sku' => $product->sku,
                'images' => $product->images ?? [],
                'category_id' => $product->category_id,
                'is_active' => $product->is_active,
                'is_on_sale' => $product->is_on_sale,
                'category' => $product->category,
            ];
        });

        return response()->json($products);
    }

    public function show($slug)
    {
        $product = Product::with('category')->where('slug', $slug)->firstOrFail();
        return response()->json([
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'description' => $product->description,
            'price' => (float) $product->price,
            'cost_price' => (float) $product->cost_price,
            'sale_price' => (float) $product->sale_price,
            'discount_percentage' => (float) $product->discount_percentage,
            'stock_quantity' => $product->stock_quantity,
            'min_stock_alert' => $product->min_stock_alert,
            'sku' => $product->sku,
            'images' => $product->images ?? [],
            'category_id' => $product->category_id,
            'is_active' => $product->is_active,
            'is_on_sale' => $product->is_on_sale,
            'category' => $product->category,
        ]);
    }
}