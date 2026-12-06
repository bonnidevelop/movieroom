<?php

namespace Database\Factories;

use App\Enums\RoomStatus;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'host_id' => User::factory(),
            'name' => fake()->words(3, true),
            'slug' => Str::lower(Str::random(10)),
            'video_url' => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            'status' => RoomStatus::Waiting,
            'playback_position' => 0.0,
            'playback_updated_at' => null,
            'is_chat_enabled' => true,
            'ended_at' => null,
        ];
    }

    public function playing(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => RoomStatus::Playing,
            'playback_updated_at' => now(),
        ]);
    }

    public function ended(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => RoomStatus::Ended,
            'ended_at' => now(),
        ]);
    }
}
