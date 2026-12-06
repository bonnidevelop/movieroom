<?php

use App\Http\Controllers\RoomController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::get('rooms/create', [RoomController::class, 'create'])->name('rooms.create');
    Route::post('rooms', [RoomController::class, 'store'])->name('rooms.store');
    Route::post('rooms/{room:slug}/end', [RoomController::class, 'end'])->name('rooms.end');
});

Route::get('rooms/{room:slug}', [RoomController::class, 'show'])->name('rooms.show');
Route::post('rooms/{room:slug}/join', [RoomController::class, 'join'])->name('rooms.join');

require __DIR__.'/settings.php';
