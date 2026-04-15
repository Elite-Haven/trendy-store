<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ProductVariantController;
use App\Http\Controllers\Api\BannerController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\CmsController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('api.auth');
    Route::get('/me', [AuthController::class, 'me'])->middleware('api.auth');
    Route::put('/profile', [AuthController::class, 'updateProfile'])->middleware('api.auth');
    Route::post('/change-password', [AuthController::class, 'changePassword'])->middleware('api.auth');
    Route::post('/forgot-password', [PasswordController::class, 'forgotPassword']);
    Route::post('/reset-password', [PasswordController::class, 'resetPassword']);
});

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/featured', [ProductController::class, 'featured']);
Route::get('/products/{slug}', [ProductController::class, 'show'])->where('slug', '[a-z0-9-]+');

Route::get('/banners', [BannerController::class, 'index']);

Route::get('/settings', [SettingsController::class, 'getSettings']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/all', [CategoryController::class, 'all']);
Route::get('/categories/{slug}', [CategoryController::class, 'show'])->where('slug', '[a-z0-9-]+');

Route::get('/cart', [CartController::class, 'index']);
Route::post('/cart/add', [CartController::class, 'add']);
Route::put('/cart/update/{id}', [CartController::class, 'update']);
Route::delete('/cart/remove/{id}', [CartController::class, 'remove']);
Route::delete('/cart/clear', [CartController::class, 'clear']);

Route::get('/orders', [OrderController::class, 'index'])->middleware('api.auth');
Route::get('/orders/{id}', [OrderController::class, 'show'])->middleware('api.auth');
Route::get('/orders/track/{orderNumber}', [OrderController::class, 'track']);
Route::post('/orders', [OrderController::class, 'store']);

Route::post('/payment/create-intent', [PaymentController::class, 'createPaymentIntent']);
Route::post('/payment/webhook', [PaymentController::class, 'webhook']);

Route::prefix('admin')->middleware(['api.auth', 'admin'])->group(function () {
    Route::post('/upload', [UploadController::class, 'upload']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::post('/clear-cache', [AdminController::class, 'clearCache']);
    Route::post('/reset-settings', [AdminController::class, 'resetSettings']);
    Route::get('/export/{type}', [AdminController::class, 'exportData']);
    Route::post('/import-products', [AdminController::class, 'importProducts']);
    Route::post('/import-sql', [AdminController::class, 'importSql']);
    Route::post('/test-email', [AdminController::class, 'testEmail']);
    Route::get('/backups', [AdminController::class, 'listBackups']);
    Route::post('/backups', [AdminController::class, 'createBackup']);
    Route::get('/backups/{filename}/download', [AdminController::class, 'downloadBackup']);
    Route::delete('/backups/{filename}', [AdminController::class, 'deleteBackup']);
    Route::post('/backups/cloud', [AdminController::class, 'cloudBackup']);
    Route::post('/clear-data', [AdminController::class, 'clearAllData']);
    Route::get('/orders', [AdminController::class, 'orders']);
    Route::put('/orders/{id}/status', [AdminController::class, 'updateOrderStatus']);
    Route::put('/orders/{id}/payment', [AdminController::class, 'updatePaymentStatus']);
    Route::get('/users', [AdminController::class, 'users']);
    Route::put('/users/{id}', [AdminController::class, 'updateUser']);
    Route::get('/inventory', [AdminController::class, 'inventory']);
    Route::get('/low-stock', [AdminController::class, 'lowStockProducts']);

    Route::get('/products', [ProductController::class, 'adminIndex']);
    
    Route::get('/products/{id}/variants', [ProductVariantController::class, 'index']);
    Route::post('/products/{id}/variants', [ProductVariantController::class, 'store']);
    Route::put('/variants/{id}', [ProductVariantController::class, 'update']);
    Route::delete('/variants/{id}', [ProductVariantController::class, 'destroy']);

    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    Route::put('/settings', [SettingsController::class, 'updateSettings']);

    Route::get('/coupons', [SettingsController::class, 'getCoupons']);
    Route::post('/coupons', [SettingsController::class, 'createCoupon']);
    Route::put('/coupons/{id}', [SettingsController::class, 'updateCoupon']);
    Route::delete('/coupons/{id}', [SettingsController::class, 'deleteCoupon']);

    Route::get('/reviews', [SettingsController::class, 'getReviews']);
    Route::put('/reviews/{id}/approve', [SettingsController::class, 'approveReview']);
    Route::delete('/reviews/{id}', [SettingsController::class, 'deleteReview']);

    Route::get('/notifications', [SettingsController::class, 'getNotifications']);
    Route::put('/notifications/{id}/read', [SettingsController::class, 'markNotificationRead']);
    Route::delete('/notifications/{id}', [SettingsController::class, 'deleteNotification']);
    Route::post('/notifications', [SettingsController::class, 'createNotification']);

    Route::get('/banners', [BannerController::class, 'index']);
    Route::post('/banners', [BannerController::class, 'store']);
    Route::put('/banners/{id}', [BannerController::class, 'update']);
    Route::delete('/banners/{id}', [BannerController::class, 'destroy']);

    Route::get('/cms/pages', [CmsController::class, 'pages']);
    Route::put('/cms/pages/{slug}', [CmsController::class, 'updatePage']);
});

Route::get('/cms/{slug}', [CmsController::class, 'getPage']);