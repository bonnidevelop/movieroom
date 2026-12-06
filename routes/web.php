<?php

use App\Http\Controllers\ChatController;
use App\Http\Controllers\ModerationController;
use App\Http\Controllers\PlaybackController;
use App\Http\Controllers\RoomController;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::get('dashboard', function (Request $request) {
        $rooms = Room::query()
            ->where('host_id', $request->user()?->id)
            ->latest()
            ->get()
            ->map(fn (Room $room): array => [
                'id' => $room->id,
                'name' => $room->name,
                'slug' => $room->slug,
                'status' => $room->status->value,
                'share_url' => route('rooms.show', $room),
                'created_at' => $room->created_at?->toIso8601String(),
            ]);

        return Inertia::render('dashboard', [
            'rooms' => $rooms,
        ]);
    })->name('dashboard');
    Route::get('rooms/create', [RoomController::class, 'create'])->name('rooms.create');
    Route::post('rooms', [RoomController::class, 'store'])->name('rooms.store');
    Route::post('rooms/{room:slug}/end', [RoomController::class, 'end'])->name('rooms.end');
    Route::post('rooms/{room:slug}/playback', [PlaybackController::class, 'update'])->name('rooms.playback.update');
    Route::delete('rooms/{room:slug}/messages/{message}', [ChatController::class, 'destroy'])->name('rooms.messages.destroy');
    Route::post('rooms/{room:slug}/participants/{participant}/mute', [ModerationController::class, 'toggleMute'])->name('rooms.participants.mute');
    Route::post('rooms/{room:slug}/chat/toggle', [ModerationController::class, 'toggleChat'])->name('rooms.chat.toggle');
});

Route::get('rooms/{room:slug}', [RoomController::class, 'show'])->name('rooms.show');
Route::post('rooms/{room:slug}/join', [RoomController::class, 'join'])->name('rooms.join');
Route::post('rooms/{room:slug}/messages', [ChatController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('rooms.messages.store');

require __DIR__.'/settings.php';
