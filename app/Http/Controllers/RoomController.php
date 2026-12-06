<?php

namespace App\Http\Controllers;

use App\Actions\Rooms\CreateRoomAction;
use App\Actions\Rooms\EndRoomAction;
use App\Actions\Rooms\JoinRoomAction;
use App\Http\Requests\Rooms\JoinRoomRequest;
use App\Http\Requests\Rooms\StoreRoomRequest;
use App\Models\ChatMessage;
use App\Models\Participant;
use App\Models\Room;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('rooms/create');
    }

    public function store(StoreRoomRequest $request, CreateRoomAction $createRoom): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $sessionToken = Str::random(40);
        $room = $createRoom->execute(
            host: $user,
            name: $request->string('name')->toString(),
            videoUrl: $request->string('video_url')->toString(),
            sessionToken: $sessionToken,
        );

        $request->session()->put("room_participant_token_{$room->id}", $sessionToken);

        return to_route('rooms.show', $room);
    }

    public function show(Request $request, Room $room): Response
    {
        if ($room->isEnded()) {
            return Inertia::render('rooms/ended', [
                'room' => [
                    'name' => $room->name,
                    'slug' => $room->slug,
                    'ended_at' => $room->ended_at?->toIso8601String(),
                ],
            ]);
        }

        $participant = $this->resolveParticipant($request, $room);

        if ($participant === null) {
            return Inertia::render('rooms/join', [
                'room' => [
                    'name' => $room->name,
                    'slug' => $room->slug,
                ],
                'defaultDisplayName' => $request->user() !== null ? $request->user()->name : '',
            ]);
        }

        $room->load(['activeParticipants', 'chatMessages.participant']);

        return Inertia::render('rooms/show', [
            'room' => [
                'id' => $room->id,
                'name' => $room->name,
                'slug' => $room->slug,
                'video_url' => $room->video_url,
                'status' => $room->status->value,
                'playback_position' => $room->playback_position,
                'playback_updated_at' => $room->playback_updated_at?->toIso8601String(),
                'is_chat_enabled' => $room->is_chat_enabled,
            ],
            'participant' => [
                'id' => $participant->id,
                'display_name' => $participant->display_name,
                'is_host' => $participant->is_host,
                'is_muted' => $participant->is_muted,
            ],
            'participants' => $room->activeParticipants->map(fn (Participant $p): array => [
                'id' => $p->id,
                'display_name' => $p->display_name,
                'is_host' => $p->is_host,
                'is_muted' => $p->is_muted,
            ])->values(),
            'messages' => $room->chatMessages->map(fn (ChatMessage $message): array => [
                'id' => $message->id,
                'type' => $message->type->value,
                'body' => $message->body,
                'sender_name' => $message->participant?->display_name,
                'participant_id' => $message->participant_id,
                'created_at' => $message->created_at?->toIso8601String(),
            ])->values(),
            'shareUrl' => route('rooms.show', $room),
        ]);
    }

    public function join(JoinRoomRequest $request, Room $room, JoinRoomAction $joinRoom): RedirectResponse
    {
        $sessionKey = "room_participant_token_{$room->id}";
        $sessionToken = $request->session()->get($sessionKey);

        if (! is_string($sessionToken) || $sessionToken === '') {
            $sessionToken = Str::random(40);
            $request->session()->put($sessionKey, $sessionToken);
        }

        $joinRoom->execute(
            room: $room,
            displayName: $request->string('display_name')->trim()->toString(),
            sessionToken: $sessionToken,
            user: $request->user(),
        );

        return to_route('rooms.show', $room);
    }

    public function end(Request $request, Room $room, EndRoomAction $endRoom): RedirectResponse
    {
        Gate::authorize('end', $room);

        $endRoom->execute($room);

        return to_route('rooms.show', $room);
    }

    private function resolveParticipant(Request $request, Room $room): ?Participant
    {
        $sessionToken = $request->session()->get("room_participant_token_{$room->id}");

        if (is_string($sessionToken) && $sessionToken !== '') {
            $participant = $room->participants()
                ->where('session_token', $sessionToken)
                ->whereNull('left_at')
                ->first();

            if ($participant !== null) {
                return $participant;
            }
        }

        $user = $request->user();
        if ($user !== null && $room->isHostedBy($user)) {
            $sessionToken = Str::random(40);
            $request->session()->put("room_participant_token_{$room->id}", $sessionToken);

            return $room->participants()->create([
                'user_id' => $user->id,
                'session_token' => $sessionToken,
                'display_name' => $user->name,
                'is_host' => true,
                'is_approved' => true,
                'is_muted' => false,
                'joined_at' => now(),
            ]);
        }

        return null;
    }
}
