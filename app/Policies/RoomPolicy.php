<?php

namespace App\Policies;

use App\Models\Room;
use App\Models\User;

class RoomPolicy
{
    public function create(User $user): bool
    {
        return true;
    }

    public function controlPlayback(User $user, Room $room): bool
    {
        return $room->isHostedBy($user) && ! $room->isEnded();
    }

    public function end(User $user, Room $room): bool
    {
        return $room->isHostedBy($user) && ! $room->isEnded();
    }

    public function moderate(User $user, Room $room): bool
    {
        return $room->isHostedBy($user) && ! $room->isEnded();
    }
}
