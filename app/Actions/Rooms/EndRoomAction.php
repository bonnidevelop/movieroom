<?php

namespace App\Actions\Rooms;

use App\Enums\RoomStatus;
use App\Models\Room;

class EndRoomAction
{
    public function execute(Room $room): Room
    {
        $room->update([
            'status' => RoomStatus::Ended,
            'ended_at' => now(),
        ]);

        return $room;
    }
}
