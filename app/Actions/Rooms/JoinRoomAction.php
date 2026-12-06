<?php

namespace App\Actions\Rooms;

use App\Enums\MessageType;
use App\Events\MessageSent;
use App\Models\ChatMessage;
use App\Models\Participant;
use App\Models\Room;
use App\Models\User;

class JoinRoomAction
{
    public function execute(Room $room, string $displayName, string $sessionToken, ?User $user = null): Participant
    {
        $participant = Participant::updateOrCreate(
            [
                'room_id' => $room->id,
                'session_token' => $sessionToken,
            ],
            [
                'user_id' => $user?->id,
                'display_name' => $displayName,
                'is_host' => $room->isHostedBy($user),
                'is_approved' => true,
                'joined_at' => now(),
                'left_at' => null,
            ],
        );

        $message = ChatMessage::create([
            'room_id' => $room->id,
            'participant_id' => null,
            'type' => MessageType::System,
            'body' => "{$displayName} joined the room.",
        ]);

        MessageSent::dispatch($room->slug, $message);

        return $participant;
    }
}
