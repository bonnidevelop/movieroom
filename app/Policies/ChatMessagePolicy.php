<?php

namespace App\Policies;

use App\Models\ChatMessage;
use App\Models\User;

class ChatMessagePolicy
{
    public function delete(User $user, ChatMessage $chatMessage): bool
    {
        return $chatMessage->room->isHostedBy($user) && ! $chatMessage->room->isEnded();
    }
}
