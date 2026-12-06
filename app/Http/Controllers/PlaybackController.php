<?php

namespace App\Http\Controllers;

use App\Enums\RoomStatus;
use App\Events\PlaybackUpdated;
use App\Http\Requests\Rooms\UpdatePlaybackRequest;
use App\Models\Room;
use Illuminate\Http\JsonResponse;

class PlaybackController extends Controller
{
    public function update(UpdatePlaybackRequest $request, Room $room): JsonResponse
    {
        $status = RoomStatus::from($request->string('status')->toString());
        $position = $status === RoomStatus::Stopped
            ? 0.0
            : (float) $request->input('playback_position');

        $room->update([
            'status' => $status,
            'playback_position' => $position,
            'playback_updated_at' => now(),
        ]);

        PlaybackUpdated::dispatch($room);

        return response()->json([
            'status' => $room->status->value,
            'playback_position' => $room->playback_position,
            'playback_updated_at' => $room->playback_updated_at?->toIso8601String(),
        ]);
    }
}
