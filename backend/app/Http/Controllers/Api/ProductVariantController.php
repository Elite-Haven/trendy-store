<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use Illuminate\Http\Request;

class ProductVariantController extends Controller
{
    public function index($productId)
    {
        $variants = ProductVariant::where('product_id', $productId)->get();
        return response()->json($variants);
    }

    public function store(Request $request, $productId)
    {
        $request->validate([
            'sku' => 'required|string|unique:product_variants',
            'size' => 'nullable|string',
            'color' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'required|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $variant = ProductVariant::create([
            'product_id' => $productId,
            'sku' => $request->sku,
            'size' => $request->size,
            'color' => $request->color,
            'price' => $request->price ?? 0,
            'stock_quantity' => $request->stock_quantity,
            'is_active' => $request->is_active ?? true,
        ]);

        return response()->json(['variant' => $variant, 'message' => 'Variant created'], 201);
    }

    public function update(Request $request, $id)
    {
        $variant = ProductVariant::findOrFail($id);

        $request->validate([
            'sku' => 'sometimes|string|unique:product_variants,sku,' . $id,
            'size' => 'nullable|string',
            'color' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'sometimes|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $variant->update($request->all());

        return response()->json(['variant' => $variant, 'message' => 'Variant updated']);
    }

    public function destroy($id)
    {
        $variant = ProductVariant::findOrFail($id);
        $variant->delete();

        return response()->json(['message' => 'Variant deleted']);
    }
}
