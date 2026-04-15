<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::with(['children', 'products'])
            ->whereNull('parent_id')
            ->get();

        $categories->transform(function ($category) {
            $category->products->transform(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'price' => (float) $product->price,
                    'cost_price' => (float) $product->cost_price,
                    'stock_quantity' => $product->stock_quantity,
                    'min_stock_alert' => $product->min_stock_alert,
                    'sku' => $product->sku,
                    'images' => is_array($product->images) ? $product->images : json_decode($product->images, true),
                    'category_id' => $product->category_id,
                    'is_active' => $product->is_active,
                ];
            });
            return [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'image' => $category->image ? asset('storage/' . $category->image) : null,
                'parent_id' => $category->parent_id,
                'children' => $category->children,
                'products' => $category->products,
            ];
        });

        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $category = Category::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'description' => $request->description,
            'image' => $request->image,
            'parent_id' => $request->filled('parent_id') ? $request->parent_id : null,
        ]);

        return response()->json([
            'category' => $category,
            'message' => 'Category created successfully',
        ], 201);
    }

    public function show($slug)
    {
        $category = Category::with(['children', 'products'])
            ->where('slug', $slug)
            ->firstOrFail();

        $category->image = $category->image ? asset('storage/' . $category->image) : null;

        return response()->json($category);
    }

    public function update(Request $request, $id)
    {
        $category = Category::where('id', $id)->orWhere('slug', $id)->firstOrFail();

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $data = $request->only(['name', 'description', 'image', 'parent_id']);

        if ($request->name) {
            $data['slug'] = Str::slug($request->name);
        }

        if ($request->filled('parent_id')) {
            $data['parent_id'] = $request->parent_id;
        } else {
            $data['parent_id'] = null;
        }

        $category->update($data);

        return response()->json([
            'category' => $category,
            'message' => 'Category updated successfully',
        ]);
    }

    public function destroy($id)
    {
        $category = Category::where('id', $id)->orWhere('slug', $id)->firstOrFail();
        
        if ($category->products()->count() > 0) {
            return response()->json(['error' => 'Cannot delete category with products'], 400);
        }
        
        $category->delete();
        
        return response()->json(['message' => 'Category deleted successfully']);
    }

    public function all()
    {
        $categories = Category::all();
        $categories->transform(function ($category) {
            $category->image = $category->image ? asset('storage/' . $category->image) : null;
            return $category;
        });
        return response()->json(['categories' => $categories]);
    }
}