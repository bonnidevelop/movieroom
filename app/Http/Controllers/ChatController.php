<?php

namespace App\Http\Controllers;

use App\Enums\MessageType;
use App\Events\MessageDeleted;
use App\Events\MessageSent;
use App\Http\Requests\Rooms\SendMessageRequest;
use App\Models\ChatMessage;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ChatController extends Controller
{
    public function store(SendMessageRequest $request, Room $room): JsonResponse
    {
        $sessionToken = $request->session()->get("room_participant_token_{$room->id}");

        $participant = is_string($sessionToken) && $sessionToken !== ''
            ? $room->participants()->where('session_token', $sessionToken)->whereNull('left_at')->first()
            : null;

        abort_if($participant === null || ! $participant->canSendMessages(), 403);

        $sanitizedBody = trim(strip_tags($request->string('body')->toString()));
        abort_if($sanitizedBody === '', 422, 'Message cannot be empty.');

        $message = ChatMessage::create([
            'room_id' => $room->id,
            'participant_id' => $participant->id,
            'type' => MessageType::Text,
            'body' => $sanitizedBody,
        ]);

        $message->load('participant');

        MessageSent::dispatch($room->slug, $message);

        return response()->json([
            'id' => $message->id,
            'type' => $message->type->value,
            'body' => $message->body,
            'sender_name' => $participant->display_name,
            'participant_id' => $participant->id,
            'created_at' => $message->created_at?->toIso8601String(),
        ], 201);
    }

    public function destroy(Room $room, ChatMessage $message): JsonResponse
    {
        abort_if($message->room_id !== $room->id, 404);
        Gate::authorize('delete', $message);

        $messageId = $message->id;
        $message->delete();

        MessageDeleted::dispatch($room->slug, $messageId);

        return response()->json(['deleted' => true]);
    }
}
