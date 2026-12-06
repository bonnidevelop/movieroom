<?php

namespace App\Actions\Rooms;

use App\Enums\RoomStatus;
use App\Models\Participant;
use App\Models\Room;
use App\Models\User;
use Illuminate\Support\Str;

class CreateRoomAction
{
    public function execute(User $host, string $name, string $videoUrl, string $sessionToken): Room
    {
        $room = Room::create([
            'host_id' => $host->id,
            'name' => $name,
            'slug' => $this->generateUniqueSlug(),
            'video_url' => $videoUrl,
            'status' => RoomStatus::Waiting,
            'playback_position' => 0.0,
            'is_chat_enabled' => true,
        ]);

        Participant::create([
            'room_id' => $room->id,
            'user_id' => $host->id,
            'session_token' => $sessionToken,
            'display_name' => $host->name,
            'is_host' => true,
            'is_approved' => true,
            'is_muted' => false,
            'joined_at' => now(),
        ]);

        return $room;
    }

    private function generateUniqueSlug(): string
    {
        do {
            $slug = Str::lower(Str::random(10));
        } while (Room::where('slug', $slug)->exists());

        return $slug;
    }
}
