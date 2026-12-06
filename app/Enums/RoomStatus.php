<?php

namespace App\Enums;

enum RoomStatus: string
{
    case Waiting = 'waiting';
    case Playing = 'playing';
    case Paused = 'paused';
    case Stopped = 'stopped';
    case Ended = 'ended';
}
