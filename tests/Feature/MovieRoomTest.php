<?php

namespace Tests\Feature;

use App\Enums\RoomStatus;
use App\Events\ChatToggled;
use App\Events\MessageDeleted;
use App\Events\MessageSent;
use App\Events\ParticipantMuted;
use App\Events\PlaybackUpdated;
use App\Events\SessionEnded;
use App\Models\ChatMessage;
use App\Models\Participant;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class MovieRoomTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_create_a_movie_room(): void
    {
        $host = User::factory()->create();

        $response = $this->actingAs($host)->post(route('rooms.store'), [
            'name' => 'Friday Night Movie',
            'video_url' => 'https://example.com/video.mp4',
        ]);

        $room = Room::first();
        $this->assertNotNull($room);
        $this->assertSame($host->id, $room->host_id);
        $this->assertSame('Friday Night Movie', $room->name);
        $response->assertRedirect(route('rooms.show', $room));
    }

    public function test_room_creation_rejects_non_video_urls(): void
    {
        $host = User::factory()->create();

        $this->actingAs($host)
            ->post(route('rooms.store'), [
                'name' => 'Invalid Room',
                'video_url' => 'https://example.com/watch?v=123',
            ])
            ->assertSessionHasErrors('video_url');
    }

    public function test_guest_can_join_room_with_display_name(): void
    {
        Event::fake([MessageSent::class]);

        $room = Room::factory()->create();

        $response = $this->post(route('rooms.join', $room), [
            'display_name' => 'Alice',
        ]);

        $response->assertRedirect(route('rooms.show', $room));
        $this->assertDatabaseHas('participants', [
            'room_id' => $room->id,
            'display_name' => 'Alice',
            'is_host' => false,
        ]);
        $this->assertDatabaseHas('chat_messages', [
            'room_id' => $room->id,
            'body' => 'Alice joined the room.',
        ]);
        Event::assertDispatched(MessageSent::class);
    }

    public function test_host_can_control_playback_and_non_host_cannot(): void
    {
        Event::fake([PlaybackUpdated::class]);

        $host = User::factory()->create();
        $otherUser = User::factory()->create();
        $room = Room::factory()->create(['host_id' => $host->id]);

        $this->actingAs($otherUser)
            ->postJson(route('rooms.playback.update', $room), [
                'status' => RoomStatus::Playing->value,
                'playback_position' => 12.5,
            ])
            ->assertForbidden();

        $this->actingAs($host)
            ->postJson(route('rooms.playback.update', $room), [
                'status' => RoomStatus::Playing->value,
                'playback_position' => 12.5,
            ])
            ->assertOk()
            ->assertJson([
                'status' => RoomStatus::Playing->value,
                'playback_position' => 12.5,
            ]);

        Event::assertDispatched(PlaybackUpdated::class);
    }

    public function test_host_can_end_session_and_restrict_further_joins(): void
    {
        Event::fake([SessionEnded::class]);

        $host = User::factory()->create();
        $room = Room::factory()->create(['host_id' => $host->id]);

        $this->actingAs($host)
            ->post(route('rooms.end', $room))
            ->assertRedirect(route('rooms.show', $room));

        $room->refresh();
        $this->assertTrue($room->isEnded());
        Event::assertDispatched(SessionEnded::class);

        $this->post(route('rooms.join', $room), [
            'display_name' => 'Latecomer',
        ])->assertForbidden();
    }

    public function test_participant_can_send_sanitized_message_and_muted_cannot(): void
    {
        Event::fake([MessageSent::class]);

        $room = Room::factory()->create();
        $participant = Participant::factory()->create([
            'room_id' => $room->id,
            'session_token' => 'token-123',
            'is_muted' => false,
        ]);

        $this->withSession(["room_participant_token_{$room->id}" => 'token-123'])
            ->postJson(route('rooms.messages.store', $room), [
                'body' => '<b>Hello</b> world!',
            ])
            ->assertCreated()
            ->assertJson([
                'body' => 'Hello world!',
            ]);

        Event::assertDispatched(MessageSent::class);

        $participant->update(['is_muted' => true]);

        $this->withSession(["room_participant_token_{$room->id}" => 'token-123'])
            ->postJson(route('rooms.messages.store', $room), [
                'body' => 'Should fail',
            ])
            ->assertForbidden();
    }

    public function test_host_can_moderate_chat_and_non_host_cannot(): void
    {
        Event::fake([MessageDeleted::class, ParticipantMuted::class, ChatToggled::class]);

        $host = User::factory()->create();
        $otherUser = User::factory()->create();
        $room = Room::factory()->create(['host_id' => $host->id]);
        $participant = Participant::factory()->create(['room_id' => $room->id]);
        $message = ChatMessage::factory()->create([
            'room_id' => $room->id,
            'participant_id' => $participant->id,
        ]);

        $this->actingAs($otherUser)
            ->deleteJson(route('rooms.messages.destroy', [$room, $message]))
            ->assertForbidden();

        $this->actingAs($host)
            ->deleteJson(route('rooms.messages.destroy', [$room, $message]))
            ->assertOk();
        $this->assertSoftDeleted($message);
        Event::assertDispatched(MessageDeleted::class);

        $this->actingAs($host)
            ->postJson(route('rooms.participants.mute', [$room, $participant]))
            ->assertOk()
            ->assertJson(['is_muted' => true]);
        Event::assertDispatched(ParticipantMuted::class);

        $this->actingAs($host)
            ->postJson(route('rooms.chat.toggle', $room))
            ->assertOk()
            ->assertJson(['is_chat_enabled' => false]);
        Event::assertDispatched(ChatToggled::class);
    }
}
