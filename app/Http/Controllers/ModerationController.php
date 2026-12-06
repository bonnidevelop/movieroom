<?php

namespace App\Http\Controllers;

use App\Events\ChatToggled;
use App\Events\ParticipantMuted;
use App\Models\Participant;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ModerationController extends Controller
{
    public function toggleMute(Room $room, Participant $participant): JsonResponse
    {
        abort_if($participant->room_id !== $room->id, 404);
        Gate::authorize('moderate', $room);
        abort_if($participant->is_host, 422, 'Cannot mute the host.');

        $participant->update([
            'is_muted' => ! $participant->is_muted,
        ]);

        ParticipantMuted::dispatch($room->slug, $participant);

        return response()->json([
            'participant_id' => $participant->id,
            'is_muted' => $participant->is_muted,
        ]);
    }

    public function toggleChat(Room $room): JsonResponse
    {
        Gate::authorize('moderate', $room);

        $room->update([
            'is_chat_enabled' => ! $room->is_chat_enabled,
        ]);

        ChatToggled::dispatch($room->slug, $room->is_chat_enabled);

        return response()->json([
            'is_chat_enabled' => $room->is_chat_enabled,
        ]);
    }
}
