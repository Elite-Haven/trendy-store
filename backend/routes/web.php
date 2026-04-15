<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/storage-link', function () {
    $link = public_path('storage');
    $target = storage_path('app/public');
    
    if (!file_exists($link)) {
        if (is_link($link) || is_dir($link)) {
            rmdir($link);
        }
        symlink($target, $link);
    }
    
    if (file_exists($link)) {
        return 'Storage linked successfully!';
    }
    return 'Failed to link storage';
});

Route::get('/storage/{path}', function ($path) {
    $file = storage_path('app/public/' . $path);
    
    if (!File::exists($file)) {
        return response('File not found', 404);
    }
    
    $mime = File::mimeType($file);
    return response()->file($file, [
        'Content-Type' => $mime,
    ]);
})->where('path', '.*');
